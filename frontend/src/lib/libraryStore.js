import {
  findLanguage,
  findStyle,
  findTheme,
} from '../data/generationOptions.js'
import { api_base_url } from '../helper.js'
import { getToken } from './session.js'

const ERROR_MESSAGES = {
  AUTH_REQUIRED:
    'Sua sessão expirou. Entre novamente para acessar sua biblioteca.',
  AUTH_INVALID:
    'Sua sessão expirou. Entre novamente para acessar sua biblioteca.',
  NOT_FOUND: 'Este e-book não foi encontrado.',
  INVALID_INPUT: 'Os dados do e-book são inválidos.',
  RATE_LIMITED: 'Muitas solicitações. Tente novamente em alguns minutos.',
  DATABASE_UNAVAILABLE:
    'Não foi possível acessar sua biblioteca agora. O serviço está temporariamente indisponível.',
  SERVER_ERROR: 'Não foi possível acessar sua biblioteca. Tente novamente.',
}

const FALLBACK_MESSAGE =
  'Não foi possível acessar sua biblioteca. Tente novamente.'

export class LibraryError extends Error {
  constructor(message, code, detail) {
    super(message)
    this.name = 'LibraryError'
    this.code = code
    this.detail = detail
  }
}

function deriveTitle(prompt) {
  const clean = String(prompt || '').replace(/\s+/g, ' ').trim()
  if (!clean) return 'Novo e-book'

  const firstSentence =
    clean.split(/[.!?\n]/).find((part) => part.trim().length > 0)?.trim() ||
    clean
  const title =
    firstSentence.length > 64
      ? `${firstSentence.slice(0, 61).trimEnd()}…`
      : firstSentence

  return title.charAt(0).toUpperCase() + title.slice(1)
}

function toView(record) {
  const themeOption = findTheme(record?.settings?.theme)
  const styleOption = findStyle(record?.settings?.style)
  const languageOption = findLanguage(record?.settings?.language)

  const view = {
    id: record.id,
    title: record.title,
    author: record.author || 'Você',
    category: themeOption.label,
    variant: themeOption.variant,
    theme: themeOption.theme,
    prompt: record.prompt,
    status: record.status || 'ready',
    createdAt: record.createdAt,
    generatedAt: record.generatedAt || record.createdAt,
    settings: {
      style: styleOption.id,
      theme: themeOption.id,
      language: languageOption.id,
      chapters: record.settings?.chapters ?? null,
    },
  }

  if (typeof record.html === 'string' && record.html) view.html = record.html

  return view
}

async function request(path, options = {}) {
  const token = getToken()

  if (!token) {
    throw new LibraryError(ERROR_MESSAGES.AUTH_REQUIRED, 'AUTH_REQUIRED')
  }

  const headers = {
    Authorization: `Bearer ${token}`,
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...options.headers,
  }

  let response

  try {
    response = await fetch(`${api_base_url}${path}`, {
      ...options,
      headers,
    })
  } catch {
    throw new LibraryError(
      'Não foi possível conectar ao servidor. Verifique sua conexão.',
      'NETWORK_ERROR',
    )
  }

  const data = await response.json().catch(() => null)

  if (!response.ok || !data?.success) {
    const code = data?.code || 'SERVER_ERROR'
    throw new LibraryError(
      ERROR_MESSAGES[code] || FALLBACK_MESSAGE,
      code,
      data?.msg,
    )
  }

  return data
}

export async function listEbooks() {
  const data = await request('/ebooks', { method: 'GET' })
  return (data.ebooks || []).map(toView)
}

export async function getEbook(id) {
  const data = await request(`/ebooks/${encodeURIComponent(id)}`, {
    method: 'GET',
  })
  return toView(data.ebook)
}

export async function saveGeneratedEbook({
  prompt,
  title,
  style,
  theme,
  language,
  chapters,
  html,
}) {
  if (typeof html !== 'string' || !html.trim()) {
    throw new LibraryError(
      'O e-book gerado veio vazio e não pôde ser salvo.',
      'EMPTY_EBOOK',
    )
  }

  const cleanPrompt = String(prompt || '').trim()

  const data = await request('/ebooks', {
    method: 'POST',
    body: JSON.stringify({
      title: title?.trim() || deriveTitle(cleanPrompt),
      prompt: cleanPrompt,
      html,
      settings: { style, theme, language, chapters },
    }),
  })

  return toView(data.ebook)
}

export async function updateEbook(id, updates = {}) {
  const payload = {}

  if (typeof updates.title === 'string') {
    payload.title = updates.title.trim()
  }
  if (typeof updates.html === 'string') {
    payload.html = updates.html
  }

  if (Object.keys(payload).length === 0) {
    throw new LibraryError('Nada para salvar.', 'EMPTY_UPDATE')
  }

  const data = await request(`/ebooks/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })

  return toView(data.ebook)
}

export async function deleteEbook(id) {
  await request(`/ebooks/${encodeURIComponent(id)}`, { method: 'DELETE' })
}
