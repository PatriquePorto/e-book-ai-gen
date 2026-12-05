import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import Container from '../layout/Container'
import SectionHeading from '../ui/SectionHeading'
import Reveal from '../ui/Reveal'
import { billingCopy, pricingPlans } from '../../../data/pricing'
import { cn } from '../../../lib/cn'

type Billing = 'monthly' | 'yearly'

export default function Pricing() {
  const [billing, setBilling] = useState<Billing>('monthly')

  return (
    <section id="precos" className="relative border-t border-white/[0.055] py-24 sm:py-28 lg:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[8%] h-[480px] w-[820px] -translate-x-1/2 rounded-full bg-iris-500/[0.055] blur-[150px]"
      />
      <Container>
        <Reveal>
          <SectionHeading
            align="center"
            eyebrow="Planos"
            title={
              <>
                Um plano para cada fase do{' '}
                <span className="font-display font-normal italic text-mist-300">
                  seu próximo livro.
                </span>
              </>
            }
            description="Comece de graça, publique quando quiser. Sem taxas escondidas, sem perder o que você criou."
          />
        </Reveal>

        <Reveal delay={0.08} className="mt-8 flex justify-center">
          <div className="relative inline-flex items-center rounded-full border border-white/[0.08] bg-white/[0.025] p-1">
            {(['monthly', 'yearly'] as const).map((option) => {
              const active = billing === option
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setBilling(option)}
                  className={cn(
                    'relative flex h-8 items-center gap-2 rounded-full px-4 text-[11px] font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400',
                    active ? 'text-night-950' : 'text-mist-400 hover:text-mist-100',
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId="billing-pill"
                      className="absolute inset-0 rounded-full bg-mist-100"
                      transition={{ type: 'spring', stiffness: 450, damping: 36 }}
                    />
                  ) : null}
                  <span className="relative z-10">{billingCopy[option]}</span>
                  {option === 'yearly' ? (
                    <span
                      className={cn(
                        'relative z-10 rounded-full px-1.5 py-0.5 text-[8px] font-semibold',
                        active ? 'bg-iris-500/15 text-iris-600' : 'bg-iris-500/10 text-iris-300',
                      )}
                    >
                      {billingCopy.yearlyBadge}
                    </span>
                  ) : null}
                </button>
              )
            })}
          </div>
        </Reveal>

        <div className="mt-12 grid items-stretch gap-4 lg:grid-cols-3">
          {pricingPlans.map((plan, index) => {
            const price = billing === 'monthly' ? plan.monthly : plan.yearly
            return (
              <Reveal key={plan.id} delay={index * 0.08} className="h-full">
                <motion.article
                  whileHover={{ y: -5 }}
                  transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
                  className={cn(
                    'relative flex h-full flex-col overflow-hidden rounded-2xl border p-6 sm:p-7',
                    plan.featured
                      ? 'border-iris-400/30 bg-gradient-to-b from-iris-500/[0.11] via-night-850 to-night-850 shadow-[0_30px_80px_-40px_rgba(139,92,246,0.5)]'
                      : 'border-white/[0.075] bg-white/[0.018]',
                  )}
                >
                  {plan.featured ? (
                    <>
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-iris-300 to-transparent"
                      />
                      <span className="absolute right-5 top-5 inline-flex items-center gap-1 rounded-full border border-iris-400/25 bg-iris-500/15 px-2.5 py-1 text-[8px] font-semibold uppercase tracking-[0.12em] text-iris-200">
                        <Sparkles className="h-2.5 w-2.5" strokeWidth={2} />
                        Recomendado
                      </span>
                    </>
                  ) : null}

                  <div className="min-h-[74px]">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-mist-500">
                      {plan.tagline}
                    </p>
                    <h3 className="mt-2 font-grotesk text-[24px] font-medium tracking-[-0.035em] text-mist-50">
                      {plan.name}
                    </h3>
                  </div>

                  <div className="mt-5 flex items-end gap-2">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={`${plan.id}-${billing}`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.22 }}
                        className="font-grotesk text-[44px] font-medium leading-none tracking-[-0.05em] text-mist-50 sm:text-[50px]"
                      >
                        {price === 0 ? 'Grátis' : `R$ ${price}`}
                      </motion.span>
                    </AnimatePresence>
                    {price > 0 ? (
                      <span className="pb-1 text-[11px] text-mist-500">/ mês</span>
                    ) : null}
                  </div>
                  <p className="mt-1 min-h-[16px] text-[9.5px] text-mist-600">
                    {price === 0
                      ? 'Para sempre'
                      : billing === 'yearly'
                        ? 'Cobrado anualmente'
                        : 'Cobrado mensalmente'}
                  </p>

                  <p className="mt-5 min-h-[56px] text-[12px] leading-[1.6] text-mist-400">
                    {plan.description}
                  </p>

                  <Link
                    to={`/signup?plan=${plan.id}`}
                    className={cn(
                      'group mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full text-[12.5px] font-semibold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400 focus-visible:ring-offset-2 focus-visible:ring-offset-night-900 active:scale-[0.99]',
                      plan.featured
                        ? 'bg-mist-100 text-night-950 shadow-[0_16px_40px_-16px_rgba(139,92,246,0.8)] hover:bg-white'
                        : 'border border-white/12 bg-white/[0.035] text-mist-100 hover:border-white/25 hover:bg-white/[0.07]',
                    )}
                  >
                    {plan.cta}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" strokeWidth={2} />
                  </Link>
                  <p className="mt-2.5 text-center text-[9px] text-mist-600">{plan.note}</p>

                  <ul className="mt-6 space-y-2.5 border-t border-white/[0.07] pt-5">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5 text-[11.5px] leading-[1.5] text-mist-400">
                        <span className="mt-0.5 grid h-3.5 w-3.5 shrink-0 place-items-center rounded-full bg-white/[0.05]">
                          <Check
                            className={cn(
                              'h-2 w-2',
                              plan.featured ? 'text-iris-200' : 'text-mist-400',
                            )}
                            strokeWidth={3}
                          />
                        </span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </motion.article>
              </Reveal>
            )
          })}
        </div>

        <Reveal className="mt-10 flex flex-col items-center gap-3 text-center">
          <p className="text-[10px] text-mist-600">
            Valores ilustrativos, sujeitos a alteração. Cancele quando quiser.
          </p>
          <p className="text-[11px] text-mist-500">
            Precisa de mais assentos ou de um fluxo sob medida?{' '}
            <a
              href="mailto:studio@ebookflow.app?subject=Plano%20Studio"
              className="rounded-sm font-medium text-mist-200 underline decoration-white/20 underline-offset-4 transition-colors hover:text-white hover:decoration-iris-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400"
            >
              Fale com o estúdio
            </a>
            .
          </p>
        </Reveal>
      </Container>
    </section>
  )
}
