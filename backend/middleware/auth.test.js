const assert = require('node:assert/strict')
const { describe, it } = require('node:test')
const jwt = require('jsonwebtoken')
const { createAuthMiddleware } = require('./auth')

const SECRET = 'test-secret'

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

function requestWith(authorization) {
  return authorization === undefined ? { headers: {} } : { headers: { authorization } }
}

function run(middleware, req) {
  const res = mockRes()
  let nextCalled = false

  middleware(req, res, () => {
    nextCalled = true
  })

  return { res, nextCalled }
}

describe('createAuthMiddleware', () => {
  const authenticate = createAuthMiddleware({ secret: SECRET })

  it('attaches the decoded user and calls next for a valid token', () => {
    const token = jwt.sign(
      { id: 'user-1', name: 'Ana', email: 'ana@example.com' },
      SECRET,
    )
    const req = requestWith(`Bearer ${token}`)

    const { res, nextCalled } = run(authenticate, req)

    assert.equal(nextCalled, true)
    assert.equal(res.body, undefined)
    assert.deepEqual(req.user, {
      id: 'user-1',
      name: 'Ana',
      email: 'ana@example.com',
    })
  })

  it('rejects a missing authorization header', () => {
    const { res, nextCalled } = run(authenticate, requestWith())

    assert.equal(nextCalled, false)
    assert.equal(res.statusCode, 401)
    assert.equal(res.body.code, 'AUTH_REQUIRED')
  })

  it('rejects a malformed authorization header', () => {
    const { res, nextCalled } = run(authenticate, requestWith('Token abc'))

    assert.equal(nextCalled, false)
    assert.equal(res.statusCode, 401)
    assert.equal(res.body.code, 'AUTH_REQUIRED')
  })

  it('rejects an invalid token', () => {
    const { res, nextCalled } = run(authenticate, requestWith('Bearer nope'))

    assert.equal(nextCalled, false)
    assert.equal(res.statusCode, 401)
    assert.equal(res.body.code, 'AUTH_INVALID')
  })

  it('rejects an expired token', () => {
    const token = jwt.sign({ id: 'user-1' }, SECRET, { expiresIn: -1 })
    const { res, nextCalled } = run(authenticate, requestWith(`Bearer ${token}`))

    assert.equal(nextCalled, false)
    assert.equal(res.statusCode, 401)
    assert.equal(res.body.code, 'AUTH_INVALID')
  })

  it('fails closed when the secret is missing', () => {
    const middleware = createAuthMiddleware({ secret: '' })
    const token = jwt.sign({ id: 'user-1' }, SECRET)
    const { res, nextCalled } = run(middleware, requestWith(`Bearer ${token}`))

    assert.equal(nextCalled, false)
    assert.equal(res.statusCode, 500)
    assert.equal(res.body.code, 'AUTH_NOT_CONFIGURED')
  })

  it('requires an id in the payload', () => {
    const token = jwt.sign({ email: 'ana@example.com' }, SECRET)
    const { res, nextCalled } = run(authenticate, requestWith(`Bearer ${token}`))

    assert.equal(nextCalled, false)
    assert.equal(res.statusCode, 401)
    assert.equal(res.body.code, 'AUTH_INVALID')
  })
})
