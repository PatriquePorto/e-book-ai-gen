import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import Logo from '../components/ui/Logo'

export default function NoPage() {
  useEffect(() => {
    document.title = 'Page not found · E-bookFlow'
  }, [])

  return (
    <main className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-paper-50 px-6 py-16 text-center">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-pine-100/60 blur-3xl" />

      <div className="auth-reveal relative">
        <Logo className="justify-center" />

        <p className="mt-10 font-display text-[80px] leading-none tracking-[-0.03em] text-ink-900">
          404
        </p>
        <h1 className="mt-3 font-display text-3xl tracking-[-0.01em] text-ink-900">
          This page is still unwritten.
        </h1>
        <p className="mx-auto mt-3 max-w-[320px] text-[13.5px] leading-relaxed text-ink-500">
          The link may be broken, or the page has moved somewhere else in the
          story.
        </p>

        <Link
          to="/login"
          className="mt-7 inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-white px-4 text-[13.5px] font-medium text-ink-800 shadow-input transition-[border-color,transform] duration-200 ease-smooth hover:border-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/25 active:scale-[0.98]"
        >
          <ArrowLeft size={15} strokeWidth={1.9} />
          Back to sign in
        </Link>
      </div>
    </main>
  )
}
