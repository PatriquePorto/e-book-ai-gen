require('dotenv').config()

const { resolveAiConfig } = require('./aiProvider')

// Waiting longer than this inside a request would hang the API call. When the
// provider asks for a longer pause (e.g. a daily quota reset), move on to the
// fallback model instead.
const MAX_INLINE_RETRY_AFTER_MS = 60000

const FALLBACK_CODES = new Set([
  'AI_MODEL_UNAVAILABLE',
  'AI_RATE_LIMITED',
  'AI_CREDITS_EXHAUSTED',
  'AI_TIMEOUT',
])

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

function isFallbackEligible(error) {
  if (!error) return false
  if (FALLBACK_CODES.has(error.code)) return true

  // A 502 is a transport failure, so another model would hit the same wall.
  return (
    error.code === 'AI_PROVIDER_ERROR' &&
    error.statusCode >= 500 &&
    error.statusCode !== 502
  )
}

function abortError(reason) {
  const error = new Error('Generation cancelled.')
  error.name = 'AbortError'
  error.code = 'ABORTED'
  if (reason) error.cause = reason
  return error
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
  // Gemini's OpenAI-compatible layer wraps errors in a single-item array.
  const body = Array.isArray(payload) ? payload[0] : payload
  const message =
    body?.error?.message || `The AI provider responded with ${status}.`
  const authFailure =
    /api key not valid|api_key_invalid|invalid api key|valid api key|unauthenticated/i.test(
      message,
    )

  if (status === 401 || status === 403 || authFailure) {
    return new AIError(message, {
      code: 'AI_AUTH_FAILED',
      statusCode: status,
      retryable: false,
    })
  }

  if (status === 429) {
    // A per-day quota will not recover within a normal retry window, so let
    // the caller try a fallback model instead of sleeping and retrying.
    const dailyQuota =
      /per day|requests per day|daily quota|free_tier_requests|\bRPD\b/i.test(
        message,
      )

    return new AIError(message, {
      code: 'AI_RATE_LIMITED',
      statusCode: status,
      retryable: !dailyQuota,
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
  reasoningEffort,
  isOpenRouter,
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
          ...(isOpenRouter
            ? { 'X-Title': appName, 'HTTP-Referer': siteUrl }
            : {}),
        },
        body: JSON.stringify({
          model,
          max_tokens: maxOutputTokens,
          temperature,
          ...(reasoning && isOpenRouter
            ? { reasoning: { enabled: true } }
            : {}),
          ...(reasoningEffort ? { reasoning_effort: reasoningEffort } : {}),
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

  const config = resolveAiConfig(process.env, {
    provider: deps.provider,
    apiKey: deps.apiKey,
    baseUrl: deps.baseUrl,
    model: deps.model,
    fallbackModels: deps.fallbackModels,
    timeoutMs: deps.timeoutMs,
    maxRetries: deps.maxRetries,
    appName: deps.appName,
    siteUrl: deps.siteUrl,
    reasoning: deps.reasoning,
    reasoningEffort: deps.reasoningEffort,
  })

  if (!config.apiKey) {
    throw new AIError(
      `The AI provider is not configured: missing ${config.apiKeyEnv}.`,
      {
        code: 'AI_NOT_CONFIGURED',
        statusCode: 500,
        retryable: false,
      },
    )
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

  const url = `${config.baseUrl}/chat/completions`
  const sleep =
    deps.sleep || ((ms) => new Promise((resolve) => setTimeout(resolve, ms)))
  const models = [config.model, ...config.fallbackModels]

  let lastError = null

  for (let modelIndex = 0; modelIndex < models.length; modelIndex += 1) {
    const model = models[modelIndex]
    let attempt = 0
    let modelError = null

    for (;;) {
      if (signal?.aborted) throw abortError(signal.reason)

      try {
        return await requestOnce({
          url,
          apiKey: config.apiKey,
          appName: config.appName,
          siteUrl: config.siteUrl,
          model,
          input,
          maxOutputTokens,
          temperature,
          reasoning: config.reasoning,
          reasoningEffort: config.reasoningEffort,
          isOpenRouter: config.isOpenRouter,
          signal,
          timeoutMs: config.timeoutMs,
          fetchImpl,
        })
      } catch (error) {
        if (isAbortError(error)) throw error
        if (!(error instanceof AIError)) throw error

        modelError = error

        const retryAfterTooLong =
          error.retryAfter != null &&
          error.retryAfter > MAX_INLINE_RETRY_AFTER_MS

        if (
          !error.retryable ||
          retryAfterTooLong ||
          attempt >= config.maxRetries
        ) {
          break
        }

        const delay =
          error.retryAfter != null
            ? error.retryAfter
            : Math.min(8000, 500 * 2 ** attempt)

        attempt += 1
        await sleep(delay)
      }
    }

    lastError = modelError
    const nextModel = models[modelIndex + 1]

    if (!nextModel || !isFallbackEligible(modelError)) {
      throw modelError
    }

    console.warn(
      `[ai] ${model} failed with ${modelError.code}; falling back to ${nextModel}.`,
    )
  }

  throw lastError
}

module.exports = {
  AIError,
  isAbortError,
  sendPrompt,
}
