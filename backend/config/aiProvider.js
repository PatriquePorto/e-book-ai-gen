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
    // Fastest free model measured for full HTML chapters (~25-50s) with zero
    // cost. Its upstream occasionally caps output near 4k tokens, so chapters
    // get a generous budget and the fallback covers any truncation.
    // Free reasoning models can spend more tokens thinking than writing. The
    // "none" effort keeps chapters inside the output budget and fast; the
    // fallback covers any model whose provider ignores this setting.
    model: 'nvidia/nemotron-3.5-super-vl:free',
    apiKeyEnv: 'OPEN_ROUTER_API_KEY',
    reasoningEffort: 'none',
    fallbackModels: ['nvidia/nemotron-3.5-lightning:free'],
  },
  freeai: {
    baseUrl: 'https://www.freeai.com/api/v1',
    model: ['auto/coding:free'],
    apiKeyEnv: 'FREEAI_API_KEY',
    reasoningEffort: 'low',
  }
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

function resolveFallbackModels(env, overrides, preset, model, provider) {
  let candidates
  const providerKey =
    provider === 'gemini'
      ? 'GEMINI_FALLBACK_MODELS'
      : 'OPEN_ROUTER_FALLBACK_MODELS'

  if (hasOverride(overrides, 'fallbackModels')) {
    candidates = parseModelList(overrides.fallbackModels)
  } else if (Object.prototype.hasOwnProperty.call(env, providerKey)) {
    candidates = parseModelList(env[providerKey])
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

  if (
    normalized === 'none' ||
    normalized === 'low' ||
    normalized === 'medium' ||
    normalized === 'high'
  ) {
    return normalized
  }

  // Some providers reject "minimal" while supporting low/medium/high.
  if (normalized === 'minimal') return 'low'

  return ''
}

function resolveFallbackProviderName(env, overrides, primaryProvider) {
  const explicit =
    overrides.fallbackProvider !== undefined
      ? overrides.fallbackProvider
      : env.AI_FALLBACK_PROVIDER

  if (!isFilled(explicit)) return ''

  const provider = explicit.trim().toLowerCase()
  if (!PROVIDERS[provider]) {
    throw new Error(
      `Unknown AI_FALLBACK_PROVIDER "${explicit}". Use "gemini" or "openrouter".`,
    )
  }

  return provider === primaryProvider ? '' : provider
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

  if (isFilled(env.OPEN_ROUTER_API_KEY)) return 'openrouter'
  if (isFilled(env.GEMINI_API_KEY)) return 'gemini'
  return 'openrouter'
}

/**
 * Resolves the active AI provider from the environment, applying explicit
 * overrides last. Keeping this pure makes provider changes testable without
 * touching process.env or the network.
 */
function resolveAiConfig(env = process.env, overrides = {}) {
  const provider = resolveProviderName(env, overrides)
  const preset = PROVIDERS[provider]
  const fallbackProvider = resolveFallbackProviderName(
    env,
    overrides,
    provider,
  )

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
        firstEnv(env, [
          'AI_TIMEOUT_MS',
          provider === 'gemini'
            ? 'GEMINI_TIMEOUT_MS'
            : 'OPEN_ROUTER_TIMEOUT_MS',
        ]),
        DEFAULT_TIMEOUT_MS,
      )

  const maxRetries = Math.max(
    0,
    Math.floor(
      hasOverride(overrides, 'maxRetries')
        ? toNumber(overrides.maxRetries, DEFAULT_MAX_RETRIES)
        : toNumber(
            firstEnv(env, [
              'AI_MAX_RETRIES',
              provider === 'gemini'
                ? 'GEMINI_MAX_RETRIES'
                : 'OPEN_ROUTER_MAX_RETRIES',
            ]),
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

  const rawReasoningEffort = hasOverride(overrides, 'reasoningEffort')
    ? normalizeReasoningEffort(overrides.reasoningEffort)
    : normalizeReasoningEffort(
        firstEnv(env, [
          provider === 'gemini'
            ? 'GEMINI_REASONING_EFFORT'
            : 'OPEN_ROUTER_REASONING_EFFORT',
          'AI_REASONING_EFFORT',
        ]) || preset.reasoningEffort,
      )
  // Gemini rejects the "none" effort; omitting it uses the provider default.
  const reasoningEffort =
    provider === 'gemini' && rawReasoningEffort === 'none'
      ? ''
      : rawReasoningEffort

  const fallbackModels = resolveFallbackModels(
    env,
    overrides,
    preset,
    model,
    provider,
  )

  return {
    provider,
    fallbackProvider,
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

/**
 * Resolves a fallback provider without letting generic AI_* variables leak into
 * it. An OpenRouter model must never become the Gemini fallback model.
 */
function resolveCrossProviderConfig(provider, env, primaryConfig) {
  const isolatedEnv = {}

  for (const [key, value] of Object.entries(env)) {
    if (!key.startsWith('AI_')) isolatedEnv[key] = value
  }

  isolatedEnv.AI_TIMEOUT_MS = String(primaryConfig.timeoutMs)
  isolatedEnv.AI_MAX_RETRIES = String(primaryConfig.maxRetries)
  isolatedEnv.AI_APP_NAME = primaryConfig.appName
  isolatedEnv.AI_SITE_URL = primaryConfig.siteUrl
  isolatedEnv.AI_REASONING = String(primaryConfig.reasoning)

  return resolveAiConfig(isolatedEnv, {
    provider,
    fallbackProvider: '',
    timeoutMs: primaryConfig.timeoutMs,
    maxRetries: primaryConfig.maxRetries,
    appName: primaryConfig.appName,
    siteUrl: primaryConfig.siteUrl,
    reasoning: primaryConfig.reasoning,
  })
}

module.exports = {
  PROVIDERS,
  resolveAiConfig,
  resolveCrossProviderConfig,
}
