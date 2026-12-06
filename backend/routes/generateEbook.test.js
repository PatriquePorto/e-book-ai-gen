process.env.GENERATION_RATE_LIMIT_MAX = '2'
process.env.GENERATION_RATE_LIMIT_WINDOW_MS = '60000'

const assert = require('node:assert/strict')
const { after, before, describe, it } = require('node:test')
const jwt = require('jsonwebtoken')
const app = require('../app')

let server
let baseUrl

before(async () => {
  server = app.listen(0)
  await new Promise((resolve, reject) => {
    server.once('listening', resolve)
    server.once('error', reject)
  })
  baseUrl = `http://127.0.0.1:${server.address().port}`
})

after(() => new Promise((resolve) => server.close(resolve)))

function postGenerate(body, authorization) {
  return fetch(`${baseUrl}/generateEbook`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(authorization ? { Authorization: authorization } : {}),
    },
    body: JSON.stringify(body),
  })
}

describe('POST /generateEbook', () => {
  it('rejects requests without a token', async () => {
    const response = await postGenerate({})

    assert.equal(response.status, 401)
    const body = await response.json()
    assert.equal(body.success, false)
    assert.equal(body.code, 'AUTH_REQUIRED')
  })

  it('rejects requests with an invalid token', async () => {
    const response = await postGenerate({}, 'Bearer not-a-token')

    assert.equal(response.status, 401)
    const body = await response.json()
    assert.equal(body.code, 'AUTH_INVALID')
  })

  it('applies the rate limit to authenticated users', async () => {
    const token = jwt.sign({ id: 'route-test-user' }, process.env.JWT_SECRET)
    const authorization = `Bearer ${token}`

    const first = await postGenerate({}, authorization)
    assert.equal(first.status, 400)
    assert.equal((await first.json()).code, 'INVALID_INPUT')

    const second = await postGenerate({}, authorization)
    assert.equal(second.status, 400)

    const third = await postGenerate({}, authorization)
    assert.equal(third.status, 429)
    assert.equal((await third.json()).code, 'RATE_LIMITED')
  })
})
