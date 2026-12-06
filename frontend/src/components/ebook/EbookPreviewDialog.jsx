import {
  CalendarDays,
  Download,
  ExternalLink,
  Languages,
  Layers,
  PenLine,
  Sparkles,
} from 'lucide-react'
import { toast } from 'sonner'
import Dialog from '../ui/Dialog'
import EbookCover from './EbookCover'
import {
  findLanguage,
  findStyle,
  findTheme,
} from '../../data/generationOptions'
import { downloadHtmlFile, openHtmlInNewTab } from '../../lib/download'
import { formatDate } from '../../lib/format'

function Meta({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-2">
      <Icon
        size={13}
        strokeWidth={1.9}
        aria-hidden="true"
        className="mt-0.5 shrink-0 text-ink-400"
      />
      <div className="min-w-0">
        <dt className="text-[9.5px] font-medium uppercase tracking-[0.14em] text-ink-400">
          {label}
        </dt>
        <dd className="mt-0.5 truncate text-[12.5px] font-medium text-ink-800">
          {value}
        </dd>
      </div>
    </div>
  )
}

const SECONDARY_ACTION =
  'inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-line bg-white px-3.5 text-[12.5px] font-medium text-ink-600 transition-colors duration-150 ease-smooth hover:border-line-strong hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/70'

const PRIMARY_ACTION =
  'inline-flex h-10 items-center justify-center rounded-xl bg-pine-800 px-4 text-[13px] font-medium text-paper-50 shadow-button transition-[background-color,transform] duration-200 ease-smooth hover:bg-pine-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/70 focus-visible:ring-offset-2 focus-visible:ring-offset-paper-50 active:scale-[0.985]'

export default function EbookPreviewDialog({ ebook, onClose }) {
  const styleOption = findStyle(ebook?.settings?.style)
  const themeOption = findTheme(ebook?.settings?.theme)
  const languageOption = findLanguage(ebook?.settings?.language)

  const html = typeof ebook?.html === 'string' ? ebook.html : ''
  const hasContent = html.trim().length > 0
  // New e-books are rendered without scripts. Keep scripts available only for
  // legacy documents that depended on the Tailwind CDN.
  const sandbox = /<script[\s>]/i.test(html)
    ? 'allow-scripts allow-popups'
    : 'allow-popups'

  const handleOpen = (action) => {
    if (!action(html)) {
      toast.info('Permita pop-ups para abrir o e-book.', {
        description:
          'O navegador bloqueou a nova aba. Você também pode baixar o HTML.',
      })
    }
  }

  if (hasContent) {
    return (
      <Dialog
        open
        onClose={onClose}
        size="wide"
        title={ebook.title}
        description={`Gerado em ${formatDate(ebook.createdAt)}`}
        bodyClassName="!p-0"
        footer={
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <button
                type="button"
                onClick={() => downloadHtmlFile(html, ebook.title)}
                className={SECONDARY_ACTION}
              >
                <Download size={14} strokeWidth={1.9} aria-hidden="true" />
                Baixar HTML
              </button>
              <button
                type="button"
                onClick={() => handleOpen(openHtmlInNewTab)}
                className={SECONDARY_ACTION}
              >
                <ExternalLink size={14} strokeWidth={1.9} aria-hidden="true" />
                Abrir em nova aba
              </button>
            </div>

            <button type="button" onClick={onClose} className={PRIMARY_ACTION}>
              Fechar
            </button>
          </div>
        }
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line/70 bg-paper-100/70 px-4 py-2 text-[10px] font-medium uppercase tracking-[0.12em] text-ink-400 sm:px-6">
          <span>{styleOption.label}</span>
          <span aria-hidden="true">·</span>
          <span>{themeOption.label}</span>
          <span aria-hidden="true">·</span>
          <span>{languageOption.label}</span>
          <span aria-hidden="true">·</span>
          <span>{ebook.settings?.chapters || 8} capítulos</span>
        </div>

        <iframe
          title={`Prévia de ${ebook.title}`}
          srcDoc={html}
          sandbox={sandbox}
          referrerPolicy="no-referrer"
          className="h-[68dvh] min-h-[420px] w-full border-0 bg-white"
        />
      </Dialog>
    )
  }

  return (
    <Dialog
      open={Boolean(ebook)}
      onClose={onClose}
      title={ebook?.title || 'E-book'}
      description="Detalhes do rascunho"
      footer={
        <button
          type="button"
          onClick={onClose}
          className={`${PRIMARY_ACTION} w-full sm:w-auto`}
        >
          Fechar
        </button>
      }
    >
      {ebook ? (
        <div className="grid gap-6 sm:grid-cols-[180px_minmax(0,1fr)]">
          <div className="mx-auto w-[150px] sm:mx-0 sm:w-full">
            <EbookCover ebook={ebook} className="aspect-[3/4]" />
          </div>

          <div className="min-w-0">
            <span className="inline-flex items-center rounded-full border border-clay-300/60 bg-clay-300/10 px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-clay-600">
              Rascunho
            </span>

            <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-4">
              <Meta
                icon={CalendarDays}
                label="Criado em"
                value={formatDate(ebook.createdAt)}
              />
              <Meta icon={PenLine} label="Estilo" value={styleOption.label} />
              <Meta icon={Sparkles} label="Tema" value={themeOption.label} />
              <Meta
                icon={Languages}
                label="Idioma"
                value={languageOption.label}
              />
              <Meta
                icon={Layers}
                label="Capítulos"
                value={`${ebook.settings?.chapters || 8}`}
              />
            </dl>

            <div className="mt-5 rounded-xl border border-line bg-white p-3.5">
              <p className="text-[9.5px] font-medium uppercase tracking-[0.14em] text-ink-400">
                Briefing
              </p>
              <p className="mt-1.5 max-h-40 overflow-y-auto whitespace-pre-wrap text-[12.5px] leading-relaxed text-ink-600">
                {ebook.prompt}
              </p>
            </div>

            <p className="mt-4 rounded-xl border border-clay-300/50 bg-clay-300/10 px-3.5 py-3 text-[11.5px] leading-relaxed text-ink-600">
              <strong className="font-semibold text-ink-800">
                Ainda sem conteúdo.
              </strong>{' '}
              Este rascunho foi criado antes da geração por IA. Gere um novo
              e-book para receber o texto e o design completos.
            </p>
          </div>
        </div>
      ) : null}
    </Dialog>
  )
}
