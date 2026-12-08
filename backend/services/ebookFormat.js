const THEMES = {
  atlas: {
    id: 'atlas',
    label: 'Editorial',
    keywords: ['printed-book', 'generous serif'],
    pageBackground: '#F3EEE4',
    paper: '#FBF7EF',
    coverBackground: '#F2EDE3',
    coverInk: '#211F1A',
    ink: '#211F1A',
    muted: '#736C5E',
    accent: '#8E4B32',
    accentSoft: '#EFE3D8',
    line: '#D9D1C2',
    display:
      "'Iowan Old Style', 'Palatino Linotype', 'Book Antiqua', Georgia, serif",
    body: "'Inter', 'Helvetica Neue', Arial, sans-serif",
  },
  mono: {
    id: 'mono',
    label: 'Minimalista',
    keywords: ['monochrome', 'quiet grid'],
    pageBackground: '#101010',
    paper: '#171717',
    coverBackground: '#141414',
    coverInk: '#F2F2F0',
    ink: '#F2F2F0',
    muted: '#9C9C98',
    accent: '#E8E8E4',
    accentSoft: '#242424',
    line: '#2B2B2B',
    display: "'Inter', 'Helvetica Neue', Arial, sans-serif",
    body: "'Inter', 'Helvetica Neue', Arial, sans-serif",
  },
  prisma: {
    id: 'prisma',
    label: 'Moderno',
    keywords: ['color blocks', 'precise typography'],
    pageBackground: '#F3F1FF',
    paper: '#FFFFFF',
    coverBackground: '#E8E4FF',
    coverInk: '#241A4A',
    ink: '#241A4A',
    muted: '#6C6394',
    accent: '#6D4AFF',
    accentSoft: '#E8E4FF',
    line: '#DCD6F5',
    display: "'Inter', 'Helvetica Neue', Arial, sans-serif",
    body: "'Inter', 'Helvetica Neue', Arial, sans-serif",
  },
  noir: {
    id: 'noir',
    label: 'Luxuoso',
    keywords: ['discreet gold', 'deep black'],
    pageBackground: '#0D0D0D',
    paper: '#151513',
    coverBackground: '#0D0D0D',
    coverInk: '#EEE6D4',
    ink: '#EEE6D4',
    muted: '#A79E89',
    accent: '#C8A96B',
    accentSoft: '#2A2620',
    line: '#2A2723',
    display: "Georgia, 'Times New Roman', serif",
    body: "'Inter', 'Helvetica Neue', Arial, sans-serif",
  },
  vetor: {
    id: 'vetor',
    label: 'Negócios',
    keywords: ['executive clarity', 'business'],
    pageBackground: '#E9EEF5',
    paper: '#F8FAFD',
    coverBackground: '#E9EEF5',
    coverInk: '#172033',
    ink: '#172033',
    muted: '#5D6A80',
    accent: '#1E5BD6',
    accentSoft: '#DCE7FA',
    line: '#D5E0EE',
    display: "'Inter', 'Helvetica Neue', Arial, sans-serif",
    body: "'Inter', 'Helvetica Neue', Arial, sans-serif",
  },
  fauve: {
    id: 'fauve',
    label: 'Criativo',
    keywords: ['unfiltered', 'free composition'],
    pageBackground: '#FFE9DF',
    paper: '#FFF7F2',
    coverBackground: '#FF7B5C',
    coverInk: '#2E120C',
    ink: '#2E120C',
    muted: '#6F2C1E',
    accent: '#C23A18',
    accentSoft: '#FFE0D4',
    line: '#F0C9B9',
    display: "'Inter', 'Helvetica Neue', Arial, sans-serif",
    body: "'Inter', 'Helvetica Neue', Arial, sans-serif",
  },
  catedra: {
    id: 'catedra',
    label: 'Acadêmico',
    keywords: ['scholarly', 'academic'],
    pageBackground: '#EDE7DA',
    paper: '#FAF6EC',
    coverBackground: '#EDE7DA',
    coverInk: '#1D2A26',
    ink: '#1D2A26',
    muted: '#68736B',
    accent: '#315B4A',
    accentSoft: '#E1E8DF',
    line: '#D8D2C4',
    display:
      "'Iowan Old Style', 'Palatino Linotype', 'Book Antiqua', Georgia, serif",
    body: "'Inter', 'Helvetica Neue', Arial, sans-serif",
  },
  folha: {
    id: 'folha',
    label: 'Revista',
    keywords: ['magazine', 'invite browsing'],
    pageBackground: '#F6F2E9',
    paper: '#FFFDF8',
    coverBackground: '#F6F2E9',
    coverInk: '#191817',
    ink: '#191817',
    muted: '#736C61',
    accent: '#DE4D2F',
    accentSoft: '#FBE3DA',
    line: '#E6DFD2',
    display: "Georgia, 'Times New Roman', serif",
    body: "'Inter', 'Helvetica Neue', Arial, sans-serif",
  },
  minimal: {
    id: 'minimal',
    label: 'Minimal',
    pageBackground: '#F3EEE3',
    paper: '#FBF8F2',
    coverBackground: '#E7DFCF',
    coverInk: '#1E2A23',
    ink: '#1E2A23',
    muted: '#6E7869',
    accent: '#3F5D4A',
    accentSoft: '#DCE4DB',
    line: '#DAD2C2',
    display:
      "'Iowan Old Style', 'Palatino Linotype', 'Book Antiqua', Georgia, serif",
    body: "'Inter', 'Helvetica Neue', Arial, sans-serif",
  },
  modern: {
    id: 'modern',
    label: 'Moderno',
    pageBackground: '#F3F1FF',
    paper: '#FFFFFF',
    coverBackground: '#241A4A',
    coverInk: '#F5F2FF',
    ink: '#241A4A',
    muted: '#6C6394',
    accent: '#6D4AFF',
    accentSoft: '#E8E4FF',
    line: '#DCD6F5',
    display: "'Inter', 'Helvetica Neue', Arial, sans-serif",
    body: "'Inter', 'Helvetica Neue', Arial, sans-serif",
  },
  elegant: {
    id: 'elegant',
    label: 'Elegante',
    pageBackground: '#0E1320',
    paper: '#151C2B',
    coverBackground: '#121826',
    coverInk: '#F1EDE2',
    ink: '#F1EDE2',
    muted: '#9CA5C1',
    accent: '#C9A96A',
    accentSoft: '#2A3248',
    line: '#2A3248',
    display: "Georgia, 'Times New Roman', serif",
    body: "'Inter', 'Helvetica Neue', Arial, sans-serif",
  },
  creative: {
    id: 'creative',
    label: 'Criativo',
    pageBackground: '#FFE9DF',
    paper: '#FFF7F2',
    coverBackground: '#F48162',
    coverInk: '#2B120B',
    ink: '#2B120B',
    muted: '#692B1D',
    accent: '#D94F2B',
    accentSoft: '#FFE0D4',
    line: '#F0C9B9',
    display: "'Inter', 'Helvetica Neue', Arial, sans-serif",
    body: "'Inter', 'Helvetica Neue', Arial, sans-serif",
  },
}

const LANGUAGE_TAGS = {
  'pt-br': 'pt-BR',
  pt: 'pt-BR',
  portuguese: 'pt-BR',
  'portuguese (brazil)': 'pt-BR',
  'portuguese (portugal)': 'pt-BR',
  en: 'en',
  english: 'en',
  es: 'es',
  spanish: 'es',
  fr: 'fr',
  french: 'fr',
}

const LABELS = {
  'pt-BR': {
    cover: 'Capa',
    toc: 'Sumário',
    tocTitle: 'O que você vai encontrar',
    introduction: 'Introdução',
    chapter: 'Capítulo',
    conclusion: 'Conclusão',
    chapters: 'capítulos',
    generated: 'Gerado com E-bookFlow',
    keyPoints: 'Pontos-chave',
  },
  en: {
    cover: 'Cover',
    toc: 'Contents',
    tocTitle: 'What you will find',
    introduction: 'Introduction',
    chapter: 'Chapter',
    conclusion: 'Conclusion',
    chapters: 'chapters',
    generated: 'Generated with E-bookFlow',
    keyPoints: 'Key takeaways',
  },
  es: {
    cover: 'Portada',
    toc: 'Índice',
    tocTitle: 'Lo que vas a encontrar',
    introduction: 'Introducción',
    chapter: 'Capítulo',
    conclusion: 'Conclusión',
    chapters: 'capítulos',
    generated: 'Generado con E-bookFlow',
    keyPoints: 'Puntos clave',
  },
  fr: {
    cover: 'Couverture',
    toc: 'Sommaire',
    tocTitle: 'Ce que vous allez découvrir',
    introduction: 'Introduction',
    chapter: 'Chapitre',
    conclusion: 'Conclusion',
    chapters: 'chapitres',
    generated: 'Généré avec E-bookFlow',
    keyPoints: 'Points clés',
  },
}

function decodeBasicEntities(value) {
  return String(value ?? '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;|&apos;/gi, "'")
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function cleanText(value, maxLength = 220) {
  const text = decodeBasicEntities(String(value ?? '').replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim()

  return text.slice(0, maxLength)
}

function stripCodeFences(value) {
  const text = String(value ?? '').trim()
  const fenced = text.match(
    /^```(?:html|json|markdown|md|text)?\s*([\s\S]*?)\s*```$/i,
  )

  return fenced ? fenced[1].trim() : text
}

function resolveTheme(themeId, themePrompt = '') {
  if (themeId && THEMES[themeId]) return THEMES[themeId]

  const hint = String(themePrompt || '').toLowerCase()
  const match = Object.values(THEMES).find(
    (theme) =>
      hint.includes(theme.id) ||
      (theme.keywords || []).some((keyword) => hint.includes(keyword)),
  )

  return match || THEMES.modern
}

function resolveLanguageTag(languageId, languagePrompt = '') {
  const id = String(languageId || '').toLowerCase()
  if (LANGUAGE_TAGS[id]) return LANGUAGE_TAGS[id]

  const hint = String(languagePrompt || '').toLowerCase().trim()
  const match = Object.keys(LANGUAGE_TAGS)
    .sort((a, b) => b.length - a.length)
    .find((key) => hint.includes(key))

  return match ? LANGUAGE_TAGS[match] : 'pt-BR'
}

function parseOutline(raw, expectedChapters) {
  const text = stripCodeFences(raw)
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')

  if (start === -1 || end === -1 || end <= start) {
    throw new Error('The AI did not return a JSON outline.')
  }

  const jsonText = text
    .slice(start, end + 1)
    .replace(/,\s*([}\]])/g, '$1')

  let data
  try {
    data = JSON.parse(jsonText)
  } catch {
    throw new Error('The AI returned an invalid JSON outline.')
  }

  const source = data?.ebook ?? data
  const title = cleanText(source?.title, 160)
  const chapters = Array.isArray(source?.chapters) ? source.chapters : []

  if (!title) {
    throw new Error('The AI outline is missing a title.')
  }

  const normalizedChapters = chapters
    .map((chapter) => {
      if (typeof chapter === 'string') {
        return { title: cleanText(chapter, 160), summary: '' }
      }

      const chapterTitle = cleanText(
        chapter?.title ?? chapter?.name,
        160,
      )
      const summary = cleanText(
        chapter?.summary ??
          chapter?.description ??
          chapter?.overview ??
          chapter?.outline,
        700,
      )

      return { title: chapterTitle, summary: summary || chapterTitle }
    })
    .filter((chapter) => chapter.title)

  const expected = Number(expectedChapters)
  if (
    Number.isInteger(expected) &&
    expected > 0 &&
    normalizedChapters.length !== expected
  ) {
    const error = new Error(
      `The AI returned ${normalizedChapters.length} chapters instead of ${expected}.`,
    )
    error.code = 'OUTLINE_CHAPTER_COUNT'
    error.actual = normalizedChapters.length
    error.expected = expected
    throw error
  }

  if (!normalizedChapters.length) {
    throw new Error('The AI outline does not contain any chapters.')
  }

  return {
    title,
    subtitle: cleanText(source?.subtitle, 240),
    tagline: cleanText(source?.tagline, 320),
    chapters: normalizedChapters,
  }
}

const BLOCKED_TAGS =
  'script|style|link|meta|title|base|iframe|object|embed|form|input|button|textarea|select|option|svg|math|noscript|template'

function textToParagraphs(value) {
  const blocks = String(value ?? '')
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)

  return blocks.map((block) => `<p>${escapeHtml(block)}</p>`).join('\n')
}

function extractHtmlFragment(raw) {
  let html = stripCodeFences(raw).trim()
  if (!html) return ''

  const bodyMatch = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)
  if (bodyMatch) html = bodyMatch[1]

  html = html
    .replace(/<!doctype[^>]*>/gi, '')
    .replace(/<head\b[^>]*>[\s\S]*?<\/head>/gi, '')
    .replace(/<\/?html\b[^>]*>/gi, '')
    .replace(/<\/?body\b[^>]*>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')

  html = html
    .replace(
      new RegExp(`<(${BLOCKED_TAGS})\\b[\\s\\S]*?<\\/\\1>`, 'gi'),
      '',
    )
    .replace(new RegExp(`<(${BLOCKED_TAGS})\\b[^>]*\\/?>`, 'gi'), '')

  html = html
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(
      /\s+(?:style|class|id|srcdoc|formaction|xlink:href)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi,
      '',
    )
    .replace(
      /\s+(?:href|src)\s*=\s*(?:"|')?\s*(?:javascript|data:text\/html)[^"'\s>]*(?:"|')?/gi,
      '',
    )

  html = html.replace(/<img\b[^>]*>/gi, (tag) => {
    const src = tag.match(
      /\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i,
    )
    const url = src ? src[1] || src[2] || src[3] || '' : ''

    return /^https?:\/\//i.test(url) ? tag : ''
  })

  html = html.replace(/<h1(\s[^>]*)?>/gi, '<h2$1>').replace(/<\/h1>/gi, '</h2>')

  const hasMarkup = /<[a-z][a-z0-9-]*[\s>]/i.test(html)
  if (!hasMarkup) {
    return textToParagraphs(html)
  }

  const textOnly = html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .trim()

  if (!textOnly && !/<(img|hr|table|figure)\b/i.test(html)) {
    return ''
  }

  return html.trim()
}

function renderEbookDocument({
  title,
  subtitle,
  tagline,
  introduction,
  chapters,
  conclusion,
  themeId,
  themePrompt,
  languageTag,
  languagePrompt,
}) {
  const theme = resolveTheme(themeId, themePrompt)
  const lang = resolveLanguageTag(languageTag, languagePrompt)
  const labels = LABELS[lang] || LABELS['pt-BR']
  const safeTitle = escapeHtml(title || 'E-book')
  const safeSubtitle = escapeHtml(subtitle || '')
  const safeTagline = escapeHtml(tagline || '')
  const chapterCount = chapters.length
  const year = new Date().getFullYear()

  const tocItems = [
    `<li><a href="#introducao"><span class="toc__num" aria-hidden="true">·</span><span>${escapeHtml(labels.introduction)}</span></a></li>`,
    ...chapters.map(
      (chapter, index) =>
        `<li><a href="#capitulo-${index + 1}"><span class="toc__num">${String(
          index + 1,
        ).padStart(2, '0')}</span><span>${escapeHtml(chapter.title)}</span></a></li>`,
    ),
    `<li><a href="#conclusao"><span class="toc__num" aria-hidden="true">·</span><span>${escapeHtml(labels.conclusion)}</span></a></li>`,
  ].join('\n')

  const chapterSections = chapters
    .map(
      (chapter, index) => `<section class="chapter" id="capitulo-${index + 1}">
        <p class="chapter__number">${escapeHtml(labels.chapter)} ${index + 1}</p>
        <h2 class="chapter__title">${escapeHtml(chapter.title)}</h2>
        <div class="rich">${chapter.content}</div>
      </section>`,
    )
    .join('\n')

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="generator" content="E-bookFlow" />
  <title>${safeTitle}</title>
  <style>
    :root {
      --page: ${theme.pageBackground};
      --paper: ${theme.paper};
      --cover-bg: ${theme.coverBackground};
      --cover-ink: ${theme.coverInk};
      --ink: ${theme.ink};
      --muted: ${theme.muted};
      --accent: ${theme.accent};
      --accent-soft: ${theme.accentSoft};
      --line: ${theme.line};
      --display: ${theme.display};
      --body: ${theme.body};
    }

    *, *::before, *::after { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body {
      margin: 0;
      background: var(--page);
      color: var(--ink);
      font-family: var(--body);
      font-size: 16px;
      line-height: 1.7;
      -webkit-font-smoothing: antialiased;
      text-rendering: optimizeLegibility;
    }
    a { color: var(--accent); text-decoration-thickness: 1px; text-underline-offset: 3px; }
    .ebook {
      width: min(100%, 920px);
      margin: 0 auto;
      background: var(--paper);
      box-shadow: 0 30px 80px rgba(15, 23, 42, 0.12);
    }
    .cover {
      min-height: 100vh;
      min-height: 100dvh;
      padding: clamp(32px, 6vw, 72px);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 48px;
      background: var(--cover-bg);
      color: var(--cover-ink);
    }
    .cover__top, .cover__bottom {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      font-size: 11px;
      letter-spacing: 0.18em;
      text-transform: uppercase;
    }
    .brand { font-weight: 700; }
    .cover__body { max-width: 720px; }
    .cover__kicker {
      margin: 0 0 18px;
      font-size: 11px;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      opacity: 0.7;
    }
    .cover__title {
      margin: 0;
      font-family: var(--display);
      font-size: clamp(44px, 8vw, 86px);
      line-height: 0.98;
      letter-spacing: -0.03em;
      text-wrap: balance;
    }
    .cover__subtitle {
      margin: 24px 0 0;
      font-size: clamp(18px, 2.6vw, 26px);
      line-height: 1.35;
      max-width: 34ch;
      opacity: 0.92;
    }
    .cover__tagline {
      margin: 16px 0 0;
      font-size: 15px;
      line-height: 1.6;
      max-width: 52ch;
      opacity: 0.72;
    }
    .cover__rule {
      width: 64px;
      height: 2px;
      margin: 32px 0 0;
      background: var(--accent);
    }
    .toc {
      padding: clamp(40px, 7vw, 88px) clamp(24px, 6vw, 72px);
      border-bottom: 1px solid var(--line);
    }
    .eyebrow {
      margin: 0 0 10px;
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: var(--accent);
    }
    .toc h2 {
      margin: 0 0 28px;
      font-family: var(--display);
      font-size: clamp(30px, 4vw, 44px);
      line-height: 1.1;
      letter-spacing: -0.02em;
    }
    .toc ol { margin: 0; padding: 0; list-style: none; }
    .toc li { border-top: 1px solid var(--line); }
    .toc li:last-child { border-bottom: 1px solid var(--line); }
    .toc a {
      display: flex;
      align-items: baseline;
      gap: 14px;
      padding: 14px 0;
      color: var(--ink);
      text-decoration: none;
    }
    .toc__num {
      flex: none;
      min-width: 2.2em;
      font-size: 11px;
      font-variant-numeric: tabular-nums;
      color: var(--accent);
      letter-spacing: 0.08em;
    }
    .section, .chapter {
      padding: clamp(40px, 7vw, 88px) clamp(24px, 6vw, 72px);
    }
    .chapter + .chapter, .section + .chapter, .chapter + .section {
      border-top: 1px solid var(--line);
    }
    .chapter__number {
      margin: 0 0 8px;
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: var(--accent);
    }
    .chapter__title {
      margin: 0 0 28px;
      font-family: var(--display);
      font-size: clamp(30px, 4.4vw, 48px);
      line-height: 1.05;
      letter-spacing: -0.025em;
      text-wrap: balance;
    }
    .rich { max-width: 68ch; }
    .rich > *:first-child { margin-top: 0; }
    .rich p { margin: 0 0 1.15em; }
    .rich h2 {
      margin: 2em 0 0.6em;
      font-family: var(--display);
      font-size: clamp(24px, 3vw, 32px);
      line-height: 1.15;
      letter-spacing: -0.015em;
    }
    .rich h3 { margin: 1.6em 0 0.5em; font-size: 17px; line-height: 1.3; }
    .rich ul, .rich ol { margin: 0 0 1.2em; padding-left: 1.25em; }
    .rich li { margin: 0.35em 0; }
    .rich blockquote {
      margin: 1.6em 0;
      padding: 18px 22px;
      border-left: 3px solid var(--accent);
      background: var(--accent-soft);
      font-family: var(--display);
      font-size: 19px;
      line-height: 1.5;
    }
    .rich strong { font-weight: 700; }
    .rich em { font-style: italic; }
    .rich hr { border: 0; border-top: 1px solid var(--line); margin: 2em 0; }
    .rich table {
      width: 100%;
      border-collapse: collapse;
      margin: 1.5em 0;
      font-size: 14px;
    }
    .rich th, .rich td {
      border: 1px solid var(--line);
      padding: 10px 12px;
      text-align: left;
      vertical-align: top;
    }
    .rich th { background: var(--accent-soft); font-weight: 700; }
    .rich pre {
      overflow-x: auto;
      padding: 16px;
      background: var(--accent-soft);
      border-radius: 10px;
      font-size: 13px;
      line-height: 1.5;
    }
    .rich code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 0.9em;
    }
    .rich img { max-width: 100%; height: auto; border-radius: 8px; }
    .rich figure { margin: 1.5em 0; }
    .rich figcaption { margin-top: 8px; font-size: 12px; color: var(--muted); }
    .colophon {
      padding: 32px clamp(24px, 6vw, 72px) 48px;
      border-top: 1px solid var(--line);
      color: var(--muted);
      font-size: 11px;
      display: flex;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }

    @media (max-width: 640px) {
      body { font-size: 15px; }
      .cover { min-height: 88vh; }
      .cover__top, .cover__bottom, .colophon { flex-direction: column; gap: 6px; }
    }

    @media print {
      @page { size: A4; margin: 18mm 16mm; }
      html, body { background: #fff !important; color: #111 !important; }
      body { font-size: 11pt; line-height: 1.55; }
      .ebook {
        width: 100%;
        max-width: none;
        box-shadow: none;
        background: #fff !important;
      }
      .cover {
        min-height: auto;
        padding: 0 0 18mm;
        background: #fff !important;
        color: #111 !important;
        border-bottom: 1px solid #111;
        page-break-after: always;
      }
      .cover__kicker, .cover__tagline, .cover__bottom {
        color: #444 !important;
        opacity: 1 !important;
      }
      .cover__title { font-size: 38pt; }
      .cover__subtitle { font-size: 15pt; }
      .toc { padding: 0; border: 0; page-break-after: always; }
      .toc a { color: #111 !important; }
      .section, .chapter {
        padding: 0;
        border-top: 0;
        page-break-before: always;
      }
      .chapter__number, .eyebrow { color: #555 !important; }
      .chapter__title { font-size: 22pt; }
      .rich h2, .rich h3, .rich blockquote, .rich table, .rich pre, .rich figure {
        page-break-inside: avoid;
      }
      .rich h2, .rich h3 { page-break-after: avoid; }
      .rich a { color: #111 !important; text-decoration: none; }
      .colophon {
        border-top: 1px solid #ccc;
        padding: 8mm 0 0;
        color: #555 !important;
      }
    }
  </style>
</head>
<body>
  <main class="ebook">
    <section class="cover" aria-label="${escapeHtml(labels.cover)}">
      <div class="cover__top">
        <span class="brand">E-bookFlow</span>
        <span>${escapeHtml(theme.label)} · ${chapterCount} ${escapeHtml(labels.chapters)}</span>
      </div>

      <div class="cover__body">
        <p class="cover__kicker">${escapeHtml(labels.generated)}</p>
        <h1 class="cover__title">${safeTitle}</h1>
        ${safeSubtitle ? `<p class="cover__subtitle">${safeSubtitle}</p>` : ''}
        ${safeTagline ? `<p class="cover__tagline">${safeTagline}</p>` : ''}
        <div class="cover__rule" aria-hidden="true"></div>
      </div>

      <div class="cover__bottom">
        <span>${escapeHtml(lang)}</span>
        <span>${year}</span>
      </div>
    </section>

    <nav class="toc" aria-label="${escapeHtml(labels.toc)}">
      <p class="eyebrow">${escapeHtml(labels.toc)}</p>
      <h2>${escapeHtml(labels.tocTitle)}</h2>
      <ol>
        ${tocItems}
      </ol>
    </nav>

    <section class="section" id="introducao">
      <p class="eyebrow">${escapeHtml(labels.introduction)}</p>
      <div class="rich">${introduction}</div>
    </section>

    ${chapterSections}

    <section class="section" id="conclusao">
      <p class="eyebrow">${escapeHtml(labels.conclusion)}</p>
      <div class="rich">${conclusion}</div>
    </section>

    <footer class="colophon">
      <span>${safeTitle}</span>
      <span>${escapeHtml(labels.generated)}</span>
    </footer>
  </main>
</body>
</html>`
}

module.exports = {
  THEMES,
  LABELS,
  escapeHtml,
  cleanText,
  stripCodeFences,
  resolveTheme,
  resolveLanguageTag,
  parseOutline,
  extractHtmlFragment,
  textToParagraphs,
  renderEbookDocument,
}
