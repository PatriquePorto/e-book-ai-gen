import { useRef } from 'react'
import { ArrowRight, Check, FileText, Sparkles } from 'lucide-react'
import Container from '../layout/Container'
import { Eyebrow } from '../ui/SectionHeading'
import { useMediaQuery, usePrefersReducedMotion } from '../../../hooks/useLanding'
import { gsap, useGSAP } from '../animations/gsap'
import { heroBook } from '../../../data/ebooks'
import BookMockup from '../ui/BookMockup'
import { cn } from '../../../lib/cn'

function DesignedSpread({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={cn(
        'grid h-full overflow-hidden bg-[#F4EFE4] text-[#211F1A]',
        compact ? 'grid-cols-1' : 'grid-cols-2',
      )}
    >
      <div className="relative flex flex-col px-6 py-6 sm:px-8 sm:py-7">
        <div className="flex items-center justify-between text-[8px] uppercase tracking-[0.2em] text-[#7A7263]">
          <span>O Atlas das Ideias</span>
          <span>02</span>
        </div>
        <div className="flex flex-1 flex-col justify-center py-5">
          <p className="text-[8px] font-semibold uppercase tracking-[0.22em] text-[#8E4B32]">
            Ensaio visual
          </p>
          <h3 className="mt-3 max-w-[300px] font-display text-[clamp(1.7rem,2.8vw,2.7rem)] leading-[0.98] tracking-[-0.02em]">
            O conteúdo, agora com presença.
          </h3>
          <span className="mt-4 block h-px w-12 bg-[#8E4B32]" />
          <p className="mt-4 max-w-[320px] text-[11px] leading-[1.75] text-[#5D564B] first-letter:float-left first-letter:mr-1.5 first-letter:font-display first-letter:text-[2.9em] first-letter:leading-[0.72] first-letter:text-[#8E4B32]">
            Uma ideia bem vestida não é uma ideia superficial. É uma ideia que
            respeita o tempo de quem lê. A estrutura cria ritmo, o design cria
            silêncio e a escrita encontra espaço para respirar.
          </p>
        </div>
        <div className="flex items-center justify-between border-t border-[#211F1A]/10 pt-2.5 text-[7.5px] text-[#7A7263]">
          <span>Atlas · Instrument Serif</span>
          <span>32</span>
        </div>
      </div>

      {!compact ? (
        <div className="flex flex-col border-l border-[#211F1A]/10 px-6 py-6 sm:px-8 sm:py-7">
          <div className="flex items-center justify-between text-[8px] uppercase tracking-[0.2em] text-[#7A7263]">
            <span>Capítulo 03</span>
            <span>33</span>
          </div>
          <div className="flex flex-1 flex-col justify-center py-5">
            <p className="text-[11px] leading-[1.8] text-[#5D564B]">
              O leitor sente quando um livro está do lado dele. A tipografia
              escolhe o tom, a margem oferece descanso e a página inteira
              trabalha para que uma única ideia chegue inteira.
            </p>
            <blockquote className="mt-5 border-l-2 border-[#8E4B32] pl-4">
              <p className="font-display text-[17px] italic leading-[1.25] text-[#211F1A]">
                “Clareza não é simplificar até esvaziar. É escolher a menor
                quantidade de palavras capaz de sustentar uma ideia.”
              </p>
            </blockquote>
            <div className="mt-5 grid grid-cols-3 gap-2">
              {['Ritmo', 'Hierarquia', 'Presença'].map((label, index) => (
                <div key={label} className="border-t border-[#211F1A]/15 pt-2">
                  <p className="font-display text-[17px] leading-none text-[#8E4B32]">
                    0{index + 1}
                  </p>
                  <p className="mt-1 text-[7px] uppercase tracking-[0.16em] text-[#7A7263]">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-[#211F1A]/10 pt-2.5 text-[7.5px] text-[#7A7263]">
            <span>E-bookFlow Press</span>
            <span>33</span>
          </div>
        </div>
      ) : null}
    </div>
  )
}

function RawDocument() {
  return (
    <div className="flex h-full flex-col bg-[#ECEAE4] px-5 py-5 text-[#3B3934] sm:px-7 sm:py-6">
      <div className="flex items-center justify-between border-b border-[#3B3934]/10 pb-2.5">
        <span className="flex items-center gap-1.5 font-mono text-[8px] text-[#807A6E]">
          <FileText className="h-2.5 w-2.5" strokeWidth={1.8} />
          rascunho-final-v3.docx
        </span>
        <span className="font-mono text-[7px] text-[#A39C8E]">sem edição</span>
      </div>
      <div className="flex flex-1 flex-col py-5">
        <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-[#8E8678]">
          ideias soltas / livro novo
        </p>
        <h3 className="mt-2 max-w-[440px] font-sans text-[19px] font-medium leading-[1.2] text-[#3B3934] sm:text-[22px]">
          atenção, criatividade e outras coisas que preciso organizar
        </h3>
        <div className="mt-4 max-w-[520px] space-y-2 font-mono text-[9px] leading-[1.75] text-[#5D594F]">
          <p>
            - a atenção é tipo um músculo? pesquisar isso
            <br />- falar sobre o ritmo do texto, mas não sei onde encaixar
            <br />- <span className="bg-[#F2D9A6]/70 px-0.5">lembrar da citação da Clarice</span>{' '}
            (ver página 14 do caderno)
          </p>
          <p>
            talvez começar com uma pergunta. ou com uma história. ainda não
            decidi. preciso de uma estrutura antes que isso vire 40 páginas
            soltas de novo.
          </p>
          <p className="text-[#8E8678]">
            [inserir introdução aqui] [revisar conclusão] [???]
          </p>
        </div>
        <div className="mt-auto flex items-center gap-2">
          <span className="rounded-[2px] bg-[#D7CBB8]/70 px-1.5 py-0.5 font-mono text-[7px] text-[#6B6458]">
            1.284 palavras
          </span>
          <span className="rounded-[2px] bg-[#D7CBB8]/70 px-1.5 py-0.5 font-mono text-[7px] text-[#6B6458]">
            sem sumário
          </span>
          <span className="rounded-[2px] bg-[#D7CBB8]/70 px-1.5 py-0.5 font-mono text-[7px] text-[#6B6458]">
            sem capa
          </span>
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-[#3B3934]/10 pt-2 text-[7px] font-mono text-[#A39C8E]">
        <span>Documento 1</span>
        <span>Página 1 de 12</span>
      </div>
    </div>
  )
}

export default function FeatureSpotlight() {
  const sectionRef = useRef<HTMLElement>(null)
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const reducedMotion = usePrefersReducedMotion()
  const pinned = isDesktop && !reducedMotion

  useGSAP(
    () => {
      if (!pinned || !sectionRef.current) return
      const scope = sectionRef.current
      const reveal = scope.querySelector<HTMLElement>('[data-spot-reveal]')
      const doc = scope.querySelector<HTMLElement>('[data-spot-doc]')
      const book = scope.querySelector<HTMLElement>('[data-spot-book]')
      const progress = scope.querySelector<HTMLElement>('[data-spot-progress]')
      const before = scope.querySelector<HTMLElement>('[data-spot-before]')
      const after = scope.querySelector<HTMLElement>('[data-spot-after]')
      const glowA = scope.querySelector<HTMLElement>('[data-spot-glow-a]')
      const glowB = scope.querySelector<HTMLElement>('[data-spot-glow-b]')
      const chips = gsap.utils.toArray<HTMLElement>('[data-spot-chip]', scope)

      if (!reveal || !doc || !progress) return

      gsap.set(reveal, { clipPath: 'inset(0 100% 0 0)' })
      gsap.set(book, { autoAlpha: 0, y: 60, rotate: 6 })
      gsap.set(chips, { autoAlpha: 0, y: 16 })
      if (after) gsap.set(after, { autoAlpha: 0 })
      if (glowB) gsap.set(glowB, { opacity: 0 })
      gsap.set(progress, { scaleX: 0, transformOrigin: 'left center' })

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: scope,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.7,
          invalidateOnRefresh: true,
        },
      })

      timeline
        .to(doc, { xPercent: -2.5, yPercent: -2, rotate: -1.5, scale: 0.97, duration: 1.4, ease: 'none' }, 0)
        .to(progress, { scaleX: 1, duration: 2.8, ease: 'none' }, 0)
        .to(reveal, { clipPath: 'inset(0 0% 0 0)', duration: 1.8, ease: 'power2.inOut' }, 0.35)
        .to(before, { autoAlpha: 0, duration: 0.5 }, 0.8)
        .to(after, { autoAlpha: 1, duration: 0.6 }, 1.3)
        .to(book, { autoAlpha: 1, y: 0, rotate: 0, duration: 1, ease: 'power2.out' }, 1.65)
        .to(chips, { autoAlpha: 1, y: 0, stagger: 0.12, duration: 0.5 }, 1.8)
        .to(glowA, { opacity: 0.35, duration: 1.8 }, 0.4)
        .to(glowB, { opacity: 1, duration: 1.8 }, 0.5)

      return () => {
        timeline.scrollTrigger?.kill()
        timeline.kill()
      }
    },
    { scope: sectionRef, dependencies: [pinned] },
  )

  return (
    <section
      ref={sectionRef}
      className={cn(
        'relative border-t border-white/[0.055]',
        pinned ? 'h-[320vh]' : '',
      )}
    >
      {pinned ? (
        <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden pt-24">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="landing-grid absolute inset-0 opacity-30" style={{ maskImage: 'radial-gradient(ellipse 70% 65% at 50% 50%, #000, transparent 80%)' }} />
            <div
              data-spot-glow-a
              className="absolute left-[20%] top-[30%] h-[520px] w-[520px] rounded-full bg-iris-500/[0.12] blur-[120px]"
            />
            <div
              data-spot-glow-b
              className="absolute right-[15%] top-[40%] h-[560px] w-[560px] rounded-full bg-clay-500/[0.14] blur-[130px]"
            />
            <div className="grain-dark absolute inset-0 opacity-[0.03]" />
          </div>

          <Container className="relative z-10">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <Eyebrow>Da ideia ao objeto editorial</Eyebrow>
                <h2 className="mt-4 font-grotesk text-[clamp(2.2rem,4.6vw,4.1rem)] font-medium leading-[0.98] tracking-[-0.05em] text-mist-50">
                  Seu conteúdo.{' '}
                  <span className="block font-display font-normal italic text-mist-300">
                    Uma nova experiência.
                  </span>
                </h2>
              </div>
              <p className="max-w-[300px] pb-2 text-[13px] leading-[1.7] text-mist-500">
                O mesmo conhecimento, agora com ritmo, hierarquia e presença.
                Role para ver a transformação.
              </p>
            </div>

            <div className="relative mx-auto mt-10 w-full max-w-[860px]">
              <div className="relative h-[400px] overflow-hidden rounded-xl border border-white/12 shadow-[0_50px_120px_-40px_rgba(0,0,0,0.95)]">
                <div data-spot-doc className="absolute inset-0">
                  <RawDocument />
                </div>
                <div
                  data-spot-reveal
                  className="absolute inset-0 z-10 overflow-hidden shadow-[0_0_60px_rgba(0,0,0,0.35)]"
                  style={{ clipPath: 'inset(0 100% 0 0)' }}
                >
                  <DesignedSpread />
                </div>

                <span
                  data-spot-before
                  className="absolute left-4 top-4 z-30 rounded-full border border-black/10 bg-[#F7F3E9]/90 px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.14em] text-[#6B6458] backdrop-blur"
                >
                  Antes · texto bruto
                </span>
                <span
                  data-spot-after
                  className="absolute right-4 top-4 z-30 rounded-full border border-[#8E4B32]/20 bg-[#FBF7EF]/95 px-2.5 py-1 text-[8px] font-semibold uppercase tracking-[0.14em] text-[#8E4B32] backdrop-blur"
                >
                  Depois · ebook premium
                </span>

                <div
                  data-spot-book
                  className="absolute -bottom-4 right-6 z-20 w-[125px] sm:right-12 sm:w-[145px]"
                >
                  <BookMockup book={heroBook} tilt={false} />
                </div>

                <div data-spot-chip className="absolute bottom-5 left-5 z-30 rounded-lg border border-white/10 bg-night-800/90 px-3 py-2 shadow-xl backdrop-blur-xl">
                  <p className="flex items-center gap-1.5 text-[7.5px] font-semibold uppercase tracking-[0.14em] text-emerald-300/80">
                    <Check className="h-2.5 w-2.5" strokeWidth={3} />
                    Estrutura criada
                  </p>
                  <p className="mt-1 text-[8px] text-mist-500">5 capítulos · 168 páginas</p>
                </div>
                <div data-spot-chip className="absolute right-5 top-16 z-30 hidden rounded-lg border border-white/10 bg-night-800/90 px-3 py-2 shadow-xl backdrop-blur-xl sm:block">
                  <p className="flex items-center gap-1.5 text-[7.5px] font-semibold uppercase tracking-[0.14em] text-iris-200">
                    <Sparkles className="h-2.5 w-2.5" strokeWidth={2} />
                    Design aplicado
                  </p>
                  <p className="mt-1 text-[8px] text-mist-500">Atlas · Instrument Serif</p>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-4 text-[8px] uppercase tracking-[0.16em] text-mist-600">
                <span className="shrink-0">Texto bruto</span>
                <span className="h-px flex-1 bg-white/[0.08]">
                  <span data-spot-progress className="block h-px origin-left bg-gradient-to-r from-iris-400 via-clay-300 to-emerald-400" />
                </span>
                <span className="shrink-0 text-mist-400">Ebook premium</span>
              </div>
            </div>
          </Container>
        </div>
      ) : (
        <div className="relative overflow-hidden py-20 sm:py-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/3 h-[520px] w-[720px] -translate-x-1/2 rounded-full bg-clay-500/[0.07] blur-[140px]"
          />
          <Container>
            <div className="max-w-[720px]">
              <Eyebrow>Da ideia ao objeto editorial</Eyebrow>
              <h2 className="mt-4 font-grotesk text-[clamp(2rem,5.4vw,3.6rem)] font-medium leading-[1] tracking-[-0.05em] text-mist-50">
                Seu conteúdo.{' '}
                <span className="block font-display font-normal italic text-mist-300">
                  Uma nova experiência.
                </span>
              </h2>
              <p className="mt-4 max-w-[420px] text-[14px] leading-[1.7] text-mist-500">
                O mesmo conhecimento, agora com ritmo, hierarquia e presença.
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              <div>
                <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[8px] font-semibold uppercase tracking-[0.16em] text-mist-500">
                  Antes · texto bruto
                </span>
                <div className="h-[320px] overflow-hidden rounded-lg border border-white/10 shadow-2xl sm:h-[360px]">
                  <RawDocument />
                </div>
              </div>
              <div className="relative">
                <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-clay-400/25 bg-clay-500/[0.08] px-2.5 py-1 text-[8px] font-semibold uppercase tracking-[0.16em] text-clay-300">
                  Depois · ebook premium
                </span>
                <div className="h-[320px] overflow-hidden rounded-lg border border-white/10 shadow-2xl sm:h-[360px]">
                  <DesignedSpread compact />
                </div>
                <div className="absolute -bottom-7 right-4 w-[92px]">
                  <BookMockup book={heroBook} tilt={false} />
                </div>
              </div>
            </div>

            <div className="mt-16 flex flex-wrap items-center gap-x-3 gap-y-2 text-[9px] uppercase tracking-[0.16em] text-mist-600">
              <span>Texto bruto</span>
              <ArrowRight className="h-3 w-3" strokeWidth={1.8} />
              <span>Estrutura</span>
              <ArrowRight className="h-3 w-3" strokeWidth={1.8} />
              <span>Design editorial</span>
              <ArrowRight className="h-3 w-3" strokeWidth={1.8} />
              <span className="text-mist-300">Ebook premium</span>
            </div>
          </Container>
        </div>
      )}
    </section>
  )
}
