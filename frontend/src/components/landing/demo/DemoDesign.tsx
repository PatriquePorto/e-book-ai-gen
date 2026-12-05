import { Check, Columns2, Minus, Palette, Plus, Square, Type } from 'lucide-react'
import { demoThemes } from '../../../data/demo'
import type { DemoDesignProps } from './types'
import { cn } from '../../../lib/cn'

export default function DemoDesign({
  theme,
  chapter,
  fontScale,
  layout,
  onThemeChange,
  onFontScaleChange,
  onLayoutChange,
  onApply,
}: DemoDesignProps) {
  return (
    <div className="h-full overflow-y-auto px-4 py-5 sm:px-6 sm:py-6">
      <div className="mx-auto max-w-[700px]">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[8px] font-semibold uppercase tracking-[0.2em] text-iris-300/80">
              Design editorial
            </p>
            <h3 className="mt-1 font-grotesk text-[19px] font-semibold tracking-[-0.03em] text-mist-50">
              Ajuste a identidade do seu livro
            </h3>
          </div>
          <span className="text-[8.5px] text-mist-500">Alterações em tempo real</span>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
          {demoThemes.map((item) => {
            const active = item.id === theme.id
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => onThemeChange(item.id)}
                className={cn(
                  'group relative overflow-hidden rounded-lg border text-left transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400',
                  active
                    ? 'border-iris-400/70 shadow-[0_0_0_1px_rgba(139,92,246,0.35)]'
                    : 'border-white/[0.08] hover:border-white/20',
                )}
              >
                <div
                  className="relative h-[104px] overflow-hidden p-2.5 sm:h-[124px] sm:p-3"
                  style={{ background: item.background }}
                >
                  <div
                    className="flex h-full flex-col justify-between rounded-[2px] p-2.5 shadow-sm"
                    style={{ background: item.surface, color: item.ink }}
                  >
                    <div className="flex items-center justify-between text-[5px] uppercase tracking-[0.18em]" style={{ color: item.muted }}>
                      <span>Atlas</span>
                      <span>01</span>
                    </div>
                    <p className={cn('text-[10px] font-semibold leading-[1.05] tracking-[-0.02em] sm:text-[11px]', item.fontClass)}>
                      {chapter.title}
                    </p>
                    <div className="flex items-end justify-between">
                      <div className="space-y-0.5">
                        <span className="block h-px w-6" style={{ background: item.accent }} />
                        <span className="block h-px w-4" style={{ background: `${item.muted}70` }} />
                      </div>
                      <span className="text-[5px]" style={{ color: item.muted }}>
                        {item.typeface}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-white/[0.07] bg-night-800 px-2.5 py-2">
                  <span className={cn('text-[9px] font-medium', active ? 'text-mist-100' : 'text-mist-400')}>
                    {item.name}
                  </span>
                  {active ? (
                    <span className="grid h-3.5 w-3.5 place-items-center rounded-full bg-iris-500 text-white">
                      <Check className="h-2 w-2" strokeWidth={3} />
                    </span>
                  ) : (
                    <span className="flex gap-0.5">
                      <span className="h-2 w-2 rounded-full" style={{ background: item.accent }} />
                      <span className="h-2 w-2 rounded-full" style={{ background: item.muted }} />
                    </span>
                  )}
                </div>
              </button>
            )
          })}
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-1.5 text-[8px] font-semibold uppercase tracking-[0.16em] text-mist-500">
                <Type className="h-2.5 w-2.5" strokeWidth={2} />
                Tipografia
              </p>
              <span className="text-[8px] text-mist-500">{theme.typeface}</span>
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-night-900/60 p-1.5">
              <button
                type="button"
                aria-label="Diminuir tamanho do texto"
                disabled={fontScale <= 13}
                onClick={() => onFontScaleChange(Math.max(13, fontScale - 1))}
                className="grid h-6 w-6 place-items-center rounded-md text-mist-400 transition-colors hover:bg-white/[0.06] hover:text-mist-100 disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400"
              >
                <Minus className="h-3 w-3" strokeWidth={2} />
              </button>
              <span className="font-mono text-[9px] text-mist-300">{fontScale}px</span>
              <button
                type="button"
                aria-label="Aumentar tamanho do texto"
                disabled={fontScale >= 20}
                onClick={() => onFontScaleChange(Math.min(20, fontScale + 1))}
                className="grid h-6 w-6 place-items-center rounded-md text-mist-400 transition-colors hover:bg-white/[0.06] hover:text-mist-100 disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400"
              >
                <Plus className="h-3 w-3" strokeWidth={2} />
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
            <p className="flex items-center gap-1.5 text-[8px] font-semibold uppercase tracking-[0.16em] text-mist-500">
              <Columns2 className="h-2.5 w-2.5" strokeWidth={2} />
              Layout de leitura
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-1 rounded-lg border border-white/[0.06] bg-night-900/60 p-1.5">
              <button
                type="button"
                aria-pressed={layout === 'single'}
                onClick={() => onLayoutChange('single')}
                className={cn(
                  'flex items-center justify-center gap-1.5 rounded-md py-1 text-[8.5px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400',
                  layout === 'single'
                    ? 'bg-white/[0.08] text-mist-100'
                    : 'text-mist-500 hover:text-mist-200',
                )}
              >
                <Square className="h-2.5 w-2.5" strokeWidth={1.8} />
                Página
              </button>
              <button
                type="button"
                aria-pressed={layout === 'spread'}
                onClick={() => onLayoutChange('spread')}
                className={cn(
                  'flex items-center justify-center gap-1.5 rounded-md py-1 text-[8.5px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400',
                  layout === 'spread'
                    ? 'bg-white/[0.08] text-mist-100'
                    : 'text-mist-500 hover:text-mist-200',
                )}
              >
                <Columns2 className="h-2.5 w-2.5" strokeWidth={1.8} />
                Spread
              </button>
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-3">
          <div className="flex items-center gap-2">
            <Palette className="h-3 w-3 text-mist-500" strokeWidth={1.8} />
            <span className="text-[8.5px] text-mist-500">Paleta</span>
            <div className="flex items-center gap-1">
              {[theme.accent, theme.accentSoft, theme.surface, theme.background].map((color) => (
                <span
                  key={color}
                  className="h-3 w-3 rounded-full border border-white/20"
                  style={{ background: color }}
                  title={color}
                />
              ))}
            </div>
            <span className="ml-1 text-[8.5px] text-mist-500">{theme.name}</span>
          </div>
          <button
            type="button"
            onClick={onApply}
            className="inline-flex h-8 items-center rounded-full bg-mist-100 px-3.5 text-[9.5px] font-semibold text-night-950 transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400 focus-visible:ring-offset-2 focus-visible:ring-offset-night-800"
          >
            Aplicar ao projeto
          </button>
        </div>
      </div>
    </div>
  )
}
