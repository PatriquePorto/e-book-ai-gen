import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import Container from '../layout/Container'
import SectionHeading from '../ui/SectionHeading'
import Reveal from '../ui/Reveal'
import TemplatePreview from '../ui/TemplatePreview'
import { templates } from '../../../data/templates'
import { cn } from '../../../lib/cn'

export default function Templates() {
  const [selectedId, setSelectedId] = useState(templates[0].id)
  const selected = templates.find((template) => template.id === selectedId) ?? templates[0]

  return (
    <section id="templates" className="relative border-t border-white/[0.055] py-24 sm:py-28 lg:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[5%] top-[14%] h-[460px] w-[460px] rounded-full bg-clay-500/[0.06] blur-[130px]"
      />
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="Templates editoriais"
            title={
              <>
                Um ponto de partida para{' '}
                <span className="font-display font-normal italic text-mist-300">cada voz.</span>
              </>
            }
            description="Oito sistemas editoriais desenhados para diferentes tipos de conhecimento. Troque o estilo e veja o mesmo conteúdo ganhar outra personalidade."
            action={
              <Link
                to="/signup"
                className="group inline-flex items-center gap-2 text-[12px] font-medium text-mist-400 transition-colors hover:text-mist-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400"
              >
                Usar um template
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" strokeWidth={1.8} />
              </Link>
            }
          />
        </Reveal>

        <div className="mt-12 grid gap-5 lg:grid-cols-[1.06fr_0.94fr]">
          <Reveal>
            <div className="relative h-[420px] overflow-hidden rounded-2xl border border-white/10 bg-night-850 shadow-[0_50px_110px_-45px_rgba(0,0,0,0.95)] sm:h-[490px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={selected.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.28 }}
                  className="absolute inset-0"
                >
                  <TemplatePreview template={selected} />
                </motion.div>
              </AnimatePresence>

              <span className="pointer-events-none absolute left-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white/70 px-2.5 py-1 text-[8px] font-semibold uppercase tracking-[0.14em] text-night-900 backdrop-blur">
                <span className="h-1 w-1 rounded-full bg-emerald-500" />
                Prévia ao vivo
              </span>

              <div className="absolute inset-x-3 bottom-3 z-10 flex flex-col gap-3 rounded-xl border border-white/10 bg-night-900/80 p-3.5 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-[14px] font-semibold tracking-[-0.02em] text-mist-50">
                      {selected.name}
                    </h3>
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[8px] uppercase tracking-[0.12em] text-mist-400">
                      {selected.category}
                    </span>
                  </div>
                  <p className="mt-1 max-w-[330px] text-[10.5px] leading-[1.5] text-mist-500">
                    {selected.description}
                  </p>
                  <div className="mt-2 flex items-center gap-3">
                    <span className="text-[8px] uppercase tracking-[0.14em] text-mist-600">
                      {selected.typefaces}
                    </span>
                    <span className="flex gap-1">
                      {[selected.theme.accent, selected.theme.ink, selected.theme.surface, selected.theme.background].map(
                        (color) => (
                          <span
                            key={color}
                            className="h-2.5 w-2.5 rounded-full border border-white/20"
                            style={{ background: color }}
                          />
                        ),
                      )}
                    </span>
                  </div>
                </div>
                <Link
                  to={`/signup?template=${selected.id}`}
                  className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full bg-mist-100 px-4 text-[10px] font-semibold text-night-950 transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400 focus-visible:ring-offset-2 focus-visible:ring-offset-night-900"
                >
                  Usar template
                  <ArrowRight className="h-3 w-3" strokeWidth={2} />
                </Link>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="grid grid-cols-2 gap-2.5">
              {templates.map((template) => {
                const active = template.id === selected.id
                return (
                  <button
                    key={template.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedId(template.id)}
                    className={cn(
                      'group relative overflow-hidden rounded-xl border p-3 text-left transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400 focus-visible:ring-offset-2 focus-visible:ring-offset-night-900',
                      active
                        ? 'border-iris-400/45 bg-white/[0.06] shadow-[0_0_0_1px_rgba(139,92,246,0.12)]'
                        : 'border-white/[0.07] bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.04]',
                    )}
                  >
                    <div className="flex items-start justify-between">
                      <span
                        className="relative block h-11 w-8 overflow-hidden rounded-[2px] border border-black/20 shadow-md"
                        style={{ background: template.theme.background }}
                      >
                        <span
                          className="absolute inset-y-0 left-0 w-[2px]"
                          style={{ background: template.theme.accent }}
                        />
                        <span
                          className="absolute bottom-1.5 left-1.5 right-1.5 block h-px"
                          style={{ background: template.theme.ink, opacity: 0.5 }}
                        />
                        <span
                          className="absolute bottom-2.5 left-1.5 block h-px w-3"
                          style={{ background: template.theme.ink, opacity: 0.35 }}
                        />
                      </span>
                      {active ? (
                        <span className="grid h-4 w-4 place-items-center rounded-full bg-iris-500 text-white">
                          <Check className="h-2.5 w-2.5" strokeWidth={3} />
                        </span>
                      ) : (
                        <span className="flex gap-1 opacity-60">
                          {[template.theme.accent, template.theme.ink].map((color) => (
                            <span
                              key={color}
                              className="h-2 w-2 rounded-full"
                              style={{ background: color }}
                            />
                          ))}
                        </span>
                      )}
                    </div>
                    <p className="mt-3 text-[11.5px] font-semibold tracking-[-0.01em] text-mist-200">
                      {template.name}
                    </p>
                    <p className="text-[8.5px] uppercase tracking-[0.14em] text-mist-600">
                      {template.category}
                    </p>
                    <p className="mt-2 line-clamp-1 text-[8.5px] text-mist-500">
                      {template.typefaces}
                    </p>
                  </button>
                )
              })}
            </div>
          </Reveal>
        </div>

        <Reveal className="mt-8 flex flex-col gap-3 border-t border-white/[0.06] pt-5 text-[10.5px] text-mist-600 sm:flex-row sm:items-center sm:justify-between">
          <p className="inline-flex items-center gap-1.5">
            <Sparkles className="h-3 w-3 text-clay-300" strokeWidth={1.8} />
            Todos os templates estão inclusos nos planos Creator e Studio.
          </p>
          <a
            href="#precos"
            className="group inline-flex items-center gap-1.5 font-medium text-mist-400 transition-colors hover:text-mist-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400"
          >
            Comparar planos
            <ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5" strokeWidth={1.8} />
          </a>
        </Reveal>
      </Container>
    </section>
  )
}
