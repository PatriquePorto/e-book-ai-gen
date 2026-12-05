import type { ReactNode } from 'react'
import { cn } from '../../../lib/cn'
import type { Ebook } from '../../../data/ebooks'

interface EbookCoverProps {
  ebook: Ebook
  className?: string
  flat?: boolean
}

function CoverShell({
  ebook,
  className,
  children,
}: {
  ebook: Ebook
  className?: string
  children: ReactNode
}) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-[3px] shadow-cover',
        className,
      )}
      style={{
        containerType: 'inline-size',
        background: ebook.theme.background,
        color: ebook.theme.ink,
      }}
    >
      <div className="cover-sheen pointer-events-none absolute inset-0 z-20" />
      <div className="pointer-events-none absolute inset-y-0 left-0 z-20 w-[5cqw] bg-gradient-to-r from-black/45 via-white/10 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-20 w-[1.2cqw] bg-white/20 mix-blend-overlay" />
      {children}
    </div>
  )
}

export default function EbookCover({ ebook, className }: EbookCoverProps) {
  const { theme } = ebook

  if (ebook.variant === 'grid') {
    return (
      <CoverShell ebook={ebook} className={className}>
        <div className="landing-grid-fine absolute inset-0 opacity-[0.22]" />
        <div
          className="absolute -right-[16cqw] top-[20cqw] h-[54cqw] w-[54cqw] rounded-full border"
          style={{ borderColor: `${theme.accent}55` }}
        />
        <div
          className="absolute -right-[2cqw] top-[36cqw] h-[18cqw] w-[18cqw] rounded-full"
          style={{
            background: theme.accent,
            boxShadow: `0 0 8cqw ${theme.accent}66`,
          }}
        />
        <div className="relative flex h-full flex-col justify-between p-[8cqw]">
          <div className="flex items-center justify-between text-[2.2cqw] font-medium uppercase tracking-[0.26em]">
            <span>E-bookFlow</span>
            <span style={{ color: theme.muted }}>001</span>
          </div>
          <div>
            <p
              className="mb-[5cqw] text-[2.8cqw] uppercase tracking-[0.2em]"
              style={{ color: theme.accent }}
            >
              {ebook.category}
            </p>
            <h3 className="font-grotesk text-[11.4cqw] font-semibold leading-[0.9] tracking-[-0.045em]">
              {ebook.title}
            </h3>
            <p
              className="mt-[4cqw] max-w-[70cqw] text-[3.1cqw] leading-[1.4]"
              style={{ color: theme.muted }}
            >
              {ebook.subtitle}
            </p>
          </div>
          <div
            className="flex items-end justify-between border-t pt-[4cqw] text-[2.4cqw] uppercase tracking-[0.18em]"
            style={{ borderColor: `${theme.accent}33` }}
          >
            <span>{ebook.author}</span>
            <span style={{ color: theme.muted }}>{ebook.pages} pp.</span>
          </div>
        </div>
      </CoverShell>
    )
  }

  if (ebook.variant === 'rings') {
    return (
      <CoverShell ebook={ebook} className={className}>
        <div
          className="absolute -right-[24cqw] -top-[18cqw] h-[86cqw] w-[86cqw] rounded-full border-[0.6cqw]"
          style={{ borderColor: `${theme.accent}55` }}
        />
        <div
          className="absolute -left-[20cqw] top-[44cqw] h-[60cqw] w-[60cqw] rounded-full border"
          style={{ borderColor: `${theme.muted}44` }}
        />
        <div
          className="absolute right-[10cqw] top-[26cqw] h-[7cqw] w-[7cqw] rounded-full"
          style={{ background: theme.accent }}
        />
        <div className="relative flex h-full flex-col justify-between p-[8cqw]">
          <div className="flex items-center gap-[2.2cqw]">
            <span
              className="h-[2.4cqw] w-[2.4cqw] rounded-full"
              style={{ background: theme.ink }}
            />
            <span className="text-[2.2cqw] font-semibold uppercase tracking-[0.24em]">
              {ebook.category}
            </span>
          </div>
          <div>
            <h3 className="font-grotesk text-[13cqw] font-extrabold leading-[0.88] tracking-[-0.055em]">
              {ebook.title}
            </h3>
            <p className="mt-[5cqw] text-[3.4cqw] font-medium leading-[1.35]">
              {ebook.subtitle}
            </p>
          </div>
          <div className="flex items-end justify-between text-[2.4cqw] uppercase tracking-[0.2em]">
            <span>{ebook.author}</span>
            <span style={{ color: theme.muted }}>Edição 01</span>
          </div>
        </div>
      </CoverShell>
    )
  }

  if (ebook.variant === 'minimal') {
    return (
      <CoverShell ebook={ebook} className={className}>
        <div className="relative flex h-full flex-col items-center justify-between px-[9cqw] py-[10cqw] text-center">
          <p className="text-[2.3cqw] uppercase tracking-[0.32em]" style={{ color: theme.muted }}>
            E-bookFlow editions
          </p>
          <div className="flex flex-col items-center">
            <span
              className="mb-[7cqw] block h-[0.3cqw] w-[16cqw]"
              style={{ background: theme.accent }}
            />
            <h3 className="font-display text-[15cqw] leading-[0.94] tracking-[-0.035em]">
              {ebook.title}
            </h3>
            <p
              className="mt-[5cqw] max-w-[56cqw] text-[3cqw] italic leading-[1.4]"
              style={{ color: theme.muted }}
            >
              {ebook.subtitle}
            </p>
            <span
              className="mt-[7cqw] block h-[0.3cqw] w-[6cqw]"
              style={{ background: theme.accent }}
            />
          </div>
          <div>
            <p className="text-[3cqw] font-medium tracking-[0.06em]">{ebook.author}</p>
            <p
              className="mt-[1.5cqw] text-[2.2cqw] uppercase tracking-[0.24em]"
              style={{ color: theme.muted }}
            >
              {ebook.category}
            </p>
          </div>
        </div>
      </CoverShell>
    )
  }

  if (ebook.variant === 'numeral') {
    return (
      <CoverShell ebook={ebook} className={className}>
        <div
          className="absolute -bottom-[10cqw] -right-[4cqw] font-display text-[84cqw] leading-none"
          style={{ color: theme.accent, opacity: 0.09 }}
        >
          01
        </div>
        <div className="relative flex h-full flex-col justify-between p-[8cqw]">
          <div className="flex items-start justify-between">
            <span
              className="font-display text-[15cqw] leading-none"
              style={{ color: theme.accent }}
            >
              01
            </span>
            <span className="text-[2.1cqw] uppercase tracking-[0.26em]" style={{ color: theme.muted }}>
              {ebook.category}
            </span>
          </div>
          <div>
            <h3 className="font-display text-[12.6cqw] leading-[0.94] tracking-[-0.025em]">
              {ebook.title}
            </h3>
            <p
              className="mt-[4.5cqw] text-[3.1cqw] uppercase tracking-[0.14em]"
              style={{ color: theme.muted }}
            >
              {ebook.subtitle}
            </p>
          </div>
          <div
            className="flex items-center justify-between border-t pt-[4cqw] text-[2.3cqw] uppercase tracking-[0.2em]"
            style={{ borderColor: `${theme.accent}3d`, color: theme.muted }}
          >
            <span>{ebook.author}</span>
            <span style={{ color: theme.accent }}>Volume I</span>
          </div>
        </div>
      </CoverShell>
    )
  }

  if (ebook.variant === 'serif') {
    return (
      <CoverShell ebook={ebook} className={className}>
        <div
          className="absolute inset-[5cqw] rounded-[1px] border"
          style={{ borderColor: `${theme.accent}2e` }}
        />
        <div className="relative flex h-full flex-col justify-between p-[10cqw] text-center">
          <p
            className="text-[2.2cqw] uppercase tracking-[0.3em]"
            style={{ color: theme.accent }}
          >
            {ebook.category}
          </p>
          <div>
            <div
              className="mx-auto mb-[6cqw] h-[9cqw] w-[9cqw] rotate-45 border"
              style={{ borderColor: `${theme.accent}66` }}
            />
            <h3 className="font-display text-[15.5cqw] italic leading-[0.9] tracking-[-0.03em]">
              {ebook.title}
            </h3>
            <p
              className="mx-auto mt-[6cqw] max-w-[58cqw] text-[3cqw] leading-[1.45]"
              style={{ color: theme.muted }}
            >
              {ebook.subtitle}
            </p>
          </div>
          <div className="flex items-center justify-center gap-[3cqw]">
            <span className="h-px w-[10cqw]" style={{ background: `${theme.accent}66` }} />
            <p className="text-[2.4cqw] uppercase tracking-[0.24em]">{ebook.author}</p>
            <span className="h-px w-[10cqw]" style={{ background: `${theme.accent}66` }} />
          </div>
        </div>
      </CoverShell>
    )
  }

  if (ebook.variant === 'arch') {
    return (
      <CoverShell ebook={ebook} className={className}>
        <div
          className="absolute bottom-[7cqw] left-1/2 h-[86cqw] w-[68cqw] -translate-x-1/2 rounded-t-full"
          style={{ background: `${theme.accent}24` }}
        />
        <div
          className="absolute bottom-[7cqw] left-1/2 h-[86cqw] w-[68cqw] -translate-x-1/2 rounded-t-full border"
          style={{ borderColor: `${theme.accent}38` }}
        />
        <div className="relative flex h-full flex-col justify-between p-[8cqw]">
          <div className="flex items-center justify-between">
            <span className="text-[2.2cqw] font-semibold uppercase tracking-[0.24em]">
              {ebook.category}
            </span>
            <span
              className="h-[2cqw] w-[2cqw] rounded-full"
              style={{ background: theme.accent }}
            />
          </div>
          <div>
            <h3 className="font-grotesk text-[12.2cqw] font-semibold leading-[0.9] tracking-[-0.05em]">
              {ebook.title}
            </h3>
            <p className="mt-[4.5cqw] max-w-[60cqw] text-[3.2cqw] leading-[1.4]">
              {ebook.subtitle}
            </p>
          </div>
          <div
            className="flex items-end justify-between border-t pt-[4cqw] text-[2.3cqw] uppercase tracking-[0.2em]"
            style={{ borderColor: `${theme.accent}30` }}
          >
            <span>{ebook.author}</span>
            <span style={{ color: theme.muted }}>Movimento</span>
          </div>
        </div>
      </CoverShell>
    )
  }

  if (ebook.variant === 'plate') {
    return (
      <CoverShell ebook={ebook} className={className}>
        <div
          className="absolute left-1/2 top-[13cqw] h-[56cqw] w-[56cqw] -translate-x-1/2 rounded-full"
          style={{
            background: `radial-gradient(circle at 38% 32%, ${theme.accent}, ${theme.accent}bb 42%, ${theme.muted}55 72%, transparent 73%)`,
            boxShadow: `0 5cqw 12cqw ${theme.background}aa`,
          }}
        />
        <div
          className="absolute left-1/2 top-[13cqw] h-[56cqw] w-[56cqw] -translate-x-1/2 rounded-full border"
          style={{ borderColor: `${theme.ink}22` }}
        />
        <div className="relative flex h-full flex-col justify-between p-[8cqw]">
          <div className="flex items-center justify-between text-[2.2cqw] uppercase tracking-[0.24em]">
            <span>{ebook.category}</span>
            <span style={{ color: theme.muted }}>Receitas</span>
          </div>
          <div className="mt-[38cqw]">
            <h3 className="font-display text-[13cqw] leading-[0.92] tracking-[-0.02em]">
              {ebook.title}
            </h3>
            <p
              className="mt-[4cqw] text-[3.1cqw] uppercase tracking-[0.12em]"
              style={{ color: theme.muted }}
            >
              {ebook.subtitle}
            </p>
          </div>
          <div className="flex items-end justify-between border-t pt-[4cqw] text-[2.3cqw] uppercase tracking-[0.2em]" style={{ borderColor: `${theme.ink}22` }}>
            <span>{ebook.author}</span>
            <span style={{ color: theme.accent }}>À mesa</span>
          </div>
        </div>
      </CoverShell>
    )
  }

  return (
    <CoverShell ebook={ebook} className={className}>
      <div className="landing-grid-fine absolute inset-0 opacity-[0.08]" />
      <div
        className="absolute inset-[4.5cqw] border"
        style={{ borderColor: `${theme.accent}59` }}
      />
      <div
        className="absolute inset-[6cqw] border"
        style={{ borderColor: `${theme.accent}26` }}
      />
      <div className="relative flex h-full flex-col items-center justify-between px-[12cqw] py-[12cqw] text-center">
        <div>
          <p
            className="text-[2.3cqw] uppercase tracking-[0.34em]"
            style={{ color: theme.accent }}
          >
            {ebook.category}
          </p>
          <div
            className="mx-auto mt-[5cqw] h-px w-[18cqw]"
            style={{ background: `${theme.accent}66` }}
          />
        </div>
        <div>
          <h3 className="font-display text-[15cqw] leading-[0.92] tracking-[-0.03em]">
            {ebook.title}
          </h3>
          <p
            className="mx-auto mt-[5cqw] max-w-[54cqw] text-[3cqw] italic leading-[1.4]"
            style={{ color: theme.muted }}
          >
            {ebook.subtitle}
          </p>
        </div>
        <div className="flex flex-col items-center gap-[3cqw]">
          <span
            className="h-[2.4cqw] w-[2.4cqw] rotate-45"
            style={{ background: theme.accent }}
          />
          <p className="text-[2.4cqw] uppercase tracking-[0.24em]">{ebook.author}</p>
        </div>
      </div>
    </CoverShell>
  )
}
