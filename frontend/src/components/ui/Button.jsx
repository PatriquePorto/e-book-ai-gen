import { Loader2 } from 'lucide-react'

export default function Button({
  children,
  loading = false,
  loadingText = 'Please wait…',
  className = '',
  disabled = false,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`group relative inline-flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-pine-800 px-5 text-[14.5px] font-medium tracking-[-0.005em] text-paper-50 shadow-button transition-[background-color,transform,box-shadow] duration-200 ease-smooth hover:bg-pine-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/35 focus-visible:ring-offset-2 focus-visible:ring-offset-paper-50 active:scale-[0.985] disabled:pointer-events-none disabled:opacity-70 ${className}`}
      {...props}
    >
      <span
        aria-hidden={loading || undefined}
        className={`inline-flex items-center justify-center gap-2 transition-opacity duration-200 ${
          loading ? 'opacity-0' : 'opacity-100'
        }`}
      >
        {children}
      </span>
      {loading ? (
        <span className="absolute inset-0 flex items-center justify-center gap-2 text-[14.5px]">
          <Loader2
            size={16}
            strokeWidth={2}
            aria-hidden="true"
            className="animate-spin"
          />
          {loadingText}
        </span>
      ) : null}
    </button>
  )
}
