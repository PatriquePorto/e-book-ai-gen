const assert = require('node:assert/strict')
const { after, before, beforeEach, describe, it } = require('node:test')
const express = require('express')
const bcrypt = require('bcryptjs')
const { createUsersRouter } = require('./users')

const USER_ID = '64b000000000000000000001'

const state = {
  calls: [],
  user: null,
  passwordRecord: null,
  ebookCalls: [],
}

const repository = {
  async findById(userId) {
    state.calls.push({ op: 'findById', userId })
    return state.user
  },
  async findPasswordById(userId) {
    state.calls.push({ op: 'findPasswordById', userId })
    return state.passwordRecord
  },
  async updateNameById(userId, name) {
    state.calls.push({ op: 'updateName', userId, name })
    return state.user ? { ...state.user, name } : null
  },
  async updatePasswordById(userId, password) {
    state.calls.push({ op: 'updatePassword', userId, password })
    return state.user
  },
  async deleteById(userId) {
    state.calls.push({ op: 'deleteById', userId })
    return state.user
  },
}

const ebooksRepository = {
  async deleteByUser(userId) {
    state.ebookCalls.push({ op: 'deleteByUser', userId })
    return { deletedCount: 2 }
  },
}

const authenticate = (req, _res, next) => {
  req.user = { id: USER_ID, name: 'Ana Lima', email: 'ana@example.com' }
  next()
}

const app = express()
app.use(express.json())
app.use('/users', createUsersRouter({ repository, ebooksRepository, authenticate }))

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

beforeEach(() => {
  state.calls = []
  state.ebookCalls = []
  state.user = { _id: USER_ID, name: 'Ana Lima', email: 'ana@example.com' }
  state.passwordRecord = {
    _id: USER_ID,
    password: bcrypt.hashSync('old-password', 10),
  }
})

async function request(path, options) {
  const response = await fetch(`${baseUrl}${path}`, options)
  const body = await response.json()
  return { response, body }
}

describe('PATCH /users/me', () => {
  it('updates the authenticated user name', async () => {
    const { response, body } = await request('/users/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: '  Ana Souza  ' }),
    })

    assert.equal(response.status, 200)
    assert.equal(body.success, true)
    assert.equal(body.user.name, 'Ana Souza')
    assert.equal(body.user.email, 'ana@example.com')
    assert.equal(body.user.password, undefined)
    assert.deepEqual(state.calls, [
      { op: 'updateName', userId: USER_ID, name: 'Ana Souza' },
    ])
  })

  it('rejects an invalid name', async () => {
    const { response, body } = await request('/users/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'A' }),
    })

    assert.equal(response.status, 400)
    assert.equal(body.code, 'INVALID_INPUT')
    assert.deepEqual(body.fields, ['name'])
    assert.equal(state.calls.length, 0)
  })

  it('returns 404 when the user no longer exists', async () => {
    state.user = null

    const { response, body } = await request('/users/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Ana Souza' }),
    })

    assert.equal(response.status, 404)
    assert.equal(body.code, 'USER_NOT_FOUND')
  })
})

describe('PATCH /users/me/password', () => {
  it('changes the password after verifying the current one', async () => {
    const { response, body } = await request('/users/me/password', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        currentPassword: 'old-password',
        newPassword: 'new-password-123',
      }),
    })

    assert.equal(response.status, 200)
    assert.equal(body.success, true)
    assert.equal(state.calls[1].op, 'updatePassword')
    assert.notEqual(state.calls[1].password, 'new-password-123')
    assert.equal(
      bcrypt.compareSync('new-password-123', state.calls[1].password),
      true,
    )
  })

  it('rejects a wrong current password without saving', async () => {
    const { response, body } = await request('/users/me/password', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        currentPassword: 'wrong-password',
        newPassword: 'new-password-123',
      }),
    })

    assert.equal(response.status, 400)
    assert.equal(body.code, 'INVALID_PASSWORD')
    assert.equal(
      state.calls.some((call) => call.op === 'updatePassword'),
      false,
    )
  })

  it('rejects a short new password', async () => {
    const { response, body } = await request('/users/me/password', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        currentPassword: 'old-password',
        newPassword: 'short',
      }),
    })

    assert.equal(response.status, 400)
    assert.equal(body.code, 'INVALID_INPUT')
    assert.deepEqual(body.fields, ['newPassword'])
    assert.equal(state.calls.length, 0)
  })
})

describe('DELETE /users/me', () => {
  it('deletes the owned e-books and the account after verifying the password', async () => {
    const { response, body } = await request('/users/me', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'old-password' }),
    })

    assert.equal(response.status, 200)
    assert.equal(body.success, true)
    assert.deepEqual(state.ebookCalls, [{ op: 'deleteByUser', userId: USER_ID }])
    assert.deepEqual(state.calls, [
      { op: 'findPasswordById', userId: USER_ID },
      { op: 'deleteById', userId: USER_ID },
    ])
  })

  it('rejects a wrong password without deleting anything', async () => {
    const { response, body } = await request('/users/me', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'wrong-password' }),
    })

    assert.equal(response.status, 400)
    assert.equal(body.code, 'INVALID_PASSWORD')
    assert.equal(state.ebookCalls.length, 0)
    assert.equal(
      state.calls.some((call) => call.op === 'deleteById'),
      false,
    )
  })

  it('requires a password', async () => {
    const { response, body } = await request('/users/me', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    })

    assert.equal(response.status, 400)
    assert.equal(body.code, 'INVALID_INPUT')
    assert.deepEqual(body.fields, ['password'])
    assert.equal(state.calls.length, 0)
    assert.equal(state.ebookCalls.length, 0)
  })

  it('returns 404 when the user no longer exists', async () => {
    state.passwordRecord = null

    const { response, body } = await request('/users/me', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'old-password' }),
    })

    assert.equal(response.status, 404)
    assert.equal(body.code, 'USER_NOT_FOUND')
    assert.equal(state.ebookCalls.length, 0)
  })
})
