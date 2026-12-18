import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Bold,
  Download,
  Eye,
  FileText,
  Heading2,
  Italic,
  List,
  ListOrdered,
  Loader2,
  Pilcrow,
  Quote,
  RefreshCw,
  Save,
} from 'lucide-react'
import { toast } from 'sonner'
import PageHeader from '../components/ui/PageHeader'
import Badge from '../components/ui/Badge'
import { buttonClass } from '../components/ui/buttonStyles'
import EbookReader from '../components/ebook/EbookReader'
import useDocumentTitle from '../hooks/useDocumentTitle'
import useEbook from '../hooks/useEbook'
import { findTheme } from '../data/generationOptions'
import {
  countChaptersWords,
  countWords,
  parseEbookDocument,
  sanitizeChapterHtml,
  serializeEbookDocument,
} from '../lib/ebookDocument'
import { updateEbook } from '../lib/libraryStore'

const TOOLBAR_BUTTON =
  'grid h-8 w-8 place-items-center rounded-lg text-ink-500 transition-colors duration-150 hover:bg-white hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60'

const TOOLBAR_ACTIONS = [
  { command: 'bold', icon: Bold, label: 'Negrito' },
  { command: 'italic', icon: Italic, label: 'Itálico' },
  { command: 'formatBlock', value: 'H2', icon: Heading2, label: 'Título de seção' },
  { command: 'formatBlock', value: 'P', icon: Pilcrow, label: 'Parágrafo' },
  { command: 'insertUnorderedList', icon: List, label: 'Lista com marcadores' },
  { command: 'insertOrderedList', icon: ListOrdered, label: 'Lista numerada' },
  { command: 'formatBlock', value: 'BLOCKQUOTE', icon: Quote, label: 'Citação' },
]

function EditorSkeleton() {
  return (
    <div
      className="mt-7 grid grid-cols-1 gap-5 xl:grid-cols-[190px_minmax(0,1.05fr)_minmax(0,0.95fr)]"
      aria-busy="true"
      aria-live="polite"
    >
      <span className="sr-only">Carregando editor…</span>
      <div className="space-y-2 rounded-2xl border border-line bg-white p-3 motion-safe:animate-pulse">
        {[0, 1, 2, 3, 4].map((item) => (
          <div key={item} className="h-10 rounded-xl bg-canvas" />
        ))}
      </div>
      <div className="h-[540px] rounded-2xl border border-line bg-white motion-safe:animate-pulse" />
      <div className="h-[420px] rounded-2xl border border-line bg-white motion-safe:animate-pulse" />
    </div>
  )
}

function EditorError({ message, onRetry }) {
  return (
    <section className="mt-7 rounded-2xl border border-line bg-white px-6 py-14 text-center shadow-soft">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-danger/10 text-danger">
        <AlertCircle size={22} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <h2 className="mt-4 font-heading text-[21px] font-bold tracking-[-0.02em] text-ink-950">
        Não foi possível abrir o editor.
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
        Nada para editar por enquanto.
      </h2>
      <p className="mx-auto mt-2 max-w-[400px] text-[13px] leading-relaxed text-ink-500">
        Este rascunho ainda não tem capítulos. Gere um e-book completo para
        editar títulos, parágrafos e formatação.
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

export default function EbookEditor() {
  const { id } = useParams()
  const { ebook, setEbook, status, error, reload } = useEbook(id)
  useDocumentTitle(`${ebook?.title || 'Editor'} · E-bookFlow`)

  const [title, setTitle] = useState('')
  const [chapters, setChapters] = useState([])
  const [saved, setSaved] = useState({ title: '', chapters: [] })
  const [activeChapterId, setActiveChapterId] = useState(null)
  const [pane, setPane] = useState('edit')
  const [saving, setSaving] = useState(false)

  const editorRef = useRef(null)
  const titleInputRef = useRef(null)
  const loadedIdRef = useRef(null)

  useEffect(() => {
    if (status !== 'ready' || !ebook) return
    if (loadedIdRef.current === ebook.id) return

    loadedIdRef.current = ebook.id
    const parsed = parseEbookDocument(ebook.html || '')
    setTitle(parsed.title)
    setChapters(parsed.chapters)
    setSaved({ title: parsed.title, chapters: parsed.chapters })
    setActiveChapterId(parsed.chapters[0]?.id || null)
  }, [status, ebook])

  const activeChapter = useMemo(
    () =>
      chapters.find((chapter) => chapter.id === activeChapterId) ||
      chapters[0] ||
      null,
    [activeChapterId, chapters],
  )

  useEffect(() => {
    if (!editorRef.current) return
    const nextHtml = activeChapter?.html || ''
    if (editorRef.current.innerHTML !== nextHtml) {
      editorRef.current.innerHTML = nextHtml
    }
    // Only sync when switching chapters or first load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeChapterId, status])

  const dirty = useMemo(() => {
    if (title.trim() !== saved.title.trim()) return true
    return JSON.stringify(chapters) !== JSON.stringify(saved.chapters)
  }, [chapters, saved, title])

  const totalWords = useMemo(() => countChaptersWords(chapters), [chapters])
  const activeWords = useMemo(
    () => countWords(activeChapter?.html || ''),
    [activeChapter?.html],
  )
  const themeLabel = ebook ? findTheme(ebook.settings?.theme).label : ''

  const updateChapter = useCallback((chapterId, patch) => {
    setChapters((current) =>
      current.map((chapter) =>
        chapter.id === chapterId ? { ...chapter, ...patch } : chapter,
      ),
    )
  }, [])

  const handleEditorInput = () => {
    if (!activeChapter || !editorRef.current) return
    updateChapter(activeChapter.id, { html: editorRef.current.innerHTML })
  }

  const applyFormat = (action) => {
    if (!activeChapter) return
    editorRef.current?.focus()
    document.execCommand(action.command, false, action.value)
    handleEditorInput()
  }

  const handlePaste = (event) => {
    event.preventDefault()
    const text = event.clipboardData?.getData('text/plain') || ''
    document.execCommand('insertText', false, text)
    handleEditorInput()
  }

  const save = useCallback(async () => {
    if (!ebook || saving || !dirty) return

    const cleanTitle = title.trim()
    if (!cleanTitle) {
      toast.error('Dê um título ao e-book antes de salvar.')
      titleInputRef.current?.focus()
      return
    }

    if (status !== 'ready' || chapters.length === 0) return

    setSaving(true)

    try {
      const html = serializeEbookDocument(ebook.html || '', {
        title: cleanTitle,
        chapters,
      })
      const updated = await updateEbook(ebook.id, { title: cleanTitle, html })
      const nextSaved = {
        title: cleanTitle,
        chapters: chapters.map((chapter) => ({
          ...chapter,
          title:
            chapter.editableTitle === false
              ? chapter.title
              : String(chapter.title || '').trim() || chapter.label,
          html: sanitizeChapterHtml(chapter.html),
        })),
      }
      setSaved(nextSaved)
      setEbook({ ...ebook, ...updated, html: updated.html || html })
      toast.success('Alterações salvas.', {
        description: `${nextSaved.chapters.length} seções atualizadas em “${cleanTitle}”.`,
      })
    } catch (caught) {
      toast.error('Não foi possível salvar as alterações', {
        description: caught instanceof Error ? caught.message : undefined,
      })
    } finally {
      setSaving(false)
    }
  }, [chapters, dirty, ebook, saving, setEbook, status, title])

  const saveRef = useRef(save)
  useEffect(() => {
    saveRef.current = save
  }, [save])

  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
        event.preventDefault()
        saveRef.current?.()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  useEffect(() => {
    if (!dirty) return undefined
    const handleBeforeUnload = (event) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [dirty])

  const previewChapter = useMemo(() => {
    if (!activeChapter) return null
    return {
      ...activeChapter,
      html: sanitizeChapterHtml(activeChapter.html || ''),
    }
  }, [activeChapter])

  if (status === 'loading') {
    return (
      <div>
        <PageHeader
          meta={<span>Editor de capítulos</span>}
          title="Organizando seu e-book…"
          description="Carregando o conteúdo e o tema editorial."
        />
        <EditorSkeleton />
      </div>
    )
  }

  if (status === 'error' || !ebook) {
    return (
      <div>
        <PageHeader
          meta={<span>Editor de capítulos</span>}
          title="Editor de capítulos"
          description="Não foi possível carregar este projeto."
        />
        <EditorError message={error} onRetry={reload} />
      </div>
    )
  }

  if (!ebook.html?.trim() || chapters.length === 0) {
    return (
      <div>
        <PageHeader
          meta={<span>Editor de capítulos</span>}
          title="Editor de capítulos"
          description="Edite títulos, parágrafos e formatação com prévia em tempo real."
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
              <span>Tema {themeLabel}</span>
              {dirty ? (
                <>
                  <span aria-hidden="true" className="text-ink-300">
                    ·
                  </span>
                  <Badge tone="warning">Alterações não salvas</Badge>
                </>
              ) : (
                <>
                  <span aria-hidden="true" className="text-ink-300">
                    ·
                  </span>
                  <Badge tone="sage">Tudo salvo</Badge>
                </>
              )}
            </>
          }
          title="Editor de capítulos"
          description={`Ajuste o título, os capítulos e o texto de “${ebook.title}”. A prévia acompanha cada alteração.`}
          actions={
            <>
              <Link
                to={`/ebooks/${ebook.id}/export`}
                className={buttonClass({ variant: 'secondary', size: 'md' })}
              >
                <Download size={14} strokeWidth={1.9} aria-hidden="true" />
                Exportar
              </Link>
              <button
                type="button"
                onClick={save}
                disabled={!dirty || saving || !title.trim()}
                aria-busy={saving || undefined}
                className={buttonClass({
                  variant: 'primary',
                  size: 'md',
                  className: 'min-w-[132px]',
                })}
              >
                {saving ? (
                  <Loader2
                    size={15}
                    strokeWidth={2}
                    aria-hidden="true"
                    className="animate-spin"
                  />
                ) : (
                  <Save size={15} strokeWidth={1.9} aria-hidden="true" />
                )}
                {saving ? 'Salvando…' : 'Salvar alterações'}
              </button>
            </>
          }
        />
      </div>

      <div className="auth-reveal mt-7 grid grid-cols-1 items-start gap-5 xl:grid-cols-[190px_minmax(0,1.05fr)_minmax(0,0.95fr)]" style={{ animationDelay: '50ms' }}>
        <aside className="xl:sticky xl:top-24">
          <nav
            aria-label="Capítulos do e-book"
            className="rounded-2xl border border-line bg-white p-3 shadow-soft"
          >
            <div className="flex items-center justify-between gap-2 px-1.5 pb-2">
              <h2 className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-400">
                Capítulos
              </h2>
              <span className="text-[10.5px] tabular-nums text-ink-400">
                {chapters.length}
              </span>
            </div>
            <ol className="flex gap-1.5 overflow-x-auto pb-1 xl:block xl:space-y-1 xl:overflow-visible xl:pb-0">
              {chapters.map((chapter, index) => {
                const active = chapter.id === activeChapter?.id
                const showTitle =
                  chapter.title &&
                  chapter.title.trim().toLowerCase() !==
                    String(chapter.label || '').trim().toLowerCase()

                return (
                  <li key={chapter.id} className="shrink-0 xl:shrink">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveChapterId(chapter.id)
                        setPane('edit')
                      }}
                      aria-current={active ? 'true' : undefined}
                      className={`flex w-max items-start gap-2 rounded-xl px-2.5 py-2 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60 xl:w-full ${
                        active
                          ? 'bg-primary-100 text-primary-700'
                          : 'text-ink-600 hover:bg-canvas hover:text-ink-900'
                      }`}
                    >
                      <span
                        className={`mt-0.5 w-4 shrink-0 text-[10.5px] font-semibold tabular-nums ${
                          active ? 'text-primary-600' : 'text-ink-400'
                        }`}
                      >
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="min-w-0">
                        <span className="block whitespace-nowrap text-[12px] font-semibold xl:whitespace-normal">
                          {chapter.label}
                        </span>
                        {showTitle ? (
                          <span className="mt-0.5 hidden line-clamp-2 text-[11px] leading-snug opacity-75 xl:block">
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
        </aside>

        <section
          className={`min-w-0 rounded-2xl border border-line bg-white shadow-soft ${
            pane === 'edit' ? 'block' : 'hidden'
          } xl:block`}
          aria-label="Área de edição"
        >
          <div className="flex flex-col gap-3 border-b border-line/80 p-4 sm:p-5">
            <div>
              <label
                htmlFor="ebook-title"
                className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-400"
              >
                Título do e-book
              </label>
              <input
                ref={titleInputRef}
                id="ebook-title"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={200}
                className="mt-1.5 h-11 w-full rounded-xl border border-line bg-white px-3.5 text-[15px] font-semibold tracking-[-0.01em] text-ink-950 shadow-input outline-none transition-[border-color,box-shadow] duration-150 hover:border-line-strong focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10"
              />
            </div>

            <div>
              <label
                htmlFor={`chapter-title-${activeChapter?.id}`}
                className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-400"
              >
                {activeChapter?.editableTitle === false
                  ? 'Rótulo da seção'
                  : 'Título da seção'}
              </label>
              <input
                id={`chapter-title-${activeChapter?.id}`}
                type="text"
                value={activeChapter?.title || ''}
                disabled={!activeChapter || activeChapter.editableTitle === false}
                onChange={(event) =>
                  updateChapter(activeChapter.id, { title: event.target.value })
                }
                maxLength={200}
                className="mt-1.5 h-10 w-full rounded-xl border border-line bg-white px-3.5 text-[13.5px] font-medium text-ink-900 shadow-input outline-none transition-[border-color,box-shadow] duration-150 hover:border-line-strong focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 disabled:cursor-not-allowed disabled:bg-canvas disabled:text-ink-500"
              />
              {activeChapter?.editableTitle === false ? (
                <p className="mt-1.5 text-[11px] text-ink-500">
                  O rótulo desta seção faz parte da estrutura do documento e não
                  pode ser alterado.
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/80 bg-canvas/50 px-3 py-2">
            <div
              role="toolbar"
              aria-label="Formatação do texto"
              aria-controls="chapter-editor"
              className="flex flex-wrap items-center gap-0.5"
            >
              {TOOLBAR_ACTIONS.map((action, index) => (
                <span key={action.label} className="flex items-center">
                  {index === 2 || index === 4 ? (
                    <span
                      aria-hidden="true"
                      className="mx-1 h-4 w-px bg-line-strong"
                    />
                  ) : null}
                  <button
                    type="button"
                    title={action.label}
                    aria-label={action.label}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => applyFormat(action)}
                    disabled={!activeChapter}
                    className={TOOLBAR_BUTTON}
                  >
                    <action.icon size={15} strokeWidth={1.9} aria-hidden="true" />
                  </button>
                </span>
              ))}
            </div>

            <p className="px-1 text-[11px] tabular-nums text-ink-500">
              {activeChapter?.label} · {activeWords.toLocaleString('pt-BR')}{' '}
              palavras
            </p>
          </div>

          <div className="p-4 sm:p-5">
            <div
              id="chapter-editor"
              ref={editorRef}
              contentEditable={Boolean(activeChapter)}
              suppressContentEditableWarning
              role="textbox"
              aria-multiline="true"
              aria-label={`Editar conteúdo de ${activeChapter?.label || 'capítulo'}`}
              spellCheck="true"
              lang="pt-BR"
              onInput={handleEditorInput}
              onPaste={handlePaste}
              className="chapter-prose min-h-[420px] rounded-xl border border-line bg-white px-4 py-4 text-[15px] leading-[1.8] text-ink-900 outline-none transition-[border-color,box-shadow] duration-150 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10"
            />
          </div>
        </section>

        <section
          className={`min-w-0 rounded-2xl border border-line bg-white p-4 shadow-soft sm:p-5 ${
            pane === 'preview' ? 'block' : 'hidden'
          } xl:block`}
          aria-label="Prévia da seção"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-1.5 font-heading text-[14px] font-bold tracking-[-0.02em] text-ink-950">
                <Eye size={14} strokeWidth={1.9} aria-hidden="true" />
                Prévia
              </h2>
              <p className="mt-0.5 text-[11px] text-ink-500">
                Visualização fiel ao tema {themeLabel}.
              </p>
            </div>
            <Badge tone="lavender">
              {totalWords.toLocaleString('pt-BR')} palavras
            </Badge>
          </div>

          {previewChapter ? (
            <EbookReader
              ebook={{ ...ebook, title }}
              chapters={[previewChapter]}
              activeChapterId={previewChapter.id}
              compact
              fontSize="sm"
            />
          ) : null}
        </section>
      </div>

      <div className="mt-5 flex items-center justify-center gap-1 rounded-xl border border-line bg-white p-1 shadow-input xl:hidden">
        <button
          type="button"
          onClick={() => setPane('edit')}
          aria-pressed={pane === 'edit'}
          className={`inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg text-[12.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60 ${
            pane === 'edit'
              ? 'bg-primary-100 text-primary-700'
              : 'text-ink-500 hover:bg-canvas hover:text-ink-800'
          }`}
        >
          <Pilcrow size={14} strokeWidth={1.9} aria-hidden="true" />
          Editar
        </button>
        <button
          type="button"
          onClick={() => setPane('preview')}
          aria-pressed={pane === 'preview'}
          className={`inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg text-[12.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60 ${
            pane === 'preview'
              ? 'bg-primary-100 text-primary-700'
              : 'text-ink-500 hover:bg-canvas hover:text-ink-800'
          }`}
        >
          <Eye size={14} strokeWidth={1.9} aria-hidden="true" />
          Prévia
        </button>
      </div>
    </div>
  )
}
