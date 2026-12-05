import { ArrowUpRight, Lock, Sparkles } from 'lucide-react'
import Container from '../layout/Container'
import SectionHeading from '../ui/SectionHeading'
import Reveal from '../ui/Reveal'
import { audiences } from '../../../data/features'

const promises = [
  {
    icon: Sparkles,
    title: 'Autoria preservada',
    copy: 'A IA sugere caminhos. A voz, o julgamento e a decisão final continuam sendo seus.',
  },
  {
    icon: Lock,
    title: 'Privado por padrão',
    copy: 'Seus rascunhos e manuscritos não viram conteúdo público nem treinamento de terceiros.',
  },
  {
    icon: ArrowUpRight,
    title: 'Sem dependência',
    copy: 'Exporte em formatos abertos e leve seu livro para onde quiser, quando quiser.',
  },
]

export default function SocialProof() {
  return (
    <section id="sobre" className="relative border-t border-white/[0.055] py-20 sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-[320px] w-[720px] -translate-x-1/2 rounded-full bg-iris-500/[0.055] blur-[110px]"
      />

      <Container>
        <div className="grid gap-12 lg:grid-cols-[1.18fr_0.82fr] lg:items-end lg:gap-20">
          <Reveal>
            <SectionHeading
              eyebrow="Para quem cria"
              title={
                <>
                  Conhecimento merece uma apresentação{' '}
                  <span className="font-display font-normal italic text-mist-300">
                    extraordinária.
                  </span>
                </>
              }
              description="Um ebook profissional não é um luxo de grandes editoras. É a forma mais generosa de organizar o que você sabe e entregar isso ao mundo com clareza."
            />
          </Reveal>

          <Reveal delay={0.12} className="lg:pb-2">
            <figure className="spotlight-border rounded-2xl border border-white/[0.07] bg-white/[0.025] p-6 sm:p-7">
              <span aria-hidden="true" className="font-display text-4xl leading-none text-iris-300/70">
                “
              </span>
              <blockquote className="-mt-2 text-pretty font-display text-[22px] leading-[1.25] tracking-[-0.01em] text-mist-200 sm:text-[25px]">
                Uma ideia boa não deveria ficar presa em um documento sem graça.
              </blockquote>
              <figcaption className="mt-5 flex items-center gap-2.5 border-t border-white/[0.07] pt-4 text-[10px] font-medium uppercase tracking-[0.18em] text-mist-500">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-clay-400" />
                Manifesto E-bookFlow
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </Container>

      <div className="marquee-mask relative mt-16 overflow-hidden border-y border-white/[0.06] py-6 sm:mt-20">
        <p className="sr-only">
          Feito para criadores, educadores, empreendedores, especialistas,
          consultores, escritores, pesquisadores e designers.
        </p>
        <div aria-hidden="true" className="marquee-track items-center gap-0">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center">
              {audiences.map((audience) => (
                <span
                  key={`${copy}-${audience}`}
                  className="flex items-center gap-8 px-7 font-grotesk text-[20px] font-medium tracking-[-0.03em] text-mist-600 sm:gap-10 sm:px-9 sm:text-[24px]"
                >
                  {audience}
                  <span className="h-1.5 w-1.5 rotate-45 bg-iris-500/50" aria-hidden="true" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <Container>
        <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.06] sm:grid-cols-3">
          {promises.map(({ icon: Icon, title, copy }, index) => (
            <Reveal key={title} delay={index * 0.08} className="h-full">
              <div className="group h-full bg-night-900 p-6 transition-colors duration-500 hover:bg-night-850 sm:p-7">
                <Icon
                  aria-hidden="true"
                  className="h-4 w-4 text-mist-500 transition-colors duration-300 group-hover:text-iris-300"
                  strokeWidth={1.7}
                />
                <h3 className="mt-5 text-[13.5px] font-semibold tracking-[-0.01em] text-mist-200">
                  {title}
                </h3>
                <p className="mt-2 text-[12.5px] leading-[1.65] text-mist-500">{copy}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}
