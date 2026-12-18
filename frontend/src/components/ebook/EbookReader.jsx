import { forwardRef } from 'react'
import {
  findLanguage,
  findStyle,
  findTheme,
} from '../../data/generationOptions'
import { formatDate } from '../../lib/format'
import { READER_FONT_SIZES, chapterDomId } from '../../lib/reader'

const EbookReader = forwardRef(function EbookReader(
  {
    ebook,
    chapters = [],
    fontSize = 'md',
    compact = false,
    activeChapterId,
    className = '',
  },
  ref,
) {
  const themeOption = findTheme(ebook?.settings?.theme)
  const styleOption = findStyle(ebook?.settings?.style)
  const languageOption = findLanguage(ebook?.settings?.language)
  const theme = ebook?.theme || themeOption.theme
  const size = READER_FONT_SIZES[fontSize] || READER_FONT_SIZES.md

  const visibleChapters = compact
    ? chapters.filter((chapter) => chapter.id === activeChapterId).slice(0, 1)
    : chapters

  const style = {
    '--reader-bg': theme.background,
    '--reader-surface': theme.surface,
    '--reader-ink': theme.ink,
    '--reader-muted': theme.muted,
    '--reader-accent': theme.accent,
    '--reader-size': `${size.px}px`,
  }

  return (
    <div
      ref={ref}
      className={`overflow-hidden rounded-2xl border border-line shadow-soft ${className}`}
      style={{
        ...style,
        background: compact
          ? 'var(--reader-surface)'
          : `linear-gradient(180deg, var(--reader-bg) 0%, var(--reader-bg) 52%, var(--reader-surface) 52%)`,
        color: 'var(--reader-ink)',
      }}
    >
      {!compact ? (
        <header className="relative px-6 py-12 text-center sm:px-12 sm:py-16">
          <div
            className="mx-auto mb-5 h-0.5 w-10 rounded-full"
            style={{ background: 'var(--reader-accent)' }}
            aria-hidden="true"
          />
          <p
            className="text-[10.5px] font-medium uppercase tracking-[0.22em]"
            style={{ color: 'var(--reader-accent)' }}
          >
            E-bookFlow · {styleOption.label}
          </p>
          <h1 className="mx-auto mt-3 max-w-[680px] text-balance font-editorial text-[clamp(1.9rem,4.2vw,3.1rem)] font-semibold leading-[1.08] tracking-[-0.02em]">
            {ebook?.title}
          </h1>
          <p
            className="mt-5 text-[12px] tracking-[0.01em]"
            style={{ color: 'var(--reader-muted)' }}
          >
            {themeOption.label} · {languageOption.label} ·{' '}
            {ebook?.settings?.chapters || chapters.length || '—'} capítulos
            {ebook?.createdAt ? ` · ${formatDate(ebook.createdAt)}` : ''}
          </p>
        </header>
      ) : null}

      <div
        className={
          compact
            ? 'px-6 py-7 sm:px-8'
            : 'mx-auto max-w-[780px] space-y-5 px-4 pb-8 sm:px-6 sm:pb-12'
        }
      >
        {visibleChapters.map((chapter, index) => {
          const chapterIndex = compact
            ? chapters.findIndex((item) => item.id === chapter.id)
            : index
          const domId = chapterDomId(chapter, Math.max(0, chapterIndex))
          const isNumericLabel = /cap[íi]tulo|chapter/i.test(chapter.label || '')

          return (
            <article
              key={chapter.id}
              id={compact ? undefined : domId}
              className={
                compact
                  ? ''
                  : 'scroll-mt-24 rounded-xl border border-black/[0.06] px-6 py-9 shadow-[0_18px_50px_-36px_rgba(20,20,30,0.45)] sm:px-12 sm:py-12'
              }
              style={{
                background: 'var(--reader-surface)',
                ...(compact ? {} : { color: 'var(--reader-ink)' }),
              }}
            >
              {!compact && chapterIndex === 0 ? (
                <div
                  className="mb-8 h-px w-full"
                  style={{ background: `${theme.ink}1a` }}
                  aria-hidden="true"
                />
              ) : null}

              <p
                className="text-[10.5px] font-medium uppercase tracking-[0.2em]"
                style={{
                  color: isNumericLabel
                    ? 'var(--reader-muted)'
                    : 'var(--reader-accent)',
                }}
              >
                {chapter.label}
              </p>
              {chapter.title &&
              chapter.title.trim().toLowerCase() !==
                String(chapter.label || '').trim().toLowerCase() ? (
                <h2 className="mt-2 font-editorial text-[clamp(1.4rem,2.6vw,1.9rem)] font-semibold leading-[1.18] tracking-[-0.015em]">
                  {chapter.title}
                </h2>
              ) : null}

              <div
                className="reader-prose mt-5"
                dangerouslySetInnerHTML={{ __html: chapter.html || '' }}
              />
            </article>
          )
        })}
      </div>
    </div>
  )
})

export default EbookReader
