import { api_base_url } from '../helper.js'
import { getToken } from './session.js'

const GENERATION_MESSAGES = {
  'Failed to generate ebook!':
    'A geração falhou no servidor. Tente novamente em alguns instantes.',
  'Please provide all the required fields!':
    'Preencha todos os campos obrigatórios para gerar o e-book.',
  'The AI provider returned an empty response.':
    'A IA retornou uma resposta vazia. Tente gerar novamente.',
  'Expected a non-streaming response':
    'A IA retornou uma resposta inesperada. Tente gerar novamente.',
}

const GENERATION_CODES = {
  INVALID_INPUT:
    'Preencha todos os campos obrigatórios para gerar o e-book.',
  AUTH_REQUIRED:
    'Sua sessão expirou. Entre novamente para gerar e-books.',
  AUTH_INVALID:
    'Sua sessão expirou. Entre novamente para gerar e-books.',
  RATE_LIMITED:
    'Você atingiu o limite de gerações. Tente novamente em alguns minutos.',
  AI_MODEL_UNAVAILABLE:
    'Nenhum modelo de IA está disponível com a configuração atual. Verifique o modelo configurado no servidor.',
  AI_RATE_LIMITED:
    'O provedor de IA atingiu o limite de uso. Tente novamente mais tarde ou quando a cota diária renovar.',
  AI_CREDITS_EXHAUSTED:
    'A cota do provedor de IA acabou. Tente novamente mais tarde.',
  AI_AUTH_FAILED:
    'A chave do provedor de IA é inválida ou não tem permissão para este modelo.',
  AI_BAD_REQUEST:
    'O provedor de IA recusou a solicitação. Tente novamente.',
  AI_TIMEOUT: 'A IA demorou demais para responder. Tente novamente.',
  AI_INCOMPLETE:
    'A resposta da IA foi interrompida antes do fim. Tente novamente.',
  AI_EMPTY: 'A IA retornou uma resposta vazia. Tente gerar novamente.',
  AI_EMPTY_SECTION:
    'A IA não conseguiu escrever uma das seções. Tente novamente.',
  AI_PROVIDER_ERROR:
    'O provedor de IA está temporariamente indisponível. Tente novamente em instantes.',
  AI_NOT_CONFIGURED: 'O serviço de IA não está configurado no servidor.',
  DATABASE_UNAVAILABLE:
    'O banco de dados está temporariamente indisponível. Tente novamente em instantes.',
}

const FALLBACK_MESSAGE =
  'Não foi possível gerar o e-book. Tente novamente em alguns instantes.'

export class EbookGenerationError extends Error {
  constructor(message, detail, code) {
    super(message)
    this.name = 'EbookGenerationError'
    this.detail = detail
    this.code = code
  }
}

function decodeEntities(value) {
  return value
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;|&apos;/gi, "'")
}

function wrapFragment(fragment) {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>E-book</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-white text-neutral-900 antialiased">
${fragment}
</body>
</html>`
}

/**
 * The model is instructed to return a standalone HTML document, but it may
 * still wrap the output in Markdown fences or add prose around it. Normalize
 * the payload before it reaches the preview or the local library.
 */
export function normalizeGeneratedHtml(value) {
  if (typeof value !== 'string') return ''

  let html = value.replace(/^\uFEFF/, '').trim()
  if (!html) return ''

  const fenced = html.match(/^```(?:html)?\s*([\s\S]*?)\s*```$/i)
  if (fenced) html = fenced[1].trim()

  const start = html.search(/<!doctype\s+html|<html[\s>]/i)
  if (start > 0) html = html.slice(start)

  const end = html.toLowerCase().lastIndexOf('</html>')
  if (end !== -1) html = html.slice(0, end + '</html>'.length)

  if (!/<html[\s>]/i.test(html)) {
    // A fragment is acceptable as long as it actually contains markup. Plain
    // text is treated as an invalid response instead of rendering it raw.
    if (
      !/<(body|main|article|section|header|footer|nav|h1|h2|h3|p|div|ul|ol|table|blockquote|figure|img|pre)[\s>]/i.test(
        html,
      )
    ) {
      return ''
    }
    html = wrapFragment(html)
  }

  return html.trim()
}

export function extractGeneratedTitle(html, fallback = '') {
  if (typeof html !== 'string' || !html.trim()) return fallback

  const match =
    html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) ||
    html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)

  if (!match) return fallback

  const text = decodeEntities(match[1].replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^E-bookFlow\s*[|·—–-]\s*/i, '')
    .replace(/\s*[|·—–-]\s*E-bookFlow\s*$/i, '')
    .trim()

  return text.slice(0, 140) || fallback
}

export function translateGenerationMessage(message, code) {
  if (code && GENERATION_CODES[code]) return GENERATION_CODES[code]
  if (typeof message === 'string' && GENERATION_MESSAGES[message]) {
    return GENERATION_MESSAGES[message]
  }
  return FALLBACK_MESSAGE
}

export async function generateEbook({
  description,
  language,
  numberOfChapters,
  writingStyle,
  theme,
  themeId,
  languageId,
  signal,
}) {
  const token = getToken()

  let response

  try {
    response = await fetch(`${api_base_url}/generateEbook`, {
      mode: 'cors',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        description,
        language,
        numberOfChapters,
        writingStyle,
        theme,
        themeId,
        languageId,
      }),
      signal,
    })
  } catch (error) {
    if (error?.name === 'AbortError') throw error

    throw new EbookGenerationError(
      'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.',
    )
  }

  const data = await response.json().catch(() => null)

  if (!response.ok || !data?.success) {
    throw new EbookGenerationError(
      translateGenerationMessage(data?.msg, data?.code),
      data?.error,
      data?.code,
    )
  }

  const html = normalizeGeneratedHtml(
    data.response ?? data.html ?? data.content,
  )

  if (!html) {
    throw new EbookGenerationError(
      translateGenerationMessage(
        'The AI provider returned an empty response.',
        'AI_EMPTY',
      ),
      undefined,
      'AI_EMPTY',
    )
  }

  return {
    html,
    title: extractGeneratedTitle(html) || data.title || '',
  }
}
