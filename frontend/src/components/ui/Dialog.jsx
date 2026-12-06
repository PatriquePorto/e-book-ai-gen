import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'

export default function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  className = '',
  bodyClassName = '',
  size = 'default',
}) {
  const titleId = useId()
  const panelRef = useRef(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!open) return undefined

    const previouslyFocused = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onCloseRef.current()
        return
      }

      if (event.key !== 'Tab') return

      const focusable = panelRef.current?.querySelectorAll(FOCUSABLE)
      if (!focusable || focusable.length === 0) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (
        event.shiftKey &&
        (document.activeElement === first ||
          document.activeElement === panelRef.current)
      ) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    const frame = requestAnimationFrame(() => panelRef.current?.focus())

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      cancelAnimationFrame(frame)
      if (previouslyFocused instanceof HTMLElement) {
        previouslyFocused.focus()
      }
    }
  }, [open])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-6">
      <div
        className="absolute inset-0 bg-ink-950/45 backdrop-blur-[2px] motion-safe:animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`relative max-h-[92dvh] w-full overflow-y-auto rounded-t-[24px] border border-line bg-paper-50 shadow-soft outline-none motion-safe:animate-fade-in sm:rounded-[24px] ${
          size === 'wide' ? 'sm:max-w-[1120px]' : 'sm:max-w-[640px]'
        } ${className}`}
      >
        <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-line/80 bg-paper-50/95 px-5 py-4 backdrop-blur sm:px-6">
          <div className="min-w-0">
            <h2
              id={titleId}
              className="text-balance font-display text-[24px] leading-tight tracking-[-0.01em] text-ink-900"
            >
              {title}
            </h2>
            {description ? (
              <p className="mt-1 text-[12px] leading-relaxed text-ink-500">
                {description}
              </p>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-ink-400 transition-colors duration-150 ease-smooth hover:bg-paper-100 hover:text-ink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/70"
          >
            <X size={16} strokeWidth={1.9} />
          </button>
        </header>

        <div className={`px-5 py-5 sm:px-6 ${bodyClassName}`}>{children}</div>

        {footer ? (
          <footer className="sticky bottom-0 border-t border-line/80 bg-paper-50/95 px-5 py-4 backdrop-blur sm:px-6">
            {footer}
          </footer>
        ) : null}
      </div>
    </div>,
    document.body,
  )
}
