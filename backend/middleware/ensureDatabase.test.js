const assert = require('node:assert/strict')
const { describe, it } = require('node:test')
const { createEnsureDatabase } = require('./ensureDatabase')

function createRes() {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      res.statusCode = code
      return res
    },
    json(body) {
      res.body = body
      return res
    },
  }
  return res
}

describe('createEnsureDatabase', () => {
  it('skips connecting when the database is already connected', async () => {
    let connects = 0
    let nextCalls = 0
    const middleware = createEnsureDatabase({
      connectDb: async () => {
        connects += 1
      },
      isConnected: () => true,
    })

    await middleware({}, createRes(), () => {
      nextCalls += 1
    })

    assert.equal(connects, 0)
    assert.equal(nextCalls, 1)
  })

  it('shares a single pending connection between concurrent requests', async () => {
    let connects = 0
    let release
    const gate = new Promise((resolve) => {
      release = resolve
    })
    let nextCalls = 0
    const middleware = createEnsureDatabase({
      connectDb: async () => {
        connects += 1
        await gate
      },
      isConnected: () => false,
    })

    const first = middleware({}, createRes(), () => {
      nextCalls += 1
    })
    const second = middleware({}, createRes(), () => {
      nextCalls += 1
    })

    release()
    await Promise.all([first, second])

    assert.equal(connects, 1)
    assert.equal(nextCalls, 2)
  })

  it('returns 503 on connection failure and retries on the next request', async () => {
    let attempts = 0
    const errors = []
    let nextCalls = 0
    const middleware = createEnsureDatabase({
      connectDb: async () => {
        attempts += 1
        if (attempts === 1) throw new Error('Atlas unavailable')
      },
      isConnected: () => false,
      onError: (error) => errors.push(error.message),
    })

    const failedRes = createRes()
    await middleware({}, failedRes, () => {
      nextCalls += 1
    })

    assert.equal(failedRes.statusCode, 503)
    assert.equal(failedRes.body.code, 'DATABASE_UNAVAILABLE')
    assert.deepEqual(errors, ['Atlas unavailable'])
    assert.equal(nextCalls, 0)

    const retryRes = createRes()
    await middleware({}, retryRes, () => {
      nextCalls += 1
    })

    assert.equal(attempts, 2)
    assert.equal(nextCalls, 1)
  })
})
