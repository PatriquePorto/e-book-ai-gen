import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Menu, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import Logo from '../../ui/Logo'
import { navLinks } from '../../../data/features'
import { useScrolled } from '../../../hooks/useLanding'
import { EASE_OUT } from '../animations/motionVariants'
import { cn } from '../../../lib/cn'
import Container from '../layout/Container'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const scrolled = useScrolled(10)

  useEffect(() => {
    if (!open) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }

    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  useEffect(() => {
    const closeOnDesktop = () => {
      if (window.innerWidth >= 1024) setOpen(false)
    }
    window.addEventListener('resize', closeOnDesktop)
    return () => window.removeEventListener('resize', closeOnDesktop)
  }, [])

  return (
    <motion.header
      initial={{ y: -18, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.1 }}
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500 ease-smooth',
        scrolled || open
          ? 'border-b border-white/[0.07] bg-night-900/72 backdrop-blur-xl'
          : 'border-b border-transparent bg-transparent',
      )}
    >
      <Container>
        <div className="flex h-[68px] items-center justify-between gap-6 sm:h-[72px]">
          <div className="flex items-center gap-4">
            <Logo inverted />
            <span className="hidden border-l border-white/10 pl-4 text-[9.5px] font-medium uppercase tracking-[0.22em] text-mist-500 xl:inline">
              Estúdio editorial com IA
            </span>
          </div>

          <nav aria-label="Navegação principal" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="group relative inline-flex h-9 items-center rounded-full px-3.5 text-[13px] font-medium text-mist-400 transition-colors duration-200 hover:text-mist-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400/70"
                  >
                    {link.label}
                    <span
                      aria-hidden="true"
                      className="absolute bottom-1.5 left-1/2 h-px w-0 -translate-x-1/2 bg-gradient-to-r from-transparent via-iris-300 to-transparent transition-all duration-300 ease-smooth group-hover:w-6"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            <Link
              to="/login"
              className="inline-flex h-9 items-center rounded-full px-3.5 text-[13px] font-medium text-mist-400 transition-colors duration-200 hover:text-mist-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400/70"
            >
              Entrar
            </Link>
            <Link
              to="/signup"
              className="group inline-flex h-9 items-center gap-2 rounded-full bg-mist-100 px-4 text-[12.5px] font-semibold text-night-950 shadow-[0_12px_36px_-16px_rgba(139,92,246,0.8)] transition-all duration-300 ease-smooth hover:bg-white hover:shadow-[0_16px_44px_-16px_rgba(139,92,246,0.95)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400 focus-visible:ring-offset-2 focus-visible:ring-offset-night-900 active:scale-[0.98]"
            >
              Criar meu ebook
              <ArrowRight
                aria-hidden="true"
                strokeWidth={2}
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
              />
            </Link>
          </div>

          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={open ? 'Fechar menu' : 'Abrir menu'}
            onClick={() => setOpen((current) => !current)}
            className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-mist-100 transition-colors hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400 lg:hidden"
          >
            <AnimatePresence mode="wait" initial={false}>
              {open ? (
                <motion.span
                  key="close"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <X className="h-5 w-5" strokeWidth={1.8} />
                </motion.span>
              ) : (
                <motion.span
                  key="menu"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Menu className="h-5 w-5" strokeWidth={1.8} />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </Container>

      <AnimatePresence>
        {open ? (
          <motion.div
            key="mobile-panel"
            id="mobile-navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.38, ease: EASE_OUT }}
            className="overflow-hidden border-t border-white/[0.06] bg-night-900/95 backdrop-blur-2xl lg:hidden"
          >
            <Container className="pb-7 pt-5">
              <nav aria-label="Navegação móvel">
                <ul className="flex flex-col">
                  {navLinks.map((link, index) => (
                    <motion.li
                      key={link.href}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.06 + index * 0.05, duration: 0.3 }}
                    >
                      <a
                        href={link.href}
                        onClick={() => setOpen(false)}
                        className="flex items-center justify-between border-b border-white/[0.06] py-3.5 text-[17px] font-medium tracking-[-0.02em] text-mist-200 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400"
                      >
                        {link.label}
                        <ArrowRight className="h-4 w-4 text-mist-500" strokeWidth={1.7} />
                      </a>
                    </motion.li>
                  ))}
                </ul>
              </nav>

              <div className="mt-6 grid gap-2.5">
                <Link
                  to="/signup"
                  onClick={() => setOpen(false)}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-mist-100 text-[14px] font-semibold text-night-950 transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400 focus-visible:ring-offset-2 focus-visible:ring-offset-night-900"
                >
                  Criar meu ebook
                  <ArrowRight className="h-4 w-4" strokeWidth={2} />
                </Link>
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="inline-flex h-12 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-[14px] font-medium text-mist-100 transition-colors hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400"
                >
                  Entrar na minha conta
                </Link>
              </div>

              <p className="mt-5 text-center text-[11px] tracking-[0.02em] text-mist-500">
                Sem começar do zero. Sem perder horas formatando.
              </p>
            </Container>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.header>
  )
}
