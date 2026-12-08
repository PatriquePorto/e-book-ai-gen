const assert = require('node:assert/strict')
const { describe, it } = require('node:test')
const {
  escapeHtml,
  resolveTheme,
  resolveLanguageTag,
  parseOutline,
  extractHtmlFragment,
  textToParagraphs,
  renderEbookDocument,
} = require('./ebookFormat')

const OUTLINE = {
  title: 'Finanças sem planilhas',
  subtitle: 'Um guia prático para freelancers',
  tagline: 'Organize seu dinheiro sem complicação.',
  chapters: [
    { title: 'Comece pelo caixa', summary: 'Entenda o fluxo de caixa.' },
    { title: 'Reserva de emergência', summary: 'Monte sua reserva.' },
  ],
}

describe('escapeHtml', () => {
  it('escapes HTML special characters', () => {
    assert.equal(
      escapeHtml('<h1>Tom & Jerry "quotes"</h1>'),
      '&lt;h1&gt;Tom &amp; Jerry &quot;quotes&quot;&lt;/h1&gt;',
    )
  })
})

describe('resolveTheme', () => {
  it('prefers the theme id', () => {
    assert.equal(resolveTheme('elegant').id, 'elegant')
  })

  it('resolves the eight template ids', () => {
    const ids = [
      'atlas',
      'mono',
      'prisma',
      'noir',
      'vetor',
      'fauve',
      'catedra',
      'folha',
    ]

    assert.deepEqual(
      ids.map((id) => resolveTheme(id).id),
      ids,
    )
  })

  it('recognizes template keywords in the prompt', () => {
    assert.equal(
      resolveTheme(
        undefined,
        'Business: executive clarity, structured information and a forward-moving reading rhythm',
      ).id,
      'vetor',
    )
    assert.equal(
      resolveTheme(
        undefined,
        'Magazine: lively rhythm, bold covers and pages that invite browsing',
      ).id,
      'folha',
    )
  })

  it('falls back to the theme prompt and then to modern', () => {
    assert.equal(resolveTheme(undefined, 'Creative: bold colors').id, 'creative')
    assert.equal(resolveTheme(undefined, 'unknown').id, 'modern')
  })
})

describe('resolveLanguageTag', () => {
  it('maps ids and prompt labels', () => {
    assert.equal(resolveLanguageTag('pt-BR'), 'pt-BR')
    assert.equal(resolveLanguageTag(undefined, 'English'), 'en')
    assert.equal(resolveLanguageTag(undefined, 'Spanish'), 'es')
    assert.equal(resolveLanguageTag(undefined, 'French'), 'fr')
  })

  it('falls back to Brazilian Portuguese', () => {
    assert.equal(resolveLanguageTag(undefined, 'Klingon'), 'pt-BR')
  })
})

describe('parseOutline', () => {
  it('parses fenced JSON and keeps the expected chapters', () => {
    const raw = `\`\`\`json\n${JSON.stringify(OUTLINE)}\n\`\`\``
    const parsed = parseOutline(raw, 2)

    assert.equal(parsed.title, OUTLINE.title)
    assert.equal(parsed.chapters.length, 2)
    assert.equal(parsed.chapters[0].title, 'Comece pelo caixa')
  })

  it('accepts trailing commas and a nested ebook object', () => {
    const raw = `{
      "ebook": {
        "title": "Guia",
        "chapters": [
          { "title": "Um", "summary": "Resumo" },
          { "title": "Dois", "summary": "Resumo" },
        ],
      },
    }`

    const parsed = parseOutline(raw, 2)
    assert.equal(parsed.title, 'Guia')
    assert.equal(parsed.chapters.length, 2)
  })

  it('rejects a wrong chapter count with a typed error', () => {
    assert.throws(
      () => parseOutline(JSON.stringify(OUTLINE), 5),
      (error) => {
        assert.equal(error.code, 'OUTLINE_CHAPTER_COUNT')
        assert.equal(error.actual, 2)
        assert.equal(error.expected, 5)
        return true
      },
    )
  })

  it('rejects responses without JSON or a title', () => {
    assert.throws(() => parseOutline('Desculpe, não consegui.', 2))
    assert.throws(() =>
      parseOutline(JSON.stringify({ chapters: OUTLINE.chapters }), 2),
    )
  })
})

describe('extractHtmlFragment', () => {
  it('extracts the body from a complete document and removes fences', () => {
    const raw = `\`\`\`html
<!DOCTYPE html>
<html>
  <head><title>Capítulo</title><style>body{}</style></head>
  <body><h1>Comece aqui</h1><p>Conteúdo.</p><script>alert(1)</script></body>
</html>
\`\`\``

    const html = extractHtmlFragment(raw)

    assert.equal(html, '<h2>Comece aqui</h2><p>Conteúdo.</p>')
  })

  it('removes event handlers, styles and javascript URLs', () => {
    const raw =
      '<p style="color:red" onclick="alert(1)">Texto <a href="javascript:alert(2)">link</a></p>'

    const html = extractHtmlFragment(raw)

    assert.equal(html, '<p>Texto <a>link</a></p>')
  })

  it('keeps safe images and removes unsafe ones', () => {
    const html = extractHtmlFragment(
      '<img src="https://example.com/a.png" /><img src="javascript:alert(1)" />',
    )

    assert.equal(html, '<img src="https://example.com/a.png" />')
  })

  it('wraps plain text in paragraphs', () => {
    const html = extractHtmlFragment('Primeiro parágrafo.\n\nSegundo parágrafo.')

    assert.equal(
      html,
      '<p>Primeiro parágrafo.</p>\n<p>Segundo parágrafo.</p>',
    )
  })

  it('returns an empty string for an empty fragment', () => {
    assert.equal(extractHtmlFragment('   '), '')
    assert.equal(extractHtmlFragment('<div></div>'), '')
  })
})

describe('textToParagraphs', () => {
  it('escapes text and preserves paragraph breaks', () => {
    assert.equal(
      textToParagraphs('A & B\n\nC < D'),
      '<p>A &amp; B</p>\n<p>C &lt; D</p>',
    )
  })
})

describe('renderEbookDocument', () => {
  const html = renderEbookDocument({
    ...OUTLINE,
    introduction: '<p>Uma introdução.</p>',
    chapters: [
      { title: OUTLINE.chapters[0].title, content: '<p>Capítulo um.</p>' },
      { title: OUTLINE.chapters[1].title, content: '<p>Capítulo dois.</p>' },
    ],
    conclusion: '<p>Uma conclusão.</p>',
    themeId: 'modern',
    languageTag: 'pt-BR',
  })

  it('renders a complete document with the cover, toc and content', () => {
    assert.match(html, /^<!DOCTYPE html>/)
    assert.match(html, /<html lang="pt-BR">/)
    assert.match(html, /<title>Finanças sem planilhas<\/title>/)
    assert.match(html, /<h1 class="cover__title">Finanças sem planilhas<\/h1>/)
    assert.match(html, /Uma introdução\./)
    assert.match(html, /Capítulo um\./)
    assert.match(html, /Capítulo dois\./)
    assert.match(html, /Uma conclusão\./)
    assert.match(html, /href="#capitulo-1"/)
    assert.match(html, /id="capitulo-2"/)
  })

  it('applies the selected theme and print styles', () => {
    assert.match(html, /--accent: #6D4AFF;/)
    assert.match(html, /@page \{ size: A4;/)
    assert.match(html, /page-break-before: always;/)
  })

  it('renders the new template palettes and labels', () => {
    const noir = renderEbookDocument({
      ...OUTLINE,
      introduction: '<p>Intro.</p>',
      chapters: [
        { title: OUTLINE.chapters[0].title, content: '<p>Um.</p>' },
        { title: OUTLINE.chapters[1].title, content: '<p>Dois.</p>' },
      ],
      conclusion: '<p>Fim.</p>',
      themeId: 'noir',
      languageTag: 'pt-BR',
    })

    assert.match(noir, /--cover-bg: #0D0D0D;/)
    assert.match(noir, /--accent: #C8A96B;/)
    assert.match(noir, /Luxuoso · 2 capítulos/)
  })

  it('escapes metadata and does not introduce scripts', () => {
    const unsafe = renderEbookDocument({
      ...OUTLINE,
      title: '<script>alert(1)</script>',
      introduction: '<p>Intro.</p>',
      chapters: [{ title: 'Um & dois', content: '<p>Ok.</p>' }],
      conclusion: '<p>Fim.</p>',
      themeId: 'minimal',
      languageTag: 'pt-BR',
    })

    assert.doesNotMatch(unsafe, /<script>alert\(1\)<\/script>/)
    assert.match(unsafe, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/)
    assert.match(unsafe, /Um &amp; dois/)
  })

  it('localizes section labels', () => {
    const english = renderEbookDocument({
      ...OUTLINE,
      introduction: '<p>Intro.</p>',
      chapters: [{ title: 'One', content: '<p>Content.</p>' }],
      conclusion: '<p>End.</p>',
      themeId: 'minimal',
      languageTag: 'en',
    })

    assert.match(english, /<html lang="en">/)
    assert.match(english, />Introduction</)
    assert.match(english, />Conclusion</)
    assert.match(english, />Chapter 1</)
  })
})
