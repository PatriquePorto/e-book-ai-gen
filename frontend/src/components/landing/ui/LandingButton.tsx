import type { ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '../../../lib/cn'

type ButtonVariant = 'primary' | 'secondary' | 'ghost'
type ButtonSize = 'sm' | 'md' | 'lg'

interface LandingButtonProps {
  children: ReactNode
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
  to?: string
  href?: string
  onClick?: () => void
  type?: 'button' | 'submit'
  disabled?: boolean
  arrow?: boolean
  icon?: ReactNode
  ariaLabel?: string
}

const base =
  'group inline-flex select-none items-center justify-center gap-2 rounded-full font-medium tracking-[-0.01em] transition-[background-color,border-color,color,box-shadow,transform] duration-300 ease-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400 focus-visible:ring-offset-2 focus-visible:ring-offset-night-900 active:scale-[0.985] disabled:pointer-events-none disabled:opacity-55'

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-mist-100 text-night-950 shadow-[0_16px_50px_-18px_rgba(139,92,246,0.7)] hover:bg-white hover:shadow-[0_20px_60px_-18px_rgba(139,92,246,0.85)]',
  secondary:
    'border border-white/12 bg-white/[0.035] text-mist-100 backdrop-blur-md hover:border-white/22 hover:bg-white/[0.07]',
  ghost:
    'text-mist-300 hover:text-mist-50',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-[12.5px]',
  md: 'h-11 px-5 text-[13.5px]',
  lg: 'h-[52px] px-6 text-[14.5px]',
}

export default function LandingButton({
  children,
  variant = 'primary',
  size = 'md',
  className,
  to,
  href,
  onClick,
  type = 'button',
  disabled,
  arrow = false,
  icon,
  ariaLabel,
}: LandingButtonProps) {
  const content = (
    <>
      {icon}
      <span>{children}</span>
      {arrow ? (
        <ArrowUpRight
          aria-hidden="true"
          className="h-4 w-4 transition-transform duration-300 ease-smooth group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          strokeWidth={1.9}
        />
      ) : null}
    </>
  )

  const classes = cn(base, variants[variant], sizes[size], className)

  if (to) {
    return (
      <Link to={to} className={classes} aria-label={ariaLabel} onClick={onClick}>
        {content}
      </Link>
    )
  }

  if (href) {
    return (
      <a href={href} className={classes} aria-label={ariaLabel} onClick={onClick}>
        {content}
      </a>
    )
  }

  return (
    <button
      type={type}
      className={classes}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
    >
      {content}
    </button>
  )
}
