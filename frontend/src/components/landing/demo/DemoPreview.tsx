import { motion } from 'framer-motion'
import type { DemoPreviewProps } from './types'
import { cn } from '../../../lib/cn'

export default function DemoPreview({
  chapter,
  theme,
  fontScale,
  layout,
}: DemoPreviewProps) {
  const spread = layout === 'spread'

  return (
    <div
      className="h-full overflow-y-auto"
      style={{
        background: `radial-gradient(ellipse 80% 60% at 50% 10%, ${theme.accentSoft}, ${theme.background})`,
      }}
    >
      <div className="flex min-h-full items-center justify-center p-4 sm:p-7">
        <motion.div
          key={`${theme.id}-${layout}-${chapter.id}`}
          initial={{ opacity: 0, y: 14, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
          className={cn(
            'relative grid w-full overflow-hidden rounded-[5px] shadow-[0_30px_70px_-26px_rgba(0,0,0,0.5)]',
            spread ? 'max-w-[780px] sm:grid-cols-2' : 'max-w-[430px] grid-cols-1',
          )}
          style={{ background: theme.surface, color: theme.ink }}
          aria-label={`Prévia do capítulo ${chapter.title}`}
        >
          <div className="relative flex min-h-[420px] flex-col px-6 py-6 sm:px-8 sm:py-8">
            <div
              className="flex items-center justify-between pb-4 text-[8px] uppercase tracking-[0.2em]"
              style={{ color: theme.muted }}
            >
              <span>O Atlas das Ideias</span>
              <span>{chapter.number}</span>
            </div>

            <div className={cn('flex flex-1 flex-col justify-center py-6', theme.fontClass)}>
              <p
                className="text-[8px] font-semibold uppercase tracking-[0.24em]"
                style={{ color: theme.accent }}
              >
                {chapter.kicker}
              </p>
              <h3
                className="mt-3 font-bold leading-[1.02] tracking-[-0.03em]"
                style={{ fontSize: Math.max(24, fontScale * 1.85) }}
              >
                {chapter.title}
              </h3>
              <span
                className="mt-4 block h-px w-12"
                style={{ backgroundColor: theme.accent }}
              />
              <p
                className="mt-5"
                style={{
                  fontSize: fontScale,
                  lineHeight: 1.8,
                  color: theme.muted,
                }}
              >
                <span
                  className="float-left mr-2 font-display text-[3.1em] leading-[0.74]"
                  style={{ color: theme.accent }}
                >
                  {chapter.paragraphs[0]?.charAt(0) ?? 'E'}
                </span>
                {chapter.paragraphs[0]?.slice(1) ?? 'Comece a escrever o seu capítulo.'}
              </p>
            </div>

            <div
              className="flex items-center justify-between border-t pt-3 text-[8px]"
              style={{ borderColor: `${theme.ink}18`, color: theme.muted }}
            >
              <span>E-bookFlow Press</span>
              <span>32</span>
            </div>
          </div>

          {spread ? (
            <div
              className="relative hidden min-h-[420px] flex-col border-l px-6 py-6 sm:flex sm:px-8 sm:py-8"
              style={{ borderColor: `${theme.ink}12` }}
            >
              <div
                className="flex items-center justify-between pb-4 text-[8px] uppercase tracking-[0.2em]"
                style={{ color: theme.muted }}
              >
                <span>{chapter.kicker}</span>
                <span>{chapter.number}</span>
              </div>

              <div className="flex flex-1 flex-col justify-center py-6">
                <p
                  className={theme.fontClass}
                  style={{ fontSize: fontScale, lineHeight: 1.85, color: theme.muted }}
                >
                  {chapter.paragraphs[1] ??
                    'Cada capítulo é uma interface entre o que você sabe e o que o leitor ainda não sabe.'}
                </p>

                <blockquote
                  className="mt-6 border-l-2 pl-4"
                  style={{ borderColor: theme.accent }}
                >
                  <p
                    className={cn('font-display italic leading-[1.3]', theme.fontClass)}
                    style={{ fontSize: Math.max(15, fontScale * 1.25), color: theme.ink }}
                  >
                    “Clareza não é simplificar até esvaziar. É escolher a menor
                    quantidade de palavras capaz de sustentar uma ideia.”
                  </p>
                </blockquote>

                <div className="mt-6 space-y-2">
                  {[100, 94, 88].map((width) => (
                    <span
                      key={width}
                      className="block h-px"
                      style={{ width: `${width}%`, background: `${theme.ink}16` }}
                    />
                  ))}
                </div>
              </div>

              <div
                className="flex items-center justify-between border-t pt-3 text-[8px]"
                style={{ borderColor: `${theme.ink}18`, color: theme.muted }}
              >
                <span>Atlas · {theme.typeface}</span>
                <span>33</span>
              </div>
            </div>
          ) : null}

          {spread ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-8 -translate-x-1/2 bg-gradient-to-r from-black/[0.08] via-black/[0.18] to-black/[0.02] sm:block"
            />
          ) : null}
        </motion.div>
      </div>
    </div>
  )
}
