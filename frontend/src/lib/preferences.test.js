import assert from 'node:assert/strict'
import { beforeEach, describe, it } from 'node:test'
import {
  defaultPreferences,
  getPreferences,
  resetPreferences,
  sanitizePreferences,
  savePreferences,
} from './preferences.js'

function stubStorage(initial = {}) {
  const store = new Map(Object.entries(initial))
  const original = { getItem: null, setItem: null, removeItem: null }

  globalThis.localStorage = {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key),
  }

  return { store, original }
}

beforeEach(() => {
  stubStorage()
})

describe('sanitizePreferences', () => {
  it('keeps valid values and falls back for invalid ones', () => {
    const result = sanitizePreferences({
      theme: 'noir',
      style: 'educational',
      language: 'es',
      chapters: 12,
      readerSize: 'lg',
    })

    assert.deepEqual(result, {
      theme: 'noir',
      style: 'educational',
      language: 'es',
      chapters: 12,
      readerSize: 'lg',
    })

    assert.deepEqual(
      sanitizePreferences({ theme: '', chapters: 99, readerSize: 'xl' }),
      defaultPreferences,
    )
    assert.equal(sanitizePreferences({ chapters: '8' }).chapters, 8)
    assert.equal(sanitizePreferences({ chapters: 0 }).chapters, 8)
    assert.equal(sanitizePreferences({ chapters: 21 }).chapters, 8)
    assert.equal(sanitizePreferences({ chapters: 'abc' }).chapters, 8)
  })
})

describe('preferences persistence', () => {
  it('returns defaults when storage is empty or corrupted', () => {
    assert.deepEqual(getPreferences(), defaultPreferences)

    globalThis.localStorage.setItem('ebookflow:preferences', '{nope')
    assert.deepEqual(getPreferences(), defaultPreferences)
  })

  it('saves partial updates while keeping previous choices', () => {
    savePreferences({ theme: 'atlas', chapters: 10 })
    const result = savePreferences({ style: 'storytelling', readerSize: 'sm' })

    assert.deepEqual(result, {
      theme: 'atlas',
      style: 'storytelling',
      language: 'pt-BR',
      chapters: 10,
      readerSize: 'sm',
    })
    assert.deepEqual(getPreferences(), result)
  })

  it('resets everything back to the defaults', () => {
    savePreferences({ theme: 'folha', chapters: 16 })
    const result = resetPreferences()

    assert.deepEqual(result, defaultPreferences)
    assert.deepEqual(getPreferences(), defaultPreferences)
  })

  it('does not throw when storage is unavailable', () => {
    globalThis.localStorage = {
      getItem: () => {
        throw new Error('blocked')
      },
      setItem: () => {
        throw new Error('blocked')
      },
      removeItem: () => {
        throw new Error('blocked')
      },
    }

    assert.deepEqual(getPreferences(), defaultPreferences)
    assert.deepEqual(savePreferences({ theme: 'noir' }), {
      ...defaultPreferences,
      theme: 'noir',
    })
    assert.deepEqual(resetPreferences(), defaultPreferences)
  })
})
