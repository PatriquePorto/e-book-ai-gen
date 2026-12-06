const assert = require('node:assert/strict')
const { describe, it } = require('node:test')
const { AIError, isAbortError, sendPrompt } = require('./ai')

function jsonResponse(status, body, headers = {}) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get(name) {
        return headers[name.toLowerCase()] ?? null
      },
    },
    json: async () => body,
    text: async () => JSON.stringify(body),
  }
}

const BASE_DEPS = {
  apiKey: 'test-key',
  baseUrl: 'https://openrouter.test/api/v1',
  model: 'test/model',
  timeoutMs: 5000,
  maxRetries: 0,
  appName: 'E-bookFlow Test',
  siteUrl: 'http://localhost:5173',
  sleep: async () => {},
}

describe('sendPrompt', () => {
  it('sends a chat completion request and returns the text', async () => {
    let captured

    const result = await sendPrompt(
      {
        input: 'Write a chapter.',
        maxOutputTokens: 1000,
        temperature: 0.7,
        label: 'chapter',
      },
      {
        ...BASE_DEPS,
        fetchImpl: async (url, init) => {
          captured = { url, init }
          return jsonResponse(200, {
            choices: [
              { message: { content: 'Conteúdo.' }, finish_reason: 'stop' },
            ],
          })
        },
      },
    )

    assert.equal(result, 'Conteúdo.')
    assert.equal(captured.url, 'https://openrouter.test/api/v1/chat/completions')
    assert.equal(captured.init.method, 'POST')
    assert.equal(captured.init.headers.Authorization, 'Bearer test-key')
    assert.equal(captured.init.headers['X-Title'], 'E-bookFlow Test')

    const body = JSON.parse(captured.init.body)
    assert.equal(body.model, 'test/model')
    assert.equal(body.max_tokens, 1000)
    assert.equal(body.temperature, 0.7)
    assert.equal(body.messages.at(-1).content, 'Write a chapter.')
  })

  it('targets Gemini without OpenRouter headers and sets the thinking level', async () => {
    let captured

    await sendPrompt(
      {
        input: 'Escreva um capítulo.',
        maxOutputTokens: 500,
        temperature: 0.7,
      },
      {
        ...BASE_DEPS,
        apiKey: 'gemini-key',
        baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
        model: 'gemini-3.8-flash',
        reasoningEffort: 'low',
        fetchImpl: async (url, init) => {
          captured = { url, init }
          return jsonResponse(200, {
            choices: [
              { message: { content: 'Conteúdo.' }, finish_reason: 'stop' },
            ],
          })
        },
      },
    )

    assert.equal(
      captured.url,
      'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    )
    assert.equal(captured.init.headers['X-Title'], undefined)
    assert.equal(captured.init.headers['HTTP-Referer'], undefined)

    const body = JSON.parse(captured.init.body)
    assert.equal(body.model, 'gemini-3.8-flash')
    assert.equal(body.max_tokens, 500)
    assert.equal(body.reasoning_effort, 'low')
    assert.equal(body.reasoning, undefined)
  })

  it('maps Gemini invalid-key errors to AI_AUTH_FAILED', async () => {
    await assert.rejects(
      () =>
        sendPrompt(
          { input: 'x' },
          {
            ...BASE_DEPS,
            maxRetries: 3,
            fetchImpl: async () =>
              jsonResponse(400, [
                {
                  error: {
                    code: 400,
                    message: 'Please pass a valid API key',
                    status: 'INVALID_ARGUMENT',
                  },
                },
              ]),
          },
        ),
      (error) => {
        assert.equal(error.code, 'AI_AUTH_FAILED')
        assert.equal(error.retryable, false)
        return true
      },
    )
  })

  it('retries rate-limited requests and returns the next success', async () => {
    let calls = 0

    const result = await sendPrompt(
      { input: 'x' },
      {
        ...BASE_DEPS,
        maxRetries: 1,
        fetchImpl: async () => {
          calls += 1
          if (calls === 1) {
            return jsonResponse(
              429,
              { error: { message: 'rate limited' } },
              { 'retry-after': '0' },
            )
          }
          return jsonResponse(200, {
            choices: [{ message: { content: 'ok' }, finish_reason: 'stop' }],
          })
        },
      },
    )

    assert.equal(result, 'ok')
    assert.equal(calls, 2)
  })

  it('maps authentication failures without retrying', async () => {
    let calls = 0

    await assert.rejects(
      () =>
        sendPrompt(
          { input: 'x' },
          {
            ...BASE_DEPS,
            maxRetries: 3,
            fetchImpl: async () => {
              calls += 1
              return jsonResponse(401, { error: { message: 'invalid key' } })
            },
          },
        ),
      (error) => {
        assert.ok(error instanceof AIError)
        assert.equal(error.code, 'AI_AUTH_FAILED')
        return true
      },
    )

    assert.equal(calls, 1)
  })

  it('maps models excluded by privacy guardrails to AI_MODEL_UNAVAILABLE', async () => {
    await assert.rejects(
      () =>
        sendPrompt(
          { input: 'x' },
          {
            ...BASE_DEPS,
            maxRetries: 3,
            fetchImpl: async () =>
              jsonResponse(404, {
                error: {
                  message:
                    '0 endpoints out of 1 requested are available matching your guardrail restrictions and data policy.',
                },
              }),
          },
        ),
      (error) => {
        assert.equal(error.code, 'AI_MODEL_UNAVAILABLE')
        assert.equal(error.retryable, false)
        return true
      },
    )
  })

  it('maps payment required to AI_CREDITS_EXHAUSTED', async () => {
    await assert.rejects(
      () =>
        sendPrompt(
          { input: 'x' },
          {
            ...BASE_DEPS,
            fetchImpl: async () =>
              jsonResponse(402, {
                error: { message: 'Insufficient credits.' },
              }),
          },
        ),
      (error) => {
        assert.equal(error.code, 'AI_CREDITS_EXHAUSTED')
        assert.equal(error.retryable, false)
        return true
      },
    )
  })

  it('rejects an empty completion', async () => {
    await assert.rejects(
      () =>
        sendPrompt(
          { input: 'x' },
          {
            ...BASE_DEPS,
            fetchImpl: async () =>
              jsonResponse(200, {
                choices: [
                  { message: { content: '   ' }, finish_reason: 'stop' },
                ],
              }),
          },
        ),
      (error) => {
        assert.equal(error.code, 'AI_EMPTY')
        return true
      },
    )
  })

  it('rejects truncated completions', async () => {
    await assert.rejects(
      () =>
        sendPrompt(
          { input: 'x' },
          {
            ...BASE_DEPS,
            fetchImpl: async () =>
              jsonResponse(200, {
                choices: [
                  { message: { content: 'partial' }, finish_reason: 'length' },
                ],
              }),
          },
        ),
      (error) => {
        assert.equal(error.code, 'AI_INCOMPLETE')
        return true
      },
    )
  })

  it('requires an API key', async () => {
    await assert.rejects(
      () =>
        sendPrompt(
          { input: 'x' },
          { ...BASE_DEPS, provider: 'gemini', apiKey: '' },
        ),
      (error) => {
        assert.equal(error.code, 'AI_NOT_CONFIGURED')
        assert.match(error.message, /GEMINI_API_KEY/)
        return true
      },
    )
  })

  it('propagates an aborted signal without calling the provider', async () => {
    const controller = new AbortController()
    controller.abort()
    let called = false

    await assert.rejects(
      () =>
        sendPrompt(
          { input: 'x', signal: controller.signal },
          {
            ...BASE_DEPS,
            fetchImpl: async () => {
              called = true
              return jsonResponse(200, {})
            },
          },
        ),
      (error) => {
        assert.equal(error.name, 'AbortError')mpt(
          { input: 'x' },
          {
            ...BASE_DEPS,
            fetchImpl: async () =>
              jsonResponse(200, {
                choices: [
                  { message: { content: '   ' }, finish_reason: 'stop' },
                ],
              }),
          },
        ),
      (error) => {
        assert.equal(error.code, 'AI_EMPTY')
        return true
      },
    )
  })

  it('rejects truncated completions', async () => {
    await assert.rejects(
      () =>
        sendPrompt(
          { input: 'x' },
          {
            ...BASE_DEPS,
            fetchImpl: async () =>
              jsonResponse(200, {
                choices: [
                  { message: { content: 'partial' }, finish_reason: 'length' },
                ],
              }),
          },
        ),
      (error) => {
        assert.equal(error.code, 'AI_INCOMPLETE')
        return true
      },
    )
  })

  it('requires an API key', async () => {
    await assert.rejects(
      () =>
        sendPrompt(
          { input: 'x' },
          { ...BASE_DEPS, provider: 'gemini', apiKey: '' },
        ),
      (error) => {
        assert.equal(error.code, 'AI_NOT_CONFIGURED')
        assert.match(error.message, /GEMINI_API_KEY/)
        return true
      },
    )
  })

  it('propagates an aborted signal without calling the provider', async () => {
    const controller = new AbortController()
    controller.abort()
    let called = false

    await assert.rejects(
      () =>
        sendPrompt(
          { input: 'x', signal: controller.signal },
          {
            ...BASE_DEPS,
            fetchImpl: async () => {
              called = true
              return jsonResponse(200, {})
            },
          },
        ),
      (error) => {
        assert.equal(error.name, 'AbortError')
        return true
      },
    )

    assert.equal(called, false)
  })

  it('maps timeouts to AI_TIMEOUT', async () => {
    const fetchImpl = (_url, init) =>
      new Promise((_resolve, reject) => {
        init.signal.addEventListener('abort', () => {
          const error = new Error('aborted')
          error.name = 'AbortError'
          reject(error)
        })
      })

    await assert.rejects(
      () =>
        sendPrompt(
          { input: 'x' },
          { ...BASE_DEPS, timeoutMs: 10, fetchImpl },
        ),
      (error) => {
        assert.equal(error.code, 'AI_TIMEOUT')
        return true
      },
    )
  })

  it('maps network failures to AI_PROVIDER_ERROR', async () => {
    await assert.rejects(
      () =>
        sendPrompt(
          { input: 'x' },
          {
            ...BASE_DEPS,
            fetchImpl: async () => {
              throw new TypeError('fetch failed')
            },
          },
        ),
      (error) => {
        assert.equal(error.code, 'AI_PROVIDER_ERROR')
        return true
      },
    )
  })
})

describe('isAbortError', () => {
  it('recognizes abort errors from the platform and the app', () => {
    assert.equal(isAbortError({ name: 'AbortError' }), true)
    assert.equal(isAbortError({ code: 'ABORTED' }), true)
    assert.equal(isAbortError(new Error('nope')), false)
    assert.equal(isAbortError(null), false)
  })
})
