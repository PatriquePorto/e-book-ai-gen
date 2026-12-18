import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import {
  AlertCircle,
  Info,
  LibraryBig,
  Plus,
  RefreshCw,
  Search,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import EbookCard from '../components/ebook/EbookCard'
import Badge from '../components/ui/Badge'
import PageHeader from '../components/ui/PageHeader'
import useDocumentTitle from '../hooks/useDocumentTitle'
import { deleteEbook, listEbooks } from '../lib/libraryStore'

const FILTERS = [
  { id: 'all', label: 'Todos' },
  { id: 'ready', label: 'Prontos' },
  { id: 'draft', label: 'Rascunhos' },
]

function LibrarySkeleton() {
  return (
    <section className="mt-7" aria-busy="true" aria-live="polite">
      <span className="sr-only">Carregando sua biblioteca…</span>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((item) => (
          <div
            key={item}
            className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft motion-safe:animate-pulse"
          >
            <div className="h-[196px] bg-paper-100" />
            <div className="space-y-3 p-4">
              <div className="h-4 w-3/4 rounded bg-paper-200" />
              <div className="h-3 w-1/2 rounded bg-paper-100" />
              <div className="h-8 w-full rounded bg-paper-100" />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function LibraryError({ message, onRetry }) {
  return (
    <section className="mt-7 rounded-2xl border border-line bg-white px-6 py-14 text-center shadow-soft">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-danger/10 text-danger">
        <AlertCircle size={22} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <h2 className="mt-4 font-heading text-[21px] font-bold tracking-[-0.02em] text-ink-950">
        Não foi possível carregar sua biblioteca.
      </h2>
      <p className="mx-auto mt-2 max-w-[380px] text-[13px] leading-relaxed text-ink-500">
        {message}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-white px-4 text-[12.5px] font-medium text-ink-700 shadow-input transition-colors duration-150 ease-smooth hover:border-line-strong hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60"
      >
        <RefreshCw size={14} strokeWidth={2} aria-hidden="true" />
        Tentar novamente
      </button>
    </section>
  )
}

function EmptyLibrary() {
  return (
    <section className="mt-7 rounded-2xl border border-dashed border-line-strong bg-white/70 px-6 py-16 text-center sm:py-20">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary-100 text-primary-700">
        <LibraryBig size={24} strokeWidth={1.7} aria-hidden="true" />
      </span>
      <h2 className="mt-5 font-heading text-[23px] font-bold tracking-[-0.02em] text-ink-950">
        Sua estante está vazia.
      </h2>
      <p className="mx-auto mt-2 max-w-[380px] text-[13px] leading-relaxed text-ink-500">
        Nenhum projeto por aqui ainda. Comece com um briefing e receba um
        e-book completo para revisar e exportar.
      </p>
      <Link
        to="/generate"
        className="group mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-primary-500 px-4 text-[12.5px] font-medium text-white shadow-button transition-[background-color,transform] duration-200 ease-smooth hover:bg-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas active:scale-[0.985]"
      >
        <Plus size={15} strokeWidth={2.2} aria-hidden="true" />
        Criar meu primeiro e-book
      </Link>
    </section>
  )
}

function EmptyFilter({ onClear }) {
  return (
    <div className="mt-5 rounded-2xl border border-dashed border-line-strong bg-white/70 px-6 py-12 text-center">
      <span className="mx-auto grid h-11 w-11 place-items-center rounded-2xl bg-canvas text-ink-500">
        <Search size={20} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <h2 className="mt-4 font-heading text-[19px] font-bold tracking-[-0.02em] text-ink-950">
        Nenhum projeto encontrado.
      </h2>
      <p className="mx-auto mt-1.5 max-w-[340px] text-[12.5px] leading-relaxed text-ink-500">
        Tente outro termo de busca ou remova o filtro selecionado.
      </p>
      <button
        type="button"
        onClick={onClear}
        className="mt-4 inline-flex h-9 items-center rounded-xl border border-line bg-white px-3.5 text-[12px] font-medium text-ink-700 shadow-input transition-colors hover:border-line-strong hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60"
      >
        Limpar filtros
      </button>
    </div>
  )
}

export default function MyEbooks() {
  useDocumentTitle('Biblioteca de projetos · E-bookFlow')

  const reduceMotion = useReducedMotion()
  const [ebooks, setEbooks] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const deferredQuery = useDeferredValue(query)

  useEffect(() => {
    let active = true

    listEbooks()
      .then((items) => {
        if (!active) return
        setEbooks(items)
        setStatus('ready')
      })
      .catch((caught) => {
        if (!active) return
        setError(
          caught instanceof Error
            ? caught.message
            : 'Tente novamente em alguns instantes.',
        )
        setStatus('error')
      })

    return () => {
      active = false
    }
  }, [reloadKey])

  const counts = useMemo(() => {
    const ready = ebooks.filter((ebook) => ebook.status === 'ready').length
    return { all: ebooks.length, ready, draft: ebooks.length - ready }
  }, [ebooks])

  const filtered = useMemo(() => {
    const term = deferredQuery.trim().toLowerCase()

    return ebooks.filter((ebook) => {
      if (filter === 'ready' && ebook.status !== 'ready') return false
      if (filter === 'draft' && ebook.status === 'ready') return false
      if (!term) return true
      return (
        ebook.title?.toLowerCase().includes(term) ||
        ebook.prompt?.toLowerCase().includes(term)
      )
    })
  }, [deferredQuery, ebooks, filter])

  const handleRetry = () => {
    setStatus('loading')
    setError('')
    setReloadKey((key) => key + 1)
  }

  const handleDelete = async (ebook) => {
    const previous = ebooks
    setEbooks((current) => current.filter((item) => item.id !== ebook.id))

    try {
      await deleteEbook(ebook.id)
      toast.success('E-book excluído.', { description: ebook.title })
    } catch (caught) {
      setEbooks(previous)
      toast.error('Não foi possível excluir o e-book', {
        description: caught instanceof Error ? caught.message : undefined,
      })
    }
  }

  const hasFilters = Boolean(query.trim()) || filter !== 'all'
  const clearFilters = () => {
    setQuery('')
    setFilter('all')
  }

  return (
    <div>
      <div className="auth-reveal">
        <PageHeader
          meta={<span>Biblioteca</span>}
          title="Seus projetos"
          description={
            status === 'loading'
              ? 'Carregando sua biblioteca…'
              : status === 'error'
                ? 'Não foi possível carregar seus projetos.'
                : ebooks.length === 0
                  ? 'Sua biblioteca começa com o primeiro briefing.'
                  : `${ebooks.length} ${
                      ebooks.length === 1 ? 'projeto' : 'projetos'
                    } na sua conta, prontos para ler, editar e exportar.`
          }
          actions={
            <Link
              to="/generate"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary-500 px-4 text-[13px] font-medium text-white shadow-button transition-[background-color,transform] duration-200 ease-smooth hover:bg-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas active:scale-[0.985]"
            >
              <Plus size={15} strokeWidth={2.2} aria-hidden="true" />
              Novo e-book
            </Link>
          }
        />
      </div>

      {status === 'loading' ? (
        <LibrarySkeleton />
      ) : status === 'error' ? (
        <LibraryError message={error} onRetry={handleRetry} />
      ) : ebooks.length === 0 ? (
        <EmptyLibrary />
      ) : (
        <>
          <div
            className="auth-reveal mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
            style={{ animationDelay: '50ms' }}
          >
            <div className="relative w-full sm:max-w-[300px]">
              <Search
                size={15}
                strokeWidth={1.9}
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar por título ou tema…"
                aria-label="Buscar projetos"
                className="h-10 w-full rounded-xl border border-line bg-white pl-9 pr-9 text-[13px] text-ink-900 shadow-input outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-ink-400 hover:border-line-strong focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Limpar busca"
                  className="absolute right-2.5 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-md text-ink-400 transition-colors hover:bg-canvas hover:text-ink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60"
                >
                  <X size={13} strokeWidth={2} />
                </button>
              ) : null}
            </div>

            <div
              role="group"
              aria-label="Filtrar por status"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-line bg-white p-1 shadow-input"
            >
              {FILTERS.map((item) => {
                const active = filter === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(item.id)}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[12px] font-medium transition-[background-color,color] duration-150 ease-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60 ${
                      active
                        ? 'bg-primary-100 text-primary-700'
                        : 'text-ink-500 hover:bg-canvas hover:text-ink-800'
                    }`}
                  >
                    {item.label}
                    <span
                      className={`rounded-full px-1.5 text-[10px] tabular-nums ${
                        active
                          ? 'bg-white/80 text-primary-700'
                          : 'bg-canvas text-ink-400'
                      }`}
                    >
                      {counts[item.id]}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyFilter onClear={clearFilters} />
          ) : (
            <section
              className="mt-5"
              aria-label="Projetos"
              aria-live="polite"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {filtered.map((ebook, index) => (
                  <motion.div
                    key={ebook.id}
                    layout={!reduceMotion}
                    initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.28,
                      delay: reduceMotion ? 0 : Math.min(index * 0.04, 0.2),
                      ease: [0.23, 1, 0.32, 1],
                    }}
                  >
                    <EbookCard ebook={ebook} onDelete={handleDelete} />
                  </motion.div>
                ))}
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="flex items-start gap-2 text-[11.5px] leading-relaxed text-ink-500">
                  <Info
                    size={13}
                    strokeWidth={1.9}
                    className="mt-0.5 shrink-0 text-ink-400"
                  />
                  Seus e-books ficam salvos na sua conta. Abra um projeto para
                  ler, editar capítulos ou exportar em PDF, EPUB e HTML.
                </p>
                {hasFilters ? (
                  <Badge tone="primary">
                    {filtered.length}{' '}
                    {filtered.length === 1 ? 'resultado' : 'resultados'}
                  </Badge>
                ) : null}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}
