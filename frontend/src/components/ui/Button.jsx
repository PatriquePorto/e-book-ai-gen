import { Loader2 } from 'lucide-react'
import { buttonClass } from './buttonStyles'

export default function Button({
  children,
  loading = false,
  loadingText = 'Aguarde…',
  className = '',
  disabled = false,
  type = 'button',
  variant = 'primary',
  size = 'lg',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClass({
        variant,
        size,
        className: `relative w-full overflow-hidden ${className}`,
      })}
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
        <span className="absolute inset-0 flex items-center justify-center gap-2 text-[14px]">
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
