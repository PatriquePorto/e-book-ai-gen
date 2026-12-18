import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  Eye,
  LayoutTemplate,
  Search,
  Sparkles,
  X,
} from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import Badge from '../components/ui/Badge'
import EmptyState from '../components/ui/EmptyState'
import Dialog from '../components/ui/Dialog'
import { buttonClass } from '../components/ui/buttonStyles'
import TemplatePreview from '../components/landing/ui/TemplatePreview'
import useDocumentTitle from '../hooks/useDocumentTitle'
import { templates } from '../data/templates'

const EASE = [0.23, 1, 0.32, 1]

function categoriesFrom(items) {
  const counts = new Map()
  items.forEach((template) => {
    counts.set(template.category, (counts.get(template.category) || 0) + 1)
  })
  return [
    { id: 'all', label: 'Todos', count: items.length },
    ...Array.from(counts.entries()).map(([label, count]) => ({
      id: label,
      label,
      count,
    })),
  ]
}

function GalleryCard({ template, index, onPreview }) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.article
      layout={!reduceMotion}
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reduceMotion ? 0 : 0.32,
        delay: reduceMotion ? 0 : Math.min(index * 0.04, 0.24),
        ease: EASE,
      }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-soft transition-[border-color,box-shadow] duration-200 ease-smooth hover:border-line-strong hover:shadow-[0_2px_4px_rgba(37,43,59,0.04),0_18px_40px_-24px_rgba(37,43,59,0.3)]"
    >
      <button
        type="button"
        onClick={() => onPreview(template)}
        aria-label={`Pré-visualizar o template ${template.name}`}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-canvas text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-500/60"
      >
        <span className="pointer-events-none block h-full w-full transition-transform duration-300 ease-smooth group-hover:scale-[1.025]">
          <TemplatePreview template={template} />
        </span>
        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border border-line/80 bg-white/90 px-2.5 py-1 text-[10.5px] font-medium text-ink-600 opacity-0 shadow-input backdrop-blur transition-opacity duration-150 ease-smooth group-hover:opacity-100 group-focus-visible:opacity-100">
          <Eye size={12} strokeWidth={1.9} aria-hidden="true" />
          Prévia
        </span>
      </button>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-heading text-[16px] font-bold leading-tight tracking-[-0.02em] text-ink-950">
              {template.name}
            </h2>
            <p className="mt-1 text-[11.5px] text-ink-500">{template.typefaces}</p>
          </div>
          <Badge tone="primary">{template.category}</Badge>
        </div>

        <p className="mt-3 text-[12.5px] leading-relaxed text-ink-500">
          {template.description}
        </p>

        <div className="mt-4 flex items-center gap-2 border-t border-line/70 pt-3">
          <span className="flex items-center gap-1.5" aria-hidden="true">
            {['background', 'accent', 'ink'].map((key) => (
              <span
                key={key}
                className="h-4 w-4 rounded-full border border-black/10"
                style={{ background: template.theme[key] }}
              />
            ))}
          </span>
          <button
            type="button"
            onClick={() => onPreview(template)}
            className="ml-auto rounded-lg px-2 py-1 text-[11.5px] font-medium text-ink-500 transition-colors duration-150 ease-smooth hover:bg-canvas hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60"
          >
            Prévia
          </button>
          <Link
            to={`/generate?theme=${template.id}`}
            className={buttonClass({ variant: 'soft', size: 'sm' })}
          >
            <Sparkles size={12} strokeWidth={2} aria-hidden="true" />
            Usar template
          </Link>
        </div>
      </div>
    </motion.article>
  )
}

export default function TemplatesGallery() {
  useDocumentTitle('Galeria de templates · E-bookFlow')

  const reduceMotion = useReducedMotion()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [preview, setPreview] = useState(null)

  const categories = useMemo(() => categoriesFrom(templates), [])

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return templates.filter((template) => {
      if (category !== 'all' && template.category !== category) return false
      if (!term) return true
      return (
        template.name.toLowerCase().includes(term) ||
        template.category.toLowerCase().includes(term) ||
        template.description.toLowerCase().includes(term) ||
        template.typefaces.toLowerCase().includes(term)
      )
    })
  }, [category, query])

  const hasFilters = Boolean(query.trim()) || category !== 'all'
  const clearFilters = () => {
    setQuery('')
    setCategory('all')
  }

  return (
    <div>
      <div className="auth-reveal">
        <PageHeader
          meta={
            <>
              <span>Galeria de templates</span>
              <span aria-hidden="true" className="text-ink-300">
                ·
              </span>
              <span>{templates.length} identidades visuais</span>
            </>
          }
          title="Um ponto de partida visual para cada ideia."
          description="Explore os oito temas editoriais do E-bookFlow. Cada um define paleta, tipografia e ritmo visual — escolha um para abrir o criador já com o tema selecionado."
          actions={
            <Link
              to="/generate"
              className={buttonClass({ variant: 'primary', size: 'md' })}
            >
              <Sparkles size={15} strokeWidth={2} aria-hidden="true" />
              Criar do zero
            </Link>
          }
        />
      </div>

      <div
        className="auth-reveal mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        style={{ animationDelay: '50ms' }}
      >
        <div className="relative w-full sm:max-w-[320px]">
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
            placeholder="Buscar por nome, estilo ou tipografia…"
            aria-label="Buscar templates"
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
          aria-label="Filtrar por categoria"
          className="flex max-w-full flex-wrap items-center gap-1 rounded-xl border border-line bg-white p-1 shadow-input"
        >
          {categories.map((item) => {
            const active = category === item.id
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(item.id)}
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
                  {item.count}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          className="mt-7"
          icon={LayoutTemplate}
          title="Nenhum template encontrado."
          description="Tente outro termo de busca ou remova o filtro de categoria para ver todos os temas."
          action={
            <button
              type="button"
              onClick={clearFilters}
              className={buttonClass({ variant: 'secondary', size: 'md' })}
            >
              Limpar filtros
            </button>
          }
        />
      ) : (
        <section className="mt-5" aria-label="Templates disponíveis" aria-live="polite">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {filtered.map((template, index) => (
              <GalleryCard
                key={template.id}
                template={template}
                index={index}
                onPreview={setPreview}
              />
            ))}
          </div>

          {hasFilters ? (
            <p className="mt-5 text-center text-[11.5px] text-ink-500">
              Mostrando {filtered.length} de {templates.length} templates.
            </p>
          ) : null}
        </section>
      )}

      <Dialog
        open={Boolean(preview)}
        onClose={() => setPreview(null)}
        title={preview ? `${preview.name} · ${preview.category}` : 'Template'}
        description={preview?.description}
        size="wide"
        bodyClassName="sm:px-8 sm:py-7"
        footer={
          preview ? (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[11.5px] leading-relaxed text-ink-500">
                Tipografia: <span className="font-medium text-ink-700">{preview.typefaces}</span>
              </p>
              <Link
                to={`/generate?theme=${preview.id}`}
                onClick={() => setPreview(null)}
                className={buttonClass({ variant: 'primary', size: 'md' })}
              >
                <Sparkles size={14} strokeWidth={2} aria-hidden="true" />
                Usar este template
                <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
              </Link>
            </div>
          ) : null
        }
      >
        {preview ? (
          <motion.div
            key={preview.id}
            initial={reduceMotion ? false : { opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE }}
            className="overflow-hidden rounded-2xl border border-line"
          >
            <div className="aspect-[16/10] w-full">
              <TemplatePreview template={preview} />
            </div>
          </motion.div>
        ) : null}
      </Dialog>
    </div>
  )
}
