import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'node:test'
import {
  extractGeneratedTitle,
  generateEbook,
  normalizeGeneratedHtml,
  translateGenerationMessage,
} from './ebookApi.js'

const originalFetch = globalThis.fetch

// Node exposes an experimental localStorage that warns when used without a
// backing file. The API client only needs to read a token, so provide a stub.
globalThis.localStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
}

afterEach(() => {
  globalThis.fetch = originalFetch
})

const DOCUMENT = `<!DOCTYPE html>
<html lang="pt-BR">
  <head><title>Meu livro</title></head>
  <body><h1>Outro título</h1></body>
</html>`

describe('normalizeGeneratedHtml', () => {
  it('keeps a complete document intact', () => {
    assert.equal(normalizeGeneratedHtml(DOCUMENT), DOCUMENT)
  })

  it('strips markdown code fences', () => {
    const fenced = `\`\`\`html\n${DOCUMENT}\n\`\`\``
    assert.equal(normalizeGeneratedHtml(fenced), DOCUMENT)
  })

  it('removes prose before and after the document', () => {
    const wrapped = `Aqui está o seu e-book:\n\n${DOCUMENT}\n\nEspero que goste.`
    assert.equal(normalizeGeneratedHtml(wrapped), DOCUMENT)
  })

  it('wraps a bare HTML fragment', () => {
    const html = normalizeGeneratedHtml('<section><h1>Capítulo</h1></section>')
    assert.match(html, /<html[\s>]/)
    assert.match(html, /<section><h1>Capítulo<\/h1><\/section>/)
  })

  it('rejects plain text', () => {
    assert.equal(normalizeGeneratedHtml('Desculpe, não consegui gerar.'), '')
  })

  it('rejects non-string payloads', () => {
    assert.equal(normalizeGeneratedHtml(null), '')
    assert.equal(normalizeGeneratedHtml({ html: DOCUMENT }), '')
  })
})

describe('extractGeneratedTitle', () => {
  it('prefers the title tag', () => {
    assert.equal(extractGeneratedTitle(DOCUMENT), 'Meu livro')
  })

  it('falls back to the first h1', () => {
    assert.equal(
      extractGeneratedTitle('<html><body><h1>Um guia prático</h1></body></html>'),
      'Um guia prático',
    )
  })

  it('removes the E-bookFlow suffix', () => {
    assert.equal(
      extractGeneratedTitle(
        '<html><head><title>Finanças | E-bookFlow</title></head></html>',
      ),
      'Finanças',
    )
  })

  it('removes the E-bookFlow prefix', () => {
    assert.equal(
      extractGeneratedTitle(
        '<html><head><title>E-bookFlow — Finanças</title></head></html>',
      ),
      'Finanças',
    )
  })

  it('decodes common entities and collapses whitespace', () => {
    assert.equal(
      extractGeneratedTitle(
        '<html><head><title>  Finan&amp;ças   pessoais </title></head></html>',
      ),
      'Finan&ças pessoais',
    )
  })

  it('returns the fallback when no title is available', () => {
    assert.equal(extractGeneratedTitle('<html><body></body></html>', 'Novo'), 'Novo')
  })
})

describe('translateGenerationMessage', () => {
  it('translates known backend messages', () => {
    assert.equal(
      translateGenerationMessage('Failed to generate ebook!'),
      'A geração falhou no servidor. Tente novamente em alguns instantes.',
    )
  })

  it('prefers a known error code over the message', () => {
    assert.match(
      translateGenerationMessage(
        'Failed to generate ebook!',
        'AI_MODEL_UNAVAILABLE',
      ),
      /Nenhum modelo de IA está disponível/,
    )
  })

  it('translates auth and generation rate limit codes', () => {
    assert.match(
      translateGenerationMessage(undefined, 'AUTH_REQUIRED'),
      /sessão expirou/i,
    )
    assert.match(
      translateGenerationMessage(undefined, 'AUTH_INVALID'),
      /sessão expirou/i,
    )
    assert.match(
      translateGenerationMessage(undefined, 'RATE_LIMITED'),
      /limite de gerações/i,
    )
  })

  it('translates rate limit and timeout codes', () => {
    assert.match(
      translateGenerationMessage(undefined, 'AI_RATE_LIMITED'),
      /limite de uso/,
    )
    assert.match(
      translateGenerationMessage(undefined, 'AI_TIMEOUT'),
      /demorou demais/,
    )
  })

  it('translates database outage codes', () => {
    assert.match(
      translateGenerationMessage(
        'Database connection is not available.',
        'DATABASE_UNAVAILABLE',
      ),
      /banco de dados está temporariamente indisponível/i,
    )
  })

  it('falls back for unknown or empty messages', () => {
    assert.equal(
      translateGenerationMessage('Provider exploded'),
      'Não foi possível gerar o e-book. Tente novamente em alguns instantes.',
    )
    assert.equal(
      translateGenerationMessage(''),
      'Não foi possível gerar o e-book. Tente novamente em alguns instantes.',
    )
  })
})

const REQUEST = {
  description: 'Um guia prático sobre finanças pessoais.',
  language: 'Portuguese (Brazil)',
  numberOfChapters: 8,
  writingStyle: 'Professional',
  theme: 'Modern',
  themeId: 'modern',
  languageId: 'pt-BR',
}

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('generateEbook', () => {
  it('sends the expected payload and normalizes the generated document', async () => {
    let request

    globalThis.fetch = async (url, options) => {
      request = { url, body: JSON.parse(options.body) }
      return jsonResponse({ success: true, response: DOCUMENT })
    }

    const result = await generateEbook(REQUEST)

    assert.match(request.url, /\/generateEbook$/)
    assert.deepEqual(request.body, REQUEST)
    assert.equal(result.html, DOCUMENT)
    assert.equal(result.title, 'Meu livro')
  })

  it('surfaces a friendly message when the API reports a failure', async () => {
    globalThis.fetch = async () =>
      jsonResponse({ success: false, msg: 'Failed to generate ebook!' }, 502)

    await assert.rejects(
      () => generateEbook(REQUEST),
      /A geração falhou no servidor/,
    )
  })

  it('exposes the API error code to the caller', async () => {
    globalThis.fetch = async () =>
      jsonResponse(
        {
          success: false,
          code: 'AI_MODEL_UNAVAILABLE',
          msg: 'Failed to generate ebook!',
        },
        502,
      )

    await assert.rejects(() => generateEbook(REQUEST), (error) => {
      assert.equal(error.code, 'AI_MODEL_UNAVAILABLE')
      assert.match(error.message, /Nenhum modelo de IA está disponível/)
      return true
    })
  })

  it('rejects a successful response without usable HTML', async () => {
    globalThis.fetch = async () =>
      jsonResponse({ success: true, response: 'Desculpe, não consegui.' })

    await assert.rejects(
      () => generateEbook(REQUEST),
      /A IA retornou uma resposta vazia/,
    )
  })
})
