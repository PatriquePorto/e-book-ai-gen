const assert = require('node:assert/strict')
const { describe, it } = require('node:test')
const {
  resolveAiConfig,
  resolveCrossProviderConfig,
} = require('./aiProvider')

describe('resolveAiConfig', () => {
  it('defaults to the free OpenRouter model', () => {
    const config = resolveAiConfig({})

    assert.equal(config.provider, 'openrouter')
    assert.equal(config.baseUrl, 'https://openrouter.ai/api/v1')
    assert.equal(config.model, 'nvidia/nemotron-3.5-super-vl:free')
    assert.deepEqual(config.fallbackModels, [
      'nvidia/nemotron-3.5-lightning:free',
    ])
    assert.equal(config.apiKey, '')
    assert.equal(config.apiKeyEnv, 'OPEN_ROUTER_API_KEY')
    assert.equal(config.reasoningEffort, 'none')
    assert.equal(config.isOpenRouter, true)
    assert.equal(config.fallbackProvider, '')
  })

  it('omits the "none" reasoning effort for Gemini', () => {
    const config = resolveAiConfig({
      AI_PROVIDER: 'gemini',
      GEMINI_API_KEY: 'gemini-key',
      GEMINI_REASONING_EFFORT: 'none',
    })

    assert.equal(config.reasoningEffort, '')
  })

  it('reads the Gemini API key and thinking level', () => {
    const config = resolveAiConfig({
      AI_PROVIDER: 'gemini',
      GEMINI_API_KEY: 'gemini-key',
      GEMINI_REASONING_EFFORT: 'medium',
    })

    assert.equal(config.provider, 'gemini')
    assert.equal(config.apiKey, 'gemini-key')
    assert.equal(config.reasoningEffort, 'medium')
  })

  it('maps the unsupported "minimal" thinking level to "low"', () => {
    const config = resolveAiConfig({
      AI_PROVIDER: 'gemini',
      GEMINI_API_KEY: 'gemini-key',
      GEMINI_REASONING_EFFORT: 'minimal',
    })

    assert.equal(config.reasoningEffort, 'low')
  })

  it('switches to OpenRouter when AI_PROVIDER is set', () => {
    const config = resolveAiConfig({
      AI_PROVIDER: 'openrouter',
      OPEN_ROUTER_API_KEY: 'openrouter-key',
      OPEN_ROUTER_MODEL: 'deepseek/deepseek-v4.1-flash-1017',
      OPEN_ROUTER_REASONING_EFFORT: 'medium',
    })

    assert.equal(config.provider, 'openrouter')
    assert.equal(config.baseUrl, 'https://openrouter.ai/api/v1')
    assert.equal(config.model, 'deepseek/deepseek-v4.1-flash-1017')
    assert.equal(config.apiKey, 'openrouter-key')
    assert.equal(config.apiKeyEnv, 'OPEN_ROUTER_API_KEY')
    assert.equal(config.reasoningEffort, 'medium')
    assert.equal(config.isOpenRouter, true)
  })

  it('infers OpenRouter from a legacy key when no provider is set', () => {
    const config = resolveAiConfig({ OPEN_ROUTER_API_KEY: 'legacy-key' })

    assert.equal(config.provider, 'openrouter')
    assert.equal(config.apiKey, 'legacy-key')
  })

  it('infers Gemini when only the Gemini key is available', () => {
    const config = resolveAiConfig({ GEMINI_API_KEY: 'gemini-key' })

    assert.equal(config.provider, 'gemini')
    assert.equal(config.apiKey, 'gemini-key')
  })

  it('reads the cross-provider fallback from AI_FALLBACK_PROVIDER', () => {
    const config = resolveAiConfig({
      AI_PROVIDER: 'openrouter',
      OPEN_ROUTER_API_KEY: 'openrouter-key',
      AI_FALLBACK_PROVIDER: 'gemini',
      GEMINI_API_KEY: 'gemini-key',
    })

    assert.equal(config.provider, 'openrouter')
    assert.equal(config.fallbackProvider, 'gemini')
  })

  it('lets an explicit empty fallbackProvider disable the env fallback', () => {
    const config = resolveAiConfig(
      { AI_FALLBACK_PROVIDER: 'gemini' },
      { fallbackProvider: '' },
    )

    assert.equal(config.fallbackProvider, '')
  })

  it('ignores a fallback provider equal to the primary provider', () => {
    const config = resolveAiConfig({
      AI_PROVIDER: 'openrouter',
      OPEN_ROUTER_API_KEY: 'openrouter-key',
      AI_FALLBACK_PROVIDER: 'openrouter',
    })

    assert.equal(config.fallbackProvider, '')
  })

  it('rejects an unknown fallback provider', () => {
    assert.throws(
      () => resolveAiConfig({ AI_FALLBACK_PROVIDER: 'unknown' }),
      /Unknown AI_FALLBACK_PROVIDER/,
    )
  })

  it('parses provider-specific fallback models', () => {
    const config = resolveAiConfig({
      AI_PROVIDER: 'openrouter',
      OPEN_ROUTER_API_KEY: 'openrouter-key',
      OPEN_ROUTER_FALLBACK_MODELS: 'model/a:free, model/b:free',
      AI_FALLBACK_MODELS: 'ignored/model:free',
    })

    assert.deepEqual(config.fallbackModels, [
      'model/a:free',
      'model/b:free',
    ])
  })

  it('parses AI_FALLBACK_MODELS as a generic fallback', () => {
    const config = resolveAiConfig({
      AI_PROVIDER: 'gemini',
      GEMINI_API_KEY: 'gemini-key',
      AI_FALLBACK_MODELS: 'gemini-3.5-flash-lite, gemini-3.6-flash',
    })

    assert.deepEqual(config.fallbackModels, [
      'gemini-3.5-flash-lite',
      'gemini-3.6-flash',
    ])
  })

  it('disables fallbacks when the provider-specific list is empty', () => {
    const config = resolveAiConfig({
      AI_PROVIDER: 'openrouter',
      OPEN_ROUTER_API_KEY: 'openrouter-key',
      OPEN_ROUTER_FALLBACK_MODELS: '',
    })

    assert.deepEqual(config.fallbackModels, [])
  })

  it('removes duplicates and the primary model from the fallbacks', () => {
    const config = resolveAiConfig(
      { AI_PROVIDER: 'gemini', GEMINI_API_KEY: 'gemini-key' },
      {
        fallbackModels: [
          'gemini-3.8-flash',
          'gemini-3.5-flash-lite',
          'gemini-3.5-flash-lite',
        ],
      },
    )

    assert.deepEqual(config.fallbackModels, ['gemini-3.5-flash-lite'])
  })

  it('lets AI_* variables override the primary preset', () => {
    const config = resolveAiConfig({
      AI_PROVIDER: 'gemini',
      AI_BASE_URL: 'https://example.test/v1/',
      AI_MODEL: 'custom-model',
      AI_API_KEY: 'custom-key',
      AI_TIMEOUT_MS: '9000',
      AI_MAX_RETRIES: '1',
      GEMINI_API_KEY: 'ignored-key',
    })

    assert.equal(config.baseUrl, 'https://example.test/v1')
    assert.equal(config.model, 'custom-model')
    assert.equal(config.apiKey, 'custom-key')
    assert.equal(config.timeoutMs, 9000)
    assert.equal(config.maxRetries, 1)
  })

  it('keeps an explicitly empty API key override for the missing-key path', () => {
    const config = resolveAiConfig(
      { GEMINI_API_KEY: 'env-key' },
      { provider: 'gemini', apiKey: '' },
    )

    assert.equal(config.apiKey, '')
  })

  it('rejects an unknown provider', () => {
    assert.throws(
      () => resolveAiConfig({ AI_PROVIDER: 'unknown' }),
      /Unknown AI_PROVIDER/,
    )
  })
})

describe('resolveCrossProviderConfig', () => {
  it('does not leak generic AI_* overrides into the fallback provider', () => {
    const env = {
      AI_PROVIDER: 'openrouter',
      AI_MODEL: 'openrouter/primary:free',
      AI_API_KEY: 'openrouter-key',
      AI_FALLBACK_MODELS: 'openrouter/fallback:free',
      OPEN_ROUTER_API_KEY: 'openrouter-env-key',
      GEMINI_API_KEY: 'gemini-key',
      GEMINI_MODEL: 'gemini-custom',
      GEMINI_FALLBACK_MODELS: 'gemini-3.5-flash-lite',
    }

    const primary = resolveAiConfig(env)
    const fallback = resolveCrossProviderConfig('gemini', env, primary)

    assert.equal(fallback.provider, 'gemini')
    assert.equal(fallback.model, 'gemini-custom')
    assert.equal(fallback.apiKey, 'gemini-key')
    assert.deepEqual(fallback.fallbackModels, ['gemini-3.5-flash-lite'])
    assert.equal(fallback.fallbackProvider, '')
  })

  it('uses the Gemini preset when no Gemini-specific variables exist', () => {
    const env = {
      AI_PROVIDER: 'openrouter',
      AI_MODEL: 'openrouter/primary:free',
      AI_API_KEY: 'openrouter-key',
      GEMINI_API_KEY: 'gemini-key',
    }

    const primary = resolveAiConfig(env)
    const fallback = resolveCrossProviderConfig('gemini', env, primary)

    assert.equal(fallback.model, 'gemini-3.8-flash')
    assert.deepEqual(fallback.fallbackModels, ['gemini-3.5-flash-lite'])
  })
})
