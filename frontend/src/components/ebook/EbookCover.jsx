import { findStyle, findTheme } from '../../data/generationOptions'

function CoverArt({ variant, theme }) {
  const { accent, muted } = theme

  if (variant === 'grid') {
    return (
      <>
        <div
          className="absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage: `linear-gradient(to right, ${accent}33 1px, transparent 1px), linear-gradient(to bottom, ${accent}33 1px, transparent 1px)`,
            backgroundSize: '18cqw 18cqw',
          }}
        />
        <div
          className="absolute -right-[14cqw] top-[16cqw] h-[54cqw] w-[54cqw] rounded-full border"
          style={{ borderColor: `${accent}55` }}
        />
        <div
          className="absolute right-[4cqw] top-[30cqw] h-[14cqw] w-[14cqw] rounded-full"
          style={{ background: accent, boxShadow: `0 0 8cqw ${accent}55` }}
        />
      </>
    )
  }

  if (variant === 'minimal') {
    return (
      <>
        <div
          className="absolute inset-[5cqw] rounded-[1px] border"
          style={{ borderColor: `${accent}2e` }}
        />
        <div
          className="absolute left-1/2 top-[18cqw] h-px w-[12cqw] -translate-x-1/2"
          style={{ background: accent }}
        />
        <div
          className="absolute bottom-[18cqw] left-1/2 h-px w-[6cqw] -translate-x-1/2"
          style={{ background: accent }}
        />
      </>
    )
  }

  if (variant === 'rings') {
    return (
      <>
        <div
          className="absolute -right-[20cqw] -top-[16cqw] h-[74cqw] w-[74cqw] rounded-full border-[0.6cqw]"
          style={{ borderColor: `${accent}55` }}
        />
        <div
          className="absolute -left-[18cqw] top-[38cqw] h-[52cqw] w-[52cqw] rounded-full border"
          style={{ borderColor: `${muted}44` }}
        />
        <div
          className="absolute right-[8cqw] top-[22cqw] h-[6cqw] w-[6cqw] rounded-full"
          style={{ background: accent }}
        />
      </>
    )
  }

  if (variant === 'editorial') {
    return (
      <>
        <div
          className="absolute left-[7cqw] top-[7cqw] h-[13cqw] w-[13cqw] border-l border-t"
          style={{ borderColor: `${accent}59` }}
        />
        <div
          className="absolute bottom-[7cqw] right-[7cqw] h-[13cqw] w-[13cqw] border-b border-r"
          style={{ borderColor: `${accent}59` }}
        />
        <div
          className="absolute left-[7cqw] top-[24cqw] h-px w-[9cqw]"
          style={{ background: `${accent}40` }}
        />
      </>
    )
  }

  if (variant === 'business') {
    return (
      <>
        <div
          className="absolute inset-x-0 top-0 h-[2.4cqw]"
          style={{ background: accent, opacity: 0.8 }}
        />
        <div className="absolute right-[8cqw] top-[13cqw] flex items-end gap-[1.8cqw]">
          <div
            className="w-[2.6cqw]"
            style={{ height: '6cqw', background: accent, opacity: 0.35 }}
          />
          <div
            className="w-[2.6cqw]"
            style={{ height: '10cqw', background: accent, opacity: 0.5 }}
          />
          <div
            className="w-[2.6cqw]"
            style={{ height: '14cqw', background: accent, opacity: 0.7 }}
          />
        </div>
        <div
          className="absolute right-[8cqw] top-[27cqw] h-px w-[13cqw]"
          style={{ background: `${accent}55` }}
        />
      </>
    )
  }

  if (variant === 'academic') {
    return (
      <>
        <div
          className="absolute inset-y-[8cqw] left-[6cqw] w-[1.1cqw]"
          style={{ background: `${accent}40` }}
        />
        <div
          className="absolute right-[7cqw] top-[8cqw] h-[11cqw] w-[11cqw] border"
          style={{ borderColor: `${accent}40` }}
        />
        <div
          className="absolute bottom-[17cqw] left-[10cqw] h-px w-[14cqw]"
          style={{ background: `${accent}40` }}
        />
      </>
    )
  }

  if (variant === 'magazine') {
    return (
      <>
        <div
          className="absolute -right-[14cqw] -top-[14cqw] h-[50cqw] w-[50cqw] rounded-full"
          style={{ background: accent, opacity: 0.2 }}
        />
        <div
          className="absolute bottom-[8cqw] left-[7cqw] h-[7cqw] w-[7cqw]"
          style={{ background: accent, opacity: 0.55 }}
        />
      </>
    )
  }

  return (
    <>
      <div
        className="absolute inset-[4.5cqw] border"
        style={{ borderColor: `${accent}59` }}
      />
      <div
        className="absolute inset-[6cqw] border"
        style={{ borderColor: `${accent}26` }}
      />
      <div
        className="absolute left-1/2 top-[17cqw] h-[7cqw] w-[7cqw] -translate-x-1/2 rotate-45 border"
        style={{ borderColor: `${accent}66` }}
      />
    </>
  )
}

export default function EbookCover({ ebook, className = '' }) {
  const themeOption = findTheme(ebook.settings?.theme)
  const styleOption = findStyle(ebook.settings?.style)
  const theme = ebook.theme || themeOption.theme
  const isReady = ebook.status === 'ready' || Boolean(ebook.html)

  return (
    <div
      aria-hidden="true"
      className={`relative overflow-hidden rounded-[4px] shadow-cover ${className}`}
      style={{
        containerType: 'inline-size',
        background: theme.background,
        color: theme.ink,
      }}
    >
      <CoverArt variant={ebook.variant} theme={theme} />

      <div className="cover-sheen pointer-events-none absolute inset-0 z-20" />
      <div className="pointer-events-none absolute inset-y-0 left-0 z-20 w-[5cqw] bg-gradient-to-r from-black/45 via-white/10 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-20 w-[1.2cqw] bg-white/20 mix-blend-overlay" />

      <div className="relative z-10 flex h-full flex-col justify-between p-[8cqw]">
        <div className="flex items-center justify-between gap-2 text-[2.2cqw] font-medium uppercase tracking-[0.24em]">
          <span>E-bookFlow</span>
          <span style={{ color: theme.muted }}>{themeOption.label}</span>
        </div>

        <div>
          <p
            className="text-[2.5cqw] uppercase tracking-[0.2em]"
            style={{ color: theme.accent }}
          >
            {styleOption.label}
          </p>
          <span className="mt-[4cqw] line-clamp-4 font-display text-[13cqw] leading-[0.92] tracking-[-0.03em]">
            {ebook.title}
          </span>
        </div>

        <div
          className="flex items-end justify-between gap-2 border-t pt-[4cqw] text-[2.1cqw] uppercase tracking-[0.16em]"
          style={{ borderColor: `${theme.accent}33` }}
        >
          <span className="truncate">
            {ebook.settings?.chapters || 8} capítulos
          </span>
          <span style={{ color: theme.muted }}>
            {isReady ? 'E-book' : 'Rascunho'}
          </span>
        </div>
      </div>
    </div>
  )
}
