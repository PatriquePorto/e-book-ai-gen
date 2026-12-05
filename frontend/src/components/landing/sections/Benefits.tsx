import { ArrowRight, Check } from 'lucide-react'
import Container from '../layout/Container'
import SectionHeading from '../ui/SectionHeading'
import Reveal from '../ui/Reveal'
import LandingButton from '../ui/LandingButton'
import { benefits } from '../../../data/features'

export default function Benefits() {
  return (
    <section id="beneficios" className="relative border-t border-white/[0.055] py-24 sm:py-28 lg:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[-10%] top-[30%] h-[480px] w-[480px] rounded-full bg-clay-500/[0.06] blur-[140px]"
      />
      <Container>
        <div className="grid gap-14 lg:grid-cols-[0.88fr_1.12fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Reveal>
              <SectionHeading
                eyebrow="Por que E-bookFlow"
                title={
                  <>
                    Menos tempo construindo.{' '}
                    <span className="font-display font-normal italic text-mist-300">
                      Mais tempo compartilhando conhecimento.
                    </span>
                  </>
                }
                description="Você já tem algo a dizer. O E-bookFlow remove o atrito entre a ideia e o livro — sem tirar de você a autoria, o gosto e a decisão final."
              />
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <LandingButton to="/signup" arrow>
                  Começar a criar
                </LandingButton>
                <a
                  href="#como-funciona"
                  className="group inline-flex items-center gap-2 text-[12px] font-medium text-mist-400 transition-colors hover:text-mist-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400"
                >
                  Ver o processo
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" strokeWidth={1.8} />
                </a>
              </div>

              <div className="mt-10 hidden max-w-[340px] rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 lg:block">
                <p className="font-display text-[17px] italic leading-[1.35] text-mist-300">
                  “Seu conhecimento já existe. O E-bookFlow só dá a ele a forma
                  que merece.”
                </p>
                <span className="mt-3 block text-[8px] font-semibold uppercase tracking-[0.18em] text-mist-600">
                  Princípio do estúdio
                </span>
              </div>
            </Reveal>
          </div>

          <div>
            {benefits.map((benefit, index) => (
              <Reveal key={benefit.title} delay={index * 0.05}>
                <div className="group relative border-t border-white/[0.07] py-5 transition-colors duration-300 last:border-b hover:border-white/15 sm:py-6">
                  <div className="flex items-start gap-4 sm:gap-6">
                    <span className="mt-1 font-mono text-[9px] text-mist-700 transition-colors duration-300 group-hover:text-iris-300">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border border-white/[0.09] bg-white/[0.025] transition-colors duration-300 group-hover:border-iris-400/30 group-hover:bg-iris-500/10">
                      <Check className="h-3 w-3 text-mist-500 transition-colors duration-300 group-hover:text-iris-300" strokeWidth={2.2} />
                    </span>
                    <div>
                      <h3 className="text-[15px] font-semibold tracking-[-0.02em] text-mist-100 sm:text-[16.5px]">
                        {benefit.title}
                      </h3>
                      <p className="mt-1.5 max-w-[480px] text-[12.5px] leading-[1.65] text-mist-500">
                        {benefit.description}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </Container>
    </section>
  )
}
