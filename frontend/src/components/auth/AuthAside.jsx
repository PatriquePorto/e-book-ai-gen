import { FileDown, ShieldCheck, Sparkles } from 'lucide-react'
import Logo from '../ui/Logo'

function Cover({ className = '', children }) {
  return (
    <div
      className={`relative aspect-[3/4.25] w-[116px] shrink-0 overflow-hidden rounded-[3px] shadow-cover xl:w-[126px] ${className}`}
    >
      <span className="absolute inset-y-0 left-0 w-[4px] bg-black/15" />
      <span className="absolute inset-y-0 left-[4px] w-px bg-white/10" />
      <span className="absolute inset-y-1.5 -right-px w-[3px] rounded-r-sm bg-paper-200/70" />
      <div className="absolute inset-0 bg-gradient-to-br from-white/[0.08] via-transparent to-black/[0.16]" />
      <div className="relative flex h-full flex-col justify-between px-3.5 py-4 text-center">
        {children}
      </div>
    </div>
  )
}

function BookStack() {
  return (
    <div className="relative mt-9 pt-9" aria-hidden="true">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-52 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-clay-400/10 blur-3xl" />

      <div className="relative flex items-center justify-center -space-x-4">
        <Cover className="-rotate-[7deg] translate-y-3 bg-[#EDE6D7]">
          <p className="text-[6.5px] font-semibold uppercase tracking-[0.28em] text-pine-900/80">
            Romance
          </p>
          <div>
            <span className="mx-auto mb-2 block h-px w-5 bg-pine-900/25" />
            <p className="font-display text-[21px] leading-[1.02] text-pine-950">
              As horas
              <br />
              silenciosas
            </p>
          </div>
          <p className="text-[6px] font-medium uppercase tracking-[0.24em] text-pine-900/80">
            Mara Voss
          </p>
        </Cover>

        <Cover className="z-10 -translate-y-1.5 bg-pine-800">
          <p className="text-[6px] font-semibold uppercase tracking-[0.26em] text-clay-300">
            Notas de campo
          </p>
          <div>
            <p className="font-display text-[21px] italic leading-[1.03] text-paper-50">
              Sobre fazer
              <br />
              coisas
            </p>
          </div>
          <div className="space-y-1.5">
            <span className="mx-auto block h-px w-6 bg-paper-100/25" />
            <p className="text-[6px] font-medium uppercase tracking-[0.22em] text-paper-100/80">
              E-bookFlow Press
            </p>
          </div>
        </Cover>

        <Cover className="rotate-[7deg] translate-y-3 bg-[#B97850]">
          <p className="text-[6.5px] font-semibold uppercase tracking-[0.24em] text-night-950">
            Um guia breve
          </p>
          <div>
            <p className="font-display text-[21px] leading-[1.02] text-paper-50">
              A arte de
              <br />
              notar
            </p>
          </div>
          <p className="text-[6px] font-medium uppercase tracking-[0.24em] text-night-950">
            Vol. 01
          </p>
        </Cover>
      </div>

      <div className="absolute right-0 top-0 z-20 flex items-center gap-1.5 rounded-full border border-white/10 bg-paper-50 px-3 py-1.5 text-[10.5px] font-medium tracking-[-0.005em] text-pine-900 shadow-soft motion-safe:animate-float-soft">
        <Sparkles size={11} strokeWidth={2} className="text-clay-500" />
        Capa gerada
      </div>
    </div>
  )
}

export default function AuthAside() {
  return (
    <aside className="relative hidden overflow-hidden bg-pine-950 lg:flex lg:min-h-[100dvh] lg:flex-col lg:justify-between lg:px-10 lg:py-9 xl:px-16 xl:py-12">
      <div className="pointer-events-none absolute inset-0 grain opacity-[0.06]" />
      <div className="pointer-events-none absolute -right-32 -top-32 h-[460px] w-[460px] rounded-full bg-clay-500/[0.09] blur-[110px]" />
      <div className="pointer-events-none absolute -bottom-40 -left-24 h-[420px] w-[420px] rounded-full bg-pine-600/20 blur-[120px]" />

      <div className="relative z-10 auth-reveal">
        <Logo inverted />
      </div>

      <div className="relative z-10 max-w-[440px]">
        <div className="auth-reveal" style={{ animationDelay: '60ms' }}>
          <p className="flex items-center gap-2.5 text-[10px] font-medium uppercase tracking-[0.2em] text-paper-100/75">
            <span className="h-px w-6 bg-clay-400/70" />
            Publicação com IA
          </p>
          <p className="auth-aside-heading mt-5 text-balance font-display text-[clamp(2.6rem,4.1vw,4rem)] leading-[0.98] tracking-[-0.015em] text-paper-50">
            De uma ideia a um{' '}
            <span className="italic text-clay-300">livro inteiro.</span>
          </p>
          <p className="mt-5 max-w-[390px] text-[14px] leading-[1.7] text-paper-100/75">
            Transforme uma única ideia em um ebook belamente desenhado.
            Gere, refine e exporte — tudo em um só espaço tranquilo.
          </p>
        </div>

        <div
          className="auth-reveal auth-aside-art"
          style={{ animationDelay: '140ms' }}
        >
          <BookStack />
        </div>
      </div>

      <div
        className="auth-reveal relative z-10 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-paper-100/70"
        style={{ animationDelay: '220ms' }}
      >
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck size={13} strokeWidth={1.7} />
          Privado por padrão
        </span>
        <span className="h-1 w-1 rounded-full bg-paper-100/20" />
        <span className="inline-flex items-center gap-1.5">
          <FileDown size={13} strokeWidth={1.7} />
          Exportação em PDF e EPUB
        </span>
      </div>
    </aside>
  )
}
