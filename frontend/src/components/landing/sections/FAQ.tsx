import { ArrowUpRight, ShieldCheck } from 'lucide-react'
import Container from '../layout/Container'
import SectionHeading from '../ui/SectionHeading'
import Reveal from '../ui/Reveal'
import Accordion from '../ui/Accordion'
import { faqItems } from '../../../data/faq'

export default function FAQ() {
  return (
    <section id="faq" className="relative border-t border-white/[0.055] py-24 sm:py-28 lg:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-8%] top-[20%] h-[420px] w-[420px] rounded-full bg-iris-500/[0.05] blur-[130px]"
      />
      <Container>
        <div className="grid gap-12 lg:grid-cols-[0.78fr_1.22fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Reveal>
              <SectionHeading
                eyebrow="Perguntas frequentes"
                title={
                  <>
                    Antes de abrir o{' '}
                    <span className="font-display font-normal italic text-mist-300">
                      primeiro capítulo.
                    </span>
                  </>
                }
                description="Tudo o que você precisa saber para começar com clareza — sobre a IA, o design, a exportação e os direitos do seu conteúdo."
              />

              <div className="mt-8 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                <p className="flex items-center gap-2 text-[11px] font-semibold text-mist-200">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-300/80" strokeWidth={1.8} />
                  Seu conteúdo continua seu
                </p>
                <p className="mt-1.5 text-[11.5px] leading-[1.6] text-mist-500">
                  Você mantém os direitos sobre tudo o que cria. O E-bookFlow não
                  publica nem reutiliza seus projetos.
                </p>
                <a
                  href="mailto:ola@ebookflow.app"
                  className="group mt-4 inline-flex items-center gap-2 text-[11px] font-medium text-mist-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400"
                >
                  Ainda com dúvidas? Fale com a gente
                  <ArrowUpRight className="h-3 w-3 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.8} />
                </a>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.1}>
            <Accordion items={faqItems} />
          </Reveal>
        </div>
      </Container>
    </section>
  )
}
