import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import {
  AlertCircle,
  ArrowRight,
  Info,
  LibraryBig,
  Plus,
  RefreshCw,
} from 'lucide-react'
import { toast } from 'sonner'
import EbookCard from '../components/ebook/EbookCard'
import EbookPreviewDialog from '../components/ebook/EbookPreviewDialog'
import useDocumentTitle from '../hooks/useDocumentTitle'
import { deleteEbook, getEbook, listEbooks } from '../lib/libraryStore'

function LibrarySkeleton() {
  return (
    <section className="mt-8" aria-busy="true" aria-live="polite">
      <span className="sr-only">Carregando sua biblioteca…</span>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft motion-safe:animate-pulse"
          >
            <div className="h-[188px] bg-paper-100" />
            <div className="space-y-3 p-4">
              <div className="h-4 w-3/4 rounded bg-paper-200" />
              <div className="h-3 w-1/3 rounded bg-paper-200" />
              <div className="h-8 w-full rounded bg-paper-100" />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function LibraryError({ message, onRetry }) {
  return (
    <section className="auth-reveal mt-8 overflow-hidden rounded-2xl border border-line bg-white px-6 py-14 text-center shadow-soft sm:py-16">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-danger/10 text-danger">
        <AlertCircle size={22} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <h2 className="mt-4 font-display text-[26px] tracking-[-0.01em] text-ink-900">
        Não foi possível carregar sua biblioteca.
      </h2>
      <p className="mx-auto mt-2 max-w-[380px] text-[13px] leading-relaxed text-ink-500">
        {message}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-6 inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-white px-4 text-[12.5px] font-medium text-ink-700 shadow-input transition-colors duration-150 ease-smooth hover:border-line-strong hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/70"
      >
        <RefreshCw size={14} strokeWidth={2} aria-hidden="true" />
        Tentar novamente
      </button>
    </section>
  )
}

function EmptyLibrary() {
  return (
    <section
      className="auth-reveal mt-8 overflow-hidden rounded-2xl border border-dashed border-line-strong bg-white/60 px-6 py-16 text-center sm:py-20"
      style={{ animationDelay: '60ms' }}
    >
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-white text-ink-500 shadow-input ring-1 ring-line">
        <LibraryBig size={24} strokeWidth={1.6} aria-hidden="true" />
      </span>
      <h2 className="mt-5 font-display text-[28px] tracking-[-0.01em] text-ink-900">
        Sua estante está vazia.
      </h2>
      <p className="mx-auto mt-2 max-w-[360px] text-[13px] leading-relaxed text-ink-500">
        Nenhum e-book por aqui ainda. Comece com um briefing e gere o primeiro
        e-book do seu estúdio.
      </p>
      <Link
        to="/generate"
        className="group mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-pine-800 px-4 text-[13px] font-medium text-paper-50 shadow-button transition-[background-color,transform] duration-200 ease-smooth hover:bg-pine-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/70 focus-visible:ring-offset-2 focus-visible:ring-offset-paper-50 active:scale-[0.985]"
      >
        Criar meu primeiro e-book
        <ArrowRight
          size={15}
          strokeWidth={2}
          aria-hidden="true"
          className="transition-transform duration-200 ease-smooth group-hover:translate-x-0.5"
        />
      </Link>
    </section>
  )
}

export default function MyEbooks() {
  useDocumentTitle('Meus e-books · E-bookFlow')

  const location = useLocation()
  const reduceMotion = useReducedMotion()
  const openId = location.state?.openId
  const initialPreview = location.state?.ebook || null

  const [ebooks, setEbooks] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [preview, setPreview] = useState(initialPreview)
  const [openingId, setOpeningId] = useState(null)

  useEffect(() => {
    let active = true

    listEbooks()
      .then((items) => {
        if (!active) return
        setEbooks(items)
        setStatus('ready')
      })
      .catch((caught) => {
        if (!active) return
        setError(
          caught instanceof Error
            ? caught.message
            : 'Tente novamente em alguns instantes.',
        )
        setStatus('error')
      })

    return () => {
      active = false
    }
  }, [reloadKey])

  useEffect(() => {
    if (!openId || initialPreview) return undefined

    let active = true
    const toastId = toast.loading('Abrindo e-book…')

    getEbook(openId)
      .then((ebook) => {
        if (active) setPreview(ebook)
      })
      .catch((caught) => {
        if (active) {
          toast.error('Não foi possível abrir o e-book', {
            description: caught instanceof Error ? caught.message : undefined,
          })
        }
      })
      .finally(() => toast.dismiss(toastId))

    return () => {
      active = false
    }
  }, [openId, initialPreview])

  const handleRetry = () => {
    setStatus('loading')
    setError('')
    setReloadKey((key) => key + 1)
  }

  const handleOpen = async (ebook) => {
    if (openingId) return
    if (ebook.html) {
      setPreview(ebook)
      return
    }

    setOpeningId(ebook.id)
    const toastId = toast.loading('Abrindo e-book…')

    try {
      setPreview(await getEbook(ebook.id))
    } catch (caught) {
      toast.error('Não foi possível abrir o e-book', {
        description: caught instanceof Error ? caught.message : undefined,
      })
    } finally {
      toast.dismiss(toastId)
      setOpeningId(null)
    }
  }

  const handleDelete = async (ebook) => {
    const previous = ebooks

    setEbooks((current) => current.filter((item) => item.id !== ebook.id))
    if (preview?.id === ebook.id) setPreview(null)

    try {
      await deleteEbook(ebook.id)
      toast.success('E-book excluído.', { description: ebook.title })
    } catch (caught) {
      setEbooks(previous)
      toast.error('Não foi possível excluir o e-book', {
        description: caught instanceof Error ? caught.message : undefined,
      })
    }
  }

  return (
    <div>
      <header className="auth-reveal flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-ink-400">
            Biblioteca
          </p>
          <h1 className="mt-2 font-display text-[40px] leading-[1.02] tracking-[-0.015em] text-ink-900 sm:text-[46px]">
            Meus e-books
          </h1>
          <p className="mt-2 max-w-[460px] text-[14px] leading-relaxed text-ink-500">
            {status === 'loading'
              ? 'Carregando sua biblioteca…'
              : status === 'error'
                ? 'Não foi possível carregar sua biblioteca.'
                : ebooks.length === 0
                  ? 'Sua biblioteca começa com o primeiro briefing.'
                  : `${ebooks.length} ${
                      ebooks.length === 1 ? 'e-book' : 'e-books'
                    } na sua biblioteca.`}
          </p>
        </div>

        <Link
          to="/generate"
          className="group inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-pine-800 px-4 text-[13px] font-medium text-paper-50 shadow-button transition-[background-color,transform] duration-200 ease-smooth hover:bg-pine-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/70 focus-visible:ring-offset-2 focus-visible:ring-offset-paper-50 active:scale-[0.985]"
        >
          Novo e-book
          <Plus
            size={15}
            strokeWidth={2}
            aria-hidden="true"
            className="transition-transform duration-200 ease-smooth group-hover:rotate-90"
          />
        </Link>
      </header>

      {status === 'loading' ? (
        <LibrarySkeleton />
      ) : status === 'error' ? (
        <LibraryError message={error} onRetry={handleRetry} />
      ) : ebooks.length === 0 ? (
        <EmptyLibrary />
      ) : (
        <section
          className="auth-reveal mt-8"
          style={{ animationDelay: '60ms' }}
          aria-label="Seus e-books"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {ebooks.map((ebook, index) => (
              <motion.div
                key={ebook.id}
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.3,
                  delay: reduceMotion ? 0 : Math.min(index * 0.05, 0.25),
                  ease: [0.23, 1, 0.32, 1],
                }}
              >
                <EbookCard
                  ebook={ebook}
                  onOpen={handleOpen}
                  onDelete={handleDelete}
                />
              </motion.div>
            ))}
          </div>

          <p className="mt-5 flex items-start gap-2 text-[11px] leading-relaxed text-ink-400">
            <Info size={13} strokeWidth={1.9} className="mt-0.5 shrink-0" />
            Seus e-books ficam salvos na sua conta. Abra a prévia para ler ou
            baixar o HTML — o arquivo também pode ser impresso em PDF.
          </p>
        </section>
      )}

      <EbookPreviewDialog ebook={preview} onClose={() => setPreview(null)} />
    </div>
  )
}
