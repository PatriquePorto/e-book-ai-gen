import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Clock3,
  Layers,
  LayoutTemplate,
  LibraryBig,
  PencilLine,
  Plus,
  RefreshCw,
  Sparkles,
} from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import Badge from '../components/ui/Badge'
import EbookCover from '../components/ebook/EbookCover'
import { templates } from '../data/templates'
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

const EASE = [0.23, 1, 0.32, 1]

function StatCard({ icon: Icon, label, value, detail, tone = 'primary' }) {
  const toneClass =
    tone === 'sage'
      ? 'bg-sage-100 text-sage-700'
      : tone === 'lavender'
        ? 'bg-lavender-100 text-lavender-700'
        : 'bg-primary-100 text-primary-700'

  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-soft">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-400">
          {label}
        </p>
        <span
          className={`grid h-9 w-9 place-items-center rounded-xl ${toneClass}`}
        >
          <Icon size={16} strokeWidth={1.9} aria-hidden="true" />
        </span>
      </div>
      <p className="mt-4 font-heading text-[32px] font-bold leading-none tracking-[-0.04em] text-ink-950">
        {value}
      </p>
      <p className="mt-2 text-[12px] leading-relaxed text-ink-500">{detail}</p>
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div className="mt-8 space-y-6" aria-busy="true" aria-live="polite">
      <span className="sr-only">Carregando sua biblioteca…</span>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-[132px] rounded-2xl border border-line bg-white p-5 motion-safe:animate-pulse"
          >
            <div className="h-3 w-24 rounded bg-paper-200" />
            <div className="mt-5 h-8 w-16 rounded bg-paper-200" />
            <div className="mt-3 h-3 w-36 rounded bg-paper-100" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,0.85fr)]">
        <div className="space-y-3 rounded-2xl border border-line bg-white p-5 motion-safe:animate-pulse">
          <div className="h-4 w-40 rounded bg-paper-200" />
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-[74px] rounded-xl border border-line bg-canvas/60"
            />
          ))}
        </div>
        <div className="h-[300px] rounded-2xl border border-line bg-white motion-safe:animate-pulse" />
      </div>
    </div>
  )
}

function DashboardError({ message, onRetry }) {
  return (
    <section className="auth-reveal mt-8 rounded-2xl border border-line bg-white p-8 text-center shadow-soft">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-danger/10 text-danger">
        <AlertCircle size={22} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <h2 className="mt-4 font-heading text-[22px] font-bold tracking-[-0.02em] text-ink-950">
        Não foi possível carregar seu estúdio.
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

function RecentProjects({ ebooks }) {
  const reduceMotion = useReducedMotion()

  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="font-heading text-[17px] font-bold tracking-[-0.02em] text-ink-950">
            Projetos recentes
          </h2>
          <p className="mt-1 text-[12.5px] text-ink-500">
            Continue de onde parou ou revise os últimos capítulos.
          </p>
        </div>
        <Link
          to="/ebooks"
          className="inline-flex shrink-0 items-center gap-1 rounded-md text-[12.5px] font-medium text-primary-700 transition-colors hover:text-primary-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60"
        >
          Ver todos
          <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
        </Link>
      </div>

      <ul className="mt-4 space-y-2.5">
        {ebooks.map((ebook, index) => (
          <motion.li
            key={ebook.id}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.3,
              delay: reduceMotion ? 0 : index * 0.05,
              ease: EASE,
            }}
          >
            <div className="group flex items-center gap-3.5 rounded-xl border border-line bg-canvas/45 p-3 transition-[border-color,background-color] duration-150 ease-smooth hover:border-line-strong hover:bg-white">
              <Link
                to={`/ebooks/${ebook.id}`}
                className="flex min-w-0 flex-1 items-center gap-3.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60"
              >
                <span className="w-10 shrink-0 overflow-hidden rounded-[2px] shadow-input">
                  <EbookCover ebook={ebook} className="aspect-[3/4]" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[13.5px] font-semibold text-ink-900 group-hover:text-primary-700">
                    {ebook.title}
                  </span>
                  <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-ink-500">
                    <span>{formatDate(ebook.createdAt)}</span>
                    <span aria-hidden="true" className="text-ink-300">
                      ·
                    </span>
                    <span>
                      {ebook.settings?.chapters || '—'} capítulos
                    </span>
                    {ebook.status !== 'ready' && !ebook.html ? (
                      <Badge tone="neutral">Rascunho</Badge>
                    ) : null}
                  </span>
                </span>
              </Link>

              <div className="flex shrink-0 items-center gap-0.5">
                <Link
                  to={`/ebooks/${ebook.id}/editor`}
                  aria-label={`Editar ${ebook.title}`}
                  title="Editar capítulos"
                  className="grid h-8 w-8 place-items-center rounded-lg text-ink-400 transition-colors hover:bg-primary-50 hover:text-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60"
                >
                  <PencilLine size={15} strokeWidth={1.8} />
                </Link>
                <Link
                  to={`/ebooks/${ebook.id}`}
                  aria-label={`Abrir ${ebook.title}`}
                  title="Visualizar e-book"
                  className="grid h-8 w-8 place-items-center rounded-lg text-ink-400 transition-colors hover:bg-primary-50 hover:text-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60"
                >
                  <BookOpen size={15} strokeWidth={1.8} />
                </Link>
              </div>
            </div>
          </motion.li>
        ))}
      </ul>
    </section>
  )
}

function CreatePromptCard() {
  const steps = [
    'Descreva o tema e o público em poucas linhas.',
    'A IA estrutura capítulos e escreve o conteúdo.',
    'Revise no editor e exporte em PDF ou EPUB.',
  ]

  return (
    <section className="flex flex-col rounded-2xl bg-primary-500 p-5 text-white shadow-button sm:p-6">
      <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-primary-100">
        <Sparkles size={11} strokeWidth={2} aria-hidden="true" />
        Novo projeto
      </span>
      <h2 className="mt-4 text-balance font-heading text-[23px] font-bold leading-[1.15] tracking-[-0.03em]">
        Qual é a próxima ideia?
      </h2>
      <p className="mt-2 max-w-[320px] text-[12.5px] leading-relaxed text-primary-100/90">
        Um briefing claro é tudo o que precisa para chegar a um e-book com
        estrutura, texto e design.
      </p>

      <ol className="mt-5 space-y-2.5">
        {steps.map((step, index) => (
          <li
            key={step}
            className="flex items-start gap-2.5 text-[12px] leading-snug text-primary-50"
          >
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white/15 text-[10px] font-semibold">
              {index + 1}
            </span>
            {step}
          </li>
        ))}
      </ol>

      <Link
        to="/generate"
        className="group mt-6 inline-flex h-10 w-fit items-center gap-2 rounded-xl bg-white px-4 text-[12.5px] font-semibold text-primary-700 shadow-input transition-[background-color,transform] duration-200 ease-smooth hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-primary-500 active:scale-[0.985]"
      >
        Começar briefing
        <ArrowRight
          size={14}
          strokeWidth={2}
          aria-hidden="true"
          className="transition-transform duration-200 group-hover:translate-x-0.5"
        />
      </Link>
    </section>
  )
}

function EmptyProjects() {
  return (
    <section className="rounded-2xl border border-dashed border-line-strong bg-white/70 p-7 text-center sm:p-9">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-primary-100 text-primary-700">
        <LibraryBig size={22} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <h2 className="mt-4 font-heading text-[19px] font-bold tracking-[-0.02em] text-ink-950">
        Sua biblioteca está pronta para o primeiro projeto.
      </h2>
      <p className="mx-auto mt-2 max-w-[380px] text-[13px] leading-relaxed text-ink-500">
        Comece com um briefing simples. Em poucos minutos você terá um e-book
        completo para revisar, ler e exportar.
      </p>
      <Link
        to="/generate"
        className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-primary-500 px-4 text-[12.5px] font-medium text-white shadow-button transition-[background-color,transform] duration-200 ease-smooth hover:bg-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas active:scale-[0.985]"
      >
        <Plus size={15} strokeWidth={2.2} aria-hidden="true" />
        Criar meu primeiro e-book
      </Link>
    </section>
  )
}

function TemplateStrip() {
  return (
    <section aria-labelledby="templates-heading">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2
            id="templates-heading"
            className="font-heading text-[17px] font-bold tracking-[-0.02em] text-ink-950"
          >
            Modelos em destaque
          </h2>
          <p className="mt-1 text-[12.5px] text-ink-500">
            Escolha um ponto de partida visual antes de escrever.
          </p>
        </div>
        <Link
          to="/templates"
          className="inline-flex shrink-0 items-center gap-1 rounded-md text-[12.5px] font-medium text-primary-700 transition-colors hover:text-primary-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60"
        >
          Galeria completa
          <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
        {templates.slice(0, 4).map((template) => (
          <Link
            key={template.id}
            to={`/generate?theme=${template.id}`}
            className="group rounded-2xl border border-line bg-white p-3 shadow-soft transition-[border-color,transform] duration-200 ease-smooth hover:-translate-y-0.5 hover:border-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60"
          >
            <div
              className="relative flex aspect-[4/3] flex-col justify-between overflow-hidden rounded-xl p-3"
              style={{
                background: template.theme.background,
                color: template.theme.ink,
              }}
            >
              <span
                className="text-[8px] font-semibold uppercase tracking-[0.18em]"
                style={{ color: template.theme.muted }}
              >
                {template.category}
              </span>
              <span className="line-clamp-2 font-editorial text-[15px] font-semibold leading-[1.1]">
                {template.title}
              </span>
              <span
                className="block h-0.5 w-6 rounded-full"
                style={{ background: template.theme.accent }}
                aria-hidden="true"
              />
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-2 px-0.5">
              <div className="min-w-0">
                <p className="truncate text-[12.5px] font-semibold text-ink-900">
                  {template.name}
                </p>
                <p className="truncate text-[10.5px] text-ink-500">
                  {template.typefaces}
                </p>
              </div>
              <LayoutTemplate
                size={14}
                strokeWidth={1.8}
                aria-hidden="true"
                className="shrink-0 text-ink-300 transition-colors group-hover:text-primary-500"
              />
            </div>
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

  const name = capitalize(
    firstName(user?.name) || user?.email?.split('@')[0] || 'escritor',
  )
  const totalChapters = ebooks.reduce(
    (total, ebook) => total + Number(ebook.settings?.chapters || 0),
    0,
  )
  const latest = ebooks[0]

  return (
    <div>
      <div className="auth-reveal">
        <PageHeader
          meta={
            <>
              <span>{greeting()}</span>
              <span aria-hidden="true" className="text-ink-300">
                ·
              </span>
              <span>{capitalize(formatToday())}</span>
            </>
          }
          title={`Olá, ${name}.`}
          description="Seu estúdio editorial para transformar ideias em e-books com estrutura, texto e design."
          actions={
            <Link
              to="/generate"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary-500 px-4 text-[13px] font-medium text-white shadow-button transition-[background-color,transform] duration-200 ease-smooth hover:bg-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas active:scale-[0.985]"
            >
              <Plus size={15} strokeWidth={2.2} aria-hidden="true" />
              Criar e-book
            </Link>
          }
        />
      </div>

      {status === 'loading' ? (
        <DashboardSkeleton />
      ) : status === 'error' ? (
        <DashboardError message={error} onRetry={handleRetry} />
      ) : (
        <div className="mt-8 space-y-7">
          <section
            className="auth-reveal grid grid-cols-1 gap-4 sm:grid-cols-3"
            style={{ animationDelay: '50ms' }}
            aria-label="Indicadores do estúdio"
          >
            <StatCard
              icon={LibraryBig}
              label="Projetos"
              value={ebooks.length}
              detail={
                ebooks.length === 0
                  ? 'Nenhum e-book criado ainda.'
                  : `${ebooks.length === 1 ? '1 e-book' : `${ebooks.length} e-books`} na biblioteca.`
              }
            />
            <StatCard
              icon={Layers}
              label="Capítulos planejados"
              value={totalChapters}
              detail="Somatório dos capítulos dos seus projetos."
              tone="sage"
            />
            <StatCard
              icon={Clock3}
              label="Último projeto"
              value={latest ? formatDate(latest.createdAt).split(' ').slice(0, 2).join(' ') : '—'}
              detail={latest ? latest.title : 'Crie seu primeiro e-book para começar.'}
              tone="lavender"
            />
          </section>

          <div className="auth-reveal grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,0.85fr)]" style={{ animationDelay: '100ms' }}>
            {ebooks.length === 0 ? (
              <EmptyProjects />
            ) : (
              <RecentProjects ebooks={ebooks.slice(0, 4)} />
            )}
            <CreatePromptCard />
          </div>

          <div className="auth-reveal" style={{ animationDelay: '150ms' }}>
            <TemplateStrip />
          </div>
        </div>
      )}
    </div>
  )
}
