const assert = require('node:assert/strict')
const { describe, it } = require('node:test')
const { createRateLimiter } = require('./rateLimit')

function mockRes() {
  return {
    statusCode: 200,
    body: undefined,
    headers: {},
    status(code) {
      this.statusCode = code
      return this
    },
    json(body) {
      this.body = body
      return this
    },
    setHeader(name, value) {
      this.headers[name] = value
    },
  }
}

function run(middleware, req) {
  const res = mockRes()
  let nextCalled = false

  middleware(req, res, () => {
    nextCalled = true
  })

  return { res, nextCalled }
}

function userRequest(id = 'user-1') {
  return { user: { id }, ip: '127.0.0.1' }
}

describe('createRateLimiter', () => {
  it('allows requests up to the limit and blocks the next', () => {
    const now = 1000
    const middleware = createRateLimiter({
      windowMs: 60000,
      max: 2,
      now: () => now,
    })

    assert.equal(run(middleware, userRequest()).nextCalled, true)
    assert.equal(run(middleware, userRequest()).nextCalled, true)

    const blocked = run(middleware, userRequest())

    assert.equal(blocked.nextCalled, false)
    assert.equal(blocked.res.statusCode, 429)
    assert.equal(blocked.res.body.code, 'RATE_LIMITED')
    assert.equal(blocked.res.body.retryAfter, 60)
    assert.equal(blocked.res.headers['Retry-After'], '60')
  })

  it('exposes the remaining quota in the response headers', () => {
    const middleware = createRateLimiter({
      windowMs: 60000,
      max: 3,
      now: () => 1000,
    })

    const first = run(middleware, userRequest('u1'))

    assert.equal(first.res.headers['RateLimit-Limit'], '3')
    assert.equal(first.res.headers['RateLimit-Remaining'], '2')
    assert.equal(first.res.headers['RateLimit-Reset'], '60')
  })

  it('resets the quota after the window elapses', () => {
    let now = 1000
    const middleware = createRateLimiter({
      windowMs: 60000,
      max: 1,
      now: () => now,
    })

    assert.equal(run(middleware, userRequest()).nextCalled, true)
    assert.equal(run(middleware, userRequest()).nextCalled, false)

    now += 60000

    assert.equal(run(middleware, userRequest()).nextCalled, true)
  })

  it('isolates quotas per user', () => {
    const middleware = createRateLimiter({
      windowMs: 60000,
      max: 1,
      now: () => 1000,
    })

    assert.equal(run(middleware, userRequest('u1')).nextCalled, true)
    assert.equal(run(middleware, userRequest('u2')).nextCalled, true)
    assert.equal(run(middleware, userRequest('u1')).nextCalled, false)
  })

  it('falls back to the IP address when there is no user', () => {
    const middleware = createRateLimiter({
      windowMs: 60000,
      max: 1,
      now: () => 1000,
    })
    const req = { ip: '10.0.0.1' }

    assert.equal(run(middleware, req).nextCalled, true)
    assert.equal(run(middleware, req).nextCalled, false)
  })
})
