import {
  Check,
  ChevronRight,
  FileDown,
  FileText,
  Layers,
  Loader2,
  Palette,
  Sparkles,
  Type,
  Wand2,
} from 'lucide-react'
import { heroBook } from '../../../data/ebooks'
import BookMockup from '../ui/BookMockup'
import { cn } from '../../../lib/cn'

const chapterTitles = [
  'Antes de começar',
  'A atenção como matéria-prima',
  'Sistemas que respiram',
  'O ritmo da clareza',
  'Uma prática possível',
]

function StageShell({
  children,
  className,
  label,
  icon,
}: {
  children: React.ReactNode
  className?: string
  label: string
  icon: React.ReactNode
}) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl border border-white/10 bg-night-800/85 shadow-[0_40px_100px_-40px_rgba(0,0,0,0.95)] backdrop-blur-xl',
        className,
      )}
    >
      <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3">
        <div className="flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.18em] text-mist-500">
          <span className="text-iris-300/80">{icon}</span>
          {label}
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-ember/60" />
          <span className="h-1.5 w-1.5 rounded-full bg-clay-400/60" />
          <span className="h-1.5 w-1.5 rounded-full bg-mist-600/60" />
        </div>
      </div>
      {children}
    </div>
  )
}

export function PromptStage() {
  return (
    <div className="relative flex h-full w-full items-center justify-center px-1">
      <StageShell
        className="w-[92%] max-w-[470px]"
        label="Novo projeto"
        icon={<Sparkles className="h-3 w-3" strokeWidth={2} />}
      >
        <div className="p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-mist-500">
              Descreva sua ideia
            </p>
            <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[8.5px] text-mist-500">
              Rascunho
            </span>
          </div>
          <div className="mt-3 min-h-[108px] rounded-xl border border-white/[0.09] bg-night-900/70 p-3.5">
            <p className="text-[12px] leading-[1.7] text-mist-200 sm:text-[13px]">
              Quero escrever um guia sobre criatividade, atenção e processos
              criativos para pessoas que trabalham com ideias.
              <span className="ml-0.5 inline-block h-[11px] w-[1.5px] translate-y-[2px] animate-blink bg-iris-300" />
            </p>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {['Ensaio', 'Guia prático', '5 capítulos', 'Tom editorial'].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-white/[0.08] bg-white/[0.025] px-2.5 py-1 text-[9px] text-mist-400"
              >
                {tag}
              </span>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/[0.07] pt-3.5">
            <p className="flex items-center gap-1.5 text-[9px] text-mist-500">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-iris-400/60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-iris-400" />
              </span>
              Contexto lido pela IA
            </p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-mist-100 px-3 py-1.5 text-[9.5px] font-semibold text-night-950">
              <Wand2 className="h-3 w-3" strokeWidth={2.2} />
              Gerar estrutura
            </span>
          </div>
        </div>
      </StageShell>

      <div className="absolute bottom-[7%] right-[3%] hidden w-[170px] rounded-xl border border-white/10 bg-night-750/85 p-3 shadow-xl backdrop-blur-xl sm:block">
        <p className="flex items-center gap-1.5 text-[8px] font-semibold uppercase tracking-[0.16em] text-mist-500">
          <Sparkles className="h-2.5 w-2.5 text-clay-300" strokeWidth={2} />
          Sugestão
        </p>
        <p className="mt-1.5 text-[10px] leading-[1.5] text-mist-300">
          “Comece pela tensão entre atenção e velocidade.”
        </p>
      </div>
    </div>
  )
}

export function StructureStage() {
  return (
    <div className="relative flex h-full w-full items-center justify-center px-1">
      <StageShell
        className="w-[92%] max-w-[490px]"
        label="Estrutura inteligente"
        icon={<Layers className="h-3 w-3" strokeWidth={2} />}
      >
        <div className="grid gap-4 p-5 sm:grid-cols-[1fr_150px] sm:p-6">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold text-mist-100">Capítulos do ebook</p>
              <span className="text-[8.5px] text-mist-500">5 capítulos</span>
            </div>
            <ol className="relative mt-3.5 space-y-1.5">
              <span
                aria-hidden="true"
                className="absolute bottom-2 left-[9px] top-2 w-px bg-gradient-to-b from-iris-500/50 via-white/10 to-transparent"
              />
              {chapterTitles.map((title, index) => (
                <li
                  key={title}
                  className="relative flex items-center gap-2.5 rounded-lg border border-transparent px-1 py-1.5"
                >
                  <span
                    className={cn(
                      'relative z-10 grid h-[19px] w-[19px] shrink-0 place-items-center rounded-full border text-[7.5px] font-semibold',
                      index === 2
                        ? 'border-iris-400/60 bg-iris-500/20 text-iris-200'
                        : 'border-white/10 bg-night-800 text-mist-500',
                    )}
                  >
                    {index === 2 ? (
                      <Sparkles className="h-2.5 w-2.5" strokeWidth={2} />
                    ) : (
                      String(index + 1).padStart(2, '0')
                    )}
                  </span>
                  <span
                    className={cn(
                      'flex-1 truncate text-[9.5px]',
                      index === 2 ? 'text-mist-100' : 'text-mist-400',
                    )}
                  >
                    {title}
                  </span>
                  {index < 2 ? (
                    <Check className="h-3 w-3 text-emerald-400/70" strokeWidth={2.4} />
                  ) : index === 2 ? (
                    <Loader2 className="h-3 w-3 animate-spin text-iris-300" strokeWidth={2} />
                  ) : (
                    <ChevronRight className="h-3 w-3 text-mist-600" strokeWidth={1.8} />
                  )}
                </li>
              ))}
            </ol>
          </div>

          <div className="space-y-2 border-t border-white/[0.07] pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
            <p className="text-[8px] font-semibold uppercase tracking-[0.16em] text-mist-500">
              Direção
            </p>
            {[
              ['Tom', 'Editorial'],
              ['Público', 'Criadores'],
              ['Ritmo', 'Ensaio curto'],
              ['Extensão', '5 capítulos'],
            ].map(([label, value]) => (
              <div key={label} className="flex items-center justify-between gap-2">
                <span className="text-[8.5px] text-mist-500">{label}</span>
                <span className="text-[8.5px] font-medium text-mist-300">{value}</span>
              </div>
            ))}
            <div className="!mt-4 rounded-lg border border-white/[0.07] bg-white/[0.025] p-2.5">
              <p className="text-[8px] leading-[1.5] text-mist-400">
                A IA conectou suas ideias em uma progressão de leitura.
              </p>
            </div>
          </div>
        </div>
      </StageShell>

      <div className="absolute -bottom-2 left-[2%] hidden items-center gap-1.5 rounded-full border border-white/10 bg-night-800/80 px-3 py-1.5 text-[8.5px] text-mist-400 backdrop-blur sm:inline-flex">
        <Sparkles className="h-2.5 w-2.5 text-iris-300" strokeWidth={2} />
        Estrutura gerada em 12s
      </div>
    </div>
  )
}

export function DesignStage() {
  return (
    <div className="relative flex h-full w-full items-center justify-center px-1">
      <div className="relative h-[86%] w-[92%] max-w-[500px]">
        <div className="absolute left-1/2 top-1/2 h-[78%] w-[92%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-clay-500/[0.09] blur-[70px]" />

        <div className="absolute left-[2%] top-[6%] w-[54%] -rotate-[5deg] overflow-hidden rounded-lg border border-black/10 shadow-2xl">
          <div className="aspect-[3/4] bg-[#EFE8D8] p-4">
            <p className="text-[6px] uppercase tracking-[0.24em] text-[#6E7869]">E-bookFlow</p>
            <p className="mt-7 font-display text-[22px] italic leading-[0.95] text-[#1E2A23]">
              Hábitos
              <br />
              de Luz
            </p>
            <span className="mt-4 block h-px w-8 bg-[#3F5D4A]/50" />
            <p className="mt-2 text-[6.5px] leading-relaxed text-[#6E7869]">
              Rituais mínimos para mudanças profundas.
            </p>
          </div>
        </div>

        <div className="absolute right-[3%] top-[13%] z-10 w-[58%] rotate-[3deg] overflow-hidden rounded-lg border border-black/10 bg-[#FBF7EF] shadow-2xl">
          <div className="aspect-[3/4] p-4">
            <div className="flex items-center justify-between text-[5.5px] uppercase tracking-[0.18em] text-[#8E4B32]">
              <span>Capítulo 02</span>
              <span>032</span>
            </div>
            <p className="mt-5 font-display text-[15px] leading-[1.05] text-[#211F1A]">
              Sistemas que respiram
            </p>
            <div className="mt-3 space-y-1.5">
              {[100, 92, 96, 88, 94, 72].map((width, index) => (
                <span
                  key={index}
                  className="block h-[2px] rounded-full bg-[#211F1A]/15"
                  style={{ width: `${width}%` }}
                />
              ))}
            </div>
            <p className="mt-3 font-display text-[28px] leading-none text-[#8E4B32]">S</p>
            <div className="-mt-4 space-y-1.5 pl-5">
              {[96, 90, 99, 84, 92, 62].map((width, index) => (
                <span
                  key={index}
                  className="block h-[2px] rounded-full bg-[#211F1A]/12"
                  style={{ width: `${width}%` }}
                />
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-[#211F1A]/10 pt-2 text-[5px] uppercase tracking-[0.16em] text-[#736C5E]">
              <span>Atlas</span>
              <span>E-bookFlow Press</span>
            </div>
          </div>
        </div>

        <div className="absolute bottom-[2%] left-1/2 z-20 flex w-[74%] -translate-x-1/2 items-center gap-2 rounded-xl border border-white/10 bg-night-750/90 p-2.5 shadow-2xl backdrop-blur-xl">
          {[
            { icon: Palette, label: 'Atlas' },
            { icon: Type, label: 'Serif' },
            { icon: Layers, label: 'Grid 4' },
          ].map(({ icon: Icon, label }, index) => (
            <div
              key={label}
              className={cn(
                'flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-[8px]',
                index === 0
                  ? 'bg-white/[0.08] text-mist-100'
                  : 'text-mist-500',
              )}
            >
              <Icon className="h-2.5 w-2.5" strokeWidth={1.8} />
              {label}
            </div>
          ))}
          <span className="h-4 w-px bg-white/10" />
          <div className="flex items-center gap-1 pr-1">
            {['#8E4B32', '#211F1A', '#EFE8D8'].map((color) => (
              <span
                key={color}
                className="h-3 w-3 rounded-full border border-white/20"
                style={{ background: color }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export function FinalStage() {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div className="absolute left-1/2 top-1/2 h-[64%] w-[64%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-iris-500/[0.13] blur-[80px]" />
      <div className="relative z-10 w-[40%] max-w-[190px] animate-float-slow">
        <BookMockup book={heroBook} />
      </div>

      <div className="absolute left-[3%] top-[12%] z-20 hidden w-[180px] rounded-xl border border-white/10 bg-night-750/90 p-3.5 shadow-2xl backdrop-blur-xl sm:block">
        <p className="flex items-center gap-1.5 text-[8px] font-semibold uppercase tracking-[0.16em] text-emerald-300/80">
          <span className="grid h-3.5 w-3.5 place-items-center rounded-full bg-emerald-400/15">
            <Check className="h-2 w-2" strokeWidth={3} />
          </span>
          Ebook finalizado
        </p>
        <p className="mt-2.5 font-grotesk text-[11px] font-semibold text-mist-100">
          O Atlas das Ideias
        </p>
        <p className="mt-0.5 text-[8.5px] text-mist-500">168 páginas · 5 capítulos</p>
        <div className="mt-3 h-[3px] overflow-hidden rounded-full bg-white/[0.08]">
          <div className="h-full w-full rounded-full bg-gradient-to-r from-emerald-400/80 to-iris-400" />
        </div>
      </div>

      <div className="absolute bottom-[8%] right-[2%] z-20 w-[190px] rounded-xl border border-white/10 bg-night-750/90 p-3.5 shadow-2xl backdrop-blur-xl">
        <p className="flex items-center gap-1.5 text-[8px] font-semibold uppercase tracking-[0.16em] text-mist-500">
          <FileDown className="h-2.5 w-2.5 text-clay-300" strokeWidth={2} />
          Exportar
        </p>
        <div className="mt-2.5 space-y-1.5">
          <div className="flex items-center justify-between rounded-lg border border-white/[0.07] bg-white/[0.03] px-2 py-1.5 text-[8.5px] text-mist-300">
            <span className="flex items-center gap-1.5">
              <FileText className="h-2.5 w-2.5" strokeWidth={1.8} />
              PDF para leitura
            </span>
            <Check className="h-2.5 w-2.5 text-emerald-400/80" strokeWidth={2.4} />
          </div>
          <div className="flex items-center justify-between rounded-lg border border-white/[0.07] bg-white/[0.03] px-2 py-1.5 text-[8.5px] text-mist-300">
            <span className="flex items-center gap-1.5">
              <FileText className="h-2.5 w-2.5" strokeWidth={1.8} />
              EPUB para e-readers
            </span>
            <Check className="h-2.5 w-2.5 text-emerald-400/80" strokeWidth={2.4} />
          </div>
        </div>
        <span className="mt-2.5 flex h-7 items-center justify-center rounded-lg bg-mist-100 text-[9px] font-semibold text-night-950">
          Baixar ebook
        </span>
      </div>
    </div>
  )
}
