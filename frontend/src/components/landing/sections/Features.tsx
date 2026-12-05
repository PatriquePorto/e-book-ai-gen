import { motion } from 'framer-motion'
import {
  ArrowDownToLine,
  BookOpen,
  Check,
  ChevronRight,
  FileText,
  Italic,
  Layers,
  Sparkles,
  Wand2,
  Bold,
} from 'lucide-react'
import Container from '../layout/Container'
import SectionHeading from '../ui/SectionHeading'
import Reveal from '../ui/Reveal'
import EbookCover from '../ui/EbookCover'
import { features } from '../../../data/features'
import { ebooks } from '../../../data/ebooks'
import { EASE_OUT } from '../animations/motionVariants'
import { cn } from '../../../lib/cn'

const spanById: Record<string, string> = {
  escrita: 'md:col-span-4',
  estrutura: 'md:col-span-2',
  design: 'md:col-span-2',
  capas: 'md:col-span-4',
  editor: 'md:col-span-3',
  exportacao: 'md:col-span-3',
}

function FeatureVisual({ id }: { id: string }) {
  if (id === 'escrita') {
    return (
      <div className="relative rounded-xl border border-white/[0.08] bg-night-900/60 p-3.5">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-[8px] font-semibold uppercase tracking-[0.16em] text-mist-500">
            <Sparkles className="h-2.5 w-2.5 text-iris-300" strokeWidth={2} />
            Assistente
          </span>
          <span className="text-[7.5px] text-mist-600">sugestão</span>
        </div>
        <p className="mt-2.5 text-[10px] leading-[1.8] text-mist-400">
          A atenção não é um recurso que se recupera depois.{' '}
          <span className="rounded-[2px] bg-iris-500/20 px-0.5 text-mist-100">
            Ela é o material com o qual decidimos o que merece existir.
          </span>{' '}
          Quando escolhemos onde olhar, escolhemos também o que deixamos de fora.
        </p>
        <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-2.5">
          <div className="flex gap-1">
            <span className="h-1 w-10 rounded-full bg-white/[0.08]" />
            <span className="h-1 w-6 rounded-full bg-white/[0.05]" />
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-iris-400/20 bg-iris-500/[0.12] px-2 py-0.5 text-[7.5px] text-iris-200">
            <Wand2 className="h-2 w-2" strokeWidth={2} />
            Melhorar escrita
          </span>
        </div>
      </div>
    )
  }

  if (id === 'estrutura') {
    return (
      <div className="relative rounded-xl border border-white/[0.08] bg-night-900/60 p-3.5">
        <div className="flex items-center justify-between">
          <span className="text-[8px] font-semibold uppercase tracking-[0.16em] text-mist-500">
            Estrutura
          </span>
          <Layers className="h-3 w-3 text-azure/70" strokeWidth={1.8} />
        </div>
        <div className="relative mt-3 space-y-2">
          <span
            aria-hidden="true"
            className="absolute bottom-2 left-[7px] top-2 w-px bg-gradient-to-b from-azure/40 via-white/10 to-transparent"
          />
          {[
            { label: 'Introdução', indent: 0, active: false },
            { label: 'Fundamentos', indent: 1, active: false },
            { label: 'Prática', indent: 1, active: true },
            { label: 'Conclusão', indent: 0, active: false },
          ].map((node) => (
            <div
              key={node.label}
              className={cn('relative flex items-center gap-2', node.indent ? 'pl-4' : '')}
            >
              <span
                className={cn(
                  'relative z-10 h-[7px] w-[7px] rounded-full border',
                  node.active
                    ? 'border-azure bg-azure/60 shadow-[0_0_8px_rgba(103,168,255,0.7)]'
                    : 'border-white/15 bg-night-800',
                )}
              />
              <span
                className={cn(
                  'flex-1 rounded-md px-2 py-1 text-[8.5px]',
                  node.active
                    ? 'bg-azure/[0.08] text-mist-200'
                    : 'text-mist-500',
                )}
              >
                {node.label}
              </span>
              {node.active ? (
                <Sparkles className="h-2.5 w-2.5 text-azure/70" strokeWidth={2} />
              ) : null}
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (id === 'design') {
    return (
      <div className="relative h-[132px]">
        <div className="absolute left-2 top-3 w-[52%] -rotate-[6deg] rounded-[3px] bg-[#EFE8D8] p-3 shadow-lg">
          <span className="block h-px w-5 bg-[#3F5D4A]/40" />
          <p className="mt-2 font-display text-[13px] leading-none text-[#1E2A23]">Capítulo</p>
          <div className="mt-2 space-y-1">
            <span className="block h-[2px] w-full rounded bg-[#1E2A23]/15" />
            <span className="block h-[2px] w-4/5 rounded bg-[#1E2A23]/12" />
            <span className="block h-[2px] w-2/3 rounded bg-[#1E2A23]/10" />
          </div>
        </div>
        <div className="absolute right-2 top-0 w-[52%] rotate-[5deg] rounded-[3px] bg-[#101114] p-3 shadow-xl">
          <span className="block h-px w-5 bg-[#A78BFA]/70" />
          <p className="mt-2 font-grotesk text-[13px] font-semibold leading-none text-[#F2F2F4]">
            Capítulo
          </p>
          <div className="mt-2 space-y-1">
            <span className="block h-[2px] w-full rounded bg-white/15" />
            <span className="block h-[2px] w-4/5 rounded bg-white/10" />
            <span className="block h-[2px] w-3/4 rounded bg-white/[0.08]" />
          </div>
        </div>
        <div className="absolute bottom-2 left-[26%] z-10 rounded-full border border-white/10 bg-night-750 px-2 py-1 text-[7px] text-mist-400 shadow-lg">
          Grid · Tipografia
        </div>
      </div>
    )
  }

  if (id === 'capas') {
    return (
      <div className="relative flex h-[190px] items-center justify-center">
        <div className="absolute h-[150px] w-[240px] rounded-full bg-clay-500/[0.08] blur-[50px]" />
        {[ebooks[1], ebooks[2], ebooks[7]].map((book, index) => (
          <motion.div
            key={book.id}
            className="absolute w-[104px] sm:w-[118px]"
            style={{
              rotate: index === 0 ? -9 : index === 1 ? 0 : 9,
              x: index === 0 ? -72 : index === 1 ? 0 : 72,
              y: index === 1 ? -8 : 8,
              zIndex: index === 1 ? 20 : 10,
            }}
            whileHover={{ y: index === 1 ? -16 : index === 0 ? -6 : 2, rotate: index === 0 ? -5 : index === 1 ? -2 : 5 }}
            transition={{ duration: 0.5, ease: EASE_OUT }}
          >
            <EbookCover ebook={book} className="w-full shadow-[0_24px_50px_-18px_rgba(0,0,0,0.9)]" />
          </motion.div>
        ))}
        <div className="absolute right-2 top-1 rounded-full border border-white/10 bg-night-800/85 px-2.5 py-1 text-[7.5px] text-mist-300 backdrop-blur">
          <Sparkles className="mr-1 inline h-2 w-2 text-clay-300" strokeWidth={2} />
          Capa gerada
        </div>
      </div>
    )
  }

  if (id === 'editor') {
    return (
      <div className="relative rounded-xl border border-white/[0.08] bg-night-900/60 p-3.5">
        <div className="flex items-center gap-1 border-b border-white/[0.06] pb-2">
          {[Bold, Italic].map((Icon, index) => (
            <span
              key={index}
              className="grid h-4 w-4 place-items-center rounded text-mist-500"
            >
              <Icon className="h-2.5 w-2.5" strokeWidth={2} />
            </span>
          ))}
          <span className="h-3 w-px bg-white/10" />
          <span className="grid h-4 w-4 place-items-center rounded text-mist-500">
            <TypeIcon />
          </span>
          <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-iris-500/[0.13] px-2 py-0.5 text-[7px] text-iris-200">
            <Sparkles className="h-2 w-2" strokeWidth={2} />
            Reescrever
          </span>
        </div>
        <p className="mt-2.5 text-[10px] leading-[1.75] text-mist-400">
          Clareza não é simplificar até esvaziar.{' '}
          <span className="bg-iris-500/25 text-mist-100">
            É escolher a menor quantidade de palavras
          </span>{' '}
          capaz de sustentar a complexidade de uma ideia.
        </p>
        <div className="mt-2.5 flex items-center justify-between text-[7px] text-mist-600">
          <span>Seleção: 47 caracteres</span>
          <span className="flex items-center gap-1">
            <Check className="h-2 w-2 text-emerald-400/80" strokeWidth={3} />
            salvo
          </span>
        </div>
      </div>
    )
  }

  return (
    <div className="relative rounded-xl border border-white/[0.08] bg-night-900/60 p-3.5">
      <div className="space-y-1.5">
        {[
          { format: 'PDF', meta: 'Diagramado · 168 páginas', tone: 'text-clay-300' },
          { format: 'EPUB', meta: 'Reflowable · e-readers', tone: 'text-azure' },
        ].map((file, index) => (
          <div
            key={file.format}
            className="flex items-center gap-2 rounded-lg border border-white/[0.06] bg-white/[0.025] px-2 py-1.5"
          >
            <span className="grid h-5 w-5 place-items-center rounded bg-white/[0.05]">
              <FileText className={cn('h-2.5 w-2.5', file.tone)} strokeWidth={1.8} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[8px] font-semibold text-mist-300">{file.format}</p>
              <p className="truncate text-[7px] text-mist-600">{file.meta}</p>
            </div>
            {index === 0 ? (
              <Check className="h-2.5 w-2.5 text-emerald-400/80" strokeWidth={2.4} />
            ) : (
              <ArrowDownToLine className="h-2.5 w-2.5 text-mist-500" strokeWidth={1.8} />
            )}
          </div>
        ))}
      </div>
      <div className="mt-2.5 flex items-center justify-between rounded-lg bg-gradient-to-r from-iris-500/10 to-transparent px-2 py-1.5">
        <span className="flex items-center gap-1 text-[7.5px] text-mist-400">
          <BookOpen className="h-2.5 w-2.5 text-iris-300" strokeWidth={1.8} />
          Pronto para publicar
        </span>
        <ChevronRight className="h-2.5 w-2.5 text-mist-500" strokeWidth={2} />
      </div>
    </div>
  )
}

function TypeIcon() {
  return <span className="font-display text-[11px] leading-none text-mist-500">Aa</span>
}

function FeatureCard({ feature, index }: { feature: (typeof features)[number]; index: number }) {
  const { icon: Icon } = feature
  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.35, ease: EASE_OUT }}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.075] bg-gradient-to-b from-white/[0.036] to-white/[0.012] p-5 transition-colors duration-500 hover:border-white/[0.15] sm:p-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-iris-500/[0.06] opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
      />
      <div className="flex items-start justify-between">
        <span className="grid h-8 w-8 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.035] text-mist-300 transition-colors duration-300 group-hover:text-iris-200">
          <Icon className="h-3.5 w-3.5" strokeWidth={1.7} />
        </span>
        <span className="font-mono text-[8.5px] text-mist-700">
          0{index + 1}
        </span>
      </div>
      <p className="mt-4 text-[8.5px] font-semibold uppercase tracking-[0.18em] text-mist-600">
        {feature.eyebrow}
      </p>
      <h3 className="mt-1.5 text-[16px] font-semibold tracking-[-0.025em] text-mist-100">
        {feature.title}
      </h3>
      <p className="mt-2 max-w-[420px] text-[12px] leading-[1.65] text-mist-500">
        {feature.description}
      </p>
      <div className={cn('mt-5 flex-1', feature.id === 'capas' ? 'min-h-[190px]' : '')}>
        <FeatureVisual id={feature.id} />
      </div>
    </motion.article>
  )
}

export default function Features() {
  return (
    <section id="recursos" className="relative border-t border-white/[0.055] py-24 sm:py-28 lg:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[50%] top-[20%] h-[520px] w-[760px] -translate-x-1/2 rounded-full bg-iris-500/[0.045] blur-[150px]"
      />
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="Recursos"
            title={
              <>
                Tudo o que um estúdio precisa,{' '}
                <span className="font-display font-normal italic text-mist-300">
                  sem a complexidade.
                </span>
              </>
            }
            description="Seis ferramentas que trabalham juntas: a IA ajuda a escrever, o sistema organiza, o design dá forma e a exportação leva o livro até o leitor."
          />
        </Reveal>

        <div className="mt-12 grid gap-3 md:grid-cols-6">
          {features.map((feature, index) => (
            <Reveal
              key={feature.id}
              delay={index * 0.06}
              className={cn('h-full', spanById[feature.id])}
            >
              <FeatureCard feature={feature} index={index} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}
