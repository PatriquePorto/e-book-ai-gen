import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  passwordStrength,
  validateLogin,
  validateSignUp,
} from './validation.js'

describe('validateLogin', () => {
  it('requires an email and a password', () => {
    assert.deepEqual(validateLogin({ email: '', password: '' }), {
      email: 'Informe seu e-mail.',
      password: 'Informe sua senha.',
    })
  })

  it('rejects a malformed email', () => {
    assert.deepEqual(
      validateLogin({ email: 'not-an-email', password: 'secret' }),
      { email: 'Esse e-mail não parece válido.' },
    )
  })

  it('accepts valid credentials', () => {
    assert.deepEqual(
      validateLogin({ email: 'voce@exemplo.com', password: 'secret' }),
      {},
    )
  })

  it('ignores surrounding whitespace around the email', () => {
    assert.deepEqual(
      validateLogin({ email: '  voce@exemplo.com  ', password: 'secret' }),
      {},
    )
  })
})

describe('validateSignUp', () => {
  it('requires a full name, email and password', () => {
    assert.deepEqual(
      validateSignUp({ fullName: '', email: '', password: '' }),
      {
        fullName: 'Informe seu nome completo.',
        email: 'Informe seu e-mail.',
        password: 'Crie uma senha.',
      },
    )
  })

  it('requires a name with at least two characters', () => {
    assert.deepEqual(
      validateSignUp({
        fullName: ' A ',
        email: 'voce@exemplo.com',
        password: '12345678',
      }),
      { fullName: 'Use pelo menos 2 caracteres.' },
    )
  })

  it('rejects a password shorter than eight characters', () => {
    assert.deepEqual(
      validateSignUp({
        fullName: 'Ana Silva',
        email: 'ana@exemplo.com',
        password: '1234567',
      }),
      { password: 'Use pelo menos 8 caracteres.' },
    )
  })

  it('accepts a valid sign up', () => {
    assert.deepEqual(
      validateSignUp({
        fullName: 'Ana Silva',
        email: 'ana@exemplo.com',
        password: '12345678',
      }),
      {},
    )
  })
})

describe('passwordStrength', () => {
  it('returns an empty score for an empty password', () => {
    assert.deepEqual(passwordStrength(''), { score: 0, label: '' })
  })

  it('scores a short password as weak', () => {
    assert.deepEqual(passwordStrength('abc'), { score: 1, label: 'Fraca' })
  })

  it('scores a long mixed password as strong', () => {
    assert.deepEqual(passwordStrength('Abcdefgh123!'), {
      score: 4,
      label: 'Forte',
    })
  })
})
