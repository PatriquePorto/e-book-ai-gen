const ALLOWED_TAGS = new Set([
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
  'code',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'sub',
  'sup',
  'br',
  'hr',
  'a',
  'figure',
  'figcaption',
  'table',
  'thead',
  'tbody',
  'tfoot',
  'tr',
  'th',
  'td',
  'div',
  'span',
  'img',
])

const DROPPED_TAGS = new Set([
  'script',
  'style',
  'iframe',
  'object',
  'embed',
  'form',
  'input',
  'button',
  'textarea',
  'select',
  'option',
  'meta',
  'link',
  'base',
  'noscript',
  'template',
  'svg',
  'canvas',
  'audio',
  'video',
])

const BLOCK_SELECTOR =
  'p, div, section, article, h1, h2, h3, h4, h5, h6, ul, ol, blockquote, pre, table, figure, hr'

function escapeText(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function escapeAttribute(value) {
  return escapeText(value).replace(/"/g, '&quot;')
}

function safeLink(value) {
  const url = String(value || '').trim()
  return /^(https?:|mailto:|#)/i.test(url) ? url : ''
}

function safeImageSource(value) {
  const url = String(value || '').trim()
  if (/^https?:\/\//i.test(url)) return url
  if (/^data:image\/(png|jpe?g|gif|webp);base64,/i.test(url)) return url
  return ''
}

function safeSpan(value) {
  const number = Number(value)
  if (!Number.isInteger(number) || number < 1 || number > 20) return ''
  return String(number)
}

function serializeClean(node) {
  if (!node) return ''

  if (node.nodeType === 3) return escapeText(node.textContent || '')
  if (node.nodeType !== 1) return ''

  const tag = node.tagName?.toLowerCase()
  if (!tag || DROPPED_TAGS.has(tag)) return ''

  const children = Array.from(node.childNodes || [])
    .map(serializeClean)
    .join('')

  if (tag === 'br') return '<br>'
  if (tag === 'hr') return '<hr>'

  if (tag === 'b') return children ? `<strong>${children}</strong>` : ''
  if (tag === 'i') return children ? `<em>${children}</em>` : ''
  if (tag === 'h1') return children ? `<h2>${children}</h2>` : ''

  if (tag === 'img') {
    const src = safeImageSource(node.getAttribute('src'))
    if (!src) return ''
    const alt = node.getAttribute('alt') || ''
    return `<img src="${escapeAttribute(src)}" alt="${escapeAttribute(alt)}">`
  }

  if (tag === 'a') {
    const href = safeLink(node.getAttribute('href'))
    if (!href) return children
    const title = node.getAttribute('title')
    return `<a href="${escapeAttribute(href)}"${
      title ? ` title="${escapeAttribute(title)}"` : ''
    }>${children}</a>`
  }

  if (!ALLOWED_TAGS.has(tag)) {
    if (BLOCK_SELECTOR.includes(tag) || tag === 'section' || tag === 'article') {
      return children ? `<p>${children}</p>` : ''
    }
    return children
  }

  if (tag === 'div') {
    if (!children) return ''
    const hasBlockChildren = Array.from(node.children || []).some((child) =>
      child.matches?.(BLOCK_SELECTOR),
    )
    return hasBlockChildren ? `<div>${children}</div>` : `<p>${children}</p>`
  }

  if (tag === 'td' || tag === 'th') {
    const colspan = safeSpan(node.getAttribute('colspan'))
    const rowspan = safeSpan(node.getAttribute('rowspan'))
    const attrs = [
      colspan ? ` colspan="${colspan}"` : '',
      rowspan ? ` rowspan="${rowspan}"` : '',
    ].join('')
    return children || tag === 'td' ? `<${tag}${attrs}>${children || '<br>'}</${tag}>` : ''
  }

  if (tag === 'p' && !children) return '<p><br></p>'

  return `<${tag}>${children}</${tag}>`
}

/**
 * Remove unsafe markup and inline styles from editor/HTML chapter content.
 * The generated document is not trusted HTML: keep only a small editorial
 * vocabulary so previews, saved documents and EPUB exports stay consistent.
 */
export function sanitizeChapterHtml(html) {
  if (typeof html !== 'string' || !html.trim()) return ''

  if (typeof DOMParser === 'undefined') {
    return html
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .trim()
  }

  const doc = new DOMParser().parseFromString(
    `<body>${html}</body>`,
    'text/html',
  )

  return Array.from(doc.body.childNodes).map(serializeClean).join('')
}

/**
 * Read the generated e-book document into editable chapters.
 * Intro/conclusion sections use their eyebrow as heading; chapters use the
 * dedicated `.chapter__title`. Everything falls back to one chapter when a
 * legacy document does not follow the generated structure.
 */
export function parseEbookDocument(html) {
  const fallbackTitle = 'E-book sem título'
  if (typeof DOMParser === 'undefined' || typeof html !== 'string') {
    return { title: fallbackTitle, chapters: [] }
  }

  const doc = new DOMParser().parseFromString(html, 'text/html')
  const title =
    doc.querySelector('.cover__title')?.textContent?.trim() ||
    doc.title?.trim() ||
    fallbackTitle

  const sections = Array.from(
    doc.querySelectorAll(
      'main.ebook section.section, main.ebook section.chapter',
    ),
  )

  if (sections.length > 0) {
    const chapters = sections.map((section, index) => {
      const isIntro = section.id === 'introducao'
      const isConclusion = section.id === 'conclusao'
      const label =
        section.querySelector('.eyebrow')?.textContent?.trim() ||
        section.querySelector('.chapter__number')?.textContent?.trim() ||
        (isIntro
          ? 'Introdução'
          : isConclusion
            ? 'Conclusão'
            : `Capítulo ${index + 1}`)
      const headingElement = section.querySelector('.chapter__title')
      const titleText =
        headingElement?.textContent?.trim() ||
        section.querySelector('h2')?.textContent?.trim() ||
        label
      const body = section.querySelector('.rich')

      return {
        id: section.id || `secao-${index + 1}`,
        label,
        title: titleText,
        editableTitle: Boolean(headingElement),
        html: sanitizeChapterHtml(body ? body.innerHTML : section.innerHTML),
      }
    })

    return { title, chapters }
  }

  const body = doc.querySelector('main') || doc.body
  const bodyHtml = body ? body.innerHTML : ''

  return {
    title,
    chapters: [
      {
        id: 'conteudo',
        label: 'Conteúdo',
        title,
        editableTitle: true,
        html: sanitizeChapterHtml(bodyHtml),
      },
    ],
  }
}

/**
 * Write edited title/chapters back into the original standalone document so
 * its embedded theme CSS, cover, print rules and colophon stay untouched.
 */
export function serializeEbookDocument(originalHtml, { title, chapters = [] } = {}) {
  const cleanTitle = String(title || '').trim() || 'E-book'
  const parser = new DOMParser()
  const doc = parser.parseFromString(String(originalHtml || ''), 'text/html')

  doc.title = cleanTitle
  const coverTitle = doc.querySelector('.cover__title')
  if (coverTitle) coverTitle.textContent = cleanTitle

  const sections = Array.from(
    doc.querySelectorAll(
      'main.ebook section.section, main.ebook section.chapter',
    ),
  )

  if (sections.length > 0) {
    sections.forEach((section, index) => {
      const chapter = chapters[index]
      if (!chapter) return

      const nextTitle =
        String(chapter.title || '').trim() ||
        String(chapter.label || '').trim() ||
        cleanTitle

      const heading = section.querySelector('.chapter__title')
      if (heading && chapter.editableTitle !== false) {
        heading.textContent = nextTitle
      }

      const rich = section.querySelector('.rich')
      if (rich) {
        rich.innerHTML = sanitizeChapterHtml(chapter.html)
      }

      if (heading) {
        const tocLink = Array.from(doc.querySelectorAll('.toc a')).find(
          (anchor) => anchor.getAttribute('href') === `#${section.id}`,
        )
        const tocLabel = tocLink?.querySelector('span:last-child')
        if (tocLabel) tocLabel.textContent = nextTitle
      }
    })
  } else if (chapters.length > 0) {
    const main = doc.querySelector('main.ebook') || doc.body
    if (main) {
      main.innerHTML = chapters
        .map(
          (chapter, index) => `<section class="chapter" id="capitulo-${index + 1}">
        <p class="chapter__number">Capítulo ${index + 1}</p>
        <h2 class="chapter__title">${escapeText(chapter.title || `Capítulo ${index + 1}`)}</h2>
        <div class="rich">${sanitizeChapterHtml(chapter.html)}</div>
      </section>`,
        )
        .join('\n')
    }
  }

  return `<!DOCTYPE html>\n${doc.documentElement.outerHTML}`
}

export function plainTextFromHtml(html) {
  if (!html) return ''
  if (typeof DOMParser !== 'undefined') {
    const doc = new DOMParser().parseFromString(String(html), 'text/html')
    return (doc.body.textContent || '').replace(/\s+/g, ' ').trim()
  }
  return String(html)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function countWords(html) {
  const text = plainTextFromHtml(html)
  if (!text) return 0
  return text.split(/\s+/).filter(Boolean).length
}

export function countChaptersWords(chapters = []) {
  return chapters.reduce((total, chapter) => total + countWords(chapter.html), 0)
}

export function readingMinutes(words) {
  if (!Number.isFinite(words) || words <= 0) return 0
  return Math.max(1, Math.round(words / 200))
}
