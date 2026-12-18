import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  Clock3,
  Download,
  FileCode2,
  FileText,
  Globe2,
  Layers,
  Loader2,
  PencilLine,
  Printer,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { toast } from 'sonner'
import PageHeader from '../components/ui/PageHeader'
import Badge from '../components/ui/Badge'
import { buttonClass } from '../components/ui/buttonStyles'
import EbookCover from '../components/ebook/EbookCover'
import useDocumentTitle from '../hooks/useDocumentTitle'
import useEbook from '../hooks/useEbook'
import {
  findLanguage,
  findStyle,
  findTheme,
} from '../data/generationOptions'
import { downloadHtmlFile, printHtmlDocument } from '../lib/download'
import {
  countChaptersWords,
  parseEbookDocument,
  readingMinutes,
} from '../lib/ebookDocument'
import {
  buildEpubFromHtml,
  downloadEpubBytes,
  epubFileName,
} from '../lib/epub'
import { formatDate } from '../lib/format'
import { getUser } from '../lib/session'

const FORMATS = [
  {
    id: 'pdf',
    label: 'PDF',
    tagline: 'Para revisar, imprimir ou enviar',
    description:
      'Ideal para leitura em qualquer dispositivo e para compartilhar uma versão com layout fixo.',
    detail:
      'Abrimos a janela de impressão com o documento original. No diálogo do navegador, escolha “Salvar como PDF” para gerar o arquivo.',
    actionLabel: 'Preparar PDF',
    icon: Printer,
    tone: 'bg-primary-100 text-primary-700',
    badge: 'Recomendado',
  },
  {
    id: 'epub',
    label: 'EPUB',
    tagline: 'Para e-readers e aplicativos de leitura',
    description:
      'Formato padrão de livros digitais, com texto que se adapta ao tamanho de tela do leitor.',
    detail:
      'Criamos um pacote EPUB 3 com título, sumário navegável, capítulos em XHTML e folha de estilos própria.',
    actionLabel: 'Baixar EPUB',
    icon: BookOpen,
    tone: 'bg-sage-100 text-sage-700',
    badge: 'E-readers',
  },
  {
    id: 'html',
    label: 'HTML',
    tagline: 'Para publicar na web',
    description:
      'O documento completo em um único arquivo, fiel ao design original gerado pela IA.',
    detail:
      'Baixa o HTML com todos os estilos embutidos. Pode ser aberto em qualquer navegador ou hospedado como página.',
    actionLabel: 'Baixar HTML',
    icon: FileCode2,
    tone: 'bg-lavender-100 text-lavender-700',
    badge: 'Web',
  },
]

const SLUG_FORMAT = { pdf: 'pdf', epub: 'epub', html: 'html' }

function ExportSkeleton() {
  return (
    <div
      className="mt-7 grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]"
      aria-busy="true"
      aria-live="polite"
    >
      <span className="sr-only">Carregando opções de exportação…</span>
      <div className="space-y-3">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-[104px] rounded-2xl border border-line bg-white motion-safe:animate-pulse"
          />
        ))}
      </div>
      <div className="h-[430px] rounded-2xl border border-line bg-white motion-safe:animate-pulse" />
    </div>
  )
}

function ExportError({ message, onRetry }) {
  return (
    <section className="mt-7 rounded-2xl border border-line bg-white px-6 py-14 text-center shadow-soft">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-danger/10 text-danger">
        <AlertCircle size={22} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <h2 className="mt-4 font-heading text-[21px] font-bold tracking-[-0.02em] text-ink-950">
        Não foi possível preparar a exportação.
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
        Ainda não há conteúdo para exportar.
      </h2>
      <p className="mx-auto mt-2 max-w-[400px] text-[13px] leading-relaxed text-ink-500">
        Este projeto é um rascunho sem texto ou layout gerados. Crie um novo
        e-book para liberar a exportação em PDF, EPUB e HTML.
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

export default function EbookExport() {
  const { id } = useParams()
  const { ebook, status, error, reload } = useEbook(id)
  useDocumentTitle(`Exportar ${ebook?.title || ''} · E-bookFlow`.trim())

  const [selected, setSelected] = useState('pdf')
  const [exporting, setExporting] = useState(false)
  const [lastExport, setLastExport] = useState(null)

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
  const selectedFormat =
    FORMATS.find((format) => format.id === selected) || FORMATS[0]

  const handleExport = async () => {
    if (!ebook || !hasContent || exporting) return

    const title = ebook.title || parsed.title || 'E-book'
    const user = getUser()
    const author = user?.name?.trim() || 'E-bookFlow'

    setExporting(true)

    try {
      if (selectedFormat.id === 'pdf') {
        const opened = printHtmlDocument(ebook.html, title)
        if (!opened) {
          throw new Error(
            'Não foi possível abrir a janela de impressão neste navegador.',
          )
        }
        setLastExport({ format: 'pdf', fileName: `${title} · PDF` })
        toast.info('Janela de impressão aberta.', {
          description:
            'Escolha “Salvar como PDF” no destino da impressão para concluir.',
        })
      } else if (selectedFormat.id === 'epub') {
        const result = buildEpubFromHtml(ebook.html, {
          title,
          author,
          language: languageOption.id,
        })
        downloadEpubBytes(result.bytes, title)
        const fileName = epubFileName(title)
        setLastExport({ format: 'epub', fileName, chapters: result.chapters })
        toast.success('EPUB gerado com sucesso.', {
          description: `${result.chapters} ${
            result.chapters === 1 ? 'capítulo' : 'capítulos'
          } em ${fileName}.`,
        })
      } else {
        downloadHtmlFile(ebook.html, title)
        const fileName = `${title.trim().replace(/\s+/g, '-').toLowerCase()}.html`
        setLastExport({ format: 'html', fileName })
        toast.success('HTML baixado.', {
          description: 'O arquivo mantém o layout original completo.',
        })
      }
    } catch (caught) {
      toast.error(`Não foi possível exportar em ${selectedFormat.label}`, {
        description: caught instanceof Error ? caught.message : undefined,
      })
    } finally {
      setExporting(false)
    }
  }

  if (status === 'loading') {
    return (
      <div>
        <PageHeader
          meta={<span>Exportação</span>}
          title="Preparando seu e-book…"
          description="Carregando conteúdo e formatos disponíveis."
        />
        <ExportSkeleton />
      </div>
    )
  }

  if (status === 'error' || !ebook) {
    return (
      <div>
        <PageHeader
          meta={<span>Exportação</span>}
          title="Exportar e-book"
          description="Não foi possível carregar este projeto."
        />
        <ExportError message={error} onRetry={reload} />
      </div>
    )
  }

  if (!hasContent) {
    return (
      <div>
        <PageHeader
          meta={<span>Exportação</span>}
          title="Exportar e-book"
          description="Escolha o formato ideal para publicar ou compartilhar."
        />
        <DraftState />
      </div>
    )
  }

  return (
    <div>
      <div className="auth-reveal">
        <PageHeader
          meta={
            <>
              <Link
                to={`/ebooks/${ebook.id}`}
                className="inline-flex items-center gap-1 rounded-md transition-colors hover:text-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60"
              >
                <ArrowLeft size={12} strokeWidth={2} aria-hidden="true" />
                Visualização
              </Link>
              <span aria-hidden="true" className="text-ink-300">
                ·
              </span>
              <span>Exportação</span>
            </>
          }
          title="Leve seu e-book para qualquer lugar."
          description="O conteúdo salvo é usado em todos os formatos. Revise no editor antes de exportar se precisar ajustar algo."
          actions={
            <>
              <Link
                to="/ebooks"
                className={buttonClass({ variant: 'secondary', size: 'md' })}
              >
                Biblioteca
              </Link>
              <Link
                to={`/ebooks/${ebook.id}/editor`}
                className={buttonClass({ variant: 'secondary', size: 'md' })}
              >
                <PencilLine size={14} strokeWidth={1.9} aria-hidden="true" />
                Editar capítulos
              </Link>
            </>
          }
        />
      </div>

      <div className="auth-reveal mt-7 grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.18fr)_minmax(0,0.82fr)]" style={{ animationDelay: '50ms' }}>
        <div className="space-y-4">
          <fieldset>
            <legend className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-400">
              Escolha o formato
            </legend>
            <div className="mt-3 space-y-3">
              {FORMATS.map((format) => {
                const active = selected === format.id
                const Icon = format.icon

                return (
                  <label
                    key={format.id}
                    className={`relative flex cursor-pointer items-start gap-3.5 rounded-2xl border p-4 shadow-soft transition-[border-color,background-color,box-shadow] duration-150 ease-smooth focus-within:ring-2 focus-within:ring-primary-500/50 sm:p-5 ${
                      active
                        ? 'border-primary-400 bg-primary-50/60 shadow-[0_0_0_1px_rgba(82,102,184,0.2)]'
                        : 'border-line bg-white hover:border-line-strong hover:bg-canvas/40'
                    }`}
                  >
                    <input
                      type="radio"
                      name="export-format"
                      value={format.id}
                      checked={active}
                      onChange={() => {
                        setSelected(format.id)
                        setLastExport(null)
                      }}
                      className="sr-only"
                    />
                    <span
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${format.tone}`}
                      aria-hidden="true"
                    >
                      <Icon size={18} strokeWidth={1.9} />
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="font-heading text-[15px] font-bold tracking-[-0.02em] text-ink-950">
                          {format.label}
                        </span>
                        <Badge tone="neutral">{format.badge}</Badge>
                      </span>
                      <span className="mt-0.5 block text-[12px] font-medium text-ink-600">
                        {format.tagline}
                      </span>
                      <span className="mt-1.5 block text-[12px] leading-relaxed text-ink-500">
                        {format.description}
                      </span>
                    </span>

                    <span
                      className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border transition-colors ${
                        active
                          ? 'border-primary-500 bg-primary-500 text-white'
                          : 'border-line-strong bg-white text-transparent'
                      }`}
                      aria-hidden="true"
                    >
                      <Check size={11} strokeWidth={3} />
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>

          <section className="rounded-2xl border border-line bg-white p-5 shadow-soft">
            <div className="flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-canvas text-ink-500">
                <selectedFormat.icon size={16} strokeWidth={1.9} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="font-heading text-[14px] font-bold tracking-[-0.02em] text-ink-950">
                  Como funciona o {selectedFormat.label}
                </h2>
                <p className="mt-1 text-[12.5px] leading-relaxed text-ink-500">
                  {selectedFormat.detail}
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2 border-t border-line/70 pt-4 sm:grid-cols-3">
              {[
                { icon: ShieldCheck, label: 'Conteúdo salvo e verificado' },
                { icon: Sparkles, label: 'Identidade visual preservada' },
                { icon: Globe2, label: 'Pronto para compartilhar' },
              ].map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="flex items-center gap-2 text-[11.5px] text-ink-600"
                >
                  <Icon
                    size={13}
                    strokeWidth={1.9}
                    aria-hidden="true"
                    className="shrink-0 text-sage-600"
                  />
                  {label}
                </span>
              ))}
            </div>
          </section>
        </div>

        <aside className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6 lg:sticky lg:top-24">
          <div className="flex items-start gap-4">
            <div className="w-[78px] shrink-0 overflow-hidden rounded-[3px] shadow-cover">
              <EbookCover ebook={ebook} className="aspect-[3/4]" />
            </div>
            <div className="min-w-0">
              <Badge tone="primary">{themeOption.label}</Badge>
              <h2 className="mt-2 line-clamp-3 font-heading text-[17px] font-bold leading-snug tracking-[-0.02em] text-ink-950">
                {ebook.title}
              </h2>
              <p className="mt-1 text-[11.5px] text-ink-500">
                Criado em {formatDate(ebook.createdAt)}
              </p>
            </div>
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-2.5 border-t border-line/70 pt-4">
            <div className="rounded-xl bg-canvas/60 px-3 py-2.5">
              <dt className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-400">
                <Layers size={11} strokeWidth={1.9} aria-hidden="true" />
                Seções
              </dt>
              <dd className="mt-1 text-[13px] font-semibold text-ink-900">
                {chapters.length}
              </dd>
            </div>
            <div className="rounded-xl bg-canvas/60 px-3 py-2.5">
              <dt className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-400">
                <FileText size={11} strokeWidth={1.9} aria-hidden="true" />
                Palavras
              </dt>
              <dd className="mt-1 text-[13px] font-semibold tabular-nums text-ink-900">
                {totalWords.toLocaleString('pt-BR')}
              </dd>
            </div>
            <div className="rounded-xl bg-canvas/60 px-3 py-2.5">
              <dt className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-400">
                <Clock3 size={11} strokeWidth={1.9} aria-hidden="true" />
                Leitura
              </dt>
              <dd className="mt-1 text-[13px] font-semibold text-ink-900">
                ~{minutes} min
              </dd>
            </div>
            <div className="rounded-xl bg-canvas/60 px-3 py-2.5">
              <dt className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-400">
                <Globe2 size={11} strokeWidth={1.9} aria-hidden="true" />
                Idioma
              </dt>
              <dd className="mt-1 truncate text-[13px] font-semibold text-ink-900">
                {languageOption.label}
              </dd>
            </div>
          </dl>

          <dl className="mt-4 space-y-2 text-[12px]">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-ink-500">Tom de escrita</dt>
              <dd className="font-medium text-ink-800">{styleOption.label}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-ink-500">Tema visual</dt>
              <dd className="font-medium text-ink-800">{themeOption.label}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-ink-500">Status</dt>
              <dd>
                <Badge tone="sage">
                  <CheckCircle2 size={11} strokeWidth={2} aria-hidden="true" />
                  Pronto
                </Badge>
              </dd>
            </div>
          </dl>

          {lastExport ? (
            <div
              role="status"
              className="mt-4 flex items-start gap-2 rounded-xl border border-sage-200/80 bg-sage-50 px-3.5 py-3 text-[11.5px] leading-relaxed text-sage-800 motion-safe:animate-fade-in"
            >
              <CheckCircle2
                size={14}
                strokeWidth={1.9}
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-sage-600"
              />
              <span>
                <strong className="font-semibold">Última exportação:</strong>{' '}
                {lastExport.fileName}
                {lastExport.chapters
                  ? ` (${lastExport.chapters} capítulos)`
                  : ''}
              </span>
            </div>
          ) : null}

          <button
            type="button"
            onClick={handleExport}
            disabled={exporting}
            aria-busy={exporting || undefined}
            className={buttonClass({
              variant: 'primary',
              size: 'lg',
              className: 'group mt-5',
            })}
          >
            {exporting ? (
              <Loader2
                size={16}
                strokeWidth={2}
                aria-hidden="true"
                className="animate-spin"
              />
            ) : (
              <Download size={16} strokeWidth={2} aria-hidden="true" />
            )}
            {exporting
              ? 'Preparando arquivo…'
              : `Exportar ${selectedFormat.label}`}
          </button>

          <p className="mt-3 text-center text-[11px] leading-relaxed text-ink-500">
            O arquivo é gerado no seu navegador a partir do conteúdo salvo.{' '}
            {SLUG_FORMAT[selectedFormat.id] === 'pdf'
              ? 'Nenhum dado sai do seu dispositivo.'
              : 'Você pode exportar novamente quando quiser.'}
          </p>
        </aside>
      </div>
    </div>
  )
}
