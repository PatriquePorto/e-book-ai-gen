import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Download,
  FileText,
  PencilLine,
  RefreshCw,
} from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import Badge from '../components/ui/Badge'
import EbookReader from '../components/ebook/EbookReader'
import useDocumentTitle from '../hooks/useDocumentTitle'
import useEbook from '../hooks/useEbook'
import {
  findLanguage,
  findStyle,
  findTheme,
} from '../data/generationOptions'
import {
  countChaptersWords,
  parseEbookDocument,
  readingMinutes,
} from '../lib/ebookDocument'
import { formatDate } from '../lib/format'
import { getPreferences, savePreferences } from '../lib/preferences'
import { READER_FONT_SIZES, chapterDomId } from '../lib/reader'

function ViewerSkeleton() {
  return (
    <div className="mt-7 grid grid-cols-1 gap-5 xl:grid-cols-[248px_minmax(0,1fr)]" aria-busy="true" aria-live="polite">
      <span className="sr-only">Carregando e-book…</span>
      <div className="space-y-3 rounded-2xl border border-line bg-white p-4 motion-safe:animate-pulse">
        <div className="h-3 w-24 rounded bg-paper-200" />
        {[0, 1, 2, 3, 4].map((item) => (
          <div key={item} className="h-11 rounded-xl bg-canvas" />
        ))}
      </div>
      <div className="space-y-4">
        <div className="h-11 rounded-2xl border border-line bg-white motion-safe:animate-pulse" />
        <div className="h-[520px] rounded-2xl border border-line bg-white motion-safe:animate-pulse" />
      </div>
    </div>
  )
}

function ViewerError({ message, onRetry }) {
  return (
    <section className="mt-7 rounded-2xl border border-line bg-white px-6 py-14 text-center shadow-soft">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-danger/10 text-danger">
        <AlertCircle size={22} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <h2 className="mt-4 font-heading text-[21px] font-bold tracking-[-0.02em] text-ink-950">
        Não foi possível abrir este e-book.
      </h2>
      <p className="mx-auto mt-2 max-w-[380px] text-[13px] leading-relaxed text-ink-500">
        {message}
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-white px-4 text-[12.5px] font-medium text-ink-700 shadow-input transition-colors hover:border-line-strong hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60"
        >
          <RefreshCw size={14} strokeWidth={2} aria-hidden="true" />
          Tentar novamente
        </button>
        <Link
          to="/ebooks"
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary-500 px-4 text-[12.5px] font-medium text-white shadow-button transition-colors hover:bg-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60"
        >
          <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" />
          Voltar à biblioteca
        </Link>
      </div>
    </section>
  )
}

function DraftState() {
  return (
    <section className="mt-7 rounded-2xl border border-dashed border-line-strong bg-white/70 px-6 py-16 text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary-100 text-primary-700">
        <FileText size={24} strokeWidth={1.7} aria-hidden="true" />
      </span>
      <h2 className="mt-5 font-heading text-[21px] font-bold tracking-[-0.02em] text-ink-950">
        Este e-book ainda não tem conteúdo.
      </h2>
      <p className="mx-auto mt-2 max-w-[400px] text-[13px] leading-relaxed text-ink-500">
        Ele foi criado como rascunho antes da geração por IA. Gere um novo
        e-book para receber texto, estrutura e design completos.
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        <Link
          to="/generate"
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary-500 px-4 text-[12.5px] font-medium text-white shadow-button transition-colors hover:bg-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60"
        >
          Criar novo e-book
        </Link>
        <Link
          to="/ebooks"
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-white px-4 text-[12.5px] font-medium text-ink-700 shadow-input transition-colors hover:border-line-strong hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60"
        >
          <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" />
          Voltar à biblioteca
        </Link>
      </div>
    </section>
  )
}

function ReaderSizeControl({ value, onChange, className = '' }) {
  return (
    <div
      role="group"
      aria-label="Tamanho da fonte de leitura"
      className={`flex items-center gap-1 rounded-xl border border-line bg-white p-1 shadow-input ${className}`}
    >
      {Object.entries(READER_FONT_SIZES).map(([key, option]) => {
        const active = value === key
        return (
          <button
            key={key}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(key)}
            className={`inline-flex h-7 items-center rounded-lg px-2.5 text-[11.5px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60 ${
              active
                ? 'bg-primary-100 text-primary-700'
                : 'text-ink-500 hover:bg-canvas hover:text-ink-800'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

export default function EbookViewer() {
  const { id } = useParams()
  const { ebook, status, error, reload } = useEbook(id)
  useDocumentTitle(`${ebook?.title || 'Visualização'} · E-bookFlow`)

  const [preferences] = useState(() => getPreferences())
  const [readerSize, setReaderSize] = useState(preferences.readerSize)
  const [activeChapterId, setActiveChapterId] = useState(null)

  const hasContent = Boolean(ebook?.html?.trim())
  const parsed = useMemo(
    () => parseEbookDocument(hasContent ? ebook.html : ''),
    [ebook?.html, hasContent],
  )
  const chapters = parsed.chapters
  const totalWords = useMemo(() => countChaptersWords(chapters), [chapters])
  const minutes = readingMinutes(totalWords)

  const themeOption = findTheme(ebook?.settings?.theme)
  const styleOption = findStyle(ebook?.settings?.style)
  const languageOption = findLanguage(ebook?.settings?.language)

  useEffect(() => {
    if (!hasContent || chapters.length <= 1) return undefined

    const visible = new Map()
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const chapterId = entry.target.dataset.chapterId
          if (!chapterId) return
          if (entry.isIntersecting) visible.set(chapterId, entry.boundingClientRect.top)
          else visible.delete(chapterId)
        })

        if (visible.size > 0) {
          const closest = [...visible.entries()].sort(
            (a, b) => Math.abs(a[1]) - Math.abs(b[1]),
          )[0]
          setActiveChapterId(closest[0])
        }
      },
      { rootMargin: '-110px 0px -60% 0px', threshold: 0 },
    )

    chapters.forEach((chapter, index) => {
      const element = document.getElementById(chapterDomId(chapter, index))
      if (!element) return
      element.dataset.chapterId = chapter.id
      observer.observe(element)
    })

    return () => observer.disconnect()
  }, [chapters, hasContent, status])

  const handleReaderSize = (size) => {
    setReaderSize(size)
    savePreferences({ readerSize: size })
  }

  const goToChapter = (chapter, index) => {
    setActiveChapterId(chapter.id)
    const element = document.getElementById(chapterDomId(chapter, index))
    if (!element) return

    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    element.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    })
  }

  if (status === 'loading') {
    return (
      <div>
        <div className="auth-reveal space-y-3">
          <div className="h-3 w-40 rounded bg-paper-200 motion-safe:animate-pulse" />
          <div className="h-9 w-2/3 rounded bg-paper-200 motion-safe:animate-pulse" />
          <div className="h-4 w-1/2 rounded bg-paper-100 motion-safe:animate-pulse" />
        </div>
        <ViewerSkeleton />
      </div>
    )
  }

  if (status === 'error' || !ebook) {
    return (
      <div>
        <PageHeader
          meta={<span>Visualização</span>}
          title="E-book"
          description="Não foi possível carregar este projeto."
        />
        <ViewerError message={error} onRetry={reload} />
      </div>
    )
  }

  const activeChapter =
    chapters.find((chapter) => chapter.id === activeChapterId) || chapters[0]

  return (
    <div>
      <div className="auth-reveal">
        <PageHeader
          meta={
            <>
              <span>Visualização</span>
              <span aria-hidden="true" className="text-ink-300">
                ·
              </span>
              <span>Gerado em {formatDate(ebook.createdAt)}</span>
            </>
          }
          title={ebook.title}
          description={
            hasContent
              ? `${chapters.length} ${
                  chapters.length === 1 ? 'seção' : 'seções'
                } · ${totalWords.toLocaleString('pt-BR')} palavras · leitura de ~${minutes} min`
              : 'Rascunho sem conteúdo gerado.'
          }
          actions={
            <>
              <Link
                to="/ebooks"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 text-[12.5px] font-medium text-ink-600 shadow-input transition-colors hover:border-line-strong hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60"
              >
                <ArrowLeft size={14} strokeWidth={1.9} aria-hidden="true" />
                Biblioteca
              </Link>
              <Link
                to={`/ebooks/${ebook.id}/editor`}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 text-[12.5px] font-medium text-ink-700 shadow-input transition-colors hover:border-line-strong hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60"
              >
                <PencilLine size={14} strokeWidth={1.9} aria-hidden="true" />
                Editar
              </Link>
              <Link
                to={`/ebooks/${ebook.id}/export`}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-primary-500 px-3.5 text-[12.5px] font-medium text-white shadow-button transition-colors hover:bg-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60"
              >
                <Download size={14} strokeWidth={2} aria-hidden="true" />
                Exportar
              </Link>
            </>
          }
        />
      </div>

      {!hasContent ? (
        <DraftState />
      ) : (
        <div className="auth-reveal mt-7 grid grid-cols-1 items-start gap-5 xl:grid-cols-[248px_minmax(0,1fr)]" style={{ animationDelay: '50ms' }}>
          <aside className="space-y-4 xl:sticky xl:top-24">
            <nav
              aria-label="Sumário do e-book"
              className="rounded-2xl border border-line bg-white p-4 shadow-soft"
            >
              <div className="flex items-center justify-between gap-2 px-1">
                <h2 className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-400">
                  Sumário
                </h2>
                <Badge tone="primary">{chapters.length}</Badge>
              </div>
              <ol className="mt-3 space-y-1">
                {chapters.map((chapter, index) => {
                  const active = chapter.id === activeChapter?.id
                  const showTitle =
                    chapter.title &&
                    chapter.title.trim().toLowerCase() !==
                      String(chapter.label || '').trim().toLowerCase()

                  return (
                    <li key={chapter.id}>
                      <button
                        type="button"
                        onClick={() => goToChapter(chapter, index)}
                        aria-current={active ? 'location' : undefined}
                        className={`flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors duration-150 ease-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60 ${
                          active
                            ? 'bg-primary-100 text-primary-700'
                            : 'text-ink-600 hover:bg-canvas hover:text-ink-900'
                        }`}
                      >
                        <span
                          className={`mt-0.5 w-5 shrink-0 text-[10.5px] font-semibold tabular-nums ${
                            active ? 'text-primary-600' : 'text-ink-400'
                          }`}
                        >
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-[12px] font-semibold">
                            {chapter.label}
                          </span>
                          {showTitle ? (
                            <span className="mt-0.5 line-clamp-2 block text-[11px] leading-snug opacity-75">
                              {chapter.title}
                            </span>
                          ) : null}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ol>
            </nav>

            <div className="rounded-2xl border border-line bg-white p-4 shadow-soft">
              <h2 className="px-1 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-400">
                Leitura
              </h2>
              <p className="mt-2 px-1 text-[12px] leading-relaxed text-ink-500">
                Ajuste o tamanho do texto editorial para ler com conforto.
              </p>
              <ReaderSizeControl
                value={readerSize}
                onChange={handleReaderSize}
                className="mt-3 w-full justify-between"
              />

              <dl className="mt-4 space-y-2 border-t border-line/70 px-1 pt-3 text-[11.5px]">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-ink-500">Tema</dt>
                  <dd className="font-medium text-ink-800">{themeOption.label}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-ink-500">Tom</dt>
                  <dd className="font-medium text-ink-800">{styleOption.label}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-ink-500">Idioma</dt>
                  <dd className="font-medium text-ink-800">
                    {languageOption.label}
                  </dd>
                </div>
              </dl>
            </div>
          </aside>

          <div className="min-w-0 space-y-4">
            <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-3.5 shadow-soft sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-center gap-2 text-[12px] text-ink-500">
                <BookOpen size={15} strokeWidth={1.9} aria-hidden="true" className="text-primary-500" />
                <span className="truncate">
                  <span className="font-medium text-ink-800">
                    {activeChapter?.title || activeChapter?.label}
                  </span>
                  <span className="hidden sm:inline">
                    {' '}
                    — seção{' '}
                    {(chapters.findIndex((item) => item.id === activeChapter?.id) || 0) + 1}{' '}
                    de {chapters.length}
                  </span>
                </span>
              </p>

              <div className="flex items-center gap-2 xl:hidden">
                {chapters.length > 1 ? (
                  <label className="sr-only" htmlFor="viewer-chapter-select">
                    Ir para seção
                  </label>
                ) : null}
                {chapters.length > 1 ? (
                  <select
                    id="viewer-chapter-select"
                    value={activeChapter?.id || ''}
                    onChange={(event) => {
                      const index = chapters.findIndex(
                        (chapter) => chapter.id === event.target.value,
                      )
                      if (index >= 0) goToChapter(chapters[index], index)
                    }}
                    className="h-9 max-w-[180px] rounded-xl border border-line bg-white px-2.5 text-[12px] text-ink-800 shadow-input outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                  >
                    {chapters.map((chapter, index) => (
                      <option key={chapter.id} value={chapter.id}>
                        {String(index + 1).padStart(2, '0')} · {chapter.label}
                      </option>
                    ))}
                  </select>
                ) : null}
                <ReaderSizeControl
                  value={readerSize}
                  onChange={handleReaderSize}
                />
              </div>
            </div>

            <EbookReader
              ebook={ebook}
              chapters={chapters}
              fontSize={readerSize}
            />
          </div>
        </div>
      )}
    </div>
  )
}
