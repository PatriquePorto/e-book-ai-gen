import { useRef } from 'react'
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion'
import {
  Check,
  FileDown,
  FileText,
  Layers,
  Loader2,
  Lock,
  Sparkles,
  Wand2,
} from 'lucide-react'
import { heroBook } from '../../../data/ebooks'
import BookMockup from '../ui/BookMockup'
import { EASE_OUT } from '../animations/motionVariants'

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.55 } },
}

const item = {
  hidden: { opacity: 0, y: 34, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 1, ease: EASE_OUT },
  },
}

const chapters = [
  { title: 'Introdução', state: 'done' },
  { title: 'A atenção como matéria-prima', state: 'active' },
  { title: 'Sistemas que respiram', state: 'next' },
  { title: 'O ritmo da clareza', state: 'locked' },
]

export default function HeroVisual({ parallaxEnabled }: { parallaxEnabled: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const springX = useSpring(pointerX, { stiffness: 70, damping: 20, mass: 0.7 })
  const springY = useSpring(pointerY, { stiffness: 70, damping: 20, mass: 0.7 })
  const rotateY = useTransform(springX, [-1, 1], [-3.4, 3.4])
  const rotateX = useTransform(springY, [-1, 1], [2.6, -2.6])
  const shiftX = useTransform(springX, [-1, 1], [-10, 10])
  const shiftY = useTransform(springY, [-1, 1], [-7, 7])
  const inverseX = useTransform(springX, [-1, 1], [12, -12])
  const inverseY = useTransform(springY, [-1, 1], [8, -8])

  const handleMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!parallaxEnabled || reducedMotion || !ref.current) return
    const bounds = ref.current.getBoundingClientRect()
    pointerX.set(((event.clientX - bounds.left) / bounds.width) * 2 - 1)
    pointerY.set(((event.clientY - bounds.top) / bounds.height) * 2 - 1)
  }

  const reset = () => {
    pointerX.set(0)
    pointerY.set(0)
  }

  return (
    <motion.div
      ref={ref}
      className="relative mx-auto h-[470px] w-full max-w-[600px] sm:h-[540px] lg:h-[610px] lg:max-w-none"
      style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      variants={container}
      initial="hidden"
      animate="visible"
    >
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 h-[78%] w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.045]"
      />
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 h-[58%] w-[58%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/[0.06]"
      />
      <div
        aria-hidden="true"
        className="absolute left-[12%] top-[14%] h-[300px] w-[300px] rounded-full bg-iris-500/[0.16] blur-[90px] sm:h-[360px] sm:w-[360px]"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-[8%] right-[4%] h-[240px] w-[240px] rounded-full bg-clay-500/[0.12] blur-[90px]"
      />

      {/* Project / structure window */}
      <motion.div
        variants={item}
        style={{ x: inverseX, y: inverseY }}
        className="absolute right-0 top-[1%] z-10 w-[82%] sm:w-[78%] lg:w-[80%]"
      >
        <div className="animate-float-slow">
          <div className="spotlight-border overflow-hidden rounded-2xl border border-white/10 bg-night-800/80 p-3 shadow-[0_40px_90px_-32px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:p-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-ember/70" />
                <span className="h-1.5 w-1.5 rounded-full bg-clay-400/70" />
                <span className="h-1.5 w-1.5 rounded-full bg-mist-500/70" />
              </div>
              <div className="flex items-center gap-1.5 text-[9px] font-medium text-mist-500">
                <span className="h-1 w-1 rounded-full bg-emerald-400/80" />
                Salvo
              </div>
            </div>

            <div className="mt-3 grid grid-cols-[74px_1fr] gap-3 sm:grid-cols-[88px_1fr]">
              <div className="space-y-2 border-r border-white/[0.07] pr-2">
                <p className="text-[7.5px] font-semibold uppercase tracking-[0.18em] text-mist-500">
                  Projeto
                </p>
                <p className="text-[9.5px] font-medium leading-[1.35] text-mist-200">
                  O Atlas das Ideias
                </p>
                <div className="space-y-1 pt-1">
                  {[
                    { icon: FileText, label: 'Estrutura' },
                    { icon: Layers, label: 'Capítulos' },
                    { icon: Wand2, label: 'Design' },
                  ].map(({ icon: Icon, label }, index) => (
                    <div
                      key={label}
                      className={`flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[8px] ${
                        index === 1
                          ? 'bg-white/[0.06] text-mist-100'
                          : 'text-mist-500'
                      }`}
                    >
                      <Icon className="h-2.5 w-2.5" strokeWidth={1.7} />
                      {label}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <p className="text-[9px] font-medium uppercase tracking-[0.14em] text-mist-400">
                    Estrutura
                  </p>
                  <span className="text-[8.5px] text-mist-500">62%</span>
                </div>
                <div className="mt-1.5 h-[3px] overflow-hidden rounded-full bg-white/[0.07]">
                  <div className="h-full w-[62%] rounded-full bg-gradient-to-r from-iris-500 to-azure" />
                </div>

                <ul className="mt-2.5 space-y-1">
                  {chapters.map((chapter) => (
                    <li
                      key={chapter.title}
                      className={`flex items-center gap-1.5 rounded-md px-1.5 py-[5px] text-[8.5px] leading-none ${
                        chapter.state === 'active'
                          ? 'bg-iris-500/[0.12] text-mist-100'
                          : 'text-mist-500'
                      }`}
                    >
                      {chapter.state === 'done' ? (
                        <Check className="h-2.5 w-2.5 shrink-0 text-emerald-400/80" strokeWidth={2.4} />
                      ) : chapter.state === 'active' ? (
                        <Sparkles className="h-2.5 w-2.5 shrink-0 text-iris-300" strokeWidth={2} />
                      ) : chapter.state === 'locked' ? (
                        <Lock className="h-2.5 w-2.5 shrink-0 opacity-50" strokeWidth={1.8} />
                      ) : (
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full border border-mist-600" />
                      )}
                      <span className="truncate">{chapter.title}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-2.5 rounded-lg border border-white/[0.06] bg-white/[0.025] p-2">
                  <div className="flex items-center gap-1.5 text-[7.5px] text-mist-400">
                    <Loader2 className="h-2.5 w-2.5 animate-spin text-iris-300" strokeWidth={2} />
                    IA escrevendo o capítulo 03
                  </div>
                  <div className="mt-1.5 space-y-1">
                    <span className="block h-[2px] w-full rounded-full bg-white/[0.08]" />
                    <span className="block h-[2px] w-[86%] rounded-full bg-white/[0.06]" />
                    <span className="block h-[2px] w-[62%] rounded-full bg-white/[0.05]" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Prompt card */}
      <motion.div
        variants={item}
        style={{ x: shiftX, y: shiftY }}
        className="absolute left-[-2%] top-[9%] z-30 hidden w-[54%] sm:block lg:left-[-4%] lg:w-[52%]"
      >
        <div className="animate-float">
          <div className="rounded-xl border border-white/12 bg-night-800/90 p-3 shadow-[0_30px_60px_-24px_rgba(0,0,0,0.85)] backdrop-blur-xl sm:p-3.5">
            <div className="flex items-center gap-1.5">
              <span className="grid h-4 w-4 place-items-center rounded-full bg-iris-500/20">
                <Sparkles className="h-2.5 w-2.5 text-iris-300" strokeWidth={2} />
              </span>
              <span className="text-[8px] font-semibold uppercase tracking-[0.18em] text-mist-400">
                Prompt de criação
              </span>
            </div>
            <p className="mt-2 text-[10px] leading-[1.55] text-mist-200 sm:text-[11px]">
              Um guia sobre criatividade, atenção e processos criativos.
              <span className="ml-0.5 inline-block h-[9px] w-[1px] translate-y-[1px] animate-blink bg-iris-300" />
            </p>
            <div className="mt-2.5 flex items-center justify-between gap-2">
              <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[7.5px] text-mist-400">
                Estrutura sugerida
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-mist-100 px-2 py-0.5 text-[7.5px] font-semibold text-night-900">
                <Wand2 className="h-2 w-2" strokeWidth={2.2} />
                Gerar
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Book */}
      <motion.div
        variants={item}
        style={{ x: shiftX, y: shiftY }}
        className="absolute bottom-[4%] left-[1%] z-20 w-[53%] max-w-[300px] sm:left-[3%] sm:w-[48%]"
      >
        <div className="animate-float-slow">
          <BookMockup book={heroBook} />
        </div>
      </motion.div>

      {/* Generation card */}
      <motion.div
        variants={item}
        style={{ x: inverseX, y: inverseY }}
        className="absolute bottom-[10%] right-0 z-30 w-[47%] max-w-[210px] sm:w-[42%]"
      >
        <div className="animate-drift">
          <div className="rounded-xl border border-white/12 bg-night-750/90 p-3 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)] backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[8px] font-semibold uppercase tracking-[0.16em] text-mist-300">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400/60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                </span>
                IA em ação
              </span>
              <Sparkles className="h-3 w-3 text-iris-300" strokeWidth={1.8} />
            </div>
            <p className="mt-2 font-grotesk text-[11px] font-semibold text-mist-100">
              Desenvolvendo capítulos
            </p>
            <div className="mt-2 flex items-end gap-1.5">
              <span className="text-[19px] font-semibold leading-none tracking-[-0.04em] text-mist-50">
                03
              </span>
              <span className="pb-0.5 text-[8px] text-mist-500">de 05 capítulos</span>
            </div>
            <div className="mt-2 flex gap-1">
              {[1, 2, 3, 4, 5].map((step) => (
                <span
                  key={step}
                  className={`h-[3px] flex-1 rounded-full ${
                    step <= 3
                      ? step === 3
                        ? 'animate-pulse bg-iris-400'
                        : 'bg-gradient-to-r from-iris-500/80 to-azure/70'
                      : 'bg-white/[0.08]'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Export badge */}
      <motion.div
        variants={item}
        style={{ x: shiftX, y: shiftY }}
        className="absolute bottom-[1%] right-[18%] z-30 hidden items-center gap-1.5 rounded-full border border-white/10 bg-night-800/80 px-3 py-1.5 text-[9px] font-medium text-mist-300 shadow-lg backdrop-blur-lg sm:inline-flex"
      >
        <FileDown className="h-3 w-3 text-clay-300" strokeWidth={1.8} />
        PDF &amp; EPUB prontos
      </motion.div>
    </motion.div>
  )
}
