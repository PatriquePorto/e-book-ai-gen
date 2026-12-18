import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  CalendarDays,
  Download,
  Layers,
  PencilLine,
  Trash2,
  X,
} from 'lucide-react'
import Badge from '../ui/Badge'
import EbookCover from './EbookCover'
import { findStyle, findTheme } from '../../data/generationOptions'
import { formatDate } from '../../lib/format'

const ICON_ACTION =
  'grid h-8 w-8 place-items-center rounded-lg text-ink-400 transition-colors duration-150 ease-smooth hover:bg-canvas hover:text-ink-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60'

export default function EbookCard({ ebook, onDelete }) {
  const [confirming, setConfirming] = useState(false)
  const isReady = ebook.status === 'ready' || Boolean(ebook.html)
  const themeLabel = findTheme(ebook.settings?.theme).label
  const styleLabel = findStyle(ebook.settings?.style).label
  const chapters = ebook.settings?.chapters

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-soft transition-[border-color,transform,box-shadow] duration-200 ease-smooth hover:-translate-y-0.5 hover:border-line-strong hover:shadow-[0_2px_4px_rgba(37,43,59,0.04),0_18px_40px_-24px_rgba(37,43,59,0.3)]">
      <Link
        to={`/ebooks/${ebook.id}`}
        aria-label={`Abrir ${ebook.title}`}
        className="relative flex h-[196px] items-center justify-center overflow-hidden bg-[#F1F3F9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-500/60"
      >
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-white/55 to-transparent"
        />
        <span className="relative w-[96px] transition-transform duration-300 ease-smooth group-hover:-translate-y-1.5 group-hover:scale-[1.03]">
          <EbookCover ebook={ebook} className="aspect-[3/4]" />
        </span>

        <span className="absolute left-3 top-3">
          <Badge tone={isReady ? 'sage' : 'neutral'}>
            {isReady ? 'Pronto' : 'Rascunho'}
          </Badge>
        </span>
        <span className="absolute right-3 top-3 rounded-full border border-line/80 bg-white/85 px-2 py-0.5 text-[10px] font-medium text-ink-500 backdrop-blur">
          {themeLabel}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <Link
          to={`/ebooks/${ebook.id}`}
          className="line-clamp-2 text-[14.5px] font-semibold leading-snug tracking-[-0.01em] text-ink-900 transition-colors duration-150 hover:text-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60"
        >
          {ebook.title}
        </Link>

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-ink-500">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays size={12} strokeWidth={1.9} aria-hidden="true" />
            {formatDate(ebook.createdAt)}
          </span>
          {chapters ? (
            <span className="inline-flex items-center gap-1.5">
              <Layers size={12} strokeWidth={1.9} aria-hidden="true" />
              {chapters} capítulos
            </span>
          ) : null}
          <span className="text-ink-400">{styleLabel}</span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-line/70 pt-3">
          <Link
            to={`/ebooks/${ebook.id}`}
            className="group/open inline-flex h-8 items-center gap-1 rounded-lg px-2 text-[12px] font-medium text-primary-700 transition-colors duration-150 ease-smooth hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60"
          >
            Ler
            <ArrowUpRight
              size={13}
              strokeWidth={2}
              aria-hidden="true"
              className="transition-transform duration-150 ease-smooth group-hover/open:-translate-y-0.5 group-hover/open:translate-x-0.5"
            />
          </Link>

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
                className={ICON_ACTION}
              >
                <X size={14} strokeWidth={2} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-0.5">
              <Link
                to={`/ebooks/${ebook.id}/editor`}
                aria-label={`Editar ${ebook.title}`}
                title="Editar capítulos"
                className={ICON_ACTION}
              >
                <PencilLine size={15} strokeWidth={1.8} />
              </Link>
              <Link
                to={`/ebooks/${ebook.id}/export`}
                aria-label={`Exportar ${ebook.title}`}
                title="Exportar PDF, EPUB ou HTML"
                className={ICON_ACTION}
              >
                <Download size={15} strokeWidth={1.8} />
              </Link>
              <button
                type="button"
                onClick={() => setConfirming(true)}
                aria-label={`Excluir ${ebook.title}`}
                title="Excluir e-book"
                className="grid h-8 w-8 place-items-center rounded-lg text-ink-400 transition-colors duration-150 ease-smooth hover:bg-danger/10 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60"
              >
                <Trash2 size={15} strokeWidth={1.8} />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  )
}
