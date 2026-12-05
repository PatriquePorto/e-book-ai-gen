import { motion } from 'framer-motion'
import type { Template } from '../../../data/templates'
import { cn } from '../../../lib/cn'

const serifVariants = new Set(['editorial', 'luxury', 'academic', 'magazine'])

function PageOne({ template }: { template: Template }) {
  const { theme, variant, title, kicker } = template
  const font = serifVariants.has(variant)
    ? 'font-display'
    : variant === 'minimal'
      ? 'font-sans'
      : 'font-grotesk'

  const lines = (count: number, width = 'w-full') =>
    Array.from({ length: count }).map((_, index) => (
      <span
        key={index}
        className={cn('block h-px rounded-full', width)}
        style={{ background: `${theme.ink}22` }}
      />
    ))

  if (variant === 'minimal') {
    return (
      <div className="flex h-full flex-col justify-between p-6 sm:p-8" style={{ color: theme.ink }}>
        <div className="flex items-center justify-between text-[5px] uppercase tracking-[0.22em]" style={{ color: theme.muted }}>
          <span>Mono editions</span>
          <span>001</span>
        </div>
        <div>
          <span className="block h-px w-8" style={{ background: theme.accent }} />
          <h4 className="mt-4 max-w-[180px] text-[clamp(0.95rem,1.6vw,1.5rem)] font-medium leading-[1.05] tracking-[-0.04em]">
            {title}
          </h4>
          <div className="mt-5 space-y-1.5">{lines(5)}</div>
        </div>
        <div className="text-[5px] uppercase tracking-[0.2em]" style={{ color: theme.muted }}>
          {kicker} · E-bookFlow
        </div>
      </div>
    )
  }

  if (variant === 'modern') {
    return (
      <div className="relative flex h-full flex-col justify-between overflow-hidden p-6 sm:p-8" style={{ color: theme.ink }}>
        <div
          className="absolute -right-12 -top-12 h-40 w-40 rounded-full"
          style={{ background: theme.accent, opacity: 0.18 }}
        />
        <div
          className="absolute -bottom-10 -left-10 h-32 w-32 rotate-12 rounded-[30%]"
          style={{ background: theme.accent, opacity: 0.12 }}
        />
        <div className="relative flex items-center justify-between text-[5px] uppercase tracking-[0.2em]" style={{ color: theme.muted }}>
          <span>{kicker}</span>
          <span>Prisma</span>
        </div>
        <div className="relative">
          <p className="text-[6px] font-semibold uppercase tracking-[0.22em]" style={{ color: theme.accent }}>
            2027
          </p>
          <h4 className="mt-2 max-w-[200px] text-[clamp(1rem,1.8vw,1.7rem)] font-semibold leading-[0.98] tracking-[-0.045em]">
            {title}
          </h4>
          <div
            className="mt-4 inline-flex rounded-full px-2 py-1 text-[5px] font-semibold uppercase tracking-[0.14em]"
            style={{ background: theme.accent, color: theme.surface }}
          >
            Leia o manifesto
          </div>
        </div>
        <div className="relative space-y-1.5">{lines(3, 'w-4/5')}</div>
      </div>
    )
  }

  if (variant === 'luxury') {
    return (
      <div className="relative flex h-full flex-col items-center justify-between p-6 text-center sm:p-8" style={{ color: theme.ink }}>
        <div className="absolute inset-3 border" style={{ borderColor: `${theme.accent}55` }} />
        <div className="relative pt-4 text-[5px] uppercase tracking-[0.3em]" style={{ color: theme.accent }}>
          {kicker}
        </div>
        <div className="relative">
          <span className="mx-auto mb-4 block h-1.5 w-1.5 rotate-45" style={{ background: theme.accent }} />
          <h4 className="max-w-[190px] text-[clamp(1.05rem,1.9vw,1.8rem)] leading-[0.98] tracking-[-0.02em]">
            {title}
          </h4>
          <span className="mx-auto mt-4 block h-px w-10" style={{ background: `${theme.accent}70` }} />
        </div>
        <div className="relative pb-3 text-[5px] uppercase tracking-[0.24em]" style={{ color: theme.muted }}>
          Edição especial
        </div>
      </div>
    )
  }

  if (variant === 'business') {
    return (
      <div className="flex h-full flex-col justify-between p-6 sm:p-8" style={{ color: theme.ink }}>
        <div className="flex items-center justify-between text-[5px] uppercase tracking-[0.2em]" style={{ color: theme.muted }}>
          <span>{kicker}</span>
          <span>Relatório 2027</span>
        </div>
        <div>
          <h4 className="max-w-[200px] text-[clamp(1rem,1.8vw,1.7rem)] font-semibold leading-[1.02] tracking-[-0.04em]">
            {title}
          </h4>
          <div className="mt-4 flex items-end gap-1">
            {[28, 44, 36, 58, 48, 72, 64].map((height, index) => (
              <span
                key={index}
                className="w-2 rounded-sm"
                style={{
                  height: `${height * 0.42}px`,
                  background: index > 4 ? theme.accent : `${theme.accent}55`,
                }}
              />
            ))}
          </div>
        </div>
        <div className="space-y-1.5">{lines(4, 'w-11/12')}</div>
      </div>
    )
  }

  if (variant === 'creative') {
    return (
      <div className="relative flex h-full flex-col justify-between overflow-hidden p-6 sm:p-8" style={{ color: theme.ink }}>
        <div
          className="absolute -right-16 top-8 h-48 w-48 rounded-full border"
          style={{ borderColor: `${theme.accent}66` }}
        />
        <div
          className="absolute -right-8 top-16 h-28 w-28 rounded-full"
          style={{ background: theme.accent, opacity: 0.3 }}
        />
        <div className="relative flex items-center justify-between text-[5px] uppercase tracking-[0.2em]" style={{ color: theme.muted }}>
          <span>{kicker}</span>
          <span>Fauve</span>
        </div>
        <div className="relative -rotate-2">
          <h4 className="max-w-[200px] text-[clamp(1.1rem,2vw,1.9rem)] font-semibold leading-[0.92] tracking-[-0.05em]">
            {title}
          </h4>
          <span className="mt-3 block h-[2px] w-16" style={{ background: theme.ink }} />
        </div>
        <div className="relative flex items-end justify-between">
          <div className="space-y-1.5">{lines(3, 'w-20')}</div>
          <span className="text-[5px] uppercase tracking-[0.2em]" style={{ color: theme.muted }}>
            vol. 01
          </span>
        </div>
      </div>
    )
  }

  if (variant === 'academic') {
    return (
      <div className="flex h-full flex-col justify-between p-6 sm:p-8" style={{ color: theme.ink }}>
        <div className="flex items-center justify-between border-b pb-2 text-[5px] uppercase tracking-[0.18em]" style={{ borderColor: `${theme.ink}18`, color: theme.muted }}>
          <span>Cátedra</span>
          <span>{kicker}</span>
        </div>
        <div>
          <h4 className="max-w-[190px] text-[clamp(0.95rem,1.65vw,1.55rem)] leading-[1.02] tracking-[-0.02em]">
            {title}
          </h4>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="space-y-1.5">{lines(5, 'w-full')}</div>
            <div className="space-y-1.5">{lines(4, 'w-full')}</div>
          </div>
        </div>
        <div className="flex items-end justify-between border-t pt-2 text-[5px]" style={{ borderColor: `${theme.ink}18`, color: theme.muted }}>
          <span>Notas · 01–14</span>
          <span>2027</span>
        </div>
      </div>
    )
  }

  if (variant === 'magazine') {
    return (
      <div className="relative flex h-full flex-col justify-between overflow-hidden p-5 sm:p-7" style={{ color: theme.ink }}>
        <div className="flex items-center justify-between text-[5px] uppercase tracking-[0.22em]" style={{ color: theme.muted }}>
          <span>{kicker}</span>
          <span>Folha</span>
        </div>
        <div className="relative">
          <h4 className="relative z-10 max-w-[220px] text-[clamp(1.1rem,2.1vw,2rem)] font-semibold leading-[0.9] tracking-[-0.05em]">
            {title}
          </h4>
          <div className="mt-3 grid grid-cols-3 gap-1.5">
            <span className="col-span-2 block h-16 rounded-sm" style={{ background: `${theme.accent}26` }} />
            <span className="block h-16 rounded-sm" style={{ background: `${theme.accent}55` }} />
          </div>
        </div>
        <div className="flex items-end justify-between">
          <div className="space-y-1.5">{lines(2, 'w-20')}</div>
          <span className="text-[5px] uppercase tracking-[0.18em]" style={{ color: theme.accent }}>
            Especial
          </span>
        </div>
      </div>
    )
  }

  return (
    <div className="relative flex h-full flex-col justify-between p-6 sm:p-8" style={{ color: theme.ink }}>
      <div className="flex items-center justify-between text-[5px] uppercase tracking-[0.22em]" style={{ color: theme.muted }}>
        <span>{kicker}</span>
        <span>Atlas</span>
      </div>
      <div>
        <h4 className="max-w-[200px] text-[clamp(1.1rem,2vw,1.85rem)] leading-[0.96] tracking-[-0.025em]">
          {title}
        </h4>
        <span className="mt-3 block h-px w-10" style={{ background: theme.accent }} />
        <p
          className={cn('mt-3 max-w-[210px] text-[7px] leading-[1.7] first-letter:float-left first-letter:mr-1 first-letter:font-display first-letter:text-[2.6em] first-letter:leading-[0.7]', font)}
          style={{ color: theme.muted }}
        >
          Uma leitura que respeita o tempo de quem lê. Estrutura, ritmo e
          silêncio trabalhando juntos.
        </p>
      </div>
      <div className="flex items-center justify-between border-t pt-2 text-[5px] uppercase tracking-[0.18em]" style={{ borderColor: `${theme.ink}18`, color: theme.muted }}>
        <span>E-bookFlow Press</span>
        <span>32</span>
      </div>
    </div>
  )
}

function PageTwo({ template }: { template: Template }) {
  const { theme, title } = template
  return (
    <div
      className="relative hidden h-full flex-col justify-between border-l p-6 sm:flex sm:p-8"
      style={{ borderColor: `${theme.ink}14`, color: theme.ink }}
    >
      <div className="flex items-center justify-between text-[5px] uppercase tracking-[0.2em]" style={{ color: theme.muted }}>
        <span>{template.kicker}</span>
        <span>33</span>
      </div>
      <div>
        <div className="space-y-1.5">
          {[100, 94, 98, 86, 92, 70].map((width) => (
            <span
              key={width}
              className="block h-px rounded-full"
              style={{ width: `${width}%`, background: `${theme.ink}20` }}
            />
          ))}
        </div>
        <blockquote className="mt-6 border-l-2 pl-4" style={{ borderColor: theme.accent }}>
          <p className={cn('text-[10px] italic leading-[1.35]', serifVariants.has(template.variant) ? 'font-display' : 'font-grotesk')}>
            “{title} — uma ideia que encontra a forma certa.”
          </p>
        </blockquote>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            {[92, 84, 88].map((width) => (
              <span key={width} className="block h-px rounded-full" style={{ width: `${width}%`, background: `${theme.ink}16` }} />
            ))}
          </div>
          <div className="rounded-sm p-3" style={{ background: `${theme.accent}18` }}>
            <span className="block h-1 w-1 rounded-full" style={{ background: theme.accent }} />
            <span className="mt-3 block h-px w-full" style={{ background: `${theme.ink}18` }} />
            <span className="mt-1.5 block h-px w-3/4" style={{ background: `${theme.ink}14` }} />
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between border-t pt-2 text-[5px] uppercase tracking-[0.18em]" style={{ borderColor: `${theme.ink}18`, color: theme.muted }}>
        <span>{template.typefaces}</span>
        <span>33</span>
      </div>
    </div>
  )
}

export default function TemplatePreview({ template }: { template: Template }) {
  const { theme } = template

  return (
    <div
      aria-hidden="true"
      className="relative flex h-full w-full items-center justify-center overflow-hidden px-4 py-6 sm:px-8 sm:py-8"
      style={{
        background: `radial-gradient(ellipse 75% 70% at 50% 20%, ${theme.surface}, ${theme.background})`,
      }}
    >
      <div
        className="absolute left-1/2 top-1/2 h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[70px]"
        style={{ background: theme.accent, opacity: 0.1 }}
      />

      <motion.div
        key={template.id}
        initial={{ opacity: 0, rotateY: 9, x: 24, scale: 0.97 }}
        animate={{ opacity: 1, rotateY: -4, x: 0, scale: 1 }}
        transition={{ duration: 0.65, ease: [0.23, 1, 0.32, 1] }}
        className="relative w-full max-w-[620px]"
        style={{ perspective: '1400px' }}
      >
        <div
          className="relative grid aspect-[7/5] w-full grid-cols-2 overflow-hidden rounded-[4px] shadow-[0_40px_90px_-30px_rgba(0,0,0,0.7)]"
          style={{ background: theme.surface, color: theme.ink }}
        >
          <PageOne template={template} />
          {template.variant === 'minimal' ? (
            <div className="hidden border-l p-6 sm:flex sm:flex-col sm:justify-between sm:p-8" style={{ borderColor: `${theme.ink}14`, color: theme.muted }}>
              <span className="text-[5px] uppercase tracking-[0.2em]">Notas de leitura</span>
              <div className="space-y-2">
                {[88, 96, 74, 84, 68].map((width) => (
                  <span key={width} className="block h-px rounded-full" style={{ width: `${width}%`, background: `${theme.ink}20` }} />
                ))}
              </div>
              <span className="text-[5px] uppercase tracking-[0.18em]">Mono · 33</span>
            </div>
          ) : (
            <PageTwo template={template} />
          )}
          <span
            className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-6 -translate-x-1/2 bg-gradient-to-r from-black/[0.06] via-black/[0.16] to-black/[0.02] sm:block"
            aria-hidden="true"
          />
        </div>

        <div
          className="absolute -bottom-5 right-2 hidden w-[74px] rotate-6 overflow-hidden rounded-[2px] shadow-[0_24px_50px_-16px_rgba(0,0,0,0.7)] sm:block lg:w-[86px]"
          style={{ background: theme.accent, color: theme.background }}
        >
          <div className="aspect-[3/4.2] p-2.5">
            <p className="text-[4px] uppercase tracking-[0.2em] opacity-70">E-bookFlow</p>
            <p className="mt-6 font-display text-[11px] leading-[1]">{template.title}</p>
            <span className="mt-2 block h-px w-4 bg-current opacity-50" />
          </div>
        </div>
      </motion.div>
    </div>
  )
}
