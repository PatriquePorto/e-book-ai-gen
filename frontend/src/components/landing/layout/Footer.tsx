import { useEffect, useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ArrowUp, Check, X } from 'lucide-react'
import Logo from '../../ui/Logo'
import Container from '../layout/Container'
import { EASE_OUT } from '../animations/motionVariants'

interface DialogContent {
  title: string
  eyebrow: string
  paragraphs: string[]
}

const dialogs: Record<string, DialogContent> = {
  blog: {
    eyebrow: 'Blog',
    title: 'O blog está sendo escrito.',
    paragraphs: [
      'Em breve, este espaço vai reunir ensaios sobre escrita, design editorial, processos criativos e o uso consciente da inteligência artificial na publicação.',
      'Enquanto isso, você já pode explorar o estúdio e começar o seu próprio livro.',
    ],
  },
  documentacao: {
    eyebrow: 'Documentação',
    title: 'A documentação completa está a caminho.',
    paragraphs: [
      'Estamos preparando guias detalhados sobre estrutura, escrita com IA, templates, capas e exportação.',
      'Esta landing page é uma demonstração de produto. Os fluxos exibidos funcionam localmente, com dados de exemplo.',
    ],
  },
  privacidade: {
    eyebrow: 'Legal',
    title: 'Política de privacidade.',
    paragraphs: [
      'Esta é uma versão de demonstração da política de privacidade do E-bookFlow. Em um lançamento real, este documento descreveria quais dados são coletados, como são armazenados, por quanto tempo e com quem podem ser compartilhados.',
      'O princípio do estúdio é simples: seus manuscritos, rascunhos e projetos são privados por padrão e não são reutilizados para treinar modelos de terceiros sem consentimento explícito.',
      'Para dúvidas sobre dados e privacidade, escreva para privacidade@ebookflow.app.',
    ],
  },
  termos: {
    eyebrow: 'Legal',
    title: 'Termos de uso.',
    paragraphs: [
      'Esta é uma versão de demonstração dos termos de uso do E-bookFlow. Em um lançamento real, este documento descreveria as condições de acesso, os limites dos planos, as responsabilidades de cada parte e as regras de uso aceitável.',
      'Você mantém os direitos sobre o conteúdo que cria. O E-bookFlow não reivindica autoria sobre os seus ebooks.',
      'Ao utilizar a demonstração, você concorda que se trata de uma experiência fictícia de produto, sem cobranças ou compromissos comerciais.',
    ],
  },
}

const columns = [
  {
    title: 'Produto',
    links: [
      { label: 'Recursos', href: '#recursos' },
      { label: 'Templates', href: '#templates' },
      { label: 'Editor', href: '#demo' },
      { label: 'Preços', href: '#precos' },
    ],
  },
  {
    title: 'Empresa',
    links: [
      { label: 'Sobre', href: '#sobre' },
      { label: 'Blog', dialog: 'blog' },
      { label: 'Contato', href: 'mailto:ola@ebookflow.app' },
    ],
  },
  {
    title: 'Recursos',
    links: [
      { label: 'Ajuda', href: '#faq' },
      { label: 'Documentação', dialog: 'documentacao' },
      { label: 'Tutoriais', href: '#como-funciona' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacidade', dialog: 'privacidade' },
      { label: 'Termos de uso', dialog: 'termos' },
    ],
  },
] as const

function FooterDialog({
  content,
  onClose,
}: {
  content: DialogContent
  onClose: () => void
}) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
        return
      }

      if (event.key !== 'Tab') return
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      )
      if (!focusable || focusable.length === 0) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement

      if (event.shiftKey && active === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && active === last) {
        event.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [onClose])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[70] flex items-end justify-center bg-night-950/70 p-4 backdrop-blur-md sm:items-center"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="footer-dialog-title"
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.98 }}
        transition={{ duration: 0.35, ease: EASE_OUT }}
        className="relative w-full max-w-[520px] overflow-hidden rounded-2xl border border-white/12 bg-night-800 p-6 shadow-[0_50px_120px_-40px_rgba(0,0,0,1)] sm:p-8"
      >
        <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-iris-500/[0.12] blur-3xl" />
        <div className="relative">
          <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-iris-300/80">
            {content.eyebrow}
          </p>
          <h2
            id="footer-dialog-title"
            className="mt-2 font-grotesk text-[24px] font-medium tracking-[-0.04em] text-mist-50"
          >
            {content.title}
          </h2>
          <div className="mt-4 space-y-3 text-[12.5px] leading-[1.75] text-mist-400">
            {content.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-mist-100 px-5 text-[12px] font-semibold text-night-950 transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400 focus-visible:ring-offset-2 focus-visible:ring-offset-night-800"
          >
            Entendi
          </button>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-mist-400 transition-colors hover:text-mist-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400"
        >
          <X className="h-4 w-4" strokeWidth={1.8} />
        </button>
      </motion.div>
    </motion.div>
  )
}

const currentYear = new Date().getFullYear()

export default function Footer() {
  const [dialog, setDialog] = useState<DialogContent | null>(null)
  const [email, setEmail] = useState('')
  const [newsletterState, setNewsletterState] = useState<'idle' | 'error' | 'success'>('idle')
  const restoreFocus = useRef<HTMLElement | null>(null)

  const openDialog = (key: string, trigger: HTMLElement) => {
    restoreFocus.current = trigger
    setDialog(dialogs[key] ?? null)
  }

  const closeDialog = () => {
    setDialog(null)
    restoreFocus.current?.focus()
  }

  const handleNewsletter = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())
    if (!valid) {
      setNewsletterState('error')
      return
    }
    setNewsletterState('success')
    setEmail('')
  }

  return (
    <footer className="relative overflow-hidden border-t border-white/[0.06] bg-night-950 pt-16 sm:pt-20">
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 h-[400px] w-[700px] -translate-x-1/2 rounded-full bg-iris-500/[0.045] blur-[140px]" />
      <Container className="relative">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_1.5fr] lg:gap-20">
          <div>
            <Logo inverted />
            <p className="mt-5 max-w-[300px] text-[13px] leading-[1.7] text-mist-500">
              O estúdio editorial que transforma ideias em livros digitais com
              inteligência artificial, design e autoria preservada.
            </p>

            <div className="mt-8 max-w-[340px]">
              <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-mist-500">
                Uma carta por mês
              </p>
              <p className="mt-1.5 text-[11.5px] leading-[1.6] text-mist-600">
                Ideias sobre escrita, design editorial e criação com IA. Sem ruído.
              </p>
              <form onSubmit={handleNewsletter} noValidate className="mt-3">
                <label htmlFor="newsletter-email" className="sr-only">
                  Seu melhor e-mail
                </label>
                <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1 transition-colors focus-within:border-iris-400/40">
                  <input
                    id="newsletter-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value)
                      setNewsletterState('idle')
                    }}
                    placeholder="você@exemplo.com"
                    aria-invalid={newsletterState === 'error'}
                    aria-describedby="newsletter-feedback"
                    className="h-11 min-w-0 flex-1 bg-transparent px-3 text-[16px] text-mist-200 outline-none placeholder:text-mist-600 sm:h-9 sm:text-[12px]"
                  />
                  <button
                    type="submit"
                    aria-label="Inscrever-se na newsletter"
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-mist-100 text-night-950 transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400 focus-visible:ring-offset-2 focus-visible:ring-offset-night-950"
                  >
                    {newsletterState === 'success' ? (
                      <Check className="h-3.5 w-3.5" strokeWidth={2.6} />
                    ) : (
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                    )}
                  </button>
                </div>
                <p
                  id="newsletter-feedback"
                  aria-live="polite"
                  className={`mt-2 min-h-[16px] text-[10px] ${
                    newsletterState === 'error'
                      ? 'text-ember'
                      : newsletterState === 'success'
                        ? 'text-emerald-300/80'
                        : 'text-mist-600'
                  }`}
                >
                  {newsletterState === 'error'
                    ? 'Digite um e-mail válido para continuar.'
                    : newsletterState === 'success'
                      ? 'Tudo certo. Você está na lista.'
                      : 'Sem spam. Cancele quando quiser.'}
                </p>
              </form>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {columns.map((column) => (
              <div key={column.title}>
                <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-mist-600">
                  {column.title}
                </p>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      {'dialog' in link ? (
                        <button
                          type="button"
                          onClick={(event) => openDialog(link.dialog, event.currentTarget)}
                          className="rounded-sm text-left text-[12px] text-mist-400 transition-colors hover:text-mist-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400"
                        >
                          {link.label}
                        </button>
                      ) : (
                        <a
                          href={link.href}
                          className="rounded-sm text-[12px] text-mist-400 transition-colors hover:text-mist-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400"
                        >
                          {link.label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-6 border-t border-white/[0.06] py-6 text-[10px] text-mist-600 sm:flex-row sm:items-center sm:justify-between">
          <p>© {currentYear} E-bookFlow. Todos os direitos reservados.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a
              href="https://www.instagram.com"
              target="_blank"
              rel="noreferrer"
              className="rounded-sm transition-colors hover:text-mist-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400"
            >
              Instagram
            </a>
            <a
              href="https://www.linkedin.com"
              target="_blank"
              rel="noreferrer"
              className="rounded-sm transition-colors hover:text-mist-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400"
            >
              LinkedIn
            </a>
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              className="rounded-sm transition-colors hover:text-mist-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400"
            >
              X
            </a>
            <a
              href="https://www.youtube.com"
              target="_blank"
              rel="noreferrer"
              className="rounded-sm transition-colors hover:text-mist-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400"
            >
              YouTube
            </a>
          </div>
          <a
            href="#produto"
            className="group inline-flex items-center gap-2 self-start text-[10px] transition-colors hover:text-mist-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400 sm:self-auto"
          >
            Voltar ao topo
            <span className="grid h-6 w-6 place-items-center rounded-full border border-white/10 transition-colors group-hover:border-white/25">
              <ArrowUp className="h-3 w-3" strokeWidth={1.8} />
            </span>
          </a>
        </div>

        <div aria-hidden="true" className="pointer-events-none select-none overflow-hidden pb-2">
          <p className="whitespace-nowrap font-grotesk text-[clamp(3.5rem,15vw,12rem)] font-semibold leading-[0.8] tracking-[-0.07em] text-white/[0.035]">
            E-bookFlow
          </p>
        </div>
      </Container>

      <AnimatePresence>
        {dialog ? <FooterDialog content={dialog} onClose={closeDialog} /> : null}
      </AnimatePresence>
    </footer>
  )
}
