import { AnimatePresence, motion } from 'framer-motion'
import { ChevronRight, Lightbulb, Loader2, Sparkles, Wand2 } from 'lucide-react'
import { aiActions } from '../../../data/demo'
import type { DemoAiPanelProps } from './types'
import { cn } from '../../../lib/cn'

export default function DemoAiPanel({
  chapterTitle,
  busyAction,
  generating,
  progress,
  ideas,
  onAction,
  onGenerate,
  compact = false,
}: DemoAiPanelProps) {
  const disabled = generating || busyAction !== null

  return (
    <div
      className={cn(
        'flex h-full min-h-0 flex-col',
        compact
          ? 'overflow-hidden rounded-2xl border border-white/[0.07] bg-night-800'
          : 'border-l border-white/[0.06] bg-white/[0.012]',
      )}
    >
      <div className="border-b border-white/[0.06] px-4 py-3.5">
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-mist-300">
            <span className="grid h-4 w-4 place-items-center rounded-full bg-iris-500/15">
              <Sparkles className="h-2.5 w-2.5 text-iris-300" strokeWidth={2} />
            </span>
            Copiloto
          </p>
          <span className="flex items-center gap-1 text-[7.5px] text-emerald-300/70">
            <span className="h-1 w-1 rounded-full bg-emerald-400" />
            online
          </span>
        </div>
        <p className="mt-2 truncate text-[8.5px] text-mist-500">
          Contexto: <span className="text-mist-300">{chapterTitle}</span>
        </p>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2.5 py-3">
        <p className="px-1.5 text-[7.5px] font-semibold uppercase tracking-[0.16em] text-mist-600">
          Ações de escrita
        </p>
        <div className="mt-1.5 space-y-0.5">
          {aiActions.map((action) => {
            const Icon = action.icon
            const loading = busyAction === action.id
            return (
              <button
                key={action.id}
                type="button"
                disabled={disabled}
                onClick={() => onAction(action.id)}
                className="group flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left transition-colors duration-200 hover:bg-white/[0.05] disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400"
              >
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-md border border-white/[0.07] bg-white/[0.03] text-mist-400 transition-colors group-hover:text-iris-200">
                  {loading ? (
                    <Loader2 className="h-2.5 w-2.5 animate-spin" strokeWidth={2} />
                  ) : (
                    <Icon className="h-2.5 w-2.5" strokeWidth={1.8} />
                  )}
                </span>
                <span className="flex-1 text-[9.5px] text-mist-400 transition-colors group-hover:text-mist-100">
                  {loading ? 'Trabalhando…' : action.label}
                </span>
                <ChevronRight
                  className="h-3 w-3 text-mist-700 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-mist-500"
                  strokeWidth={1.8}
                />
              </button>
            )
          })}
        </div>

        <AnimatePresence>
          {ideas.length > 0 ? (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-2 rounded-lg border border-clay-400/15 bg-clay-500/[0.06] p-2.5">
                <p className="flex items-center gap-1.5 text-[7.5px] font-semibold uppercase tracking-[0.14em] text-clay-300/90">
                  <Lightbulb className="h-2.5 w-2.5" strokeWidth={2} />
                  Ideias geradas
                </p>
                <ul className="mt-1.5 space-y-1.5">
                  {ideas.map((idea) => (
                    <li key={idea} className="flex gap-1.5 text-[8px] leading-[1.45] text-mist-400">
                      <span className="mt-[3px] h-1 w-1 shrink-0 rounded-full bg-clay-400/60" />
                      {idea}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <div className="border-t border-white/[0.06] p-2.5">
        {generating ? (
          <div className="mb-2 rounded-lg border border-iris-400/20 bg-iris-500/[0.08] p-2.5">
            <div className="flex items-center justify-between text-[8px] text-mist-300">
              <span className="flex items-center gap-1.5">
                <Loader2 className="h-2.5 w-2.5 animate-spin text-iris-300" strokeWidth={2} />
                Escrevendo capítulo
              </span>
              <span className="font-mono text-iris-200">{progress}%</span>
            </div>
            <div
              className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.08]"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
              aria-label="Progresso da geração"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-iris-500 to-azure transition-[width] duration-150 ease-linear"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        ) : null}
        <button
          type="button"
          onClick={onGenerate}
          disabled={generating || busyAction !== null}
          className="group flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-iris-600 to-iris-500 text-[9.5px] font-semibold text-white shadow-[0_10px_30px_-12px_rgba(139,92,246,0.9)] transition-all duration-300 hover:from-iris-500 hover:to-iris-400 disabled:pointer-events-none disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-300 focus-visible:ring-offset-2 focus-visible:ring-offset-night-800"
        >
          {generating ? (
            <Loader2 className="h-3 w-3 animate-spin" strokeWidth={2} />
          ) : (
            <Wand2 className="h-3 w-3 transition-transform duration-300 group-hover:-rotate-6" strokeWidth={2} />
          )}
          {generating ? 'Gerando…' : 'Gerar capítulo'}
        </button>
        <p className="mt-2 text-center text-[7px] leading-[1.5] text-mist-600">
          A IA propõe. Você aprova cada palavra.
        </p>
      </div>
    </div>
  )
}
