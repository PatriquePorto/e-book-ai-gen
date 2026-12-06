const assert = require('node:assert/strict')
const { describe, it } = require('node:test')
const { resolveAiConfig } = require('./aiProvider')

describe('resolveAiConfig', () => {
  it('defaults to Gemini 3.8 Flash through the OpenAI-compatible endpoint', () => {
    const config = resolveAiConfig({})

    assert.equal(config.provider, 'gemini')
    assert.equal(
      config.baseUrl,
      'https://generativelanguage.googleapis.com/v1beta/openai',
    )
    assert.equal(config.model, 'gemini-3.8-flash')
    assert.equal(config.apiKey, '')
    assert.equal(config.apiKeyEnv, 'GEMINI_API_KEY')
    assert.equal(config.reasoningEffort, 'low')
    assert.equal(config.isOpenRouter, false)
  })

  it('reads the Gemini API key and thinking level', () => {
    const config = resolveAiConfig({
      GEMINI_API_KEY: 'gemini-key',
      GEMINI_REASONING_EFFORT: 'medium',
    })

    assert.equal(config.provider, 'gemini')
    assert.equal(config.apiKey, 'gemini-key')
    assert.equal(config.reasoningEffort, 'medium')
  })

  it('maps the unsupported "minimal" thinking level to "low"', () => {
    const config = resolveAiConfig({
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
    })

    assert.equal(config.provider, 'openrouter')
    assert.equal(config.baseUrl, 'https://openrouter.ai/api/v1')
    assert.equal(config.model, 'deepseek/deepseek-v4.1-flash-1017')
    assert.equal(config.apiKey, 'openrouter-key')
    assert.equal(config.apiKeyEnv, 'OPEN_ROUTER_API_KEY')
    assert.equal(config.reasoningEffort, '')
    assert.equal(config.isOpenRouter, true)
  })

  it('infers OpenRouter from a legacy key when no provider is set', () => {
    const config = resolveAiConfig({ OPEN_ROUTER_API_KEY: 'legacy-key' })

    assert.equal(config.provider, 'openrouter')
    assert.equal(config.apiKey, 'legacy-key')
  })

  it('lets AI_* variables override the preset', () => {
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
      { apiKey: '' },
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
