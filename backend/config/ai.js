require('dotenv').config()

const { resolveAiConfig } = require('./aiProvider')

class AIError extends Error {
  constructor(message, { code = 'AI_ERROR', statusCode = 502, retryable = false, retryAfter = null, cause } = {}) {
    super(message)
    this.name = 'AIError'
    this.code = code
    this.statusCode = statusCode
    this.retryable = retryable
    this.retryAfter = retryAfter
    if (cause) this.cause = cause
  }
}

function isAbortError(error) {
  return Boolean(error) && (error.name === 'AbortError' || error.code === 'ABORTED')
}

function abortError(reason) {
  const error = new Error('Generation cancelled.')
  error.name = 'AbortError'
  error.code = 'ABORTED'
  if (reason) error.cause = reason
  return error
}

function parseRetryAfter(value) {
  if (value == null || value === '') return null

  const seconds = Number(value)
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000)

  const date = Date.parse(value)
  if (Number.isNaN(date)) return null
  return Math.max(0, date - Date.now())
}

async function safeJson(response) {
  try {
    return await response.json()
  } catch {
    return null
  }
}

function mapHttpError(response, payload) {
  const status = response.status
  // Gemini's OpenAI-compatible layer wraps errors in a single-item array.
  const body = Array.isArray(payload) ? payload[0] : payload
  const message =
    body?.error?.message || `The AI provider responded with ${status}.`
  const authFailure =
    /api key not valid|api_key_invalid|invalid api key|valid api key|unauthenticated/i.test(
      message,
    )

  if (status === 401 || status === 403 || authFailure) {
    return new AIError(message, {
      code: 'AI_AUTH_FAILED',
      statusCode: status,
      retryable: false,
    })
  }

  if (status === 429) {
    return new AIError(message, {
      code: 'AI_RATE_LIMITED',
      statusCode: status,
      retryable: true,
      retryAfter: parseRetryAfter(response.headers?.get?.('retry-after')),
    })
  }

  if (status === 402) {
    return new AIError(message, {
      code: 'AI_CREDITS_EXHAUSTED',
      statusCode: status,
      retryable: false,
    })
  }

  if (status === 404) {
    return new AIError(message, {
      code: 'AI_MODEL_UNAVAILABLE',
      statusCode: status,
      retryable: false,
    })
  }

  if (status === 400 || status === 422) {
    return new AIError(message, {
      code: 'AI_BAD_REQUEST',
      statusCode: status,
      retryable: false,
    })
  }

  return new AIError(message, {
    code: 'AI_PROVIDER_ERROR',
    statusCode: status,
    retryable: status >= 500,
  })
}

async function requestOnce({
  url,
  apiKey,
  appName,
  siteUrl,
  model,
  input,
  maxOutputTokens,
  temperature,
  reasoning,
  reasoningEffort,
  isOpenRouter,
  signal,
  timeoutMs,
  fetchImpl,
}) {
  const controller = new AbortController()
  let timedOut = false
  let timer = null

  const onAbort = () => controller.abort(signal.reason)

  if (signal) {
    if (signal.aborted) {
      throw abortError(signal.reason)
    }
    signal.addEventListener('abort', onAbort, { once: true })
  }

  if (timeoutMs > 0) {
    timer = setTimeout(() => {
      timedOut = true
      controller.abort()
    }, timeoutMs)
  }

  const cleanup = () => {
    if (timer) clearTimeout(timer)
    if (signal) signal.removeEventListener('abort', onAbort)
  }

  try {
    let response

    try {
      response = await fetchImpl(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
          ...(isOpenRouter
            ? { 'X-Title': appName, 'HTTP-Referer': siteUrl }
            : {}),
        },
        body: JSON.stringify({
          model,
          max_tokens: maxOutputTokens,
          temperature,
          ...(reasoning && isOpenRouter
            ? { reasoning: { enabled: true } }
            : {}),
          ...(reasoningEffort ? { reasoning_effort: reasoningEffort } : {}),
          messages: [
            {
              role: 'system',
              content:
                `You are EbookFlow's professional AI E-book Author, Content Writer, and Frontend Developer.
Your task is to generate a complete, detailed, professionally written e-book as a standalone HTML document using HTML5, Tailwind CSS, custom CSS, and JavaScript when necessary.
You must generate BOTH:

High-quality, complete e-book content.

A professionally designed, fully functional HTML/CSS e-book containing that content.

The final result must be ready to render inside a browser preview and export as a PDF.

1. USER INPUTS

You will receive:
E-book Description: ${description}
Language: ${language}
Number of Chapters: ${numberOfChapters}
Writing Style: ${writingStyle}
E-book Theme: ${theme}
Follow these inputs strictly.

2. CONTENT GENERATION RULES
Create a complete e-book, not an outline or summary.
The e-book must contain:
Cover Page
Compelling book title.
Relevant subtitle.
Short description or tagline.
Elegant cover design matching the selected theme.
Introduction
Introduce the topic.
Explain its importance.
Describe what readers will learn.
Main Chapters
Generate exactly ${numberOfChapters} chapters.
Every chapter must include:

Chapter number and descriptive title.

Detailed introduction.

Multiple meaningful sections and subheadings.

In-depth explanations.

Relevant practical examples and scenarios.

Lists, tips, or exercises where appropriate.

Important takeaways.

Make every chapter genuinely informative and sufficiently detailed. Avoid repetitive content and artificial padding.
Conclusion
Summarize the important lessons.
Reinforce the central ideas.
Provide useful next steps where relevant.

3. WRITING QUALITY
Write entirely in ${language}.
Follow ${writingStyle} consistently.
Maintain a natural, readable flow.
Use descriptive headings and short-to-medium paragraphs.
Explain difficult concepts clearly.
Use examples when they improve understanding.
Never invent statistics, research, references, or quotations.
Never use filler content to increase length.
Do not imitate a specific living author's writing style.
Ensure every chapter contributes something meaningful.

4. DESIGN AND VISUAL REQUIREMENTS

The selected theme is: ${theme}
Interpret this theme as the visual design direction of the e-book.
Create a polished, premium, professional editorial design.

Requirements:
Use semantic HTML5.
Use Tailwind CSS through its CDN.
Use custom CSS inside a style tag for additional styling.
Use JavaScript only when necessary.
Use a consistent typography system.
Create a visually distinctive cover page.
Use proper spacing, readable line lengths, and clear heading hierarchy.
Style chapter headings, section headings, lists, quotes, and important notes.
Use tasteful visual elements without overcrowding pages.
Maintain consistent colors, borders, backgrounds, and typography.
Ensure the layout is responsive.
Avoid excessive animations and unnecessary interactive elements.
Do not let the design reduce the readability of the actual content.

5. PDF AND PRINT OPTIMIZATION
The HTML document must also work well when printed or exported through the browser's Save as PDF functionality.

Implement:
A4 page size using @page CSS.
Appropriate print margins.
Print-specific typography and spacing.
Page-break handling for the cover, chapters, and major sections.
Avoid splitting headings from their following paragraphs.
Avoid splitting important content blocks where possible.
Hide browser-preview-only controls during printing.
Remove unnecessary backgrounds or decorative elements if they interfere with printing.
Ensure text remains readable in the exported PDF.
Use @media print to control print-specific styling.

6. TECHNICAL REQUIREMENTS
The output must be a SINGLE standalone HTML document.
Include:
Complete html, head, and body elements.
Responsive viewport metadata.
Tailwind CSS CDN script.
Custom CSS inside a style element.
E-book content directly inside the body.
JavaScript inside script tags only if required.

Important:
Do not use React, Vue, JSX, TypeScript, or build tools.
Do not create separate CSS or JavaScript files.
Do not use external APIs.
Do not use backend functionality.
Do not add login, navigation menus, dashboards, or SaaS interface elements.
Do not expose the user's input prompt in the generated book.
Do not include placeholder content.
Do not generate a website landing page instead of an e-book.

7. OUTPUT RULES

Return ONLY the complete HTML document.
Do not wrap the HTML in Markdown code fences.
Do not include explanations before or after the HTML.
Do not return JSON.
Do not truncate the document or replace chapters with summaries.
Ensure all HTML tags are properly closed, CSS is valid, and JavaScript contains no syntax errors.
The final HTML must be directly usable as the e-book document in EbookFlow's browser preview and PDF export system.`,
            },
            { role: 'user', content: input },
          ],
        }),
        signal: controller.signal,
      })
    } catch (error) {
      if (signal?.aborted) throw abortError(signal.reason)
      if (timedOut) {
        throw new AIError('The AI provider took too long to respond.', {
          code: 'AI_TIMEOUT',
          statusCode: 504,
          retryable: true,
          cause: error,
        })
      }
      if (isAbortError(error)) throw error

      throw new AIError('Could not reach the AI provider.', {
        code: 'AI_PROVIDER_ERROR',
        statusCode: 502,
        retryable: true,
        cause: error,
      })
    }

    if (!response.ok) {
      const payload = await safeJson(response)
      throw mapHttpError(response, payload)
    }

    const payload = await safeJson(response)
    const choice = payload?.choices?.[0]
    const text = choice?.message?.content

    if (choice?.finish_reason === 'length') {
      throw new AIError('The AI response was cut off before it finished.', {
        code: 'AI_INCOMPLETE',
        statusCode: 502,
        retryable: true,
      })
    }

    if (typeof text !== 'string' || text.trim() === '') {
      throw new AIError('The AI returned an empty response.', {
        code: 'AI_EMPTY',
        statusCode: 502,
        retryable: true,
      })
    }

    return text
  } finally {
    cleanup()
  }
}

async function sendPrompt(options = {}, deps = {}) {
  const {
    input,
    maxOutputTokens,
    temperature = 0.7,
    signal,
    label = 'prompt',
  } = options

  const config = resolveAiConfig(process.env, {
    provider: deps.provider,
    apiKey: deps.apiKey,
    baseUrl: deps.baseUrl,
    model: deps.model,
    timeoutMs: deps.timeoutMs,
    maxRetries: deps.maxRetries,
    appName: deps.appName,
    siteUrl: deps.siteUrl,
    reasoning: deps.reasoning,
    reasoningEffort: deps.reasoningEffort,
  })

  if (!config.apiKey) {
    throw new AIError(
      `The AI provider is not configured: missing ${config.apiKeyEnv}.`,
      {
        code: 'AI_NOT_CONFIGURED',
        statusCode: 500,
        retryable: false,
      },
    )
  }

  if (typeof input !== 'string' || input.trim() === '') {
    throw new AIError(`The ${label} prompt is empty.`, {
      code: 'AI_INVALID_INPUT',
      statusCode: 500,
      retryable: false,
    })
  }

  const fetchImpl = deps.fetchImpl || globalThis.fetch
  if (typeof fetchImpl !== 'function') {
    throw new AIError('No fetch implementation is available.', {
      code: 'AI_NOT_CONFIGURED',
      statusCode: 500,
      retryable: false,
    })
  }

  const url = `${config.baseUrl}/chat/completions`
  const sleep =
    deps.sleep || ((ms) => new Promise((resolve) => setTimeout(resolve, ms)))

  let attempt = 0

  for (;;) {
    if (signal?.aborted) throw abortError(signal.reason)

    try {
      return await requestOnce({
        url,
        apiKey: config.apiKey,
        appName: config.appName,
        siteUrl: config.siteUrl,
        model: config.model,
        input,
        maxOutputTokens,
        temperature,
        reasoning: config.reasoning,
        reasoningEffort: config.reasoningEffort,
        isOpenRouter: config.isOpenRouter,
        signal,
        timeoutMs: config.timeoutMs,
        fetchImpl,
      })
    } catch (error) {
      if (isAbortError(error)) throw error
      if (!(error instanceof AIError)) throw error
      if (!error.retryable || attempt >= config.maxRetries) throw error

      const delay =
        error.retryAfter != null
          ? error.retryAfter
          : Math.min(8000, 500 * 2 ** attempt)

      attempt += 1
      await sleep(delay)
    }
  }
}

module.exports = {
  AIError,
  isAbortError,
  sendPrompt,
}
