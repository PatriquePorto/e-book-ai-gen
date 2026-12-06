require('dotenv').config()

const DEFAULT_BASE_URL = 'https://openrouter.ai/api/v1'
const DEFAULT_MODEL = 'deepseek/deepseek-v4.1-flash-1017'
const DEFAULT_TIMEOUT_MS = 180000
const DEFAULT_MAX_RETRIES = 2
const DEFAULT_APP_NAME = 'E-bookFlow'
const DEFAULT_SITE_URL = 'http://localhost:5173'

class AIError extends Error {
  constructor(message, { code = 'AI_ERROR', statusCode = 502, retryable = false, retryAfter = null, cause } = {}) {
    super(message)
    this.name = 'AIError'
    this.code = code
    this.statusCode = statusCode
    this.retryable = retryable
    this.retryAfter = retryAfter
    if (cause) this.cause = cause
  }
}

function isAbortError(error) {
  return Boolean(error) && (error.name === 'AbortError' || error.code === 'ABORTED')
}

function abortError(reason) {
  const error = new Error('Generation cancelled.')
  error.name = 'AbortError'
  error.code = 'ABORTED'
  if (reason) error.cause = reason
  return error
}

function toNumber(value, fallback) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function parseRetryAfter(value) {
  if (value == null || value === '') return null

  const seconds = Number(value)
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000)

  const date = Date.parse(value)
  if (Number.isNaN(date)) return null
  return Math.max(0, date - Date.now())
}

async function safeJson(response) {
  try {
    return await response.json()
  } catch {
    return null
  }
}

function mapHttpError(response, payload) {
  const status = response.status
  const message =
    payload?.error?.message || `The AI provider responded with ${status}.`

  if (status === 401 || status === 403) {
    return new AIError(message, {
      code: 'AI_AUTH_FAILED',
      statusCode: status,
      retryable: false,
    })
  }

  if (status === 429) {
    return new AIError(message, {
      code: 'AI_RATE_LIMITED',
      statusCode: status,
      retryable: true,
      retryAfter: parseRetryAfter(response.headers?.get?.('retry-after')),
    })
  }

  if (status === 402) {
    return new AIError(message, {
      code: 'AI_CREDITS_EXHAUSTED',
      statusCode: status,
      retryable: false,
    })
  }

  if (status === 404) {
    return new AIError(message, {
      code: 'AI_MODEL_UNAVAILABLE',
      statusCode: status,
      retryable: false,
    })
  }

  if (status === 400 || status === 422) {
    return new AIError(message, {
      code: 'AI_BAD_REQUEST',
      statusCode: status,
      retryable: false,
    })
  }

  return new AIError(message, {
    code: 'AI_PROVIDER_ERROR',
    statusCode: status,
    retryable: status >= 500,
  })
}

async function requestOnce({
  url,
  apiKey,
  appName,
  siteUrl,
  model,
  input,
  maxOutputTokens,
  temperature,
  reasoning,
  signal,
  timeoutMs,
  fetchImpl,
}) {
  const controller = new AbortController()
  let timedOut = false
  let timer = null

  const onAbort = () => controller.abort(signal.reason)

  if (signal) {
    if (signal.aborted) {
      throw abortError(signal.reason)
    }
    signal.addEventListener('abort', onAbort, { once: true })
  }

  if (timeoutMs > 0) {
    timer = setTimeout(() => {
      timedOut = true
      controller.abort()
    }, timeoutMs)
  }

  const cleanup = () => {
    if (timer) clearTimeout(timer)
    if (signal) signal.removeEventListener('abort', onAbort)
  }

  try {
    let response

    try {
      response = await fetchImpl(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
          'X-Title': appName,
          'HTTP-Referer': siteUrl,
        },
        body: JSON.stringify({
          model,
          max_tokens: maxOutputTokens,
          temperature,
          ...(reasoning ? { reasoning: { enabled: true } } : {}),
          messages: [
            {
              role: 'system',
              content:
                'You are a professional e-book author. Follow the instructions exactly and return only the requested content.',
            },
            { role: 'user', content: input },
          ],
        }),
        signal: controller.signal,
      })
    } catch (error) {
      if (signal?.aborted) throw abortError(signal.reason)
      if (timedOut) {
        throw new AIError('The AI provider took too long to respond.', {
          code: 'AI_TIMEOUT',
          statusCode: 504,
          retryable: true,
          cause: error,
        })
      }
      if (isAbortError(error)) throw error

      throw new AIError('Could not reach the AI provider.', {
        code: 'AI_PROVIDER_ERROR',
        statusCode: 502,
        retryable: true,
        cause: error,
      })
    }

    if (!response.ok) {
      const payload = await safeJson(response)
      throw mapHttpError(response, payload)
    }

    const payload = await safeJson(response)
    const choice = payload?.choices?.[0]
    const text = choice?.message?.content

    if (choice?.finish_reason === 'length') {
      throw new AIError('The AI response was cut off before it finished.', {
        code: 'AI_INCOMPLETE',
        statusCode: 502,
        retryable: true,
      })
    }

    if (typeof text !== 'string' || text.trim() === '') {
      throw new AIError('The AI returned an empty response.', {
        code: 'AI_EMPTY',
        statusCode: 502,
        retryable: true,
      })
    }

    return text
  } finally {
    cleanup()
  }
}

async function sendPrompt(options = {}, deps = {}) {
  const {
    input,
    maxOutputTokens,
    temperature = 0.7,
    signal,
    label = 'prompt',
  } = options

  const apiKey = deps.apiKey ?? process.env.OPEN_ROUTER_API_KEY
  if (!apiKey) {
    throw new AIError('OpenRouter is not configured: missing API key.', {
      code: 'AI_NOT_CONFIGURED',
      statusCode: 500,
      retryable: false,
    })
  }

  if (typeof input !== 'string' || input.trim() === '') {
    throw new AIError(`The ${label} prompt is empty.`, {
      code: 'AI_INVALID_INPUT',
      statusCode: 500,
      retryable: false,
    })
  }

  const fetchImpl = deps.fetchImpl || globalThis.fetch
  if (typeof fetchImpl !== 'function') {
    throw new AIError('No fetch implementation is available.', {
      code: 'AI_NOT_CONFIGURED',
      statusCode: 500,
      retryable: false,
    })
  }

  const baseUrl = String(
    deps.baseUrl ?? process.env.OPEN_ROUTER_BASE_URL ?? DEFAULT_BASE_URL,
  ).replace(/\/+$/, '')
  const url = `${baseUrl}/chat/completions`
  const model = deps.model ?? process.env.OPEN_ROUTER_MODEL ?? DEFAULT_MODEL
  const timeoutMs = toNumber(
    deps.timeoutMs ?? process.env.OPEN_ROUTER_TIMEOUT_MS,
    DEFAULT_TIMEOUT_MS,
  )
  const maxRetries = Math.max(
    0,
    Math.floor(
      toNumber(
        deps.maxRetries ?? process.env.OPEN_ROUTER_MAX_RETRIES,
        DEFAULT_MAX_RETRIES,
      ),
    ),
  )
  const appName =
    deps.appName ?? process.env.OPEN_ROUTER_APP_NAME ?? DEFAULT_APP_NAME
  const siteUrl =
    deps.siteUrl ?? process.env.OPEN_ROUTER_SITE_URL ?? DEFAULT_SITE_URL
  const reasoning =
    deps.reasoning ??
    String(process.env.OPEN_ROUTER_REASONING ?? '').toLowerCase() === 'true'
  const sleep =
    deps.sleep || ((ms) => new Promise((resolve) => setTimeout(resolve, ms)))

  let attempt = 0

  for (;;) {
    if (signal?.aborted) throw abortError(signal.reason)

    try {
      return await requestOnce({
        url,
        apiKey,
        appName,
        siteUrl,
        model,
        input,
        maxOutputTokens,
        temperature,
        reasoning,
        signal,
        timeoutMs,
        fetchImpl,
      })
    } catch (error) {
      if (isAbortError(error)) throw error
      if (!(error instanceof AIError)) throw error
      if (!error.retryable || attempt >= maxRetries) throw error

      const delay =
        error.retryAfter != null
          ? error.retryAfter
          : Math.min(8000, 500 * 2 ** attempt)

      attempt += 1
      await sleep(delay)
    }
  }
}

module.exports = {
  AIError,
  isAbortError,
  sendPrompt,
}
