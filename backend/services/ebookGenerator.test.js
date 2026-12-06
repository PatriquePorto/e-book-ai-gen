const assert = require('node:assert/strict')
const { describe, it } = require('node:test')
const { AIError } = require('../config/ai')
const { generateEbookDocument } = require('./ebookGenerator')

const INPUT = {
  description: 'Um guia prático sobre finanças pessoais.',
  language: 'Portuguese (Brazil)',
  numberOfChapters: 3,
  writingStyle: 'Professional: clear and direct',
  theme: 'Modern: contemporary color and grid',
  themeId: 'modern',
  languageId: 'pt-BR',
}

function outlineFor(count) {
  return JSON.stringify({
    title: 'Guia de teste',
    subtitle: 'Um guia prático',
    tagline: 'Aprenda sem complicação.',
    chapters: Array.from({ length: count }, (_, index) => ({
      title: `Capítulo ${index + 1}`,
      summary: `Resumo do capítulo ${index + 1}.`,
    })),
  })
}

function createSend({ chapterCount = 3 } = {}) {
  const calls = []

  const send = async ({ label }) => {
    calls.push(label)

    if (label === 'outline') return outlineFor(chapterCount)
    if (label === 'introduction') return '<p>Introdução gerada.</p>'
    if (label === 'conclusion') return '<p>Conclusão gerada.</p>'
    if (label.startsWith('chapter')) {
      return `<h2>Seção</h2><p>Conteúdo de ${label}.</p><script>alert(1)</script>`
    }

    throw new Error(`Unexpected label: ${label}`)
  }

  return { send, calls }
}

describe('generateEbookDocument', () => {
  it('generates outline, introduction, chapters and conclusion', async () => {
    const { send, calls } = createSend({ chapterCount: 3 })

    const result = await generateEbookDocument(INPUT, { sendPrompt: send })

    assert.equal(calls.length, 6)
    assert.deepEqual(calls, [
      'outline',
      'introduction',
      'chapter 1/3',
      'chapter 2/3',
      'chapter 3/3',
      'conclusion',
    ])
    assert.equal(result.title, 'Guia de teste')
    assert.equal(result.meta.chapters, 3)
    assert.equal(result.meta.language, 'pt-BR')
    assert.match(result.html, /Guia de teste/)
    assert.match(result.html, /Introdução gerada\./)
    assert.match(result.html, /Conteúdo de chapter 1\/3\./)
    assert.match(result.html, /Conclusão gerada\./)
    assert.match(result.html, /--accent: #6D4AFF;/)
    assert.doesNotMatch(result.html, /<script>alert\(1\)<\/script>/)
  })

  it('retries the outline when the chapter count is wrong', async () => {
    let outlineAttempts = 0

    const send = async ({ label }) => {
      if (label === 'outline') {
        outlineAttempts += 1
        return outlineFor(outlineAttempts === 1 ? 1 : 3)
      }
      if (label === 'introduction') return '<p>Introdução.</p>'
      if (label === 'conclusion') return '<p>Conclusão.</p>'
      return '<p>Capítulo.</p>'
    }

    const result = await generateEbookDocument(INPUT, { sendPrompt: send })

    assert.equal(outlineAttempts, 2)
    assert.equal(result.meta.chapters, 3)
  })

  it('retries a chapter that returns no usable HTML', async () => {
    let chapterAttempts = 0

    const send = async ({ label }) => {
      if (label === 'outline') return outlineFor(3)
      if (label === 'introduction') return '<p>Introdução.</p>'
      if (label === 'conclusion') return '<p>Conclusão.</p>'
      if (label === 'chapter 1/3') {
        chapterAttempts += 1
        return chapterAttempts === 1 ? '<div></div>' : '<p>Agora sim.</p>'
      }
      return '<p>Capítulo.</p>'
    }

    const result = await generateEbookDocument(INPUT, { sendPrompt: send })

    assert.equal(chapterAttempts, 2)
    assert.match(result.html, /Agora sim\./)
  })

  it('propagates provider errors without extra retries', async () => {
    const send = async () => {
      throw new AIError('AI provider rate limit reached.', {
        code: 'AI_RATE_LIMITED',
        statusCode: 429,
      })
    }

    await assert.rejects(
      () => generateEbookDocument(INPUT, { sendPrompt: send }),
      (error) => {
        assert.equal(error.code, 'AI_RATE_LIMITED')
        return true
      },
    )
  })

  it('stops immediately when the signal is already aborted', async () => {
    const controller = new AbortController()
    controller.abort()

    await assert.rejects(
      () =>
        generateEbookDocument(
          { ...INPUT, signal: controller.signal },
          {
            sendPrompt: async () => {
              throw new Error('The provider should not be called')
            },
          },
        ),
      (error) => {
        assert.equal(error.name, 'AbortError')
        return true
      },
    )
  })
})
