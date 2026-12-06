const DEFAULT_TIMEOUT_MS = 180000
const DEFAULT_MAX_RETRIES = 2
const DEFAULT_APP_NAME = 'E-bookFlow'
const DEFAULT_SITE_URL = 'http://localhost:5173'

const PROVIDERS = {
  gemini: {
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    model: 'gemini-3.8-flash',
    apiKeyEnv: 'GEMINI_API_KEY',
    reasoningEffort: 'low',
    // The free tier of 3.8 Flash allows 20 requests/day, which is less than
    // one e-book. Fall back to a higher-quota model before failing.
    fallbackModels: ['gemini-3.5-flash-lite'],
  },
  openrouter: {
    baseUrl: 'https://openrouter.ai/api/v1',
    model: 'deepseek/deepseek-v4.1-flash-1017',
    apiKeyEnv: 'OPEN_ROUTER_API_KEY',
    reasoningEffort: '',
    fallbackModels: [],
  },
}

function isFilled(value) {
  return typeof value === 'string' && value.trim() !== ''
}

function hasOverride(overrides, key) {
  return (
    Object.prototype.hasOwnProperty.call(overrides, key) &&
    overrides[key] !== undefined
  )
}

function firstEnv(env, keys) {
  for (const key of keys) {
    if (isFilled(env[key])) return env[key].trim()
  }
  return ''
}

function toNumber(value, fallback) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function parseModelList(value) {
  if (Array.isArray(value)) {
    return value.map((model) => String(model).trim()).filter(Boolean)
  }

  return String(value || '')
    .split(',')
    .map((model) => model.trim())
    .filter(Boolean)
}

function resolveFallbackModels(env, overrides, preset, model) {
  let candidates

  if (hasOverride(overrides, 'fallbackModels')) {
    candidates = parseModelList(overrides.fallbackModels)
  } else if (Object.prototype.hasOwnProperty.call(env, 'AI_FALLBACK_MODELS')) {
    candidates = parseModelList(env.AI_FALLBACK_MODELS)
  } else {
    candidates = [...preset.fallbackModels]
  }

  return [...new Set(candidates)].filter((candidate) => candidate !== model)
}

function normalizeReasoningEffort(value) {
  const normalized = String(value || '')
    .trim()
    .toLowerCase()

  if (normalized === 'low' || normalized === 'medium' || normalized === 'high') {
    return normalized
  }

  // Gemini 3.8 Flash supports low/medium/high; "minimal" is rejected.
  if (normalized === 'minimal') return 'low'

  return ''
}

function resolveProviderName(env, overrides) {
  const explicit = isFilled(overrides.provider)
    ? overrides.provider
    : env.AI_PROVIDER

  if (isFilled(explicit)) {
    const provider = explicit.trim().toLowerCase()
    if (!PROVIDERS[provider]) {
      throw new Error(
        `Unknown AI_PROVIDER "${explicit}". Use "gemini" or "openrouter".`,
      )
    }
    return provider
  }

  if (isFilled(env.GEMINI_API_KEY)) return 'gemini'
  if (isFilled(env.OPEN_ROUTER_API_KEY)) return 'openrouter'
  return 'gemini'
}

/**
 * Resolves the active AI provider from the environment, applying explicit
 * overrides last. Keeping this pure makes provider changes testable without
 * touching process.env or the network.
 */
function resolveAiConfig(env = process.env, overrides = {}) {
  const provider = resolveProviderName(env, overrides)
  const preset = PROVIDERS[provider]

  const baseUrl = (
    isFilled(overrides.baseUrl)
      ? overrides.baseUrl.trim()
      : firstEnv(env, [
          'AI_BASE_URL',
          provider === 'gemini' ? 'GEMINI_BASE_URL' : 'OPEN_ROUTER_BASE_URL',
        ]) || preset.baseUrl
  ).replace(/\/+$/, '')

  const model = isFilled(overrides.model)
    ? overrides.model.trim()
    : firstEnv(env, [
        'AI_MODEL',
        provider === 'gemini' ? 'GEMINI_MODEL' : 'OPEN_ROUTER_MODEL',
      ]) || preset.model

  const apiKey = hasOverride(overrides, 'apiKey')
    ? overrides.apiKey
    : firstEnv(env, ['AI_API_KEY', preset.apiKeyEnv])

  const timeoutMs = hasOverride(overrides, 'timeoutMs')
    ? toNumber(overrides.timeoutMs, DEFAULT_TIMEOUT_MS)
    : toNumber(
        firstEnv(env, ['AI_TIMEOUT_MS', 'OPEN_ROUTER_TIMEOUT_MS']),
        DEFAULT_TIMEOUT_MS,
      )

  const maxRetries = Math.max(
    0,
    Math.floor(
      hasOverride(overrides, 'maxRetries')
        ? toNumber(overrides.maxRetries, DEFAULT_MAX_RETRIES)
        : toNumber(
            firstEnv(env, ['AI_MAX_RETRIES', 'OPEN_ROUTER_MAX_RETRIES']),
            DEFAULT_MAX_RETRIES,
          ),
    ),
  )

  const appName = isFilled(overrides.appName)
    ? overrides.appName.trim()
    : firstEnv(env, ['AI_APP_NAME', 'OPEN_ROUTER_APP_NAME']) ||
      DEFAULT_APP_NAME

  const siteUrl = isFilled(overrides.siteUrl)
    ? overrides.siteUrl.trim()
    : firstEnv(env, ['AI_SITE_URL', 'OPEN_ROUTER_SITE_URL']) || DEFAULT_SITE_URL

  const reasoning = hasOverride(overrides, 'reasoning')
    ? Boolean(overrides.reasoning)
    : firstEnv(env, ['AI_REASONING', 'OPEN_ROUTER_REASONING']).toLowerCase() ===
      'true'

  const reasoningEffort =
    provider === 'gemini'
      ? hasOverride(overrides, 'reasoningEffort')
        ? normalizeReasoningEffort(overrides.reasoningEffort)
        : normalizeReasoningEffort(
            firstEnv(env, ['GEMINI_REASONING_EFFORT', 'AI_REASONING_EFFORT']) ||
              preset.reasoningEffort,
          )
      : ''

  const fallbackModels = resolveFallbackModels(env, overrides, preset, model)

  return {
    provider,
    baseUrl,
    model,
    fallbackModels,
    apiKey,
    apiKeyEnv: preset.apiKeyEnv,
    timeoutMs,
    maxRetries,
    appName,
    siteUrl,
    reasoning,
    reasoningEffort,
    isOpenRouter: /openrouter/i.test(baseUrl),
  }
}

module.exports = {
  PROVIDERS,
  resolveAiConfig,
}
