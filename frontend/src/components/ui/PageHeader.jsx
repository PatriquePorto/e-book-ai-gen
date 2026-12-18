export default function PageHeader({
  title,
  description,
  actions,
  meta,
  className = '',
}) {
  return (
    <header
      className={`flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between ${className}`}
    >
      <div className="min-w-0">
        {meta ? (
          <div className="mb-2 flex flex-wrap items-center gap-2 text-[12px] text-ink-500">
            {meta}
          </div>
        ) : null}
        <h1 className="text-balance font-heading text-[28px] font-bold leading-[1.12] tracking-[-0.03em] text-ink-950 sm:text-[32px]">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 max-w-[580px] text-[13.5px] leading-relaxed text-ink-500">
            {description}
          </p>
        ) : null}
      </div>

      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      ) : null}
    </header>
  )
}
