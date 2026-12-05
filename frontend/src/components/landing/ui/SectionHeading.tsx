import type { ReactNode } from 'react'
import { cn } from '../../../lib/cn'

interface SectionHeadingProps {
  eyebrow: string
  title: ReactNode
  description?: ReactNode
  align?: 'left' | 'center'
  className?: string
  titleClassName?: string
  descriptionClassName?: string
  action?: ReactNode
}

export function Eyebrow({
  children,
  className,
  dotClassName,
}: {
  children: ReactNode
  className?: string
  dotClassName?: string
}) {
  return (
    <p
      className={cn(
        'inline-flex items-center gap-2.5 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-mist-400',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn('h-1.5 w-1.5 rounded-full bg-iris-400 shadow-[0_0_10px_rgba(167,139,250,0.9)]', dotClassName)}
      />
      {children}
    </p>
  )
}

export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  className,
  titleClassName,
  descriptionClassName,
  action,
}: SectionHeadingProps) {
  const centered = align === 'center'

  return (
    <div
      className={cn(
        'flex flex-col gap-6',
        centered ? 'items-center text-center' : 'items-start',
        action ? 'lg:flex-row lg:items-end lg:justify-between' : '',
        className,
      )}
    >
      <div className={cn('max-w-[760px]', centered && 'mx-auto')}>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2
          className={cn(
            'mt-5 text-balance font-grotesk text-[clamp(2rem,4.4vw,3.65rem)] font-medium leading-[1.02] tracking-[-0.045em] text-mist-50',
            titleClassName,
          )}
        >
          {title}
        </h2>
        {description ? (
          <p
            className={cn(
              'mt-5 max-w-[620px] text-pretty text-[15px] leading-[1.7] text-mist-400 sm:text-[16px]',
              centered && 'mx-auto',
              descriptionClassName,
            )}
          >
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}
