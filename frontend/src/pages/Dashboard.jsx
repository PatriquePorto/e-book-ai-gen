import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ArrowRight, LogOut, Sparkles } from 'lucide-react'
import Logo from '../components/ui/Logo'
import useDocumentTitle from '../hooks/useDocumentTitle'

export default function Dashboard() {
  const navigate = useNavigate()

  useDocumentTitle('Seu estúdio · E-bookFlow')

  const token = localStorage.getItem('token')

  if (!token) {
    return <Navigate to="/login" replace />
  }

  const signOut = () => {
    localStorage.removeItem('token')
    navigate('/login', { replace: true })
  }

  return (
    <main className="min-h-[100dvh] bg-paper-50">
      <header className="mx-auto flex w-full max-w-[1120px] items-center justify-between gap-4 px-5 py-6 sm:px-8">
        <Logo />
        <button
          type="button"
          onClick={signOut}
          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-line bg-white/70 px-3.5 text-[12.5px] font-medium text-ink-600 shadow-input transition-colors duration-150 ease-smooth hover:border-line-strong hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/70 focus-visible:ring-offset-2 focus-visible:ring-offset-paper-50"
        >
          <LogOut size={14} strokeWidth={1.9} aria-hidden="true" />
          Sair
        </button>
      </header>

      <section className="auth-reveal mx-auto flex max-w-[520px] flex-col items-center px-6 pb-24 pt-16 text-center sm:pt-24">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-pine-50 text-pine-700 ring-1 ring-pine-200/70">
          <Sparkles size={26} strokeWidth={1.7} aria-hidden="true" />
        </span>

        <h1 className="mt-6 text-balance font-display text-[40px] leading-[1.02] tracking-[-0.015em] text-ink-900 sm:text-[44px]">
          Seu estúdio está pronto.
        </h1>
        <p className="mt-3 max-w-[380px] text-[14px] leading-relaxed text-ink-500">
          A autenticação está conectada de ponta a ponta. O editor de ebooks
          entra aqui no próximo passo do produto.
        </p>

        <Link
          to="/landing"
          className="group mt-7 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-pine-800 px-5 text-[14.5px] font-medium tracking-[-0.005em] text-paper-50 shadow-button transition-[background-color,transform] duration-200 ease-smooth hover:bg-pine-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/70 focus-visible:ring-offset-2 focus-visible:ring-offset-paper-50 active:scale-[0.985]"
        >
          Conhecer o produto
          <ArrowRight
            size={16}
            strokeWidth={2}
            aria-hidden="true"
            className="transition-transform duration-200 ease-smooth group-hover:translate-x-0.5"
          />
        </Link>
      </section>
    </main>
  )
}
