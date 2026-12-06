import { useState } from 'react'
import { ArrowUpRight, Calendar, Trash2, X } from 'lucide-react'
import EbookCover from './EbookCover'
import { formatDate } from '../../lib/format'

export default function EbookCard({ ebook, onOpen, onDelete }) {
  const [confirming, setConfirming] = useState(false)
  const isReady = ebook.status === 'ready' || Boolean(ebook.html)

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-soft transition-[transform,box-shadow] duration-200 ease-smooth hover:-translate-y-0.5 hover:shadow-[0_2px_4px_rgba(20,19,18,0.04),0_18px_40px_-22px_rgba(20,19,18,0.28)]">
      <div className="relative h-[188px] w-full overflow-hidden bg-paper-100">
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-br from-paper-100 via-paper-100 to-paper-200" />
        <span className="pointer-events-none absolute left-1/2 top-1/2 h-32 w-52 -translate-x-1/2 -translate-y-1/2 rounded-full bg-pine-200/40 blur-2xl" />

        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="w-[94px] transition-transform duration-300 ease-smooth group-hover:-translate-y-1.5 group-hover:scale-[1.03]">
            <EbookCover ebook={ebook} className="aspect-[3/4]" />
          </div>
        </div>

        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-3 top-3 inline-flex items-center rounded-full border px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.14em] backdrop-blur ${
            isReady
              ? 'border-pine-200 bg-pine-50/90 text-pine-700'
              : 'border-line bg-white/90 text-ink-500'
          }`}
        >
          {isReady ? 'Pronto' : 'Rascunho'}
        </span>

        <button
          type="button"
          onClick={() => onOpen(ebook)}
          aria-label={`Abrir ${ebook.title}`}
          className="absolute inset-0 z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-pine-800/60"
        />
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 text-[14.5px] font-semibold leading-snug tracking-[-0.01em] text-ink-900">
          {ebook.title}
        </h3>
        <p className="mt-1.5 inline-flex items-center gap-1.5 text-[11.5px] text-ink-500">
          <Calendar size={12} strokeWidth={1.9} aria-hidden="true" />
          {formatDate(ebook.createdAt)}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-line/70 pt-3">
          <button
            type="button"
            onClick={() => onOpen(ebook)}
            className="group/open inline-flex h-8 items-center gap-1 rounded-lg px-2 text-[12px] font-medium text-pine-700 transition-colors duration-150 ease-smooth hover:bg-pine-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/70"
          >
            Abrir
            <ArrowUpRight
              size={13}
              strokeWidth={2}
              aria-hidden="true"
              className="transition-transform duration-150 ease-smooth group-hover/open:-translate-y-0.5 group-hover/open:translate-x-0.5"
            />
          </button>

          {confirming ? (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setConfirming(false)
                  onDelete(ebook)
                }}
                className="inline-flex h-8 items-center rounded-lg bg-danger/10 px-2.5 text-[11.5px] font-medium text-danger transition-colors duration-150 ease-smooth hover:bg-danger/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger/50"
              >
                Excluir
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                aria-label="Cancelar exclusão"
                className="grid h-8 w-8 place-items-center rounded-lg text-ink-400 transition-colors duration-150 ease-smooth hover:bg-paper-100 hover:text-ink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/70"
              >
                <X size={14} strokeWidth={2} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              aria-label={`Excluir ${ebook.title}`}
              className="grid h-8 w-8 place-items-center rounded-lg text-ink-400 transition-colors duration-150 ease-smooth hover:bg-danger/10 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/70"
            >
              <Trash2 size={15} strokeWidth={1.8} />
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
