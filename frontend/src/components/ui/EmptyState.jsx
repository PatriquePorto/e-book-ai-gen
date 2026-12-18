export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  tone = 'neutral',
  className = '',
}) {
  const iconTone =
    tone === 'sage'
      ? 'bg-sage-100 text-sage-800'
      : tone === 'lavender'
        ? 'bg-lavender-100 text-lavender-700'
        : 'bg-primary-100 text-primary-700'

  return (
    <section
      className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-line-strong bg-white/70 px-6 py-14 text-center ${className}`}
    >
      {Icon ? (
        <span
          className={`grid h-12 w-12 place-items-center rounded-2xl ${iconTone}`}
        >
          <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
        </span>
      ) : null}
      <h2 className="mt-4 font-heading text-[19px] font-bold tracking-[-0.02em] text-ink-950">
        {title}
      </h2>
      {description ? (
        <p className="mt-1.5 max-w-[380px] text-[13px] leading-relaxed text-ink-500">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </section>
  )
}
