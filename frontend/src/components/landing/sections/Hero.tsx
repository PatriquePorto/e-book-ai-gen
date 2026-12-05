import { motion } from 'framer-motion'
import { ArrowDown, ArrowUpRight, Check, Sparkles } from 'lucide-react'
import Container from '../layout/Container'
import { SplitLines } from '../ui/Reveal'
import Magnetic from '../ui/Magnetic'
import LandingButton from '../ui/LandingButton'
import HeroVisual from './HeroVisual'
import { useMediaQuery, usePrefersReducedMotion } from '../../../hooks/useLanding'
import { EASE_OUT } from '../animations/motionVariants'

export default function Hero() {
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const reducedMotion = usePrefersReducedMotion()

  return (
    <section
      id="produto"
      className="relative isolate overflow-hidden pb-16 pt-[108px] sm:pt-[128px] lg:pb-24 lg:pt-[150px]"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(120%_75%_at_50%_-10%,rgba(139,92,246,0.17),transparent_58%)]" />
        <div className="absolute -left-[15%] top-[15%] h-[520px] w-[520px] rounded-full bg-clay-500/[0.07] blur-[130px]" />
        <div className="absolute right-[-10%] top-[30%] h-[560px] w-[560px] rounded-full bg-azure/[0.06] blur-[130px]" />
        <div
          className="landing-grid absolute inset-0 opacity-70"
          style={{
            maskImage:
              'radial-gradient(ellipse 70% 62% at 50% 32%, #000 20%, transparent 78%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 70% 62% at 50% 32%, #000 20%, transparent 78%)',
          }}
        />
        <div className="absolute left-[12%] top-0 h-[680px] w-px bg-gradient-to-b from-white/[0.09] via-white/[0.03] to-transparent" />
        <div className="absolute left-1/2 top-0 h-[680px] w-px bg-gradient-to-b from-white/[0.05] via-white/[0.02] to-transparent" />
        <div className="absolute right-[12%] top-0 h-[680px] w-px bg-gradient-to-b from-white/[0.09] via-white/[0.03] to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-b from-transparent to-night-900" />
        <div className="grain-dark absolute inset-0 opacity-[0.035]" />
      </div>

      <Container>
        <div className="grid items-center gap-14 lg:grid-cols-[1.04fr_0.96fr] lg:gap-8 xl:gap-12">
          <div className="relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.25 }}
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.09] bg-white/[0.035] py-1 pl-1.5 pr-3 text-[10.5px] font-medium tracking-[0.01em] text-mist-300 backdrop-blur-md">
                <span className="inline-flex items-center gap-1 rounded-full bg-iris-500/15 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-iris-200">
                  <Sparkles className="h-2.5 w-2.5" strokeWidth={2.2} />
                  Novo
                </span>
                Estúdio editorial com IA
                <span aria-hidden="true" className="h-1 w-1 rounded-full bg-mist-600" />
                <span className="text-mist-500">2026</span>
              </span>
            </motion.div>

            <SplitLines
              as="h1"
              className="mt-7 font-grotesk text-[clamp(2.55rem,5.6vw,4.4rem)] font-medium leading-[0.96] tracking-[-0.052em] text-mist-50"
              lines={[
                'Transforme suas',
                'ideias em ebooks',
                <span key="extraordinary" className="font-display font-normal italic tracking-[-0.03em] text-iris-200">
                  extraordinários.
                </span>,
              ]}
              delay={0.35}
            />

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.78 }}
              className="mt-7 max-w-[520px] text-pretty text-[14.5px] leading-[1.72] text-mist-400 sm:text-[15.5px]"
            >
              Da primeira ideia ao ebook pronto para publicar. Crie conteúdos,
              organize capítulos, desenvolva narrativas e transforme seu
              conhecimento em livros digitais com inteligência artificial.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.9 }}
              className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <Magnetic strength={6}>
                <LandingButton to="/signup" size="lg" arrow className="w-full sm:w-auto">
                  Criar meu primeiro ebook
                </LandingButton>
              </Magnetic>
              <LandingButton
                href="#exemplos"
                variant="secondary"
                size="lg"
                className="w-full sm:w-auto"
                icon={<ArrowUpRight className="h-4 w-4 text-mist-400" strokeWidth={1.7} />}
              >
                Explorar a plataforma
              </LandingButton>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 1.05 }}
              className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[11.5px] text-mist-500"
            >
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-iris-300/80" strokeWidth={2.2} />
                Sem começar do zero
              </span>
              <span className="hidden h-3 w-px bg-white/10 sm:block" />
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-iris-300/80" strokeWidth={2.2} />
                Sem perder horas formatando
              </span>
              <span className="hidden h-3 w-px bg-white/10 sm:block" />
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-iris-300/80" strokeWidth={2.2} />
                Grátis para começar
              </span>
            </motion.div>
          </div>

          <div className="relative lg:-mr-6 xl:-mr-10">
            <HeroVisual parallaxEnabled={isDesktop && !reducedMotion} />
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.3, duration: 0.8 }}
          className="mt-14 hidden items-center justify-between border-t border-white/[0.06] pt-6 lg:flex"
        >
          <div className="flex items-center gap-7 text-[10px] font-medium uppercase tracking-[0.18em] text-mist-600">
            <span>Escrita com IA</span>
            <span className="h-1 w-1 rounded-full bg-mist-700" />
            <span>Design editorial</span>
            <span className="h-1 w-1 rounded-full bg-mist-700" />
            <span>PDF &amp; EPUB</span>
          </div>
          <a
            href="#sobre"
            className="group inline-flex items-center gap-2.5 text-[10px] font-medium uppercase tracking-[0.18em] text-mist-500 transition-colors hover:text-mist-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400"
          >
            Role para descobrir
            <span className="grid h-7 w-7 place-items-center rounded-full border border-white/10 transition-colors group-hover:border-white/25">
              <ArrowDown className="h-3 w-3" strokeWidth={1.8} />
            </span>
          </a>
        </motion.div>
      </Container>

      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-7 top-1/2 hidden -translate-y-1/2 text-[9px] font-medium uppercase tracking-[0.34em] text-mist-700 xl:block"
        style={{ writingMode: 'vertical-rl' }}
      >
        E-bookFlow · Estúdio editorial com IA
      </span>
    </section>
  )
}
