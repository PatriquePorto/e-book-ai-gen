import { useEffect, useRef, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Menu, Plus, Sparkles, X } from 'lucide-react'
import { toast } from 'sonner'
import AppSidebar from './AppSidebar'
import Logo from '../ui/Logo'
import { clearSession, getUser } from '../../lib/session'

function pageLabel(pathname) {
  if (pathname === '/dashboard') return 'Dashboard'
  if (pathname === '/generate') return 'Criar e-book'
  if (pathname === '/ebooks') return 'Biblioteca de projetos'
  if (/^\/ebooks\/[^/]+\/editor$/.test(pathname)) return 'Editor de capítulos'
  if (/^\/ebooks\/[^/]+\/export$/.test(pathname)) return 'Exportação'
  if (/^\/ebooks\/[^/]+$/.test(pathname)) return 'Visualização'
  if (pathname === '/templates') return 'Galeria de templates'
  if (pathname === '/settings') return 'Configurações'
  return 'Estúdio'
}

export default function AppLayout() {
  const [open, setOpen] = useState(false)
  const drawerRef = useRef(null)
  const location = useLocation()
  const navigate = useNavigate()
  const reduceMotion = useReducedMotion()
  const [user, setUser] = useState(() => getUser())

  useEffect(() => {
    const handleUserUpdate = () => setUser(getUser())
    window.addEventListener('ebookflow:user-updated', handleUserUpdate)
    return () =>
      window.removeEventListener('ebookflow:user-updated', handleUserUpdate)
  }, [])

  useEffect(() => {
    if (!open) return undefined

    const previouslyFocused = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        return
      }

      if (event.key !== 'Tab') return

      const focusable = drawerRef.current?.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )
      if (!focusable || focusable.length === 0) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    const handleResize = () => {
      if (window.innerWidth >= 1024) setOpen(false)
    }

    document.addEventListener('keydown', handleKeyDown)
    window.addEventListener('resize', handleResize)
    const frame = requestAnimationFrame(() => {
      drawerRef.current?.querySelector('button, a')?.focus()
    })

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('resize', handleResize)
      cancelAnimationFrame(frame)
      if (previouslyFocused instanceof HTMLElement) {
        previouslyFocused.focus()
      }
    }
  }, [open])

  const signOut = () => {
    clearSession()
    setOpen(false)
    toast.success('Sessão encerrada.', {
      description: 'Até a próxima página.',
    })
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-[100dvh] bg-canvas lg:grid lg:grid-cols-[244px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-[100dvh] flex-col overflow-y-auto border-r border-line bg-white px-4 py-6 lg:flex">
        <AppSidebar user={user} onSignOut={signOut} />
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-line/80 bg-canvas/90 px-4 backdrop-blur-md sm:px-8 lg:px-10">
          <div className="flex min-w-0 items-center gap-3">
            <div className="lg:hidden">
              <Logo to="/dashboard" />
            </div>
            <div className="hidden min-w-0 items-center gap-2.5 lg:flex">
              <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink-400">
                Estúdio
              </span>
              <span aria-hidden="true" className="text-ink-300">
                /
              </span>
              <span className="truncate text-[12.5px] font-medium text-ink-700">
                {pageLabel(location.pathname)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/generate"
              className="hidden h-9 items-center gap-1.5 rounded-xl bg-primary-500 px-3.5 text-[12.5px] font-medium text-white shadow-button transition-[background-color,transform] duration-200 ease-smooth hover:bg-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas active:scale-[0.985] sm:inline-flex"
            >
              <Plus size={14} strokeWidth={2.2} aria-hidden="true" />
              Novo e-book
            </Link>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Abrir menu"
              aria-expanded={open}
              aria-controls="mobile-navigation"
              className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-white text-ink-600 shadow-input transition-colors duration-150 ease-smooth hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60 lg:hidden"
            >
              <Menu size={18} strokeWidth={1.9} />
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1160px] px-5 pb-20 pt-7 sm:px-8 lg:px-10 lg:pb-16 lg:pt-9">
          <motion.div
            key={location.pathname}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.26,
              ease: [0.23, 1, 0.32, 1],
            }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            key="drawer-backdrop"
            className="fixed inset-0 z-40 bg-ink-950/35 backdrop-blur-[2px] lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
        ) : null}

        {open ? (
          <motion.aside
            key="drawer-panel"
            id="mobile-navigation"
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Menu de navegação"
            className="fixed inset-y-0 left-0 z-50 flex w-[282px] max-w-[86vw] flex-col overflow-y-auto border-r border-line bg-white px-4 py-6 shadow-soft lg:hidden"
            initial={{ x: reduceMotion ? 0 : '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: reduceMotion ? 0 : '-100%' }}
            transition={{
              duration: reduceMotion ? 0 : 0.26,
              ease: [0.23, 1, 0.32, 1],
            }}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fechar menu"
              className="absolute right-4 top-5 grid h-9 w-9 place-items-center rounded-lg text-ink-500 transition-colors duration-150 ease-smooth hover:bg-canvas hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60"
            >
              <X size={17} strokeWidth={1.9} />
            </button>

            <div className="mb-5 flex items-center gap-2 rounded-xl bg-primary-50 px-3 py-2.5 text-[11.5px] leading-snug text-primary-700">
              <Sparkles size={14} strokeWidth={1.9} aria-hidden="true" />
              Transforme uma ideia em e-book completo.
            </div>

            <AppSidebar
              user={user}
              onNavigate={() => setOpen(false)}
              onSignOut={signOut}
            />
          </motion.aside>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
