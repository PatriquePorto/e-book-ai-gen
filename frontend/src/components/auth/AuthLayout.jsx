import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import AuthAside from './AuthAside'
import Logo from '../ui/Logo'

const currentYear = new Date().getFullYear()

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-[100dvh] bg-paper-50 lg:grid lg:grid-cols-[1.06fr_1fr]">
      <AuthAside />

      <main className="flex min-h-[100dvh] flex-col bg-paper-50">
        <header className="auth-header flex items-center justify-between gap-4 px-5 pt-6 sm:px-8 lg:px-12">
          <div className="lg:hidden">
            <Logo />
          </div>
          <span className="hidden text-[10px] font-medium uppercase tracking-[0.16em] text-ink-500 lg:inline">
            Estúdio de ebooks com IA
          </span>
          <Link
            to="/landing"
            className="group inline-flex items-center gap-1.5 rounded-full border border-line bg-white/70 px-3 py-1.5 text-[11.5px] font-medium text-ink-500 shadow-input transition-colors duration-150 ease-smooth hover:border-line-strong hover:text-ink-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/70 focus-visible:ring-offset-2 focus-visible:ring-offset-paper-50"
          >
            <ArrowLeft
              size={13}
              strokeWidth={1.9}
              aria-hidden="true"
              className="transition-transform duration-200 ease-smooth group-hover:-translate-x-0.5"
            />
            Voltar ao site
          </Link>
        </header>

        <div className="auth-content flex flex-1 items-center justify-center px-5 py-10 sm:px-8 sm:py-14 lg:px-12">
          <div className="w-full max-w-[400px]">{children}</div>
        </div>

        <footer className="auth-footer px-8 pb-6">
          <p className="text-center text-[11px] tracking-[-0.005em] text-ink-500">
            © {currentYear} E-bookFlow. Feito para quem escreve.
          </p>
        </footer>
      </main>
    </div>
  )
}
