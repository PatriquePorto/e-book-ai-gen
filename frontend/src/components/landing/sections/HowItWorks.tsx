import { useEffect, useRef, useState } from 'react'
import { cn } from '../../../lib/cn'
import { useMediaQuery, usePrefersReducedMotion } from '../../../hooks/useLanding'
import Container from '../layout/Container'
import { Eyebrow } from '../ui/SectionHeading'
import { gsap, ScrollTrigger, useGSAP } from '../animations/gsap'
import {
  DesignStage,
  FinalStage,
  PromptStage,
  StructureStage,
} from './HowItWorksStages'

const steps = [
  {
    number: '01',
    title: 'Sua ideia',
    description:
      'Comece com uma ideia, um tema ou conhecimento que você deseja compartilhar.',
    Stage: PromptStage,
  },
  {
    number: '02',
    title: 'Inteligência artificial',
    description:
      'A IA organiza suas ideias, sugere estruturas e desenvolve os capítulos.',
    Stage: StructureStage,
  },
  {
    number: '03',
    title: 'Design editorial',
    description:
      'Transforme seu conteúdo em uma experiência visual com identidade própria.',
    Stage: DesignStage,
  },
  {
    number: '04',
    title: 'Ebook pronto',
    description:
      'Revise, personalize e exporte seu ebook — pronto para encontrar leitores.',
    Stage: FinalStage,
  },
]

const glows = [
  'radial-gradient(circle, rgba(139,92,246,0.15), transparent 68%)',
  'radial-gradient(circle, rgba(103,168,255,0.13), transparent 68%)',
  'radial-gradient(circle, rgba(217,169,135,0.13), transparent 68%)',
  'radial-gradient(circle, rgba(52,211,153,0.11), transparent 68%)',
]

function StepList({ activeStep }: { activeStep: number }) {
  return (
    <ol className="relative mt-9 pl-6">
      <span
        aria-hidden="true"
        className="absolute bottom-2 left-[3px] top-2 w-px bg-white/[0.08]"
      />
      <span
        aria-hidden="true"
        data-step-line
        className="absolute left-[3px] top-2 w-px origin-top scale-y-0 bg-gradient-to-b from-iris-400 via-iris-500/70 to-clay-400/60"
        style={{ height: 'calc(100% - 16px)' }}
      />

      {steps.map((step, index) => {
        const active = index === activeStep
        const completed = index < activeStep
        return (
          <li
            key={step.number}
            aria-current={active ? 'step' : undefined}
            className={cn(
              'relative pb-7 pl-5 last:pb-0 transition-opacity duration-500',
              active || completed ? 'opacity-100' : 'opacity-45',
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                'absolute -left-6 top-1.5 grid h-[9px] w-[9px] place-items-center rounded-full border transition-all duration-500',
                active
                  ? 'border-iris-300 bg-iris-400 shadow-[0_0_14px_rgba(139,92,246,0.9)]'
                  : completed
                    ? 'border-iris-500/60 bg-iris-600/60'
                    : 'border-white/20 bg-night-800',
              )}
            />
            <div className="flex items-baseline gap-3">
              <span
                className={cn(
                  'font-mono text-[10px] tracking-[0.08em] transition-colors duration-300',
                  active ? 'text-iris-300' : 'text-mist-600',
                )}
              >
                {step.number}
              </span>
              <h3
                className={cn(
                  'text-[15px] font-semibold tracking-[-0.02em] transition-colors duration-300',
                  active ? 'text-mist-50' : 'text-mist-300',
                )}
              >
                {step.title}
              </h3>
            </div>
            <p className="mt-1.5 max-w-[360px] text-[12.5px] leading-[1.65] text-mist-500">
              {step.description}
            </p>
          </li>
        )
      })}
    </ol>
  )
}

export default function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null)
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const reducedMotion = usePrefersReducedMotion()
  const pinned = isDesktop && !reducedMotion
  const [activeStep, setActiveStep] = useState(0)

  useGSAP(
    () => {
      if (!pinned || !sectionRef.current) return

      const stages = gsap.utils.toArray<HTMLElement>('[data-stage]', sectionRef.current)
      const progress = sectionRef.current.querySelector<HTMLElement>('[data-step-line]')
      if (stages.length !== steps.length) return

      gsap.set(stages, { autoAlpha: 0, y: 42, scale: 0.975 })
      gsap.set(stages[0], { autoAlpha: 1, y: 0, scale: 1 })
      if (progress) gsap.set(progress, { scaleY: 0, transformOrigin: 'top center' })

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.65,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const next = Math.min(
              steps.length - 1,
              Math.floor(self.progress * steps.length),
            )
            setActiveStep((current) => (current === next ? current : next))
          },
        },
      })

      if (progress) {
        timeline.to(progress, { scaleY: 1, duration: steps.length, ease: 'none' }, 0)
      }

      stages.forEach((stage, index) => {
        if (index === 0) return
        // The outgoing stage clears before the next one arrives, so the two
        // windows never ghost over each other mid-scroll.
        timeline.to(
          stages[index - 1],
          { autoAlpha: 0, y: -26, scale: 0.985, duration: 0.3, ease: 'power2.in' },
          index,
        )
        timeline.fromTo(
          stage,
          { autoAlpha: 0, y: 32, scale: 0.975 },
          { autoAlpha: 1, y: 0, scale: 1, duration: 0.55, ease: 'power2.out' },
          index + 0.42,
        )
      })

      return () => {
        timeline.scrollTrigger?.kill()
        timeline.kill()
      }
    },
    { scope: sectionRef, dependencies: [pinned] },
  )

  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh()
    if (document.fonts?.ready) {
      document.fonts.ready.then(refresh).catch(() => undefined)
    }
    return () => {
      // no-op: ScrollTrigger owns the instances created by useGSAP
    }
  }, [])

  return (
    <section
      id="como-funciona"
      ref={sectionRef}
      className={cn(
        'relative border-t border-white/[0.055]',
        pinned ? 'h-[380vh]' : '',
      )}
    >
      {pinned ? (
        <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden pt-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-0"
          >
            <div className="landing-grid absolute inset-0 opacity-40" style={{ maskImage: 'radial-gradient(ellipse 75% 70% at 50% 45%, #000, transparent 80%)' }} />
            <div
              className="absolute left-[58%] top-1/2 h-[620px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[40px] transition-[background] duration-700 ease-smooth"
              style={{ background: glows[activeStep] }}
            />
            <div className="absolute inset-x-0 top-0 h-px hairline" />
          </div>

          <Container className="relative z-10">
            <div className="grid items-center gap-10 lg:grid-cols-[0.82fr_1.18fr] xl:gap-16">
              <div>
                <Eyebrow>Como funciona</Eyebrow>
                <h2 className="mt-5 max-w-[460px] text-balance font-grotesk text-[clamp(2rem,3.6vw,3.2rem)] font-medium leading-[1.02] tracking-[-0.045em] text-mist-50">
                  Da ideia ao ebook, em{' '}
                  <span className="font-display font-normal italic text-mist-300">
                    quatro movimentos.
                  </span>
                </h2>
                <p className="mt-4 max-w-[420px] text-[13.5px] leading-[1.7] text-mist-500">
                  Um processo editorial completo, com a IA no centro e você no
                  controle de cada decisão.
                </p>
                <StepList activeStep={activeStep} />
              </div>

              <div className="relative h-[470px] xl:h-[520px]">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-6 bottom-0 h-24 rounded-[50%] bg-black/50 blur-2xl"
                />
                {steps.map((step, index) => (
                  <div
                    key={step.number}
                    data-stage
                    aria-hidden={index !== activeStep}
                    className="invisible absolute inset-0 opacity-0"
                  >
                    <step.Stage />
                  </div>
                ))}
                <div className="absolute bottom-1 left-1/2 -translate-x-1/2 font-mono text-[9px] uppercase tracking-[0.28em] text-mist-600">
                  {steps[activeStep]?.number} / 04
                </div>
              </div>
            </div>
          </Container>
        </div>
      ) : (
        <div className="relative overflow-hidden py-20 sm:py-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/3 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-iris-500/[0.06] blur-[130px]"
          />
          <Container>
            <div className="max-w-[680px]">
              <Eyebrow>Como funciona</Eyebrow>
              <h2 className="mt-5 text-balance font-grotesk text-[clamp(2rem,5.2vw,3.3rem)] font-medium leading-[1.02] tracking-[-0.045em] text-mist-50">
                Da ideia ao ebook, em{' '}
                <span className="font-display font-normal italic text-mist-300">
                  quatro movimentos.
                </span>
              </h2>
              <p className="mt-4 max-w-[500px] text-[14px] leading-[1.7] text-mist-500">
                Um processo editorial completo, com a IA no centro e você no
                controle de cada decisão.
              </p>
            </div>

            <ol className="mt-14 space-y-14 sm:space-y-20">
              {steps.map((step) => (
                <li key={step.number} className="relative">
                  <div className="flex items-baseline gap-4">
                    <span className="font-mono text-[11px] text-iris-300/80">{step.number}</span>
                    <div>
                      <h3 className="text-[19px] font-semibold tracking-[-0.03em] text-mist-100">
                        {step.title}
                      </h3>
                      <p className="mt-1.5 max-w-[420px] text-[13px] leading-[1.65] text-mist-500">
                        {step.description}
                      </p>
                    </div>
                  </div>
                  <div className="relative mt-5 h-[360px] overflow-hidden rounded-2xl border border-white/[0.07] bg-night-850/50 p-3 sm:h-[430px] sm:p-5">
                    <div className="pointer-events-none absolute inset-0 landing-grid opacity-25" />
                    <div className="relative h-full">
                      <step.Stage />
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </Container>
        </div>
      )}
    </section>
  )
}
