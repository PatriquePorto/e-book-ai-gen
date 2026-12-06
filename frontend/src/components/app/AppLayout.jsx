import { useEffect, useRef, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { toast } from 'sonner'
import AppSidebar from './AppSidebar'
import Logo from '../ui/Logo'
import { clearSession, getUser } from '../../lib/session'

export default function AppLayout() {
  const [openPath, setOpenPath] = useState(null)
  const drawerRef = useRef(null)
  const location = useLocation()
  const navigate = useNavigate()
  const reduceMotion = useReducedMotion()
  const user = getUser()
  const menuOpen = openPath === location.key

  useEffect(() => {
    if (!menuOpen) return undefined

    const previouslyFocused = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpenPath(null)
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
      if (window.innerWidth >= 1024) setOpenPath(null)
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
  }, [menuOpen])

  const signOut = () => {
    clearSession()
    setOpenPath(null)
    toast.success('Sessão encerrada.', {
      description: 'Até a próxima página.',
    })
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-[100dvh] bg-paper-50 lg:grid lg:grid-cols-[264px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-[100dvh] flex-col overflow-y-auto border-r border-line bg-paper-100/70 px-5 py-6 lg:flex">
        <AppSidebar user={user} onSignOut={signOut} />
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-line/80 bg-paper-50/90 px-4 py-3 backdrop-blur lg:hidden">
          <Logo to="/dashboard" />
          <button
            type="button"
            onClick={() => setOpenPath(location.key)}
            aria-label="Abrir menu"
            aria-expanded={menuOpen}
            className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-white text-ink-600 shadow-input transition-colors duration-150 ease-smooth hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/70"
          >
            <Menu size={18} strokeWidth={1.9} />
          </button>
        </header>

        <main className="mx-auto w-full max-w-[1040px] px-5 pb-20 pt-8 sm:px-8 lg:px-12 lg:pb-16 lg:pt-12">
          <Outlet />
        </main>
      </div>

      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            key="drawer-backdrop"
            className="fixed inset-0 z-40 bg-ink-950/40 backdrop-blur-[2px] lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            onClick={() => setOpenPath(null)}
            aria-hidden="true"
          />
        ) : null}

        {menuOpen ? (
          <motion.aside
            key="drawer-panel"
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Menu de navegação"
            className="fixed inset-y-0 left-0 z-50 flex w-[282px] max-w-[86vw] flex-col overflow-y-auto border-r border-line bg-paper-50 px-5 py-6 shadow-soft lg:hidden"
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
              onClick={() => setOpenPath(null)}
              aria-label="Fechar menu"
              className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-lg text-ink-500 transition-colors duration-150 ease-smooth hover:bg-paper-100 hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/70"
            >
              <X size={17} strokeWidth={1.9} />
            </button>

            <AppSidebar
              user={user}
              onNavigate={() => setOpenPath(null)}
              onSignOut={signOut}
            />
          </motion.aside>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
