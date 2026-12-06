const KEY_POINTS = {
  'pt-BR': 'Pontos-chave',
  en: 'Key takeaways',
  es: 'Puntos clave',
  fr: 'Points clés',
}

function formatOutline(outline) {
  return [
    `Title: ${outline.title}`,
    outline.subtitle ? `Subtitle: ${outline.subtitle}` : '',
    outline.tagline ? `Tagline: ${outline.tagline}` : '',
    'Chapters:',
    ...outline.chapters.map(
      (chapter, index) =>
        `${index + 1}. ${chapter.title} — ${chapter.summary}`,
    ),
  ]
    .filter(Boolean)
    .join('\n')
}

function buildOutlinePrompt({
  description,
  language,
  numberOfChapters,
  writingStyle,
  theme,
  correction,
}) {
  return `You are an experienced editorial planner and book editor.
Create a complete e-book blueprint from the briefing below.

BRIEFING:
${description}

REQUIREMENTS:
- Language: ${language}
- Writing style: ${writingStyle}
- Visual theme: ${theme}
- Number of chapters: exactly ${numberOfChapters}

Return ONLY a valid JSON object, with no markdown fences, no comments, and no text before or after it. Use this exact shape:
{
  "title": "...",
  "subtitle": "...",
  "tagline": "...",
  "chapters": [
    { "title": "...", "summary": "..." }
  ]
}

RULES:
- Write the title, subtitle, tagline, chapter titles and summaries in ${language}.
- The title must be specific and compelling, never generic.
- The subtitle expands on the title.
- The tagline is one sentence that promises the reader's transformation.
- Generate exactly ${numberOfChapters} chapters. Do not include an introduction or a conclusion in the chapters array.
- Every chapter title must be descriptive and distinct.
- Every summary must be 2-4 sentences explaining the chapter's scope, its main ideas, and at least one concrete example, scenario or exercise. The summary will be used to write the full chapter later.
- Cover the topic progressively: foundations first, then practical application, then advanced considerations.
- Do not invent statistics, studies, references or quotations.
${correction ? `\nCORRECTION FROM THE PREVIOUS ATTEMPT:\n${correction}\n` : ''}`
}

function buildIntroductionPrompt({
  description,
  language,
  writingStyle,
  outline,
}) {
  return `You are writing the introduction of an e-book.

E-BOOK:
${formatOutline(outline)}

BRIEFING:
${description}

REQUIREMENTS:
- Language: ${language}
- Writing style: ${writingStyle}
- Write 5-7 paragraphs, about 500-750 words.
- Open with a concrete idea, scene or question that connects to the reader's problem.
- Explain why the topic matters and what the reader will learn.
- Do not list the chapters mechanically.
- End with an inviting transition to the first chapter.
- Do not invent statistics, studies, references or quotations.

OUTPUT FORMAT:
- Return ONLY an HTML fragment.
- Use <p>, <h2>, <h3>, <ul>, <ol>, <blockquote>, <strong> and <em>.
- Do not use <h1>.
- Do not include the introduction title; the template already displays the section label.
- Do not use markdown, code fences, <html>, <head>, <body>, <style> or <script>.
- Do not add explanations before or after the fragment.`
}

function buildChapterPrompt({
  description,
  language,
  writingStyle,
  outline,
  chapter,
  index,
  total,
  targetWords,
  languageTag,
}) {
  const keyPoints = KEY_POINTS[languageTag] || KEY_POINTS['pt-BR']
  const minimumWords = Math.round(targetWords * 0.8)

  return `You are writing chapter ${index} of ${total} of an e-book.

E-BOOK:
${formatOutline(outline)}

CURRENT CHAPTER:
- Number: ${index}
- Title: ${chapter.title}
- Summary: ${chapter.summary}

BRIEFING:
${description}

REQUIREMENTS:
- Language: ${language}
- Writing style: ${writingStyle}
- Target length: about ${targetWords} words (at least ${minimumWords} words).
- Open with 1-2 engaging paragraphs that connect to the previous chapter and frame the problem this chapter solves.
- Develop 3-5 main sections using <h2>.
- Use <h3> for subsections when useful.
- Include concrete examples, scenarios, checklists, exercises or practical steps.
- Use <ul> or <ol> for actionable lists and <blockquote> for key insights.
- End with an <h2>${keyPoints}</h2> section containing 3-6 bullet points.
- Do not include the chapter title or chapter number as a heading; the template already displays them.
- Do not repeat content from other chapters.
- Do not invent statistics, studies, references or quotations.
- Do not use filler content to increase length.

OUTPUT FORMAT:
- Return ONLY an HTML fragment.
- Use <p>, <h2>, <h3>, <ul>, <ol>, <blockquote>, <strong>, <em>, <hr> and <table> when appropriate.
- Do not use <h1>.
- Do not use markdown, code fences, <html>, <head>, <body>, <style> or <script>.
- Do not add explanations before or after the fragment.`
}

function buildConclusionPrompt({
  description,
  language,
  writingStyle,
  outline,
}) {
  return `You are writing the conclusion of an e-book.

E-BOOK:
${formatOutline(outline)}

BRIEFING:
${description}

REQUIREMENTS:
- Language: ${language}
- Writing style: ${writingStyle}
- Write 4-6 paragraphs, about 450-650 words.
- Synthesize the main lessons without repeating the chapters word for word.
- Connect the lessons back to the reader's original problem.
- Offer clear, practical next steps.
- Do not introduce new chapters or unrelated topics.
- End with a memorable closing thought.
- Do not invent statistics, studies, references or quotations.

OUTPUT FORMAT:
- Return ONLY an HTML fragment.
- Use <p>, <h2>, <h3>, <ul>, <ol>, <blockquote>, <strong> and <em>.
- Do not use <h1>.
- Do not include the conclusion title; the template already displays the section label.
- Do not use markdown, code fences, <html>, <head>, <body>, <style> or <script>.
- Do not add explanations before or after the fragment.`
}

module.exports = {
  buildOutlinePrompt,
  buildIntroductionPrompt,
  buildChapterPrompt,
  buildConclusionPrompt,
}
