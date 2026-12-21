import assert from 'node:assert/strict'
import { afterEach, beforeEach, describe, it } from 'node:test'
import { changePassword, deleteAccount, updateProfile, UserApiError } from './userApi.js'

const originalFetch = globalThis.fetch

function stubStorage(token = 'test-token') {
  globalThis.localStorage = {
    getItem: (key) => (key === 'token' ? token : null),
    setItem: () => {},
    removeItem: () => {},
  }
}

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

beforeEach(() => {
  stubStorage()
})

afterEach(() => {
  globalThis.fetch = originalFetch
})

describe('updateProfile', () => {
  it('patches the name and returns the updated user', async () => {
    let request

    globalThis.fetch = async (url, options) => {
      request = { url, options }
      return jsonResponse({
        success: true,
        user: { id: 'user-1', name: 'Ana Lima', email: 'ana@example.com' },
      })
    }

    const user = await updateProfile({ name: 'Ana Lima' })

    assert.match(request.url, /\/users\/me$/)
    assert.equal(request.options.method, 'PATCH')
    assert.equal(request.options.headers.Authorization, 'Bearer test-token')
    assert.equal(request.options.headers['Content-Type'], 'application/json')
    assert.deepEqual(JSON.parse(request.options.body), { name: 'Ana Lima' })
    assert.equal(user.name, 'Ana Lima')
    assert.equal(user.email, 'ana@example.com')
  })

  it('exposes validation fields and a PT-BR message', async () => {
    globalThis.fetch = async () =>
      jsonResponse(
        {
          success: false,
          code: 'INVALID_INPUT',
          msg: 'Invalid user data.',
          fields: ['name'],
        },
        400,
      )

    await assert.rejects(() => updateProfile({ name: 'A' }), (error) => {
      assert.ok(error instanceof UserApiError)
      assert.equal(error.code, 'INVALID_INPUT')
      assert.deepEqual(error.fields, ['name'])
      assert.match(error.message, /Confira os dados/i)
      return true
    })
  })
})

describe('changePassword', () => {
  it('sends current and new password to the API', async () => {
    let request

    globalThis.fetch = async (url, options) => {
      request = { url, options }
      return jsonResponse({ success: true, msg: 'Password updated successfully.' })
    }

    const result = await changePassword({
      currentPassword: 'old-secret',
      newPassword: 'new-secret-1',
    })

    assert.match(request.url, /\/users\/me\/password$/)
    assert.equal(request.options.method, 'PATCH')
    assert.equal(request.options.headers.Authorization, 'Bearer test-token')
    assert.deepEqual(JSON.parse(request.options.body), {
      currentPassword: 'old-secret',
      newPassword: 'new-secret-1',
    })
    assert.equal(result.success, true)
  })

  it('maps an incorrect current password', async () => {
    globalThis.fetch = async () =>
      jsonResponse(
        { success: false, code: 'INVALID_PASSWORD', msg: 'Wrong password.' },
        400,
      )

    await assert.rejects(
      () =>
        changePassword({
          currentPassword: 'wrong',
          newPassword: 'new-secret-1',
        }),
      (error) => {
        assert.equal(error.code, 'INVALID_PASSWORD')
        assert.match(error.message, /senha atual está incorreta/i)
        return true
      },
    )
  })

  it('reports network failures with a friendly message', async () => {
    globalThis.fetch = async () => {
      throw new TypeError('fetch failed')
    }

    await assert.rejects(() => updateProfile({ name: 'Ana' }), (error) => {
      assert.equal(error.code, 'NETWORK_ERROR')
      assert.match(error.message, /conectar ao servidor/i)
      return true
    })
  })

  it('maps a database outage response', async () => {
    globalThis.fetch = async () =>
      jsonResponse(
        {
          success: false,
          code: 'DATABASE_UNAVAILABLE',
          msg: 'Database connection is not available.',
        },
        503,
      )

    await assert.rejects(() => updateProfile({ name: 'Ana' }), (error) => {
      assert.equal(error.code, 'DATABASE_UNAVAILABLE')
      assert.match(error.message, /temporariamente indisponível/i)
      return true
    })
  })

  it('requires a session token before calling the API', async () => {
    stubStorage(null)
    let called = false

    globalThis.fetch = async () => {
      called = true
      return jsonResponse({ success: true })
    }

    await assert.rejects(() => updateProfile({ name: 'Ana' }), (error) => {
      assert.equal(error.code, 'AUTH_REQUIRED')
      return true
    })
    assert.equal(called, false)
  })
})

describe('deleteAccount', () => {
  it('sends the password to DELETE /users/me', async () => {
    let request

    globalThis.fetch = async (url, options) => {
      request = { url, options }
      return jsonResponse({ success: true, msg: 'Account deleted successfully.' })
    }

    const result = await deleteAccount({ password: 'my-secret-1' })

    assert.match(request.url, /\/users\/me$/)
    assert.equal(request.options.method, 'DELETE')
    assert.equal(request.options.headers.Authorization, 'Bearer test-token')
    assert.equal(request.options.headers['Content-Type'], 'application/json')
    assert.deepEqual(JSON.parse(request.options.body), { password: 'my-secret-1' })
    assert.equal(result.success, true)
  })

  it('maps an incorrect password', async () => {
    globalThis.fetch = async () =>
      jsonResponse(
        { success: false, code: 'INVALID_PASSWORD', msg: 'Password is incorrect.' },
        400,
      )

    await assert.rejects(() => deleteAccount({ password: 'wrong' }), (error) => {
      assert.equal(error.code, 'INVALID_PASSWORD')
      assert.match(error.message, /senha atual está incorreta/i)
      return true
    })
  })

  it('explains rate limiting in PT-BR', async () => {
    globalThis.fetch = async () =>
      jsonResponse(
        { success: false, code: 'RATE_LIMITED', msg: 'Too many attempts.' },
        429,
      )

    await assert.rejects(() => deleteAccount({ password: 'my-secret-1' }), (error) => {
      assert.equal(error.code, 'RATE_LIMITED')
      assert.match(error.message, /muitas tentativas/i)
      return true
    })
  })
})
