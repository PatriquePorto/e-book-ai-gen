const assert = require('node:assert/strict')
const { after, before, beforeEach, describe, it } = require('node:test')
const express = require('express')
const { createEbooksRouter } = require('./ebooks')

const USER_ID = '64b000000000000000000001'
const EBOOK_ID = '64b000000000000000000002'

const state = {
  calls: [],
  list: [],
  found: null,
  updated: null,
  deleted: null,
}

const repository = {
  async listByUser(userId) {
    state.calls.push({ op: 'list', userId })
    return state.list
  },
  async createForUser(userId, data) {
    state.calls.push({ op: 'create', userId, data })
    return {
      _id: EBOOK_ID,
      ...data,
      user: userId,
      status: 'ready',
      createdAt: new Date('2026-01-02T10:00:00.000Z'),
      generatedAt: new Date('2026-01-02T10:00:00.000Z'),
    }
  },
  async findByIdForUser(userId, id) {
    state.calls.push({ op: 'find', userId, id })
    return state.found
  },
  async updateByIdForUser(userId, id, data) {
    state.calls.push({ op: 'update', userId, id, data })
    return state.updated
  },
  async deleteByIdForUser(userId, id) {
    state.calls.push({ op: 'delete', userId, id })
    return state.deleted
  },
}

const authenticate = (req, _res, next) => {
  req.user = { id: USER_ID }
  next()
}

const app = express()
app.use(express.json({ limit: '5mb' }))
app.use('/ebooks', createEbooksRouter({ repository, authenticate }))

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
  state.list = []
  state.found = null
  state.updated = null
  state.deleted = null
})

async function request(path, options) {
  const response = await fetch(`${baseUrl}${path}`, options)
  const body = await response.json()
  return { response, body }
}

function validPayload() {
  return {
    title: 'Foco em ação',
    prompt: 'Um guia prático sobre foco.',
    html: '<!doctype html><html><body>Conteúdo</body></html>',
    settings: {
      style: 'professional',
      theme: 'modern',
      language: 'pt-BR',
      chapters: 5,
    },
  }
}

describe('GET /ebooks', () => {
  it('returns summaries for the authenticated user without the HTML body', async () => {
    state.list = [
      {
        _id: EBOOK_ID,
        title: 'Foco em ação',
        prompt: 'Um guia prático sobre foco.',
        html: '<html>segredo</html>',
        status: 'ready',
        createdAt: new Date('2026-01-02T10:00:00.000Z'),
        settings: {
          style: 'professional',
          theme: 'modern',
          language: 'pt-BR',
          chapters: 5,
        },
      },
    ]

    const { response, body } = await request('/ebooks')

    assert.equal(response.status, 200)
    assert.equal(body.success, true)
    assert.equal(body.ebooks.length, 1)
    assert.equal(body.ebooks[0].id, EBOOK_ID)
    assert.equal(body.ebooks[0].html, undefined)
    assert.deepEqual(state.calls, [{ op: 'list', userId: USER_ID }])
  })
})

describe('POST /ebooks', () => {
  it('rejects an incomplete payload', async () => {
    const { response, body } = await request('/ebooks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    })

    assert.equal(response.status, 400)
    assert.equal(body.code, 'INVALID_INPUT')
    assert.deepEqual(body.fields, [
      'title',
      'prompt',
      'html',
      'settings.chapters',
    ])
    assert.equal(state.calls.length, 0)
  })

  it('accepts a generated document larger than the default JSON limit', async () => {
    const payload = validPayload()
    payload.html = `<html><body>${'x'.repeat(150000)}</body></html>`

    const { response, body } = await request('/ebooks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    assert.equal(response.status, 201)
    assert.equal(body.ebook.html.length, payload.html.length)
  })

  it('creates an e-book for the authenticated user', async () => {
    const payload = validPayload()

    const { response, body } = await request('/ebooks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    assert.equal(response.status, 201)
    assert.equal(body.success, true)
    assert.equal(body.ebook.id, EBOOK_ID)
    assert.equal(body.ebook.html, payload.html)
    assert.equal(body.ebook.settings.chapters, 5)
    assert.equal(state.calls.length, 1)
    assert.equal(state.calls[0].op, 'create')
    assert.equal(state.calls[0].userId, USER_ID)
    assert.equal(state.calls[0].data.title, payload.title)
  })
})

describe('GET /ebooks/:id', () => {
  it('returns the full e-book when it belongs to the user', async () => {
    state.found = {
      _id: EBOOK_ID,
      title: 'Foco em ação',
      prompt: 'Um guia prático sobre foco.',
      html: '<html>conteúdo</html>',
      status: 'ready',
      createdAt: new Date('2026-01-02T10:00:00.000Z'),
      settings: {
        style: 'professional',
        theme: 'modern',
        language: 'pt-BR',
        chapters: 5,
      },
    }

    const { response, body } = await request(`/ebooks/${EBOOK_ID}`)

    assert.equal(response.status, 200)
    assert.equal(body.ebook.html, '<html>conteúdo</html>')
    assert.deepEqual(state.calls, [
      { op: 'find', userId: USER_ID, id: EBOOK_ID },
    ])
  })

  it('rejects an invalid id without querying the database', async () => {
    const { response, body } = await request('/ebooks/not-an-id')

    assert.equal(response.status, 404)
    assert.equal(body.code, 'NOT_FOUND')
    assert.equal(state.calls.length, 0)
  })

  it('returns 404 for an e-book owned by another user', async () => {
    state.found = null

    const { response, body } = await request(`/ebooks/${EBOOK_ID}`)

    assert.equal(response.status, 404)
    assert.equal(body.code, 'NOT_FOUND')
  })
})

describe('PATCH /ebooks/:id', () => {
  it('updates title and html for an e-book owned by the user', async () => {
    state.updated = {
      _id: EBOOK_ID,
      title: 'Título revisado',
      prompt: 'Um guia prático sobre foco.',
      html: '<html>editado</html>',
      status: 'ready',
      createdAt: new Date('2026-01-02T10:00:00.000Z'),
      settings: {
        style: 'professional',
        theme: 'prisma',
        language: 'pt-BR',
        chapters: 5,
      },
    }

    const { response, body } = await request(`/ebooks/${EBOOK_ID}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: '  Título revisado  ',
        html: '<html>editado</html>',
      }),
    })

    assert.equal(response.status, 200)
    assert.equal(body.success, true)
    assert.equal(body.ebook.title, 'Título revisado')
    assert.equal(body.ebook.html, '<html>editado</html>')
    assert.deepEqual(state.calls, [
      {
        op: 'update',
        userId: USER_ID,
        id: EBOOK_ID,
        data: { title: 'Título revisado', html: '<html>editado</html>' },
      },
    ])
  })

  it('rejects an empty update payload', async () => {
    const { response, body } = await request(`/ebooks/${EBOOK_ID}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    })

    assert.equal(response.status, 400)
    assert.equal(body.code, 'INVALID_INPUT')
    assert.deepEqual(body.fields, ['title', 'html'])
    assert.equal(state.calls.length, 0)
  })

  it('returns 404 when the e-book does not belong to the user', async () => {
    state.updated = null

    const { response, body } = await request(`/ebooks/${EBOOK_ID}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Outro' }),
    })

    assert.equal(response.status, 404)
    assert.equal(body.code, 'NOT_FOUND')
  })
})

describe('DELETE /ebooks/:id', () => {
  it('deletes an e-book owned by the user', async () => {
    state.deleted = { _id: EBOOK_ID }

    const { response, body } = await request(`/ebooks/${EBOOK_ID}`, {
      method: 'DELETE',
    })

    assert.equal(response.status, 200)
    assert.equal(body.success, true)
    assert.equal(body.id, EBOOK_ID)
    assert.deepEqual(state.calls, [
      { op: 'delete', userId: USER_ID, id: EBOOK_ID },
    ])
  })

  it('returns 404 when the e-book does not belong to the user', async () => {
    state.deleted = null

    const { response, body } = await request(`/ebooks/${EBOOK_ID}`, {
      method: 'DELETE',
    })

    assert.equal(response.status, 404)
    assert.equal(body.code, 'NOT_FOUND')
  })
})
