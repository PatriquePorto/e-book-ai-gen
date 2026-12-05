import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  BookOpen,
  Check,
  Columns2,
  Download,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  Layers,
  Minus,
  Palette,
  PenLine,
  Plus,
  Sparkles,
  Square,
} from 'lucide-react'
import Container from '../layout/Container'
import SectionHeading from '../ui/SectionHeading'
import Reveal from '../ui/Reveal'
import LandingButton from '../ui/LandingButton'
import DemoEditor from '../demo/DemoEditor'
import DemoPreview from '../demo/DemoPreview'
import DemoDesign from '../demo/DemoDesign'
import DemoAiPanel from '../demo/DemoAiPanel'
import type { DemoTab, PreviewLayout } from '../demo/types'
import {
  aiActions,
  demoChapters,
  demoThemes,
  type AiActionId,
  type DemoChapter,
} from '../../../data/demo'
import { cn } from '../../../lib/cn'

const tabs: Array<{ id: DemoTab; label: string; icon: typeof PenLine }> = [
  { id: 'editor', label: 'Editor', icon: PenLine },
  { id: 'preview', label: 'Prévia', icon: BookOpen },
  { id: 'design', label: 'Design', icon: Palette },
]

const titleSuggestions: Record<string, string> = {
  introducao: 'O convite antes da primeira página',
  atencao: 'O que merece a sua atenção',
  sistemas: 'Estruturas que aprendem',
  ritmo: 'A respiração do texto',
  conclusao: 'O que fica depois do ponto final',
  gerado: 'O próximo passo',
}

const generatedChapter: DemoChapter = {
  id: 'gerado',
  number: '05',
  title: 'O próximo passo',
  kicker: 'Gerado com IA',
  paragraphs: [
    'Toda prática começa com uma decisão pequena o suficiente para ser repetida. Este capítulo nasce de uma pergunta simples: o que muda quando você escolhe escrever com intenção, mesmo sem ter todas as respostas?',
    'A resposta não é um método fechado, mas um caminho de atenção. Revisar, cortar e começar de novo fazem parte do mesmo gesto de cuidado com quem vai ler.',
  ],
}

const ideasByChapter: Record<string, string[]> = {
  introducao: [
    'A diferença entre uma ideia e uma promessa de leitura',
    'Como abrir um livro sem entregar todas as respostas',
    'O papel da curiosidade na primeira página',
  ],
  atencao: [
    'A economia da atenção e o valor do silêncio',
    'Um ritual de 20 minutos para recuperar o foco',
    'Como reconhecer o que merece ser escrito',
  ],
  sistemas: [
    'Sistemas editoriais que absorvem mudanças',
    'Do caos de notas a uma estrutura legível',
    'Por que contexto vale mais que rigidez',
  ],
  ritmo: [
    'A respiração do texto em três escalas',
    'Cortes que fazem uma ideia crescer',
    'Como ler em voz alta antes de publicar',
  ],
  conclusao: [
    'O que permanece quando o livro termina',
    'Uma rotina de revisão para os próximos projetos',
    'Como compartilhar o que você aprendeu',
  ],
  gerado: [
    'Transformar uma prática em um próximo livro',
    'O que a primeira versão nunca conta',
    'Uma biblioteca pessoal de conhecimento',
  ],
}

function transformChapter(chapter: DemoChapter, action: AiActionId): DemoChapter {
  switch (action) {
    case 'melhorar': {
      const suffix =
        ' A clareza, aqui, não é um destino: é uma prática de ajuste contínuo.'
      return {
        ...chapter,
        paragraphs: chapter.paragraphs.map((paragraph, index) =>
          index === 0 && !paragraph.includes('prática de ajuste contínuo')
            ? `${paragraph}${suffix}`
            : paragraph,
        ),
      }
    }
    case 'expandir': {
      if (chapter.paragraphs.some((paragraph) => paragraph.includes('Na prática'))) {
        return chapter
      }
      return {
        ...chapter,
        paragraphs: [
          ...chapter.paragraphs,
          'Na prática, isso significa criar pequenos pontos de retorno: uma pergunta que orienta a escrita, um limite de tempo para a primeira versão e uma revisão feita com distância. O método não substitui a intenção — ele apenas cria espaço para que ela apareça.',
        ],
      }
    }
    case 'resumir': {
      const first = chapter.paragraphs[0]?.split('. ')[0] ?? ''
      return {
        ...chapter,
        paragraphs: [
          `${first}.`,
          'Em resumo, o capítulo propõe uma prática de atenção, estrutura e revisão — menos para simplificar o pensamento e mais para torná-lo compartilhável.',
        ],
      }
    }
    case 'titulo':
      return { ...chapter, title: titleSuggestions[chapter.id] ?? chapter.title }
    case 'reescrever':
      return {
        ...chapter,
        paragraphs: chapter.paragraphs.map((paragraph, index) =>
          index === 0
            ? `Há uma pergunta silenciosa por trás de “${chapter.title}”: o que aconteceria se levássemos essa ideia a sério? O texto que segue é uma tentativa de responder — com atenção, ritmo e espaço para o leitor entrar.`
            : paragraph,
        ),
      }
    case 'ideias':
      return chapter
    default:
      return chapter
  }
}

export default function ProductDemo() {
  const [chapters, setChapters] = useState<DemoChapter[]>(demoChapters)
  const [activeId, setActiveId] = useState(demoChapters[0].id)
  const [tab, setTab] = useState<DemoTab>('editor')
  const [themeId, setThemeId] = useState(demoThemes[0].id)
  const [fontScale, setFontScale] = useState(15)
  const [layout, setLayout] = useState<PreviewLayout>('spread')
  const [busyAction, setBusyAction] = useState<AiActionId | null>(null)
  const [generating, setGenerating] = useState(false)
  const [progress, setProgress] = useState(0)
  const [ideas, setIdeas] = useState<string[]>([])
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null)
  const actionTimer = useRef<number | null>(null)

  const activeChapter = chapters.find((chapter) => chapter.id === activeId) ?? chapters[0]
  const theme = demoThemes.find((item) => item.id === themeId) ?? demoThemes[0]

  const showToast = (message: string) => {
    setToast({ id: Date.now(), message })
  }

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 2800)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    return () => {
      if (actionTimer.current) window.clearTimeout(actionTimer.current)
    }
  }, [])

  useEffect(() => {
    if (!generating) return
    const interval = window.setInterval(() => {
      setProgress((current) => Math.min(100, current + 4 + Math.round(Math.random() * 6)))
    }, 95)
    return () => window.clearInterval(interval)
  }, [generating])

  useEffect(() => {
    if (!generating || progress < 100) return
    const timer = window.setTimeout(() => {
      setGenerating(false)
      setChapters((current) =>
        current.some((chapter) => chapter.id === generatedChapter.id)
          ? current
          : [...current, generatedChapter],
      )
      setActiveId(generatedChapter.id)
      setTab('editor')
      showToast('Capítulo gerado e adicionado à estrutura.')
    }, 420)
    return () => window.clearTimeout(timer)
  }, [generating, progress])

  const selectChapter = (id: string) => {
    setActiveId(id)
    setIdeas([])
  }

  const updateActiveChapter = (updater: (chapter: DemoChapter) => DemoChapter) => {
    setChapters((current) =>
      current.map((chapter) => (chapter.id === activeId ? updater(chapter) : chapter)),
    )
  }

  const handleTitleChange = (value: string) => {
    updateActiveChapter((chapter) => ({ ...chapter, title: value }))
  }

  const handleContentChange = (value: string) => {
    const paragraphs = value
      .split(/\n{2,}/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean)
    updateActiveChapter((chapter) => ({
      ...chapter,
      paragraphs: paragraphs.length > 0 ? paragraphs : [''],
    }))
  }

  const runAction = (id: AiActionId) => {
    if (busyAction || generating) return
    const action = aiActions.find((item) => item.id === id)
    if (!action) return

    setBusyAction(id)
    actionTimer.current = window.setTimeout(() => {
      setChapters((current) =>
        current.map((chapter) =>
          chapter.id === activeId ? transformChapter(chapter, id) : chapter,
        ),
      )
      if (id === 'ideias') {
        setIdeas(ideasByChapter[activeId] ?? [])
      } else {
        setIdeas([])
      }
      setBusyAction(null)
      showToast(action.result)
      actionTimer.current = null
    }, 850)
  }

  const startGeneration = () => {
    if (generating || busyAction) return
    setIdeas([])
    setTab('editor')
    setProgress(0)
    setGenerating(true)
  }

  const exportProject = () => {
    showToast('Exportação preparada em PDF e EPUB.')
  }

  const sidebarItems = [
    { id: 'projects', label: 'Meu projeto', icon: FolderOpen, action: () => setTab('editor') },
    { id: 'chapters', label: 'Capítulos', icon: FileText, action: () => setTab('editor') },
    { id: 'structure', label: 'Estrutura', icon: Layers, action: () => setTab('editor') },
    { id: 'design', label: 'Design', icon: Palette, action: () => setTab('design') },
    {
      id: 'images',
      label: 'Imagens',
      icon: ImageIcon,
      action: () => showToast('Biblioteca de imagens pronta para o seu projeto.'),
    },
    { id: 'export', label: 'Exportação', icon: Download, action: exportProject },
  ]

  const projectProgress = generating
    ? progress
    : chapters.length > demoChapters.length
      ? 74
      : 62

  return (
    <section id="demo" className="relative overflow-hidden border-t border-white/[0.055] py-24 sm:py-28 lg:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/3 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-iris-500/[0.07] blur-[150px]"
      />
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="Demonstração interativa"
            title={
              <>
                O estúdio inteiro,{' '}
                <span className="font-display font-normal italic text-mist-300">em uma janela.</span>
              </>
            }
            description="Clique nos capítulos, edite o texto, troque o template e peça ajuda à IA. Esta é uma demonstração real da experiência — com dados de exemplo e sem precisar de login."
            action={<LandingButton to="/signup" variant="secondary" arrow>Experimentar agora</LandingButton>}
          />
        </Reveal>

        <Reveal delay={0.12} className="relative mt-12">
          <div
            aria-hidden="true"
            className="absolute -inset-x-10 -bottom-10 top-16 rounded-[40px] bg-iris-500/[0.07] blur-[100px]"
          />
          <div className="relative">
            <div className="spotlight-border overflow-hidden rounded-2xl border border-white/10 bg-night-850 shadow-[0_60px_140px_-50px_rgba(0,0,0,0.95)]">
              <div className="flex h-11 items-center justify-between gap-3 border-b border-white/[0.07] bg-night-900/70 px-3 sm:px-4">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-ember/70" />
                    <span className="h-2 w-2 rounded-full bg-clay-400/70" />
                    <span className="h-2 w-2 rounded-full bg-mist-600/70" />
                  </div>
                  <span className="hidden h-4 w-px bg-white/10 sm:block" />
                  <div className="hidden min-w-0 items-center gap-1.5 sm:flex">
                    <span className="text-[8.5px] text-mist-600">Projetos</span>
                    <span className="text-[8.5px] text-mist-700">/</span>
                    <span className="truncate text-[9px] font-medium text-mist-300">
                      O Atlas das Ideias
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="hidden items-center gap-1 text-[8px] text-mist-500 md:flex">
                    <Check className="h-2.5 w-2.5 text-emerald-400/80" strokeWidth={2.4} />
                    Salvo
                  </span>
                  <div className="hidden items-center -space-x-1 sm:flex">
                    <span className="grid h-5 w-5 place-items-center rounded-full border border-night-900 bg-clay-500/80 text-[7px] font-semibold text-white">
                      VC
                    </span>
                    <span className="grid h-5 w-5 place-items-center rounded-full border border-night-900 bg-iris-600 text-[7px] font-semibold text-white">
                      IA
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={exportProject}
                    className="inline-flex h-7 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 text-[8.5px] font-medium text-mist-300 transition-colors hover:bg-white/[0.08] hover:text-mist-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400"
                  >
                    <Download className="h-2.5 w-2.5" strokeWidth={1.9} />
                    Exportar
                  </button>
                </div>
              </div>

              <div className="flex h-[560px] flex-col sm:h-[600px] xl:h-[640px]">
                <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[184px_minmax(0,1fr)] xl:grid-cols-[184px_minmax(0,1fr)_248px]">
                  <aside className="hidden min-h-0 flex-col border-r border-white/[0.06] bg-white/[0.015] lg:flex">
                    <div className="px-3.5 pb-2 pt-4">
                      <p className="text-[7.5px] font-semibold uppercase tracking-[0.2em] text-mist-600">
                        Projeto
                      </p>
                    </div>
                    <nav aria-label="Navegação do projeto" className="px-2">
                      <ul className="space-y-0.5">
                        {sidebarItems.map((item) => {
                          const Icon = item.icon
                          const active =
                            (item.id === 'chapters' && tab === 'editor') ||
                            (item.id === 'design' && tab === 'design') ||
                            (item.id === 'projects' && tab === 'preview')
                          return (
                            <li key={item.id}>
                              <button
                                type="button"
                                onClick={item.action}
                                aria-current={active ? 'page' : undefined}
                                className={cn(
                                  'flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[9.5px] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400',
                                  active
                                    ? 'bg-white/[0.07] font-medium text-mist-100'
                                    : 'text-mist-500 hover:bg-white/[0.035] hover:text-mist-200',
                                )}
                              >
                                <Icon
                                  className={cn('h-3 w-3', active ? 'text-iris-300' : 'text-mist-600')}
                                  strokeWidth={1.8}
                                />
                                {item.label}
                              </button>
                            </li>
                          )
                        })}
                      </ul>
                    </nav>

                    <div className="mt-auto p-3">
                      <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-2.5">
                        <div className="flex items-center justify-between text-[8px] text-mist-500">
                          <span>Progresso</span>
                          <span className="font-mono text-mist-300">{Math.round(projectProgress)}%</span>
                        </div>
                        <div className="mt-1.5 h-[3px] overflow-hidden rounded-full bg-white/[0.08]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-iris-500 to-azure transition-[width] duration-300"
                            style={{ width: `${projectProgress}%` }}
                          />
                        </div>
                        <p className="mt-2 text-[7.5px] leading-[1.5] text-mist-600">
                          {chapters.length} capítulos · 1 rascunho ativo
                        </p>
                      </div>
                    </div>
                  </aside>

                  <div className="flex min-h-0 min-w-0 flex-col">
                    <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-white/[0.06] px-2.5 sm:px-3.5">
                      <div
                        role="tablist"
                        aria-label="Áreas do editor"
                        className="relative flex items-center gap-0.5 rounded-full bg-white/[0.035] p-0.5"
                      >
                        {tabs.map((item) => {
                          const Icon = item.icon
                          const active = tab === item.id
                          return (
                            <button
                              key={item.id}
                              type="button"
                              role="tab"
                              aria-selected={active}
                              aria-controls={`demo-panel-${item.id}`}
                              id={`demo-tab-${item.id}`}
                              onClick={() => setTab(item.id)}
                              className={cn(
                                'relative flex h-6 items-center gap-1 rounded-full px-2.5 text-[8.5px] font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400 sm:px-3',
                                active ? 'text-night-950' : 'text-mist-500 hover:text-mist-200',
                              )}
                            >
                              {active ? (
                                <motion.span
                                  layoutId="demo-active-tab"
                                  className="absolute inset-0 rounded-full bg-mist-100"
                                  transition={{ type: 'spring', stiffness: 520, damping: 40 }}
                                />
                              ) : null}
                              <Icon
                                className="relative z-10 h-2.5 w-2.5"
                                strokeWidth={active ? 2.2 : 1.8}
                              />
                              <span className="relative z-10">{item.label}</span>
                            </button>
                          )
                        })}
                      </div>

                      <div className="hidden items-center gap-2 md:flex">
                        <div className="flex items-center gap-1 rounded-md border border-white/[0.07] bg-white/[0.02] px-1 py-0.5">
                          <button
                            type="button"
                            aria-label="Diminuir tamanho do texto"
                            disabled={fontScale <= 13}
                            onClick={() => setFontScale((value) => Math.max(13, value - 1))}
                            className="grid h-5 w-5 place-items-center rounded text-mist-500 transition-colors hover:text-mist-100 disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400"
                          >
                            <Minus className="h-2.5 w-2.5" strokeWidth={2} />
                          </button>
                          <span className="w-8 text-center font-mono text-[8px] text-mist-400">
                            Aa {fontScale}
                          </span>
                          <button
                            type="button"
                            aria-label="Aumentar tamanho do texto"
                            disabled={fontScale >= 20}
                            onClick={() => setFontScale((value) => Math.min(20, value + 1))}
                            className="grid h-5 w-5 place-items-center rounded text-mist-500 transition-colors hover:text-mist-100 disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400"
                          >
                            <Plus className="h-2.5 w-2.5" strokeWidth={2} />
                          </button>
                        </div>

                        <span className="h-4 w-px bg-white/[0.08]" />

                        <button
                          type="button"
                          aria-label="Layout de página única"
                          aria-pressed={layout === 'single'}
                          onClick={() => setLayout('single')}
                          className={cn(
                            'grid h-6 w-6 place-items-center rounded-md border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400',
                            layout === 'single'
                              ? 'border-white/15 bg-white/[0.08] text-mist-100'
                              : 'border-transparent text-mist-600 hover:text-mist-200',
                          )}
                        >
                          <Square className="h-3 w-3" strokeWidth={1.8} />
                        </button>
                        <button
                          type="button"
                          aria-label="Layout de páginas duplas"
                          aria-pressed={layout === 'spread'}
                          onClick={() => setLayout('spread')}
                          className={cn(
                            'grid h-6 w-6 place-items-center rounded-md border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400',
                            layout === 'spread'
                              ? 'border-white/15 bg-white/[0.08] text-mist-100'
                              : 'border-transparent text-mist-600 hover:text-mist-200',
                          )}
                        >
                          <Columns2 className="h-3 w-3" strokeWidth={1.8} />
                        </button>
                      </div>
                    </div>

                    <div className="relative min-h-0 flex-1">
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                          key={tab}
                          id={`demo-panel-${tab}`}
                          role="tabpanel"
                          aria-labelledby={`demo-tab-${tab}`}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.22 }}
                          className="absolute inset-0"
                        >
                          {tab === 'editor' ? (
                            <DemoEditor
                              chapters={chapters}
                              activeChapter={activeChapter}
                              activeId={activeId}
                              fontScale={fontScale}
                              onSelect={selectChapter}
                              onTitleChange={handleTitleChange}
                              onContentChange={handleContentChange}
                              onGenerate={startGeneration}
                            />
                          ) : tab === 'preview' ? (
                            <DemoPreview
                              chapter={activeChapter}
                              theme={theme}
                              fontScale={fontScale}
                              layout={layout}
                            />
                          ) : (
                            <DemoDesign
                              theme={theme}
                              chapter={activeChapter}
                              fontScale={fontScale}
                              layout={layout}
                              onThemeChange={setThemeId}
                              onFontScaleChange={setFontScale}
                              onLayoutChange={setLayout}
                              onApply={() => showToast('Design aplicado ao projeto.')}
                            />
                          )}
                        </motion.div>
                      </AnimatePresence>

                      <AnimatePresence>
                        {toast ? (
                          <motion.div
                            key={toast.id}
                            initial={{ opacity: 0, y: 12, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 8, scale: 0.98 }}
                            transition={{ duration: 0.25 }}
                            role="status"
                            aria-live="polite"
                            className="pointer-events-none absolute bottom-3 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/10 bg-night-800/95 px-3.5 py-2 text-[9px] text-mist-200 shadow-xl backdrop-blur-lg"
                          >
                            <span className="grid h-3.5 w-3.5 place-items-center rounded-full bg-emerald-400/15">
                              <Check className="h-2 w-2 text-emerald-300" strokeWidth={3} />
                            </span>
                            {toast.message}
                          </motion.div>
                        ) : null}
                      </AnimatePresence>
                    </div>
                  </div>

                  <div className="hidden min-h-0 xl:block">
                    <DemoAiPanel
                      chapterTitle={activeChapter.title}
                      busyAction={busyAction}
                      generating={generating}
                      progress={progress}
                      ideas={ideas}
                      onAction={runAction}
                      onGenerate={startGeneration}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 xl:hidden">
            <div className="h-[390px]">
              <DemoAiPanel
                compact
                chapterTitle={activeChapter.title}
                busyAction={busyAction}
                generating={generating}
                progress={progress}
                ideas={ideas}
                onAction={runAction}
                onGenerate={startGeneration}
              />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-[10px] text-mist-600">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3 w-3 text-iris-400/80" strokeWidth={1.8} />
                Tudo aqui é interativo
              </span>
              <span className="inline-flex items-center gap-1.5">
                <PenLine className="h-3 w-3 text-mist-500" strokeWidth={1.8} />
                Edite o texto diretamente
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Palette className="h-3 w-3 text-mist-500" strokeWidth={1.8} />
                Troque o design na aba Design
              </span>
            </div>
            <span className="hidden sm:inline">Demonstração com dados de exemplo</span>
          </div>
        </Reveal>
      </Container>
    </section>
  )
}
