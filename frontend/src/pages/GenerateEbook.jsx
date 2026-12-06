import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  Check,
  Info,
  Lightbulb,
  Loader2,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import useDocumentTitle from '../hooks/useDocumentTitle'
import { downloadHtmlFile } from '../lib/download'
import { generateEbook } from '../lib/ebookApi'
import { saveGeneratedEbook } from '../lib/libraryStore'
import {
  chapterOptions,
  ebookThemes,
  findLanguage,
  findStyle,
  findTheme,
  languages,
  writingStyles,
} from '../data/generationOptions'

const MAX_PROMPT = 1200
const MIN_PROMPT = 40

const EXAMPLES = [
  {
    label: 'Finanças para freelancers',
    prompt:
      'Um guia prático para freelancers organizarem as finanças sem planilhas complicadas, com rotinas simples, reserva de emergência e exemplos do dia a dia.',
  },
  {
    label: 'Design de produto',
    prompt:
      'Um e-book educacional sobre os fundamentos de design de produto para iniciantes: pesquisa, prototipação, teste com usuários e decisões de interface.',
  },
  {
    label: 'Uma história de livraria',
    prompt:
      'Uma história envolvente sobre uma pequena livraria de bairro que descobre o poder das comunidades locais para se reinventar sem perder sua alma.',
  },
]

const GENERATION_STAGES = [
  { after: 0, label: 'Analisando o briefing' },
  { after: 15, label: 'Estruturando os capítulos' },
  { after: 40, label: 'Escrevendo o conteúdo' },
  { after: 95, label: 'Desenhando capa e layout' },
  { after: 180, label: 'Finalizando os detalhes' },
  { after: 300, label: 'Preparando a prévia' },
]

const TILE_BASE =
  'group text-left transition-[border-color,background-color,box-shadow] duration-150 ease-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/70 disabled:cursor-not-allowed disabled:opacity-60'

function tileTone(active) {
  return active
    ? 'border-pine-700 bg-pine-50/80 shadow-input'
    : 'border-line bg-white hover:border-line-strong hover:bg-paper-50'
}

function stageFor(elapsed) {
  return GENERATION_STAGES.reduce(
    (current, stage) => (elapsed >= stage.after ? stage : current),
    GENERATION_STAGES[0],
  )
}

function formatElapsed(seconds) {
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return `${minutes}:${String(rest).padStart(2, '0')}`
}

export default function GenerateEbook() {
  useDocumentTitle('Gerar e-book · E-bookFlow')

  const navigate = useNavigate()

  const [prompt, setPrompt] = useState('')
  const [style, setStyle] = useState('professional')
  const [theme, setTheme] = useState('modern')
  const [language, setLanguage] = useState('pt-BR')
  const [chapters, setChapters] = useState(8)
  const [error, setError] = useState('')
  const [requestError, setRequestError] = useState('')
  const [generating, setGenerating] = useState(false)
  const [elapsed, setElapsed] = useState(0)

  const abortRef = useRef(null)

  useEffect(() => {
    if (!generating) return undefined

    const interval = setInterval(() => {
      setElapsed((current) => current + 1)
    }, 1000)

    return () => clearInterval(interval)
  }, [generating])

  useEffect(() => () => abortRef.current?.abort(), [])

  const handlePromptChange = (event) => {
    setPrompt(event.target.value)
    if (error) setError('')
    if (requestError) setRequestError('')
  }

  const handleCancel = () => {
    abortRef.current?.abort()
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (generating) return

    const cleanPrompt = prompt.trim()
    if (cleanPrompt.length < MIN_PROMPT) {
      setError(
        `Descreva sua ideia com pelo menos ${MIN_PROMPT} caracteres para continuar.`,
      )
      requestAnimationFrame(() => document.getElementById('prompt')?.focus())
      return
    }

    setError('')
    setRequestError('')
    setElapsed(0)
    setGenerating(true)

    const controller = new AbortController()
    abortRef.current = controller
    let result = null

    try {
      result = await generateEbook({
        description: cleanPrompt,
        language: findLanguage(language).prompt,
        numberOfChapters: chapters,
        writingStyle: findStyle(style).prompt,
        theme: findTheme(theme).prompt,
        themeId: theme,
        languageId: language,
        signal: controller.signal,
      })

      const ebook = await saveGeneratedEbook({
        prompt: cleanPrompt,
        title: result.title,
        style,
        theme,
        language,
        chapters,
        html: result.html,
      })

      toast.success('E-book gerado!', {
        description: `“${ebook.title}” já está na sua biblioteca.`,
      })

      navigate('/ebooks', { state: { openId: ebook.id, ebook } })
    } catch (caught) {
      if (caught?.name === 'AbortError') {
        toast.info('Geração cancelada.', {
          description:
            'Seu briefing foi preservado. Você pode tentar de novo quando quiser.',
        })
      } else if (result?.html) {
        toast.error('E-book gerado, mas não foi possível salvar.', {
          description:
            caught instanceof Error
              ? caught.message
              : 'Baixe o arquivo para não perder o conteúdo.',
          duration: 12000,
          action: {
            label: 'Baixar HTML',
            onClick: () =>
              downloadHtmlFile(result.html, result.title || cleanPrompt),
          },
        })
      } else {
        const message =
          caught instanceof Error
            ? caught.message
            : 'Tente novamente em alguns instantes.'

        setRequestError(message)
        toast.error('Não foi possível gerar o e-book', {
          description: message,
        })

        if (caught?.detail) {
          console.warn('Falha na geração do e-book:', caught.detail)
        }
      }
    } finally {
      abortRef.current = null
      setGenerating(false)
    }
  }

  const nearLimit = prompt.length > MAX_PROMPT - 120
  const activeStage = stageFor(elapsed)

  return (
    <div>
      <header className="auth-reveal">
        <p className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-ink-400">
          Gerar e-book
        </p>
        <h1 className="mt-2 text-balance font-display text-[40px] leading-[1.02] tracking-[-0.015em] text-ink-900 sm:text-[46px]">
          Dê forma à sua próxima ideia.
        </h1>
        <p className="mt-2 max-w-[500px] text-[14px] leading-relaxed text-ink-500">
          Comece com um briefing. Ajuste o tom, o tema e a extensão — a IA
          cuida da estrutura, do texto e do design.
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        aria-busy={generating || undefined}
        className="auth-reveal mt-8"
        style={{ animationDelay: '60ms' }}
      >
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <section className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <label
                  htmlFor="prompt"
                  className="text-[13px] font-medium tracking-[-0.005em] text-ink-900"
                >
                  Briefing do e-book
                </label>
                <p className="mt-1 text-[12px] leading-relaxed text-ink-500">
                  Tema, público, tom e o que o leitor deve levar consigo.
                </p>
              </div>
              <span className="hidden shrink-0 rounded-full bg-paper-100 px-2.5 py-1 text-[9.5px] font-medium uppercase tracking-[0.12em] text-ink-400 sm:inline">
                Etapa 1
              </span>
            </div>

            <textarea
              id="prompt"
              value={prompt}
              onChange={handlePromptChange}
              maxLength={MAX_PROMPT}
              rows={10}
              disabled={generating}
              placeholder="Ex.: Um guia prático para freelancers organizarem as finanças sem planilhas complicadas, com rotinas simples e exemplos do dia a dia."
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? 'prompt-error' : 'prompt-hint'}
              className={`mt-4 min-h-[272px] w-full resize-y rounded-xl border bg-paper-50/60 p-4 text-[15px] leading-relaxed text-ink-900 outline-none transition-[border-color,box-shadow,background-color] duration-200 ease-smooth placeholder:text-ink-400 focus:bg-white focus:ring-4 disabled:cursor-not-allowed disabled:opacity-70 ${
                error
                  ? 'border-danger/40 focus:border-danger focus:ring-danger/[0.10]'
                  : 'border-line hover:border-line-strong focus:border-pine-700 focus:ring-pine-800/[0.10]'
              }`}
            />

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <p id="prompt-hint" className="text-[11px] text-ink-400">
                Mínimo de {MIN_PROMPT} caracteres.
              </p>
              <p
                className={`text-[11px] tabular-nums ${
                  nearLimit ? 'text-clay-600' : 'text-ink-400'
                }`}
              >
                {prompt.length.toLocaleString('pt-BR')} /{' '}
                {MAX_PROMPT.toLocaleString('pt-BR')}
              </p>
            </div>

            {error ? (
              <p
                id="prompt-error"
                role="alert"
                className="mt-2 flex items-start gap-1.5 text-[12px] text-danger motion-safe:animate-fade-in"
              >
                <AlertCircle
                  size={13}
                  strokeWidth={1.9}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0"
                />
                {error}
              </p>
            ) : null}

            <div className="mt-5 border-t border-line/70 pt-4">
              <p className="flex items-center gap-1.5 text-[9.5px] font-medium uppercase tracking-[0.14em] text-ink-400">
                <Lightbulb size={12} strokeWidth={1.9} aria-hidden="true" />
                Comece com uma ideia
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {EXAMPLES.map((example) => (
                  <button
                    key={example.label}
                    type="button"
                    disabled={generating}
                    onClick={() => {
                      setPrompt(example.prompt)
                      setError('')
                      setRequestError('')
                    }}
                    className="rounded-full border border-line bg-white px-3 py-1.5 text-[11px] font-medium text-ink-500 transition-colors duration-150 ease-smooth hover:border-pine-200 hover:bg-pine-50 hover:text-pine-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/70 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {example.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-[13px] font-medium tracking-[-0.005em] text-ink-900">
                  Configurações
                </h2>
                <p className="mt-1 text-[12px] leading-relaxed text-ink-500">
                  Ajuste o tom e a apresentação.
                </p>
              </div>
              <span className="hidden shrink-0 rounded-full bg-paper-100 px-2.5 py-1 text-[9.5px] font-medium uppercase tracking-[0.12em] text-ink-400 sm:inline">
                Etapa 2
              </span>
            </div>

            <div className="mt-5 space-y-5">
              <section aria-labelledby="style-heading">
                <h3
                  id="style-heading"
                  className="text-[9.5px] font-medium uppercase tracking-[0.14em] text-ink-400"
                >
                  Estilo de escrita
                </h3>
                <div
                  role="group"
                  aria-labelledby="style-heading"
                  className="mt-2 grid grid-cols-2 gap-2"
                >
                  {writingStyles.map((option) => {
                    const Icon = option.icon
                    const active = style === option.id

                    return (
                      <button
                        key={option.id}
                        type="button"
                        disabled={generating}
                        aria-pressed={active}
                        onClick={() => setStyle(option.id)}
                        className={`${TILE_BASE} ${tileTone(active)} flex items-start gap-2.5 rounded-xl border p-3`}
                      >
                        <span
                          className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg ${
                            active
                              ? 'bg-pine-800 text-paper-50'
                              : 'bg-paper-100 text-ink-500 group-hover:text-ink-700'
                          }`}
                        >
                          <Icon size={14} strokeWidth={1.8} aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[12px] font-medium text-ink-900">
                            {option.label}
                          </span>
                          <span className="mt-0.5 block text-[10.5px] leading-snug text-ink-500">
                            {option.description}
                          </span>
                        </span>
                      </button>
                    )
                  })}
                </div>
              </section>

              <section aria-labelledby="theme-heading">
                <h3
                  id="theme-heading"
                  className="text-[9.5px] font-medium uppercase tracking-[0.14em] text-ink-400"
                >
                  Tema do e-book
                </h3>
                <div
                  role="group"
                  aria-labelledby="theme-heading"
                  className="mt-2 grid grid-cols-2 gap-2"
                >
                  {ebookThemes.map((option) => {
                    const active = theme === option.id

                    return (
                      <button
                        key={option.id}
                        type="button"
                        disabled={generating}
                        aria-pressed={active}
                        onClick={() => setTheme(option.id)}
                        className={`${TILE_BASE} ${tileTone(active)} flex flex-col gap-2 rounded-xl border p-3`}
                      >
                        <span className="flex items-start justify-between gap-2">
                          <span
                            className="block h-7 w-5 shrink-0 overflow-hidden rounded-[2px] border border-black/10 shadow-input"
                            style={{ background: option.theme.background }}
                            aria-hidden="true"
                          >
                            <span
                              className="mx-auto mt-1.5 block h-px w-2.5"
                              style={{ background: option.theme.accent }}
                            />
                            <span
                              className="mx-auto mt-1 block h-px w-1.5"
                              style={{ background: option.theme.muted }}
                            />
                          </span>
                          {active ? (
                            <span className="grid h-5 w-5 place-items-center rounded-full bg-pine-800 text-paper-50">
                              <Check size={11} strokeWidth={3} aria-hidden="true" />
                            </span>
                          ) : null}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[12px] font-medium text-ink-900">
                            {option.label}
                          </span>
                          <span className="mt-0.5 line-clamp-2 text-[10.5px] leading-snug text-ink-500">
                            {option.description}
                          </span>
                        </span>
                      </button>
                    )
                  })}
                </div>
              </section>

              <section aria-labelledby="language-heading">
                <h3
                  id="language-heading"
                  className="text-[9.5px] font-medium uppercase tracking-[0.14em] text-ink-400"
                >
                  Idioma
                </h3>
                <div
                  role="group"
                  aria-labelledby="language-heading"
                  className="mt-2 grid grid-cols-2 gap-2"
                >
                  {languages.map((option) => {
                    const active = language === option.id

                    return (
                      <button
                        key={option.id}
                        type="button"
                        disabled={generating}
                        aria-pressed={active}
                        onClick={() => setLanguage(option.id)}
                        className={`rounded-xl border px-3 py-2.5 text-left transition-[border-color,background-color] duration-150 ease-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/70 disabled:cursor-not-allowed disabled:opacity-60 ${
                          active
                            ? 'border-pine-700 bg-pine-50/80'
                            : 'border-line bg-white hover:border-line-strong hover:bg-paper-50'
                        }`}
                      >
                        <span className="block text-[12px] font-medium text-ink-900">
                          {option.label}
                        </span>
                        <span className="text-[10.5px] text-ink-500">
                          {option.detail}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </section>

              <section aria-labelledby="chapters-heading">
                <h3
                  id="chapters-heading"
                  className="text-[9.5px] font-medium uppercase tracking-[0.14em] text-ink-400"
                >
                  Número de capítulos
                </h3>
                <div
                  role="group"
                  aria-labelledby="chapters-heading"
                  className="mt-2 grid grid-cols-4 gap-2"
                >
                  {chapterOptions.map((option) => {
                    const active = chapters === option.value

                    return (
                      <button
                        key={option.value}
                        type="button"
                        disabled={generating}
                        aria-pressed={active}
                        onClick={() => setChapters(option.value)}
                        className={`rounded-xl border px-1 py-2 text-center transition-[border-color,background-color] duration-150 ease-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/70 disabled:cursor-not-allowed disabled:opacity-60 ${
                          active
                            ? 'border-pine-700 bg-pine-50/80'
                            : 'border-line bg-white hover:border-line-strong hover:bg-paper-50'
                        }`}
                      >
                        <span className="block text-[15px] font-semibold leading-none text-ink-900">
                          {option.label}
                        </span>
                        <span className="mt-1 block text-[9px] uppercase tracking-[0.08em] text-ink-400">
                          {option.hint}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </section>
            </div>
          </section>
        </div>

        <div className="mt-5 rounded-2xl border border-line bg-white p-4 shadow-soft sm:p-5">
          {generating ? (
            <div
              role="status"
              aria-live="polite"
              className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-pine-800 text-paper-50">
                  <Loader2
                    size={18}
                    strokeWidth={2}
                    aria-hidden="true"
                    className="animate-spin"
                  />
                </span>
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-ink-900">
                    {activeStage.label}…
                  </p>
                  <p className="mt-0.5 text-[11.5px] leading-relaxed text-ink-500">
                    A IA está escrevendo e diagramando seu e-book. Isso pode
                    levar alguns minutos.
                  </p>
                  <div className="mt-2.5 h-1.5 w-full max-w-[320px] overflow-hidden rounded-full bg-pine-100">
                    <div className="animate-shimmer h-full w-1/2 rounded-full bg-gradient-to-r from-pine-600/0 via-pine-700 to-pine-600/0" />
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-3 sm:pl-4">
                <span
                  className="text-[11.5px] tabular-nums text-ink-400"
                  aria-label={`${elapsed} segundos decorridos`}
                >
                  {formatElapsed(elapsed)}
                </span>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-line bg-paper-50 px-3.5 text-[12.5px] font-medium text-ink-600 transition-colors duration-150 ease-smooth hover:border-danger/30 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/70"
                >
                  <X size={14} strokeWidth={2} aria-hidden="true" />
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-2.5">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-paper-100 text-ink-400">
                  <Info size={15} strokeWidth={1.9} aria-hidden="true" />
                </span>
                <p className="max-w-[520px] text-[11.5px] leading-relaxed text-ink-500">
                  <span className="font-medium text-ink-700">
                    A geração usa IA e pode levar alguns minutos.
                  </span>{' '}
                  O resultado é salvo neste dispositivo e pode ser aberto ou
                  baixado em HTML.
                </p>
              </div>

              <button
                type="submit"
                className="group inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-pine-800 px-5 text-[14px] font-medium tracking-[-0.005em] text-paper-50 shadow-button transition-[background-color,transform] duration-200 ease-smooth hover:bg-pine-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/70 focus-visible:ring-offset-2 focus-visible:ring-offset-paper-50 active:scale-[0.985]"
              >
                Gerar e-book
                <ArrowRight
                  size={16}
                  strokeWidth={2}
                  aria-hidden="true"
                  className="transition-transform duration-200 ease-smooth group-hover:translate-x-0.5"
                />
              </button>
            </div>
          )}

          {requestError ? (
            <p
              role="alert"
              className="mt-3 flex items-start gap-1.5 border-t border-line/70 pt-3 text-[12px] text-danger motion-safe:animate-fade-in"
            >
              <AlertCircle
                size={13}
                strokeWidth={1.9}
                aria-hidden="true"
                className="mt-0.5 shrink-0"
              />
              {requestError}
            </p>
          ) : null}
        </div>
      </form>
    </div>
  )
}
