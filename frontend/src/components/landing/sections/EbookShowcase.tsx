import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, BookOpen } from 'lucide-react'
import Container from '../layout/Container'
import SectionHeading from '../ui/SectionHeading'
import EbookCover from '../ui/EbookCover'
import LandingButton from '../ui/LandingButton'
import Reveal from '../ui/Reveal'
import { ebookCategories, ebooks } from '../../../data/ebooks'
import { EASE_OUT } from '../animations/motionVariants'
import { cn } from '../../../lib/cn'

export default function EbookShowcase() {
  const [category, setCategory] = useState<string>('Todos')

  const visible = useMemo(
    () => (category === 'Todos' ? ebooks : ebooks.filter((book) => book.category === category)),
    [category],
  )

  return (
    <section id="exemplos" className="relative overflow-hidden py-24 sm:py-28 lg:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-12%] top-[10%] h-[520px] w-[520px] rounded-full bg-iris-500/[0.07] blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[-8%] bottom-[6%] h-[420px] w-[420px] rounded-full bg-clay-500/[0.06] blur-[130px]"
      />

      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="Galeria editorial"
            title={
              <>
                Uma estante de{' '}
                <span className="font-display font-normal italic text-mist-300">possibilidades.</span>
              </>
            }
            description="Projetos conceito criados no estúdio. Cada capa começa com uma ideia, um tom e uma intenção editorial — e termina com um livro que parece ter sido feito para durar."
            action={
              <LandingButton href="#templates" variant="secondary" size="md" arrow>
                Ver todos os estilos
              </LandingButton>
            }
          />
        </Reveal>

        <Reveal delay={0.08}>
          <div className="no-scrollbar -mx-5 mt-10 flex items-center gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {ebookCategories.map((item) => {
              const active = category === item
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(item)}
                  className={cn(
                    'relative shrink-0 rounded-full border px-3.5 py-1.5 text-[11.5px] font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400 focus-visible:ring-offset-2 focus-visible:ring-offset-night-900',
                    active
                      ? 'border-white/15 bg-mist-100 text-night-950'
                      : 'border-white/[0.08] bg-white/[0.02] text-mist-400 hover:border-white/15 hover:text-mist-100',
                  )}
                >
                  {item}
                </button>
              )
            })}
          </div>
        </Reveal>

        <motion.div
          layout
          className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-7 lg:gap-y-14"
        >
          <AnimatePresence mode="popLayout">
            {visible.map((book, index) => (
              <motion.article
                layout
                key={book.id}
                initial={{ opacity: 0, y: 24, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.2 } }}
                transition={{ duration: 0.55, ease: EASE_OUT, delay: index * 0.035 }}
                className={cn(
                  'group relative',
                  index % 2 === 1 ? 'lg:mt-14' : '',
                  index % 4 === 2 ? 'lg:-mt-14' : '',
                )}
              >
                <div className="perspective-1200">
                  <motion.div
                    whileHover={{ y: -10, rotate: 0, rotateY: -5 }}
                    transition={{ duration: 0.55, ease: EASE_OUT }}
                    className="relative"
                    style={{ rotate: index % 2 === 0 ? -0.7 : 0.7 }}
                  >
                    <div className="relative overflow-hidden rounded-[4px] shadow-[0_34px_60px_-28px_rgba(0,0,0,0.9)]">
                      <EbookCover ebook={book} className="w-full" />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-night-950 via-night-950/45 to-transparent p-4 opacity-0 transition-opacity duration-500 ease-smooth group-hover:opacity-100 group-focus-within:opacity-100"
                      >
                        <span className="inline-flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-clay-300">
                          <BookOpen className="h-2.5 w-2.5" strokeWidth={2} />
                          {book.category}
                        </span>
                        <p className="mt-2 text-[11px] leading-[1.55] text-mist-200">
                          {book.description}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between gap-3 text-[9px] font-medium uppercase tracking-[0.16em] text-mist-500">
                    <span>{book.category}</span>
                    <span>{book.pages} pp.</span>
                  </div>
                  <h3 className="mt-1.5 text-[14px] font-semibold tracking-[-0.02em] text-mist-100 transition-colors duration-300 group-hover:text-white">
                    {book.title}
                  </h3>
                  <p className="mt-0.5 text-[11.5px] text-mist-500">{book.author}</p>
                  <p className="mt-2 line-clamp-2 text-[11px] leading-[1.5] text-mist-600 lg:hidden">
                    {book.description}
                  </p>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>

        <Reveal className="mt-16 border-t border-white/[0.06] pt-6 sm:mt-20">
          <div className="flex flex-col gap-3 text-[11px] text-mist-600 sm:flex-row sm:items-center sm:justify-between">
            <p>
              Projetos conceito do estúdio — nenhuma capa representa um cliente real.
            </p>
            <a
              href="#templates"
              className="group inline-flex items-center gap-2 font-medium text-mist-400 transition-colors hover:text-mist-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400"
            >
              Começar com um template
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" strokeWidth={1.8} />
            </a>
          </div>
        </Reveal>
      </Container>
    </section>
  )
}
