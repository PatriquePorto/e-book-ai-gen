const TONES = {
  neutral: 'border-line bg-canvas text-ink-600',
  primary: 'border-primary-200/70 bg-primary-100 text-primary-700',
  sage: 'border-sage-200/80 bg-sage-100 text-sage-800',
  lavender: 'border-lavender-200/80 bg-lavender-100 text-lavender-700',
  warning: 'border-warning/20 bg-warning/10 text-warning',
  danger: 'border-danger/20 bg-danger/10 text-danger',
}

export default function Badge({
  tone = 'neutral',
  icon: Icon,
  children,
  className = '',
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium leading-5 tracking-[-0.005em] ${
        TONES[tone] || TONES.neutral
      } ${className}`}
    >
      {Icon ? <Icon size={12} strokeWidth={2} aria-hidden="true" /> : null}
      {children}
    </span>
  )
}
