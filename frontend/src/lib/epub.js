import { createZip } from './zip.js'

function escapeXml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function slugify(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64)
}

export function epubFileName(title) {
  return `${slugify(title) || 'ebook'}.epub`
}

function randomId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID()
  return `ebook-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`
}

function xhtmlPage(title, body, language) {
  return `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="${escapeXml(language)}" lang="${escapeXml(language)}">
<head>
  <meta charset="utf-8" />
  <title>${escapeXml(title)}</title>
  <link rel="stylesheet" type="text/css" href="styles.css" />
</head>
<body>
${body}
</body>
</html>`
}

const STYLES = `@charset "utf-8";
body { margin: 5%; font-family: Georgia, "Times New Roman", serif; line-height: 1.7; color: #252B3B; }
h1, h2, h3 { font-family: "Helvetica Neue", Arial, sans-serif; line-height: 1.25; }
h1 { font-size: 1.9em; margin: 0 0 0.25em; }
h2 { font-size: 1.35em; margin: 1.8em 0 0.6em; }
h3 { font-size: 1.1em; margin: 1.4em 0 0.4em; }
p { margin: 0 0 0.85em; }
blockquote { margin: 1.2em 0; padding-left: 1em; border-left: 2px solid #B0BDEB; font-style: italic; color: #465066; }
.title-page { text-align: center; padding-top: 22%; }
.title-page .eyebrow { text-transform: uppercase; letter-spacing: 0.18em; font-size: 0.7em; color: #697386; }
.title-page h1 { margin-top: 0.4em; }
.chapter-label { text-transform: uppercase; letter-spacing: 0.16em; font-size: 0.68em; color: #697386; margin-bottom: 0.4em; }
`

const encoder = new TextEncoder()

function chapterDocument(chapter, language) {
  return xhtmlPage(
    chapter.title || 'Capítulo',
    `<section epub:type="chapter">
  <p class="chapter-label">${escapeXml(chapter.label || '')}</p>
  <h1>${escapeXml(chapter.title || 'Capítulo')}</h1>
  ${chapter.html || ''}
</section>`,
    language,
  )
}

/**
 * Build a minimal, valid EPUB 3 archive from already sanitized XHTML chapters.
 * Each chapter is `{ title, label?, html }` where `html` is XHTML markup.
 */
export function buildEpubBytes({
  title = 'E-book',
  author = 'E-bookFlow',
  language = 'pt-BR',
  chapters = [],
  identifier,
  modified,
} = {}) {
  if (!Array.isArray(chapters) || chapters.length === 0) {
    throw new Error('At least one chapter is required to build an EPUB.')
  }

  const id = identifier || `urn:uuid:${randomId()}`
  const stamp = modified || new Date().toISOString().replace(/\.\d+Z$/, 'Z')
  const safeTitle = title || 'E-book'

  const chapterFiles = chapters.map((chapter, index) => ({
    name: `OEBPS/chapter-${index + 1}.xhtml`,
    id: `chapter-${index + 1}`,
    chapter,
    label: chapter.title || `Capítulo ${index + 1}`,
  }))

  const manifestItems = [
    '<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>',
    '<item id="titlepage" href="title.xhtml" media-type="application/xhtml+xml"/>',
    '<item id="styles" href="styles.css" media-type="text/css"/>',
    ...chapterFiles.map(
      (file) =>
        `<item id="${file.id}" href="${file.name.replace('OEBPS/', '')}" media-type="application/xhtml+xml"/>`,
    ),
  ].join('\n    ')

  const spineItems = [
    '<itemref idref="titlepage"/>',
    ...chapterFiles.map((file) => `<itemref idref="${file.id}"/>`),
  ].join('\n    ')

  const navLinks = chapterFiles
    .map(
      (file) =>
        `<li><a href="${file.name.replace('OEBPS/', '')}">${escapeXml(file.label)}</a></li>`,
    )
    .join('\n      ')

  const contentOpf = `<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="book-id" xml:lang="${escapeXml(language)}">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="book-id">${escapeXml(id)}</dc:identifier>
    <dc:title>${escapeXml(safeTitle)}</dc:title>
    <dc:language>${escapeXml(language)}</dc:language>
    <dc:creator>${escapeXml(author)}</dc:creator>
    <meta property="dcterms:modified">${escapeXml(stamp)}</meta>
  </metadata>
  <manifest>
    ${manifestItems}
  </manifest>
  <spine>
    ${spineItems}
  </spine>
</package>`

  const nav = xhtmlPage(
    safeTitle,
    `<nav epub:type="toc" id="toc">
  <h1>Sumário</h1>
  <ol>
      ${navLinks}
  </ol>
</nav>`,
    language,
  )

  const titlePage = xhtmlPage(
    safeTitle,
    `<section class="title-page">
  <p class="eyebrow">E-bookFlow</p>
  <h1>${escapeXml(safeTitle)}</h1>
  <p>${escapeXml(author)}</p>
</section>`,
    language,
  )

  const containerXml = `<?xml version="1.0" encoding="utf-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`

  const files = [
    { name: 'mimetype', data: encoder.encode('application/epub+zip') },
    { name: 'META-INF/container.xml', data: encoder.encode(containerXml) },
    { name: 'OEBPS/content.opf', data: encoder.encode(contentOpf) },
    { name: 'OEBPS/nav.xhtml', data: encoder.encode(nav) },
    { name: 'OEBPS/title.xhtml', data: encoder.encode(titlePage) },
    { name: 'OEBPS/styles.css', data: encoder.encode(STYLES) },
    ...chapterFiles.map((file) => ({
      name: file.name,
      data: encoder.encode(chapterDocument(file.chapter, language)),
    })),
  ]

  return { bytes: createZip(files), chapters: chapterFiles.length }
}

const ALLOWED_BLOCKS = new Set([
  'p',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'ul',
  'ol',
  'li',
  'blockquote',
  'pre',
  'figure',
  'figcaption',
])

const ALLOWED_INLINE = new Set(['strong', 'em', 'code', 'sub', 'sup'])

function serializeNode(node) {
  if (!node) return ''

  if (node.nodeType === 3) return escapeXml(node.textContent || '')
  if (node.nodeType !== 1) return ''

  const tag = node.tagName?.toLowerCase()
  if (!tag) return ''

  if (tag === 'br') return '<br/>'
  if (tag === 'hr') return '<hr/>'

  const children = Array.from(node.childNodes || [])
    .map(serializeNode)
    .join('')

  if (tag === 'b') return `<strong>${children}</strong>`
  if (tag === 'i') return `<em>${children}</em>`
  if (ALLOWED_INLINE.has(tag)) return `<${tag}>${children}</${tag}>`

  if (tag === 'a') {
    const href = node.getAttribute('href') || ''
    return /^(https?:|mailto:|#)/i.test(href)
      ? `<a href="${escapeXml(href)}">${children}</a>`
      : `<span>${children}</span>`
  }

  if (tag === 'img') {
    const alt = node.getAttribute('alt') || ''
    return alt ? `<span>${escapeXml(alt)}</span>` : ''
  }

  if (tag === 'h1') return `<h2>${children}</h2>`
  if (ALLOWED_BLOCKS.has(tag)) return `<${tag}>${children}</${tag}>`

  // Unknown containers (div, section, span) keep their content inline safe.
  return children
}

/**
 * Convert the AI generated document into EPUB friendly XHTML snippets.
 * Requires a browser DOM (DOMParser) because the editor and reader also use it.
 */
export function extractEpubContent(html) {
  const parser = new DOMParser()
  const doc = parser.parseFromString(String(html || ''), 'text/html')
  const title =
    doc.querySelector('.cover__title')?.textContent?.trim() ||
    doc.title ||
    'E-book'

  const sections = Array.from(
    doc.querySelectorAll(
      'main.ebook section.section, main.ebook section.chapter',
    ),
  )

  const chapters = sections.map((section, index) => {
    const isIntro = section.id === 'introducao'
    const isConclusion = section.id === 'conclusao'
    const eyebrow =
      section.querySelector('.eyebrow')?.textContent?.trim() ||
      section.querySelector('.chapter__number')?.textContent?.trim() ||
      (isIntro
        ? 'Introdução'
        : isConclusion
          ? 'Conclusão'
          : `Capítulo ${index + 1}`)
    const heading =
      section.querySelector('.chapter__title')?.textContent?.trim() ||
      section.querySelector('h2')?.textContent?.trim() ||
      eyebrow
    const body = section.querySelector('.rich')
    const htmlContent = body
      ? Array.from(body.childNodes).map(serializeNode).join('')
      : Array.from(section.childNodes).map(serializeNode).join('')

    return { label: eyebrow, title: heading, html: htmlContent }
  })

  if (chapters.length > 0) return { title, chapters }

  const main = doc.querySelector('main') || doc.body
  const fallbackHtml = Array.from(main?.childNodes || [])
    .map(serializeNode)
    .join('')

  return {
    title,
    chapters: [
      {
        label: 'E-book',
        title,
        html:
          fallbackHtml ||
          `<p>${escapeXml(doc.body?.textContent?.trim() || '')}</p>`,
      },
    ],
  }
}

export function buildEpubFromHtml(html, { title, author, language } = {}) {
  const extracted = extractEpubContent(html)
  return buildEpubBytes({
    title: title || extracted.title,
    author,
    language,
    chapters: extracted.chapters,
  })
}

export function downloadEpubBytes(bytes, title) {
  const blob = new Blob([bytes], { type: 'application/epub+zip' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = epubFileName(title)
  anchor.rel = 'noopener'
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}
