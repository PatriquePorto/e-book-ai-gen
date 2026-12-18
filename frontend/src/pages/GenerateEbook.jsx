import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Clock3,
  Info,
  Languages,
  Layers,
  Lightbulb,
  Loader2,
  RefreshCw,
  Sparkles,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import PageHeader from '../components/ui/PageHeader'
import Badge from '../components/ui/Badge'
import { buttonClass } from '../components/ui/buttonStyles'
import useDocumentTitle from '../hooks/useDocumentTitle'
import { downloadHtmlFile } from '../lib/download'
import { generateEbook } from '../lib/ebookApi'
import { saveGeneratedEbook } from '../lib/libraryStore'
import { getPreferences, savePreferences } from '../lib/preferences'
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

const STEPS = [
  { id: 'briefing', label: 'Briefing', detail: 'Tema e objetivo' },
  { id: 'settings', label: 'Configuração', detail: 'Tom, tema e extensão' },
  { id: 'review', label: 'Revisão', detail: 'Confira e gere' },
]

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
  {
    after: 0,
    label: 'Analisando o briefing',
    detail: 'Identificando tema, público e promessa do e-book.',
  },
  {
    after: 12,
    label: 'Estruturando os capítulos',
    detail: 'Definindo a progressão e os títulos de cada parte.',
  },
  {
    after: 35,
    label: 'Escrevendo o conteúdo',
    detail: 'A IA redige introdução, capítulos e conclusão.',
  },
  {
    after: 95,
    label: 'Desenhando capa e layout',
    detail: 'Aplicando tipografia, cores e hierarquia editorial.',
  },
  {
    after: 180,
    label: 'Finalizando os detalhes',
    detail: 'Revisando ritmo, consistência e acabamento visual.',
  },
  {
    after: 300,
    label: 'Preparando a prévia',
    detail: 'Salvando o e-book na sua biblioteca.',
  },
]

const STEP_TONE = 'transition-[border-color,background-color,box-shadow] duration-150 ease-smooth'

function tileTone(active) {
  return active
    ? 'border-primary-500 bg-primary-50 shadow-[0_0_0_1px_rgba(82,102,184,0.25)]'
    : 'border-line bg-white hover:border-line-strong hover:bg-canvas/60'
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

function Stepper({ step, onSelect, disabled }) {
  return (
    <nav aria-label="Etapas de criação" className="mt-7">
      <ol className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {STEPS.map((item, index) => {
          const active = index === step
          const done = index < step
          const canGoBack = done && !disabled
          const content = (
            <>
              <span
                className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[11px] font-semibold transition-colors duration-150 ${
                  done
                    ? 'bg-sage-100 text-sage-700'
                    : active
                      ? 'bg-primary-500 text-white'
                      : 'bg-canvas text-ink-400'
                }`}
                aria-hidden="true"
              >
                {done ? <Check size={13} strokeWidth={2.6} /> : index + 1}
              </span>
              <span className="min-w-0 text-left">
                <span
                  className={`block text-[12.5px] font-semibold ${
                    active || done ? 'text-ink-900' : 'text-ink-500'
                  }`}
                >
                  {item.label}
                </span>
                <span className="block truncate text-[11px] text-ink-500">
                  {item.detail}
                </span>
              </span>
            </>
          )

          return (
            <li key={item.id}>
              {canGoBack ? (
                <button
                  type="button"
                  onClick={() => onSelect(index)}
                  className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left ${STEP_TONE} ${
                    active
                      ? 'border-primary-300 bg-primary-50'
                      : 'border-line bg-white hover:border-line-strong'
                  } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60`}
                >
                  {content}
                </button>
              ) : (
                <div
                  aria-current={active ? 'step' : undefined}
                  className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 ${
                    active
                      ? 'border-primary-300 bg-primary-50 shadow-input'
                      : 'border-line bg-white/70'
                  }`}
                >
                  {content}
                </div>
              )}
            </li>
          )
        })}
      </ol>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-line/70">
        <div
          className="h-full rounded-full bg-primary-500 transition-[width] duration-300 ease-smooth"
          style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
          role="progressbar"
          aria-label="Progresso da criação"
          aria-valuemin={1}
          aria-valuemax={STEPS.length}
          aria-valuenow={step + 1}
        />
      </div>
    </nav>
  )
}

function BriefingStep({
  prompt,
  error,
  generating,
  onPromptChange,
  onExample,
}) {
  const nearLimit = prompt.length > MAX_PROMPT - 120

  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.75fr)]">
      <section className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <label
              htmlFor="prompt"
              className="font-heading text-[16px] font-bold tracking-[-0.02em] text-ink-950"
            >
              Briefing do e-book
            </label>
            <p className="mt-1 max-w-[440px] text-[12.5px] leading-relaxed text-ink-500">
              Descreva o tema, para quem é, o tom desejado e o que o leitor deve
              levar consigo. Quanto mais claro o briefing, melhor o resultado.
            </p>
          </div>
          <Badge tone="primary">Etapa 1</Badge>
        </div>

        <textarea
          id="prompt"
          value={prompt}
          onChange={onPromptChange}
          maxLength={MAX_PROMPT}
          rows={11}
          disabled={generating}
          placeholder="Ex.: Um guia prático para freelancers organizarem as finanças sem planilhas complicadas, com rotinas simples, reserva de emergência e exemplos do dia a dia."
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'prompt-error' : 'prompt-hint'}
          className={`mt-4 min-h-[280px] w-full resize-y rounded-xl border bg-white p-4 text-[15px] leading-relaxed text-ink-900 outline-none transition-[border-color,box-shadow,background-color] duration-200 ease-smooth placeholder:text-ink-400 focus:ring-4 disabled:cursor-not-allowed disabled:opacity-70 ${
            error
              ? 'border-danger/45 focus:border-danger focus:ring-danger/10'
              : 'border-line hover:border-line-strong focus:border-primary-500 focus:ring-primary-500/10'
          }`}
        />

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <p id="prompt-hint" className="text-[11.5px] text-ink-500">
            Mínimo de {MIN_PROMPT} caracteres.
          </p>
          <p
            className={`text-[11.5px] tabular-nums ${
              nearLimit ? 'font-medium text-warning' : 'text-ink-400'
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
              size={14}
              strokeWidth={1.9}
              aria-hidden="true"
              className="mt-0.5 shrink-0"
            />
            {error}
          </p>
        ) : null}
      </section>

      <aside className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6">
        <p className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-400">
          <Lightbulb size={13} strokeWidth={1.9} aria-hidden="true" />
          Comece com uma ideia
        </p>
        <p className="mt-2 text-[12.5px] leading-relaxed text-ink-500">
          Use um dos exemplos para preencher o briefing e ajuste como quiser.
        </p>

        <ul className="mt-4 space-y-2">
          {EXAMPLES.map((example) => (
            <li key={example.label}>
              <button
                type="button"
                disabled={generating}
                onClick={() => onExample(example.prompt)}
                className="group w-full rounded-xl border border-line bg-canvas/40 px-3.5 py-3 text-left transition-[border-color,background-color] duration-150 ease-smooth hover:border-primary-300 hover:bg-primary-50/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span className="flex items-center justify-between gap-2 text-[12.5px] font-semibold text-ink-800 group-hover:text-primary-700">
                  {example.label}
                  <ArrowRight
                    size={13}
                    strokeWidth={2}
                    aria-hidden="true"
                    className="shrink-0 text-ink-300 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary-600"
                  />
                </span>
                <span className="mt-1 line-clamp-2 block text-[11.5px] leading-relaxed text-ink-500">
                  {example.prompt}
                </span>
              </button>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-sage-100/70 px-3.5 py-3 text-[11.5px] leading-relaxed text-sage-900">
          <Info size={14} strokeWidth={1.9} aria-hidden="true" className="mt-0.5 shrink-0" />
          Você poderá revisar tom, tema, idioma e número de capítulos no próximo
          passo.
        </div>
      </aside>
    </div>
  )
}

function SettingsStep({
  style,
  setStyle,
  theme,
  setTheme,
  language,
  setLanguage,
  chapters,
  setChapters,
  generating,
}) {
  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.25fr)]">
      <div className="space-y-5">
        <section className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-heading text-[16px] font-bold tracking-[-0.02em] text-ink-950">
                Tom de escrita
              </h2>
              <p className="mt-1 text-[12.5px] leading-relaxed text-ink-500">
                Como a narrativa deve soar para o seu leitor.
              </p>
            </div>
            <Badge tone="primary">Etapa 2</Badge>
          </div>

          <div
            role="group"
            aria-labelledby="style-heading"
            className="mt-4 grid grid-cols-2 gap-2"
          >
            <span id="style-heading" className="sr-only">
              Estilo de escrita
            </span>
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
                  className={`${STEP_TONE} ${tileTone(active)} flex items-start gap-2.5 rounded-xl border p-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60 disabled:cursor-not-allowed disabled:opacity-60`}
                >
                  <span
                    className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg ${
                      active
                        ? 'bg-primary-500 text-white'
                        : 'bg-canvas text-ink-500'
                    }`}
                  >
                    <Icon size={14} strokeWidth={1.9} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[12.5px] font-semibold text-ink-900">
                      {option.label}
                    </span>
                    <span className="mt-0.5 block text-[11px] leading-snug text-ink-500">
                      {option.description}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6">
          <h2 className="font-heading text-[16px] font-bold tracking-[-0.02em] text-ink-950">
            Idioma e extensão
          </h2>
          <p className="mt-1 text-[12.5px] leading-relaxed text-ink-500">
            Escolha o idioma do conteúdo e quantos capítulos a IA deve escrever.
          </p>

          <div className="mt-4">
            <p className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-400">
              <Languages size={12} strokeWidth={1.9} aria-hidden="true" />
              Idioma
            </p>
            <div
              role="group"
              aria-label="Idioma"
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
                    className={`${STEP_TONE} ${tileTone(active)} rounded-xl border px-3 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60 disabled:cursor-not-allowed disabled:opacity-60`}
                  >
                    <span className="block text-[12.5px] font-semibold text-ink-900">
                      {option.label}
                    </span>
                    <span className="text-[11px] text-ink-500">
                      {option.detail}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mt-5">
            <p className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-400">
              <Layers size={12} strokeWidth={1.9} aria-hidden="true" />
              Número de capítulos
            </p>
            <div
              role="group"
              aria-label="Número de capítulos"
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
                    className={`${STEP_TONE} ${tileTone(active)} rounded-xl border px-1 py-2.5 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60 disabled:cursor-not-allowed disabled:opacity-60`}
                  >
                    <span className="block text-[16px] font-bold leading-none text-ink-950">
                      {option.label}
                    </span>
                    <span className="mt-1.5 block text-[9.5px] font-medium uppercase tracking-[0.08em] text-ink-500">
                      {option.hint}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6">
        <h2 className="font-heading text-[16px] font-bold tracking-[-0.02em] text-ink-950">
          Tema visual
        </h2>
        <p className="mt-1 text-[12.5px] leading-relaxed text-ink-500">
          O tema define paleta, tipografia de capa e o ritmo visual do e-book.
        </p>

        <div
          role="group"
          aria-label="Tema do e-book"
          className="mt-4 grid grid-cols-2 gap-2.5"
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
                className={`${STEP_TONE} ${tileTone(active)} flex flex-col gap-2.5 rounded-xl border p-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60 disabled:cursor-not-allowed disabled:opacity-60`}
              >
                <span className="flex w-full items-start justify-between gap-2">
                  <span
                    className="relative block h-[62px] w-[46px] shrink-0 overflow-hidden rounded-[3px] border border-black/10 shadow-input"
                    style={{ background: option.theme.background }}
                    aria-hidden="true"
                  >
                    <span
                      className="absolute inset-x-2 top-3 block h-1 rounded-full"
                      style={{ background: option.theme.accent }}
                    />
                    <span
                      className="absolute inset-x-2 top-5 block h-[2px] w-7 rounded-full"
                      style={{ background: option.theme.ink, opacity: 0.75 }}
                    />
                    <span
                      className="absolute inset-x-2 top-7 block h-[2px] w-5 rounded-full"
                      style={{ background: option.theme.ink, opacity: 0.4 }}
                    />
                  </span>
                  <span className="flex flex-col items-end gap-1.5">
                    {active ? (
                      <span className="grid h-5 w-5 place-items-center rounded-full bg-primary-500 text-white">
                        <Check size={11} strokeWidth={3} aria-hidden="true" />
                      </span>
                    ) : null}
                    <span className="flex gap-1" aria-hidden="true">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ background: option.theme.accent }}
                      />
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ background: option.theme.ink, opacity: 0.5 }}
                      />
                    </span>
                  </span>
                </span>
                <span className="min-w-0">
                  <span className="block text-[12.5px] font-semibold text-ink-900">
                    {option.label}
                  </span>
                  <span className="mt-1 line-clamp-2 block text-[11px] leading-snug text-ink-500">
                    {option.description}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}

function ReviewStep({ prompt, style, theme, language, chapters, onEdit }) {
  const styleOption = findStyle(style)
  const themeOption = findTheme(theme)
  const languageOption = findLanguage(language)
  const chapterOption = chapterOptions.find(
    (option) => option.value === chapters,
  )

  const rows = [
    {
      icon: Sparkles,
      label: 'Tom de escrita',
      value: styleOption.label,
      detail: styleOption.description,
    },
    {
      icon: Layers,
      label: 'Tema visual',
      value: themeOption.label,
      detail: themeOption.description,
    },
    {
      icon: Languages,
      label: 'Idioma',
      value: languageOption.label,
      detail: languageOption.detail,
    },
    {
      icon: Layers,
      label: 'Extensão',
      value: `${chapters} capítulos`,
      detail: chapterOption?.hint,
    },
  ]

  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <section className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-heading text-[16px] font-bold tracking-[-0.02em] text-ink-950">
              Seu briefing
            </h2>
            <p className="mt-1 text-[12.5px] text-ink-500">
              É a partir deste texto que a IA vai escrever.
            </p>
          </div>
          <button
            type="button"
            onClick={onEdit}
            className="rounded-lg px-2 py-1 text-[12px] font-medium text-primary-700 transition-colors hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60"
          >
            Editar
          </button>
        </div>
        <p className="mt-4 whitespace-pre-wrap rounded-xl border border-line bg-canvas/50 p-4 text-[13px] leading-relaxed text-ink-700">
          {prompt.trim()}
        </p>
      </section>

      <section className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-heading text-[16px] font-bold tracking-[-0.02em] text-ink-950">
              Configuração escolhida
            </h2>
            <p className="mt-1 text-[12.5px] text-ink-500">
              Revise antes de iniciar a geração.
            </p>
          </div>
          <button
            type="button"
            onClick={onEdit}
            className="rounded-lg px-2 py-1 text-[12px] font-medium text-primary-700 transition-colors hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60"
          >
            Ajustar
          </button>
        </div>

        <dl className="mt-4 divide-y divide-line/80">
          {rows.map(({ icon: Icon, label, value, detail }) => (
            <div key={label} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary-50 text-primary-600">
                <Icon size={14} strokeWidth={1.9} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <dt className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-400">
                  {label}
                </dt>
                <dd className="mt-0.5 text-[13px] font-semibold text-ink-900">
                  {value}
                </dd>
                {detail ? (
                  <dd className="mt-0.5 text-[11.5px] text-ink-500">
                    {detail}
                  </dd>
                ) : null}
              </div>
            </div>
          ))}
        </dl>

        <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-primary-50 px-3.5 py-3 text-[11.5px] leading-relaxed text-primary-800">
          <Info size={14} strokeWidth={1.9} aria-hidden="true" className="mt-0.5 shrink-0" />
          A geração leva de 1 a 5 minutos e salva o resultado automaticamente na
          sua biblioteca. Você poderá cancelar durante o processo.
        </div>
      </section>
    </div>
  )
}

function GeneratingPanel({ elapsed, onCancel, prompt, style, theme, chapters }) {
  const activeStage = stageFor(elapsed)
  const activeIndex = GENERATION_STAGES.indexOf(activeStage)
  const styleOption = findStyle(style)
  const themeOption = findTheme(theme)

  return (
    <section
      role="status"
      aria-live="polite"
      aria-label="Gerando e-book"
      className="mt-6 rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-7"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary-100 text-primary-700">
            <Loader2
              size={20}
              strokeWidth={2}
              aria-hidden="true"
              className="animate-spin"
            />
          </span>
          <div>
            <h2 className="font-heading text-[19px] font-bold tracking-[-0.02em] text-ink-950">
              {activeStage.label}…
            </h2>
            <p className="mt-1 max-w-[440px] text-[12.5px] leading-relaxed text-ink-500">
              {activeStage.detail} Você pode continuar nesta página enquanto a
              IA trabalha.
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <span
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-canvas px-3 text-[12px] tabular-nums text-ink-600"
            aria-label={`${elapsed} segundos decorridos`}
          >
            <Clock3 size={13} strokeWidth={1.9} aria-hidden="true" />
            {formatElapsed(elapsed)}
          </span>
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-[12px] font-medium text-ink-600 shadow-input transition-colors hover:border-danger/30 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60"
          >
            <X size={14} strokeWidth={2} aria-hidden="true" />
            Cancelar
          </button>
        </div>
      </div>

      <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-primary-100">
        <div className="h-full w-1/2 animate-shimmer rounded-full bg-primary-500/80 motion-reduce:animate-none" />
      </div>

      <ol className="mt-6 grid gap-2.5 sm:grid-cols-2">
        {GENERATION_STAGES.map((stage, index) => {
          const done = index < activeIndex
          const current = index === activeIndex

          return (
            <li
              key={stage.label}
              className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 transition-colors duration-200 ${
                current
                  ? 'border-primary-200 bg-primary-50'
                  : done
                    ? 'border-sage-200/80 bg-sage-50/70'
                    : 'border-line bg-canvas/40'
              }`}
            >
              <span
                className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                  done
                    ? 'bg-sage-600 text-white'
                    : current
                      ? 'bg-primary-500 text-white'
                      : 'bg-white text-ink-300 ring-1 ring-line'
                }`}
                aria-hidden="true"
              >
                {done ? (
                  <Check size={11} strokeWidth={3} />
                ) : (
                  <span className="text-[9px] font-semibold">{index + 1}</span>
                )}
              </span>
              <span className="min-w-0">
                <span
                  className={`block text-[12px] font-semibold ${
                    current || done ? 'text-ink-900' : 'text-ink-500'
                  }`}
                >
                  {stage.label}
                </span>
                <span className="mt-0.5 block text-[11px] leading-snug text-ink-500">
                  {stage.detail}
                </span>
              </span>
            </li>
          )
        })}
      </ol>

      <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line/70 pt-4 text-[11.5px] text-ink-500">
        <span className="font-medium text-ink-700">{styleOption.label}</span>
        <span aria-hidden="true" className="text-ink-300">
          ·
        </span>
        <span>{themeOption.label}</span>
        <span aria-hidden="true" className="text-ink-300">
          ·
        </span>
        <span>{chapters} capítulos</span>
        <span aria-hidden="true" className="text-ink-300">
          ·
        </span>
        <span className="line-clamp-1 max-w-[280px]">{prompt.trim()}</span>
      </div>
    </section>
  )
}

export default function GenerateEbook() {
  useDocumentTitle('Criar e-book · E-bookFlow')

  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const initial = useMemo(() => getPreferences(), [])
  const requestedTheme = searchParams.get('theme')
  const themeFromQuery = ebookThemes.some(
    (option) => option.id === requestedTheme,
  )
    ? requestedTheme
    : null

  const [step, setStep] = useState(0)
  const [prompt, setPrompt] = useState('')
  const [style, setStyle] = useState(initial.style)
  const [theme, setTheme] = useState(themeFromQuery || initial.theme)
  const [language, setLanguage] = useState(initial.language)
  const [chapters, setChapters] = useState(initial.chapters)
  const [error, setError] = useState('')
  const [requestError, setRequestError] = useState('')
  const [generating, setGenerating] = useState(false)
  const [elapsed, setElapsed] = useState(0)

  const abortRef = useRef(null)
  const promptRef = useRef(null)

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

  const handleExample = (value) => {
    setPrompt(value)
    setError('')
    setRequestError('')
    requestAnimationFrame(() => promptRef.current?.focus())
  }

  const handleCancel = () => {
    abortRef.current?.abort()
  }

  const goNext = () => {
    if (step === 0) {
      const cleanPrompt = prompt.trim()

      if (cleanPrompt.length < MIN_PROMPT) {
        setError(
          `Descreva sua ideia com pelo menos ${MIN_PROMPT} caracteres para continuar.`,
        )
        requestAnimationFrame(() => document.getElementById('prompt')?.focus())
        return
      }

      setError('')
      setStep(1)
      return
    }

    if (step === 1) {
      setRequestError('')
      setStep(2)
    }
  }

  const generate = async () => {
    if (generating) return

    const cleanPrompt = prompt.trim()
    if (cleanPrompt.length < MIN_PROMPT) {
      setError(
        `Descreva sua ideia com pelo menos ${MIN_PROMPT} caracteres para continuar.`,
      )
      setStep(0)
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

      savePreferences({ style, theme, language, chapters })

      toast.success('E-book gerado!', {
        description: `“${ebook.title}” já está na sua biblioteca.`,
      })

      navigate(`/ebooks/${ebook.id}`)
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

  const handleSubmit = (event) => {
    event.preventDefault()
    if (generating) return
    if (step < 2) {
      goNext()
      return
    }
    generate()
  }

  const handleRetryGeneration = () => {
    setRequestError('')
    generate()
  }

  return (
    <div>
      <div className="auth-reveal">
        <PageHeader
          meta={<span>Criador de e-books</span>}
          title="Dê forma à sua próxima ideia."
          description="Três passos simples: descreva o briefing, ajuste tom e visual, revise e deixe a IA cuidar da estrutura, do texto e do design."
        />
      </div>

      <div className="auth-reveal" style={{ animationDelay: '40ms' }}>
        <Stepper step={step} onSelect={setStep} disabled={generating} />
      </div>

      <form
        noValidate
        onSubmit={handleSubmit}
        aria-busy={generating || undefined}
        className="auth-reveal mt-5"
        style={{ animationDelay: '80ms' }}
      >
        {generating ? (
          <GeneratingPanel
            elapsed={elapsed}
            onCancel={handleCancel}
            prompt={prompt}
            style={style}
            theme={theme}
            chapters={chapters}
          />
        ) : (
          <>
            {step === 0 ? (
              <BriefingStep
                prompt={prompt}
                error={error}
                generating={generating}
                onPromptChange={handlePromptChange}
                onExample={handleExample}
              />
            ) : null}

            {step === 1 ? (
              <SettingsStep
                style={style}
                setStyle={setStyle}
                theme={theme}
                setTheme={setTheme}
                language={language}
                setLanguage={setLanguage}
                chapters={chapters}
                setChapters={setChapters}
                generating={generating}
              />
            ) : null}

            {step === 2 ? (
              <ReviewStep
                prompt={prompt}
                style={style}
                theme={theme}
                language={language}
                chapters={chapters}
                onEdit={() => setStep(0)}
              />
            ) : null}

            {requestError ? (
              <div
                role="alert"
                className="mt-5 flex flex-col gap-3 rounded-2xl border border-danger/25 bg-danger/[0.04] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <p className="flex items-start gap-2 text-[12.5px] leading-relaxed text-danger">
                  <AlertCircle
                    size={15}
                    strokeWidth={1.9}
                    aria-hidden="true"
                    className="mt-0.5 shrink-0"
                  />
                  <span>
                    <strong className="font-semibold">
                      Não foi possível gerar o e-book.
                    </strong>{' '}
                    {requestError}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={handleRetryGeneration}
                  className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-danger/25 bg-white px-3 text-[12px] font-medium text-danger transition-colors hover:bg-danger/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger/40"
                >
                  <RefreshCw size={13} strokeWidth={2} aria-hidden="true" />
                  Tentar novamente
                </button>
              </div>
            ) : null}

            <div className="mt-5 flex flex-col-reverse gap-3 rounded-2xl border border-line bg-white p-4 shadow-soft sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div className="flex items-start gap-2.5">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-canvas text-ink-500">
                  {step === 2 ? (
                    <Sparkles size={15} strokeWidth={1.9} aria-hidden="true" />
                  ) : (
                    <Info size={15} strokeWidth={1.9} aria-hidden="true" />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="text-[12.5px] font-medium text-ink-800">
                    {step === 0
                      ? 'O briefing é a base de todo o e-book.'
                      : step === 1
                        ? 'Você pode mudar essas escolhas depois.'
                        : 'Tudo pronto para gerar seu e-book.'}
                  </p>
                  <p className="mt-0.5 text-[11.5px] leading-relaxed text-ink-500">
                    {step === 0
                      ? `Use pelo menos ${MIN_PROMPT} caracteres para descrever tema, público e objetivo.`
                      : step === 1
                        ? 'O tema e o tom ficam registrados nas configurações do projeto.'
                        : 'A geração usa IA e pode levar alguns minutos. O resultado será salvo automaticamente.'}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-center">
                {step > 0 ? (
                  <button
                    type="button"
                    onClick={() => setStep((current) => current - 1)}
                    className={buttonClass({ variant: 'secondary', size: 'md' })}
                  >
                    <ArrowLeft size={15} strokeWidth={2} aria-hidden="true" />
                    Voltar
                  </button>
                ) : null}

                {step < 2 ? (
                  <button
                    type="submit"
                    className={buttonClass({ variant: 'primary', size: 'md' })}
                  >
                    Continuar
                    <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    className={buttonClass({
                      variant: 'primary',
                      size: 'lg',
                      className: 'h-11',
                    })}
                  >
                    <Sparkles size={15} strokeWidth={2} aria-hidden="true" />
                    Gerar e-book
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </form>
    </div>
  )
}
