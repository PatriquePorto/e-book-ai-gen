const {
  AIError,
  sendPrompt,
  isAbortError,
} = require('../config/ai')
const {
  parseOutline,
  extractHtmlFragment,
  renderEbookDocument,
  resolveLanguageTag,
} = require('./ebookFormat')
const {
  buildOutlinePrompt,
  buildIntroductionPrompt,
  buildChapterPrompt,
  buildConclusionPrompt,
} = require('./ebookPrompts')

const OUTLINE_MAX_TOKENS = 4000
const SECTION_MAX_TOKENS = 4000
// Tinsel sometimes routes to an upstream that caps output near 4k tokens, so
// give it enough headroom for a full chapter. The request is only a ceiling;
// models stop when the chapter is complete.
const CHAPTER_MAX_TOKENS = 12000
const OUTLINE_ATTEMPTS = 2
const FRAGMENT_ATTEMPTS = 2

function log(...args) {
  console.log('[ebook]', ...args)
}

function throwIfAborted(signal) {
  if (!signal?.aborted) return

  const error = new Error('Generation cancelled.')
  error.name = 'AbortError'
  error.code = 'ABORTED'
  throw error
}

function isRetryableOutputError(error) {
  // Provider-level failures (empty/incomplete responses, rate limits, timeouts)
  // are already retried inside sendPrompt. The generator only retries when the
  // provider returned text that could not be turned into a usable section.
  return error?.code === 'AI_EMPTY_SECTION'
}

async function generateOutline(input, send, signal) {
  let correction = ''
  let lastError = null

  for (let attempt = 1; attempt <= OUTLINE_ATTEMPTS; attempt += 1) {
    throwIfAborted(signal)

    try {
      const raw = await send({
        input: buildOutlinePrompt({ ...input, correction }),
        maxOutputTokens: OUTLINE_MAX_TOKENS,
        temperature: 0.6,
        signal,
        label: 'outline',
      })

      return parseOutline(raw, input.numberOfChapters)
    } catch (error) {
      if (isAbortError(error) || signal?.aborted) throw error

      lastError = error

      if (error instanceof AIError && !isRetryableOutputError(error)) {
        throw error
      }

      correction = `The previous response could not be used: ${error.message}. Return exactly ${input.numberOfChapters} chapters in the required JSON shape.`

      log(`outline attempt ${attempt} failed: ${error.message}`)
    }
  }

  throw lastError
}

async function generateFragment({
  prompt,
  maxOutputTokens,
  label,
  send,
  signal,
}) {
  let currentPrompt = prompt
  let lastError = null

  for (let attempt = 1; attempt <= FRAGMENT_ATTEMPTS; attempt += 1) {
    throwIfAborted(signal)

    try {
      const raw = await send({
        input: currentPrompt,
        maxOutputTokens,
        temperature: 0.75,
        signal,
        label,
      })

      const html = extractHtmlFragment(raw)
      if (html) return html

      throw new AIError('The AI returned an empty section.', {
        code: 'AI_EMPTY_SECTION',
        statusCode: 502,
        retryable: true,
      })
    } catch (error) {
      if (isAbortError(error) || signal?.aborted) throw error

      lastError = error

      if (error instanceof AIError && !isRetryableOutputError(error)) {
        throw error
      }

      log(`${label} attempt ${attempt} failed: ${error.message}`)

      currentPrompt = `${prompt}

IMPORTANT: The previous attempt did not return usable HTML. Return ONLY the HTML fragment, starting directly with a <p> or <h2> tag. Do not use markdown fences and do not add explanations.`
    }
  }

  throw lastError
}

async function generateEbookDocument(input, deps = {}) {
  const send = deps.sendPrompt || sendPrompt
  const onProgress =
    typeof deps.onProgress === 'function' ? deps.onProgress : null
  const signal = input.signal
  const startedAt = Date.now()
  const languageTag = resolveLanguageTag(input.languageId, input.language)

  throwIfAborted(signal)

  log('outline start', {
    chapters: input.numberOfChapters,
    language: languageTag,
  })
  onProgress?.({ stage: 'outline', current: 0, total: 1 })

  const outline = await generateOutline(
    { ...input, languageTag },
    send,
    signal,
  )

  log('outline ready', outline.title)
  onProgress?.({
    stage: 'introduction',
    current: 0,
    total: outline.chapters.length,
  })

  const introduction = await generateFragment({
    prompt: buildIntroductionPrompt({ ...input, outline }),
    maxOutputTokens: SECTION_MAX_TOKENS,
    label: 'introduction',
    send,
    signal,
  })

  log('introduction ready')

  const targetWords = Math.max(
    900,
    Math.min(2200, Math.round(14000 / outline.chapters.length)),
  )
  const chapters = []

  for (let index = 0; index < outline.chapters.length; index += 1) {
    throwIfAborted(signal)

    const chapter = outline.chapters[index]
    onProgress?.({
      stage: 'chapter',
      current: index + 1,
      total: outline.chapters.length,
      title: chapter.title,
    })

    const content = await generateFragment({
      prompt: buildChapterPrompt({
        ...input,
        outline,
        chapter,
        index: index + 1,
        total: outline.chapters.length,
        targetWords,
        languageTag,
      }),
      maxOutputTokens: CHAPTER_MAX_TOKENS,
      label: `chapter ${index + 1}/${outline.chapters.length}`,
      send,
      signal,
    })

    chapters.push({ title: chapter.title, content })
    log(`chapter ${index + 1}/${outline.chapters.length} ready`)
  }

  throwIfAborted(signal)

  onProgress?.({
    stage: 'conclusion',
    current: outline.chapters.length,
    total: outline.chapters.length,
  })

  const conclusion = await generateFragment({
    prompt: buildConclusionPrompt({ ...input, outline }),
    maxOutputTokens: SECTION_MAX_TOKENS,
    label: 'conclusion',
    send,
    signal,
  })

  log('conclusion ready')

  const html = renderEbookDocument({
    title: outline.title,
    subtitle: outline.subtitle,
    tagline: outline.tagline,
    introduction,
    chapters,
    conclusion,
    themeId: input.themeId,
    themePrompt: input.theme,
    languageTag,
    languagePrompt: input.language,
  })

  log('done', {
    chapters: chapters.length,
    milliseconds: Date.now() - startedAt,
  })

  return {
    html,
    title: outline.title,
    meta: {
      chapters: chapters.length,
      language: languageTag,
      theme: input.themeId || null,
      generatedAt: new Date().toISOString(),
    },
  }
}

module.exports = {
  generateEbookDocument,
  generateOutline,
  generateFragment,
}
