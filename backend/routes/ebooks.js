const express = require('express')
const mongoose = require('mongoose')
const ebookRepository = require('../repositories/ebookRepository')
const { createAuthMiddleware } = require('../middleware/auth')

const MAX_TITLE_LENGTH = 200
const MAX_PROMPT_LENGTH = 2000
const MAX_HTML_LENGTH = 2_000_000
const MIN_CHAPTERS = 1
const MAX_CHAPTERS = 20

function parseEbookInput(body = {}) {
  const fields = []

  const title = typeof body.title === 'string' ? body.title.trim() : ''
  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : ''
  const html = typeof body.html === 'string' ? body.html : ''
  const settings =
    body.settings && typeof body.settings === 'object' ? body.settings : {}

  const style = typeof settings.style === 'string' ? settings.style.trim() : ''
  const theme = typeof settings.theme === 'string' ? settings.theme.trim() : ''
  const language =
    typeof settings.language === 'string' ? settings.language.trim() : ''
  const chapters = Number(settings.chapters)

  if (!title || title.length > MAX_TITLE_LENGTH) fields.push('title')
  if (!prompt || prompt.length > MAX_PROMPT_LENGTH) fields.push('prompt')
  if (!html.trim() || html.length > MAX_HTML_LENGTH) fields.push('html')
  if (
    !Number.isInteger(chapters) ||
    chapters < MIN_CHAPTERS ||
    chapters > MAX_CHAPTERS
  ) {
    fields.push('settings.chapters')
  }

  return {
    fields,
    value: {
      title,
      prompt,
      html,
      settings: { style, theme, language, chapters },
    },
  }
}

function parseEbookUpdateInput(body = {}) {
  const fields = []
  const value = {}
  const hasTitle = typeof body?.title === 'string'
  const hasHtml = typeof body?.html === 'string'

  if (!hasTitle && !hasHtml) {
    return { fields: ['title', 'html'], value }
  }

  if (hasTitle) {
    const title = body.title.trim()
    if (!title || title.length > MAX_TITLE_LENGTH) fields.push('title')
    else value.title = title
  }

  if (hasHtml) {
    if (!body.html.trim() || body.html.length > MAX_HTML_LENGTH) {
      fields.push('html')
    } else {
      value.html = body.html
    }
  }

  return { fields, value }
}

function serializeEbook(doc, { includeHtml = false } = {}) {
  const raw = typeof doc?.toObject === 'function' ? doc.toObject() : doc || {}
  const settings = raw.settings || {}

  const ebook = {
    id: String(raw._id ?? raw.id),
    title: raw.title,
    prompt: raw.prompt,
    status: raw.status || 'ready',
    createdAt: raw.createdAt,
    generatedAt: raw.generatedAt || raw.createdAt,
    settings: {
      style: settings.style || '',
      theme: settings.theme || '',
      language: settings.language || '',
      chapters: settings.chapters ?? null,
    },
  }

  if (includeHtml) ebook.html = raw.html

  return ebook
}

function notFound(res) {
  return res.status(404).json({
    success: false,
    code: 'NOT_FOUND',
    msg: 'E-book not found.',
  })
}

function serverError(res, scope, error) {
  console.error(`[ebooks:${scope}]`, error?.message)
  return res.status(500).json({
    success: false,
    code: 'SERVER_ERROR',
    msg: 'Could not process the e-book request.',
  })
}

function createEbooksRouter({
  repository = ebookRepository,
  authenticate = createAuthMiddleware(),
} = {}) {
  const router = express.Router()

  router.use(authenticate)

  router.get('/', async (req, res) => {
    try {
      const ebooks = await repository.listByUser(req.user.id)
      return res.json({
        success: true,
        ebooks: ebooks.map((ebook) => serializeEbook(ebook)),
      })
    } catch (error) {
      return serverError(res, 'list', error)
    }
  })

  router.post('/', async (req, res) => {
    const { fields, value } = parseEbookInput(req.body)

    if (fields.length > 0) {
      return res.status(400).json({
        success: false,
        code: 'INVALID_INPUT',
        msg: 'Invalid e-book data.',
        fields,
      })
    }

    try {
      const ebook = await repository.createForUser(req.user.id, value)
      return res.status(201).json({
        success: true,
        ebook: serializeEbook(ebook, { includeHtml: true }),
      })
    } catch (error) {
      return serverError(res, 'create', error)
    }
  })

  router.get('/:id', async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res)

    try {
      const ebook = await repository.findByIdForUser(
        req.user.id,
        req.params.id,
      )
      if (!ebook) return notFound(res)

      return res.json({
        success: true,
        ebook: serializeEbook(ebook, { includeHtml: true }),
      })
    } catch (error) {
      return serverError(res, 'get', error)
    }
  })

  router.patch('/:id', async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res)

    const { fields, value } = parseEbookUpdateInput(req.body)

    if (fields.length > 0) {
      return res.status(400).json({
        success: false,
        code: 'INVALID_INPUT',
        msg: 'Invalid e-book data.',
        fields,
      })
    }

    try {
      const ebook = await repository.updateByIdForUser(
        req.user.id,
        req.params.id,
        value,
      )
      if (!ebook) return notFound(res)

      return res.json({
        success: true,
        ebook: serializeEbook(ebook, { includeHtml: true }),
      })
    } catch (error) {
      return serverError(res, 'update', error)
    }
  })

  router.delete('/:id', async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res)

    try {
      const ebook = await repository.deleteByIdForUser(
        req.user.id,
        req.params.id,
      )
      if (!ebook) return notFound(res)

      return res.json({
        success: true,
        id: String(ebook._id ?? ebook.id),
      })
    } catch (error) {
      return serverError(res, 'delete', error)
    }
  })

  return router
}

module.exports = {
  router: createEbooksRouter(),
  createEbooksRouter,
  parseEbookInput,
  parseEbookUpdateInput,
  serializeEbook,
}
