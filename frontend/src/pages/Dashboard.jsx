import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  LibraryBig,
  Plus,
  RefreshCw,
  Sparkles,
} from 'lucide-react'
import EbookCover from '../components/ebook/EbookCover'
import useDocumentTitle from '../hooks/useDocumentTitle'
import { listEbooks } from '../lib/libraryStore'
import {
  capitalize,
  firstName,
  formatDate,
  formatToday,
  greeting,
} from '../lib/format'
import { getUser } from '../lib/session'

function StatCard({ count }) {
  const summary =
    count === 0
      ? 'Sua primeira história começa aqui.'
      : count === 1
        ? 'Um e-book no seu estúdio.'
        : `${count} e-books no seu estúdio.`

  return (
    <div className="flex h-full flex-col rounded-2xl border border-line bg-white p-6 shadow-soft">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[10.5px] font-medium uppercase tracking-[0.16em] text-ink-400">
          E-books criados
        </p>
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-pine-50 text-pine-700 ring-1 ring-pine-200/60">
          <LibraryBig size={17} strokeWidth={1.7} aria-hidden="true" />
        </span>
      </div>

      <p className="mt-7 font-display text-[56px] leading-none tracking-[-0.02em] text-ink-900">
        {count}
      </p>
      <p className="mt-2 text-[12.5px] text-ink-500">{summary}</p>
    </div>
  )
}

function NewEbookCard() {
  return (
    <div className="relative h-full overflow-hidden rounded-2xl bg-pine-900 p-6 text-paper-50 shadow-soft">
      <div className="grain pointer-events-none absolute inset-0 opacity-20" />
      <div className="pointer-events-none absolute -right-10 -top-12 h-48 w-48 rounded-full bg-clay-400/20 blur-3xl" />

      <div className="relative flex h-full flex-col justify-between gap-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[9.5px] font-medium uppercase tracking-[0.14em] text-paper-200/80">
            <Sparkles size={11} strokeWidth={1.9} aria-hidden="true" />
            Comece pelo briefing
          </span>
          <h2 className="mt-4 font-display text-[30px] leading-[1.05] tracking-[-0.01em]">
            Qual é a próxima ideia?
          </h2>
          <p className="mt-2 max-w-[340px] text-[12.5px] leading-relaxed text-paper-200/70">
            Descreva o tema, o público e o tom. O estúdio cuida da estrutura e
            do design.
          </p>
        </div>

        <Link
          to="/generate"
          className="group inline-flex h-11 w-fit items-center justify-center gap-2 rounded-xl bg-paper-50 px-4 text-[13px] font-medium text-pine-900 shadow-button transition-[background-color,transform] duration-200 ease-smooth hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-paper-50/80 focus-visible:ring-offset-2 focus-visible:ring-offset-pine-900 active:scale-[0.985]"
        >
          Criar novo e-book
          <ArrowRight
            size={15}
            strokeWidth={2}
            aria-hidden="true"
            className="transition-transform duration-200 ease-smooth group-hover:translate-x-0.5"
          />
        </Link>
      </div>
    </div>
  )
}

function EmptyLibrary() {
  return (
    <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-line-strong bg-white/60 px-6 py-10 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-paper-100 text-ink-500 ring-1 ring-line">
        <BookOpen size={24} strokeWidth={1.6} aria-hidden="true" />
      </span>
      <h2 className="mt-5 font-display text-[26px] tracking-[-0.01em] text-ink-900">
        Sua estante está vazia.
      </h2>
      <p className="mt-2 max-w-[340px] text-[13px] leading-relaxed text-ink-500">
        Nenhum e-book por aqui ainda. Comece com um briefing simples e gere o
        primeiro e-book do seu estúdio.
      </p>
      <Link
        to="/generate"
        className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-pine-800 px-4 text-[13px] font-medium text-paper-50 shadow-button transition-[background-color,transform] duration-200 ease-smooth hover:bg-pine-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/70 focus-visible:ring-offset-2 focus-visible:ring-offset-paper-50 active:scale-[0.985]"
      >
        Criar meu primeiro e-book
        <Plus size={15} strokeWidth={2} aria-hidden="true" />
      </Link>
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Carregando sua biblioteca…</span>

      <section className="mt-8 grid gap-4 sm:grid-cols-2">
        {[0, 1].map((item) => (
          <div
            key={item}
            className="h-[188px] rounded-2xl border border-line bg-white p-6 shadow-soft motion-safe:animate-pulse"
          >
            <div className="h-3 w-24 rounded bg-paper-200" />
            <div className="mt-6 h-12 w-20 rounded bg-paper-200" />
            <div className="mt-3 h-3 w-40 rounded bg-paper-200" />
          </div>
        ))}
      </section>

      <section className="mt-8">
        <div className="h-6 w-52 rounded bg-paper-200 motion-safe:animate-pulse" />
        <div className="mt-4 grid gap-3">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-[74px] rounded-2xl border border-line bg-white motion-safe:animate-pulse"
            />
          ))}
        </div>
      </section>
    </div>
  )
}

function DashboardError({ message, onRetry }) {
  return (
    <section className="auth-reveal mt-8 rounded-2xl border border-line bg-white p-8 text-center shadow-soft">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-danger/10 text-danger">
        <AlertCircle size={22} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <h2 className="mt-4 font-display text-[24px] tracking-[-0.01em] text-ink-900">
        Não foi possível carregar sua biblioteca.
      </h2>
      <p className="mx-auto mt-2 max-w-[380px] text-[13px] leading-relaxed text-ink-500">
        {message}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-white px-4 text-[12.5px] font-medium text-ink-700 shadow-input transition-colors duration-150 ease-smooth hover:border-line-strong hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/70"
      >
        <RefreshCw size={14} strokeWidth={2} aria-hidden="true" />
        Tentar novamente
      </button>
    </section>
  )
}

function RecentEbooks({ ebooks }) {
  return (
    <section
      className="auth-reveal mt-8"
      style={{ animationDelay: '120ms' }}
      aria-labelledby="recent-heading"
    >
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2
            id="recent-heading"
            className="font-display text-[26px] tracking-[-0.01em] text-ink-900"
          >
            Continue de onde parou
          </h2>
          <p className="mt-1 text-[12.5px] text-ink-500">
            Seus rascunhos mais recentes.
          </p>
        </div>
        <Link
          to="/ebooks"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md text-[12.5px] font-medium text-pine-700 transition-colors duration-150 ease-smooth hover:text-pine-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/70"
        >
          Ver todos
          <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-4 grid gap-3">
        {ebooks.map((ebook) => (
          <Link
            key={ebook.id}
            to="/ebooks"
            state={{ openId: ebook.id }}
            className="group flex items-center gap-4 rounded-2xl border border-line bg-white p-3 shadow-input transition-[border-color,background-color] duration-150 ease-smooth hover:border-line-strong hover:bg-paper-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/70"
          >
            <div className="w-11 shrink-0 overflow-hidden rounded-[2px]">
              <EbookCover ebook={ebook} className="aspect-[3/4]" />
            </div>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13.5px] font-medium text-ink-900">
                {ebook.title}
              </span>
              <span className="mt-0.5 block text-[11.5px] text-ink-500">
                {ebook.status === 'ready' || ebook.html ? 'E-book' : 'Rascunho'}{' '}
                · {formatDate(ebook.createdAt)}
              </span>
            </span>
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-ink-400 transition-colors duration-150 ease-smooth group-hover:bg-paper-100 group-hover:text-ink-700">
              <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

export default function Dashboard() {
  useDocumentTitle('Dashboard · E-bookFlow')

  const user = getUser()
  const [ebooks, setEbooks] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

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

  const handleRetry = () => {
    setStatus('loading')
    setError('')
    setReloadKey((key) => key + 1)
  }

  const count = ebooks.length
  const name = capitalize(
    firstName(user?.name) || user?.email?.split('@')[0] || 'escritor',
  )

  return (
    <div>
      <header className="auth-reveal">
        <p className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-ink-400">
          {greeting()} · {capitalize(formatToday())}
        </p>
        <h1 className="mt-2 text-balance font-display text-[40px] leading-[1.02] tracking-[-0.015em] text-ink-900 sm:text-[48px]">
          Olá, {name}.
        </h1>
        <p className="mt-2 max-w-[460px] text-[14px] leading-relaxed text-ink-500">
          Um estúdio calmo para transformar ideias em e-books com estrutura,
          voz e design.
        </p>
      </header>

      {status === 'loading' ? (
        <DashboardSkeleton />
      ) : status === 'error' ? (
        <DashboardError message={error} onRetry={handleRetry} />
      ) : count === 0 ? (
        <section
          className="auth-reveal mt-8 grid gap-4 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.6fr)]"
          style={{ animationDelay: '60ms' }}
        >
          <StatCard count={0} />
          <EmptyLibrary />
        </section>
      ) : (
        <>
          <section
            className="auth-reveal mt-8 grid gap-4 sm:grid-cols-2"
            style={{ animationDelay: '60ms' }}
          >
            <StatCard count={count} />
            <NewEbookCard />
          </section>

          <RecentEbooks ebooks={ebooks.slice(0, 3)} />
        </>
      )}
    </div>
  )
}
