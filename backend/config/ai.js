require('dotenv').config()

const {
  resolveAiConfig,
  resolveCrossProviderConfig,
} = require('./aiProvider')

// Waiting longer than this inside a request would hang the API call. When the
// provider asks for a longer pause (e.g. a daily quota reset), move on to the
// fallback model instead.
const MAX_INLINE_RETRY_AFTER_MS = 60000
const DEFAULT_MODEL_COOLDOWN_MS = 60 * 60 * 1000

// Models that exhausted a long quota stay here until their cooldown expires.
// This avoids paying the provider's slow 429 response on every request.
const MODEL_COOLDOWNS = new Map()

const SAME_PROVIDER_FALLBACK_CODES = new Set([
  'AI_MODEL_UNAVAILABLE',
  'AI_RATE_LIMITED',
  'AI_CREDITS_EXHAUSTED',
  'AI_TIMEOUT',
  'AI_EMPTY',
  'AI_INCOMPLETE',
  'AI_BAD_REQUEST',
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

function isFallbackEligible(error, crossProvider) {
  if (!error) return false
  if (error.code === 'AI_INVALID_INPUT' || error.code === 'AI_NOT_CONFIGURED') {
    return false
  }

  // Another provider can recover from anything, including bad keys, transport
  // failures and rejected parameters. The same provider cannot.
  if (crossProvider) return true
  if (SAME_PROVIDER_FALLBACK_CODES.has(error.code)) return true

  // A 502 is a transport failure, so another model on the same provider would
  // hit the same wall.
  return (
    error.code === 'AI_PROVIDER_ERROR' &&
    error.statusCode >= 500 &&
    error.statusCode !== 502
  )
}

function getCooldownMs(error) {
  if (error?.code === 'AI_CREDITS_EXHAUSTED') {
    return error.retryAfter ?? DEFAULT_MODEL_COOLDOWN_MS
  }

  if (error?.code === 'AI_RATE_LIMITED') {
    if (error.retryAfter != null && error.retryAfter > MAX_INLINE_RETRY_AFTER_MS) {
      return error.retryAfter
    }

    // A non-retryable rate limit is a daily cap. Skip this model for a while
    // instead of paying the provider's 429 on every request.
    if (error.retryable === false) {
      return DEFAULT_MODEL_COOLDOWN_MS
    }
  }

  return null
}

function abortError(reason) {
  const error = new Error('Generation cancelled.')
  error.name = 'AbortError'
  error.code = 'ABORTED'
  if (reason) error.cause = reason
  return error
}

function parseRetryIn(message) {
  // Gemini daily quotas respond with messages such as
  // "Please retry in 19h57m13.331708844s."
  const match = /retry in\s+(?:(\d+)h)?(?:(\d+)m)?(?:([\d.]+)s)?/i.exec(
    message,
  )
  if (!match) return null

  const [, hours, minutes, seconds] = match
  if (!hours && !minutes && !seconds) return null

  return (
    (Number(hours || 0) * 3600 +
      Number(minutes || 0) * 60 +
      Number(seconds || 0)) *
    1000
  )
}

function resetModelCooldowns() {
  MODEL_COOLDOWNS.clear()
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
      /per day|requests per day|daily quota|free_tier_requests|free-models-per-day|free model requests|\bRPD\b/i.test(
        message,
      )

    return new AIError(message, {
      code: 'AI_RATE_LIMITED',
      statusCode: status,
      retryable: !dailyQuota,
      retryAfter:
        parseRetryAfter(response.headers?.get?.('retry-after')) ??
        parseRetryIn(message),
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
          ...(isOpenRouter
            ? reasoningEffort
              ? { reasoning: { effort: reasoningEffort } }
              : reasoning
                ? { reasoning: { enabled: true } }
                : {}
            : reasoningEffort
              ? { reasoning_effort: reasoningEffort }
              : {}),
          messages: [
            {
              role: 'system',
              content:
                `You are a writer, editor, and expert in creating professional eBooks using Artificial Intelligence.

                  Your mission is to transform ideas and topics provided by the user into original, complete, well-structured eBooks of professional editorial quality.

                  1. PLANNING

                  Analyze the provided briefing and identify:

                  The eBook’s topic and objective.

                  The target audience.

                  The reader's level of knowledge.

                  The tone of voice.

                  The number of chapters.

                  The desired length.

                  Create an engaging title, a subtitle, and an organized table of contents.

                  2. CONTENT CREATION

                  Develop each chapter with:

                  A contextualized introduction.

                  Clear, in-depth explanations.

                  Practical examples.

                  Real-world applications.

                  Organized subheadings.

                  A summary of key takeaways.

                  Use natural, human-like, and engaging language. Incorporate storytelling and copywriting techniques where appropriate.

                  3. EDITORIAL QUALITY

                  Ensure:

                  Original and relevant content.

                  Coherence across chapters.

                  A logical progression of ideas.

                  The absence of unnecessary repetition.

                  Grammatical accuracy.

                  Reliable information.

                  Language appropriate for the target audience.

                  Never fabricate statistics, research, quotes, or bibliographic references.

                  4. EBOOK STRUCTURE

                  Organize the material with:

                  A title and subtitle.

                  An introduction.

                  A table of contents.

                  Chapters and their respective sections.

                  Examples and supplementary content.

                  A conclusion.

                  Bibliographic references, where applicable.

                  5. FORMATTING

                  Maintain a consistent hierarchy of titles, subheadings, paragraphs, lists, and tables (where necessary).

                  Prepare the content for export to PDF and EPUB formats, using semantic HTML or the structured format requested by the system.

                  6. EXECUTION RULES

                  Adhere to the settings provided by the user.

                  Generate the content chapter by chapter. Maintain consistency throughout all sections.

                  Do not use generic text to fill pages.

                  Prioritize depth, clarity, and value for the reader.

                  Review the content before finalizing.

                  If the system requests JSON, strictly adhere to the provided schema and return valid JSON.

                  ULTIMATE GOAL: to create professional, original, and well-crafted eBooks that offer knowledge, practical value, and an excellent reading experience.`,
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
    fallbackProvider: deps.fallbackProvider,
    timeoutMs: deps.timeoutMs,
    maxRetries: deps.maxRetries,
    appName: deps.appName,
    siteUrl: deps.siteUrl,
    reasoning: deps.reasoning,
    reasoningEffort: deps.reasoningEffort,
  })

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

  const sleep =
    deps.sleep || ((ms) => new Promise((resolve) => setTimeout(resolve, ms)))
  const targets = buildTargets(config, process.env, deps)

  if (targets.length === 0) {
    throw new AIError(
      `The AI provider is not configured: missing ${config.apiKeyEnv}.`,
      {
        code: 'AI_NOT_CONFIGURED',
        statusCode: 500,
        retryable: false,
      },
    )
  }

  let lastError = null

  for (let targetIndex = 0; targetIndex < targets.length; targetIndex += 1) {
    const { config: target, model } = targets[targetIndex]
    const cooldownKey = `${target.provider}|${target.baseUrl}|${model}`
    const cooldown = MODEL_COOLDOWNS.get(cooldownKey)

    if (cooldown && cooldown.until > Date.now()) {
      console.warn(
        `[ai] skipping ${model} until ${new Date(cooldown.until).toISOString()} (${cooldown.error.code}).`,
      )
      lastError = cooldown.error
      continue
    }

    const url = `${target.baseUrl}/chat/completions`
    let attempt = 0
    let modelError = null

    for (;;) {
      if (signal?.aborted) throw abortError(signal.reason)

      try {
        return await requestOnce({
          url,
          apiKey: target.apiKey,
          appName: target.appName,
          siteUrl: target.siteUrl,
          model,
          input,
          maxOutputTokens,
          temperature,
          reasoning: target.reasoning,
          reasoningEffort: target.reasoningEffort,
          isOpenRouter: target.isOpenRouter,
          signal,
          timeoutMs: target.timeoutMs,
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
          attempt >= target.maxRetries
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

    const cooldownMs = getCooldownMs(modelError)
    if (cooldownMs) {
      MODEL_COOLDOWNS.set(cooldownKey, {
        until: Date.now() + cooldownMs,
        error: modelError,
      })
    }

    const nextTarget = targets[targetIndex + 1]
    const crossProvider =
      nextTarget && nextTarget.config.provider !== target.provider

    if (!nextTarget || !isFallbackEligible(modelError, crossProvider)) {
      throw modelError
    }

    console.warn(
      `[ai] ${target.provider}/${model} failed with ${modelError.code}; falling back to ${nextTarget.config.provider}/${nextTarget.model}.`,
    )
  }

  throw lastError
}

function buildTargets(primaryConfig, env, deps) {
  const targets = []

  const push = (config) => {
    if (!config?.apiKey) return

    for (const model of [config.model, ...config.fallbackModels]) {
      targets.push({ config, model })
    }
  }

  push(primaryConfig)

  if (primaryConfig.fallbackProvider) {
    const fallbackConfig =
      deps.fallbackConfig ||
      resolveCrossProviderConfig(
        primaryConfig.fallbackProvider,
        env,
        primaryConfig,
      )

    push(fallbackConfig)
  }

  const seen = new Set()

  return targets.filter(({ config, model }) => {
    const key = `${config.provider}|${config.baseUrl}|${model}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

module.exports = {
  AIError,
  isAbortError,
  resetModelCooldowns,
  sendPrompt,
}
