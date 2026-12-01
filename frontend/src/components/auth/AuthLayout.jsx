import AuthAside from './AuthAside'
import Logo from '../ui/Logo'

const currentYear = new Date().getFullYear()

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-[100dvh] bg-paper-50 lg:grid lg:grid-cols-[1.06fr_1fr]">
      <AuthAside />

      <main className="flex min-h-[100dvh] flex-col bg-paper-50">
        <header className="flex items-center justify-between px-5 pt-6 sm:px-8 lg:hidden">
          <Logo />
          <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-ink-400">
            AI e-book studio
          </span>
        </header>

        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8 sm:py-14 lg:px-12">
          <div className="w-full max-w-[400px]">{children}</div>
        </div>

        <footer className="hidden px-8 pb-6 lg:block">
          <p className="text-center text-[11px] tracking-[-0.005em] text-ink-400/80">
            © {currentYear} E-bookFlow. Crafted for writers.
          </p>
        </footer>
      </main>
    </div>
  )
}
