import assert from 'node:assert/strict'
import { afterEach, beforeEach, describe, it } from 'node:test'
import {
  deleteEbook,
  getEbook,
  listEbooks,
  saveGeneratedEbook,
  updateEbook,
} from './libraryStore.js'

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

const RECORD = {
  id: '64b000000000000000000002',
  title: 'Foco em ação',
  prompt: 'Um guia prático sobre foco.',
  status: 'ready',
  createdAt: '2026-01-02T10:00:00.000Z',
  generatedAt: '2026-01-02T10:00:00.000Z',
  settings: {
    style: 'professional',
    theme: 'modern',
    language: 'pt-BR',
    chapters: 5,
  },
}

beforeEach(() => stubStorage())

afterEach(() => {
  globalThis.fetch = originalFetch
})

describe('listEbooks', () => {
  it('fetches the library and maps records to the view shape', async () => {
    let request

    globalThis.fetch = async (url, options) => {
      request = { url, options }
      return jsonResponse({ success: true, ebooks: [RECORD] })
    }

    const ebooks = await listEbooks()

    assert.match(request.url, /\/ebooks$/)
    assert.equal(request.options.method, 'GET')
    assert.equal(request.options.headers.Authorization, 'Bearer test-token')
    assert.equal(ebooks.length, 1)
    assert.equal(ebooks[0].id, RECORD.id)
    assert.equal(ebooks[0].title, RECORD.title)
    assert.equal(ebooks[0].category, 'Moderno')
    assert.equal(ebooks[0].variant, 'grid')
    assert.equal(ebooks[0].theme.accent, '#6D4AFF')
    assert.deepEqual(ebooks[0].settings, RECORD.settings)
    assert.equal(ebooks[0].html, undefined)
  })
})

describe('getEbook', () => {
  it('fetches a single e-book with its HTML', async () => {
    let request

    globalThis.fetch = async (url, options) => {
      request = { url, options }
      return jsonResponse({
        success: true,
        ebook: { ...RECORD, html: '<html>conteúdo</html>' },
      })
    }

    const ebook = await getEbook(RECORD.id)

    assert.match(request.url, new RegExp(`/ebooks/${RECORD.id}$`))
    assert.equal(request.options.method, 'GET')
    assert.equal(ebook.html, '<html>conteúdo</html>')
  })
})

describe('saveGeneratedEbook', () => {
  it('posts the generated e-book and returns the saved record', async () => {
    let request

    globalThis.fetch = async (url, options) => {
      request = { url, options }
      return jsonResponse(
        {
          success: true,
          ebook: {
            ...RECORD,
            html: '<html>conteúdo</html>',
          },
        },
        201,
      )
    }

    const saved = await saveGeneratedEbook({
      prompt: 'Um guia prático sobre foco.',
      title: 'Foco em ação',
      style: 'professional',
      theme: 'modern',
      language: 'pt-BR',
      chapters: 5,
      html: '<html>conteúdo</html>',
    })

    assert.match(request.url, /\/ebooks$/)
    assert.equal(request.options.method, 'POST')
    assert.equal(request.options.headers.Authorization, 'Bearer test-token')
    assert.deepEqual(JSON.parse(request.options.body), {
      title: 'Foco em ação',
      prompt: 'Um guia prático sobre foco.',
      html: '<html>conteúdo</html>',
      settings: {
        style: 'professional',
        theme: 'modern',
        language: 'pt-BR',
        chapters: 5,
      },
    })
    assert.equal(saved.id, RECORD.id)
    assert.equal(saved.html, '<html>conteúdo</html>')
  })
})

describe('deleteEbook', () => {
  it('deletes the e-book through the API', async () => {
    let request

    globalThis.fetch = async (url, options) => {
      request = { url, options }
      return jsonResponse({ success: true, id: RECORD.id })
    }

    await deleteEbook(RECORD.id)

    assert.match(request.url, new RegExp(`/ebooks/${RECORD.id}$`))
    assert.equal(request.options.method, 'DELETE')
    assert.equal(request.options.headers.Authorization, 'Bearer test-token')
  })
})

describe('updateEbook', () => {
  it('patches the title and html and returns the updated view', async () => {
    let request

    globalThis.fetch = async (url, options) => {
      request = { url, options }
      return jsonResponse({
        success: true,
        ebook: {
          ...RECORD,
          title: 'Foco em ação — 2ª edição',
          html: '<html>atualizado</html>',
        },
      })
    }

    const updated = await updateEbook(RECORD.id, {
      title: '  Foco em ação — 2ª edição  ',
      html: '<html>atualizado</html>',
    })

    assert.match(request.url, new RegExp(`/ebooks/${RECORD.id}$`))
    assert.equal(request.options.method, 'PATCH')
    assert.equal(request.options.headers.Authorization, 'Bearer test-token')
    assert.deepEqual(JSON.parse(request.options.body), {
      title: 'Foco em ação — 2ª edição',
      html: '<html>atualizado</html>',
    })
    assert.equal(updated.title, 'Foco em ação — 2ª edição')
    assert.equal(updated.html, '<html>atualizado</html>')
    assert.equal(updated.settings.chapters, 5)
  })

  it('accepts partial updates without touching other fields', async () => {
    let request

    globalThis.fetch = async (url, options) => {
      request = { url, options }
      return jsonResponse({ success: true, ebook: RECORD })
    }

    await updateEbook(RECORD.id, { title: 'Novo título' })

    assert.deepEqual(JSON.parse(request.options.body), { title: 'Novo título' })
  })

  it('rejects when there is nothing to save', async () => {
    let called = false

    globalThis.fetch = async () => {
      called = true
      return jsonResponse({ success: true })
    }

    await assert.rejects(() => updateEbook(RECORD.id, {}), (error) => {
      assert.equal(error.code, 'EMPTY_UPDATE')
      return true
    })
    await assert.rejects(() => updateEbook(RECORD.id, { html: 42 }), (error) => {
      assert.equal(error.code, 'EMPTY_UPDATE')
      return true
    })
    assert.equal(called, false)
  })
})

describe('library errors', () => {
  it('reports a database outage in PT-BR', async () => {
    globalThis.fetch = async () =>
      jsonResponse(
        {
          success: false,
          code: 'DATABASE_UNAVAILABLE',
          msg: 'Database connection is not available.',
        },
        503,
      )

    await assert.rejects(() => listEbooks(), (error) => {
      assert.equal(error.code, 'DATABASE_UNAVAILABLE')
      assert.match(error.message, /temporariamente indisponível/i)
      return true
    })
  })

  it('rejects with a friendly message when the session expired', async () => {
    globalThis.fetch = async () =>
      jsonResponse(
        { success: false, code: 'AUTH_REQUIRED', msg: 'Authentication required.' },
        401,
      )

    await assert.rejects(() => listEbooks(), (error) => {
      assert.equal(error.code, 'AUTH_REQUIRED')
      assert.match(error.message, /sessão expirou/i)
      return true
    })
  })

  it('rejects with a friendly message when the e-book is missing', async () => {
    globalThis.fetch = async () =>
      jsonResponse({ success: false, code: 'NOT_FOUND' }, 404)

    await assert.rejects(() => getEbook(RECORD.id), /não foi encontrado/i)
  })

  it('requires a session token before calling the API', async () => {
    stubStorage(null)
    let called = false

    globalThis.fetch = async () => {
      called = true
      return jsonResponse({ success: true, ebooks: [] })
    }

    await assert.rejects(() => listEbooks(), (error) => {
      assert.equal(error.code, 'AUTH_REQUIRED')
      return true
    })
    assert.equal(called, false)
  })
})
