import { motion } from 'framer-motion'
import { ArrowRight, Check, FileDown, Sparkles } from 'lucide-react'
import Container from '../layout/Container'
import { Eyebrow } from '../ui/SectionHeading'
import Reveal from '../ui/Reveal'
import LandingButton from '../ui/LandingButton'
import Magnetic from '../ui/Magnetic'
import BookMockup from '../ui/BookMockup'
import { heroBook } from '../../../data/ebooks'
import { EASE_OUT } from '../animations/motionVariants'

export default function FinalCTA() {
  return (
    <section className="relative isolate overflow-hidden border-t border-white/[0.055] py-24 sm:py-28 lg:py-32">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(100%_80%_at_50%_20%,rgba(139,92,246,0.16),transparent_62%)]" />
        <div className="absolute left-1/2 top-[30%] h-[500px] w-[760px] -translate-x-1/2 rounded-full bg-clay-500/[0.06] blur-[150px]" />
        <div
          className="landing-grid absolute inset-0 opacity-50"
          style={{
            maskImage: 'radial-gradient(ellipse 68% 62% at 50% 42%, #000, transparent 78%)',
            WebkitMaskImage: 'radial-gradient(ellipse 68% 62% at 50% 42%, #000, transparent 78%)',
          }}
        />
        <div className="grain-dark absolute inset-0 opacity-[0.04]" />
      </div>

      <Container>
        <div className="mx-auto max-w-[860px] text-center">
          <Reveal>
            <div className="flex justify-center">
              <Eyebrow>O próximo capítulo é seu</Eyebrow>
            </div>
            <h2 className="mt-5 text-balance font-grotesk text-[clamp(2.35rem,6vw,4.65rem)] font-medium leading-[0.98] tracking-[-0.055em] text-mist-50">
              Seu próximo ebook<br className="hidden sm:block" /> começa com{' '}
              <span className="font-display font-normal italic text-iris-200">
                uma ideia.
              </span>
            </h2>
            <p className="mx-auto mt-6 max-w-[520px] text-pretty text-[14.5px] leading-[1.7] text-mist-400 sm:text-[15.5px]">
              Transforme aquilo que você sabe em algo que o mundo possa ler.
              Sem começar do zero. Sem perder a sua voz.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Magnetic strength={6}>
                <LandingButton to="/signup" size="lg" arrow className="w-full sm:w-auto">
                  Começar a criar gratuitamente
                </LandingButton>
              </Magnetic>
              <LandingButton href="#recursos" variant="secondary" size="lg" className="w-full sm:w-auto">
                Explorar possibilidades
              </LandingButton>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[10.5px] text-mist-600">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3 w-3 text-iris-300/80" strokeWidth={2.4} />
                Grátis para começar
              </span>
              <span className="h-3 w-px bg-white/10" />
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3 w-3 text-iris-300/80" strokeWidth={2.4} />
                Sem cartão de crédito
              </span>
              <span className="h-3 w-px bg-white/10" />
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3 w-3 text-iris-300/80" strokeWidth={2.4} />
                Seus direitos preservados
              </span>
            </div>
          </Reveal>
        </div>

        <div className="relative mx-auto mt-14 h-[330px] w-full max-w-[780px] sm:h-[380px] lg:mt-16">
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 h-[330px] w-[330px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-iris-500/[0.14] blur-[90px] sm:h-[380px] sm:w-[380px]"
          />
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.06] sm:h-[340px] sm:w-[340px]"
          />
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 h-[230px] w-[230px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/[0.07] sm:h-[270px] sm:w-[270px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.94 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 1, ease: EASE_OUT }}
            className="absolute left-1/2 top-1/2 z-20 w-[152px] -translate-x-1/2 -translate-y-1/2 sm:w-[180px]"
          >
            <div className="animate-float-slow">
              <BookMockup book={heroBook} />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.2 }}
            className="absolute left-0 top-[18%] z-10 hidden w-[180px] -rotate-3 sm:block lg:left-[4%]"
          >
            <div className="rounded-lg border border-white/10 bg-[#F1EBDF] p-3 shadow-2xl">
              <p className="text-[6px] font-semibold uppercase tracking-[0.2em] text-[#8E4B32]">
                Capítulo 01
              </p>
              <p className="mt-2 font-display text-[15px] leading-[1.05] text-[#211F1A]">
                Uma ideia que insiste em ficar
              </p>
              <div className="mt-2.5 space-y-1">
                <span className="block h-px w-full bg-[#211F1A]/15" />
                <span className="block h-px w-4/5 bg-[#211F1A]/12" />
                <span className="block h-px w-2/3 bg-[#211F1A]/10" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.26 }}
            className="absolute right-0 top-[8%] z-30 hidden w-[186px] rotate-2 sm:block lg:right-[3%]"
          >
            <div className="rounded-xl border border-white/12 bg-night-800/90 p-3.5 shadow-2xl backdrop-blur-xl">
              <p className="flex items-center gap-1.5 text-[8px] font-semibold uppercase tracking-[0.16em] text-mist-400">
                <Sparkles className="h-2.5 w-2.5 text-iris-300" strokeWidth={2} />
                Estrutura pronta
              </p>
              <div className="mt-2.5 space-y-1.5">
                {['Introdução', 'A atenção', 'Sistemas', 'Conclusão'].map((chapter, index) => (
                  <div key={chapter} className="flex items-center gap-2 text-[8px] text-mist-400">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        index < 2 ? 'bg-emerald-400/70' : 'border border-mist-600'
                      }`}
                    />
                    {chapter}
                  </div>
                ))}
              </div>
              <div className="mt-3 h-[3px] overflow-hidden rounded-full bg-white/[0.08]">
                <div className="h-full w-[68%] rounded-full bg-gradient-to-r from-iris-500 to-azure" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.32 }}
            className="absolute bottom-[12%] right-[10%] z-30 hidden items-center gap-2 rounded-full border border-white/10 bg-night-800/85 px-3 py-1.5 text-[9px] text-mist-300 shadow-xl backdrop-blur-lg md:inline-flex"
          >
            <FileDown className="h-3 w-3 text-clay-300" strokeWidth={1.8} />
            Pronto para publicar
            <ArrowRight className="h-2.5 w-2.5 text-mist-500" strokeWidth={1.8} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="absolute bottom-[16%] left-[16%] z-0 hidden text-[8px] font-medium uppercase tracking-[0.24em] text-mist-700 md:block"
            style={{ writingMode: 'vertical-rl' }}
          >
            Ideia · estrutura · design · livro
          </motion.div>
        </div>
      </Container>
    </section>
  )
}
