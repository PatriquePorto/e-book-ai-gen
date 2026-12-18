const BASE =
  'inline-flex items-center justify-center gap-2 rounded-xl font-medium tracking-[-0.005em] transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:pointer-events-none disabled:opacity-55 active:scale-[0.985]'

const VARIANTS = {
  primary: 'bg-primary-500 text-white shadow-button hover:bg-primary-600',
  secondary:
    'border border-line bg-white text-ink-800 shadow-input hover:border-line-strong hover:bg-canvas hover:text-ink-900',
  ghost: 'text-ink-600 hover:bg-primary-50 hover:text-ink-900',
  soft: 'bg-primary-100 text-primary-700 hover:bg-primary-200/70',
  danger:
    'border border-danger/25 bg-white text-danger hover:border-danger/40 hover:bg-danger/5',
  'danger-solid': 'bg-danger text-white hover:bg-[#b2414a]',
}

const SIZES = {
  sm: 'h-8 rounded-lg px-3 text-[12px]',
  md: 'h-10 px-4 text-[13px]',
  lg: 'h-12 px-5 text-[14px]',
}

export function buttonClass({
  variant = 'primary',
  size = 'md',
  className = '',
} = {}) {
  return [
    BASE,
    VARIANTS[variant] || VARIANTS.primary,
    SIZES[size] || SIZES.md,
    className,
  ]
    .filter(Boolean)
    .join(' ')
}
