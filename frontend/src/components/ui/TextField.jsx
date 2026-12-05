import { forwardRef } from 'react'
import { AlertCircle } from 'lucide-react'

const INPUT_BASE =
  'h-12 w-full rounded-xl border bg-white px-3.5 text-[16px] text-ink-900 shadow-input outline-none transition-[border-color,box-shadow,background-color] duration-200 ease-smooth placeholder:text-ink-500 disabled:cursor-not-allowed disabled:bg-paper-100 disabled:text-ink-500'

const TONE_ERROR =
  'border-danger/40 hover:border-danger/50 focus:border-danger focus:ring-4 focus:ring-danger/[0.12]'

const TONE_DEFAULT =
  'border-line hover:border-line-strong focus:border-pine-700 focus:ring-4 focus:ring-pine-800/[0.12]'

function describedBy(id, { error, notice, hint }) {
  if (error) return `${id}-error`
  if (notice) return `${id}-notice`
  if (hint) return `${id}-hint`
  return undefined
}

function FieldMessage({ id, error, notice, hint }) {
  if (error) {
    return (
      <p
        key={error}
        id={`${id}-error`}
        role="alert"
        className="flex items-start gap-1.5 text-danger motion-safe:animate-fade-in"
      >
        <AlertCircle size={13} strokeWidth={1.9} className="mt-[2px] shrink-0" />
        <span>{error}</span>
      </p>
    )
  }

  if (notice) {
    return (
      <p id={`${id}-notice`} className="text-clay-600">
        {notice}
      </p>
    )
  }

  if (hint) {
    return (
      <div id={`${id}-hint`} className="text-ink-500">
        {hint}
      </div>
    )
  }

  return null
}

const TextField = forwardRef(function TextField(
  {
    id,
    label,
    labelAction,
    error,
    notice,
    hint,
    trailing,
    className = '',
    inputClassName = '',
    ...props
  },
  ref,
) {
  const inputClass = [
    INPUT_BASE,
    trailing ? 'pr-12' : '',
    error ? TONE_ERROR : TONE_DEFAULT,
    inputClassName,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={className}>
      <div className="mb-2 flex items-baseline justify-between gap-4">
        <label
          htmlFor={id}
          className="text-[13px] font-medium tracking-[-0.005em] text-ink-800"
        >
          {label}
        </label>
        {labelAction}
      </div>

      <div className="relative">
        <input
          ref={ref}
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, { error, notice, hint })}
          className={inputClass}
          {...props}
        />
        {trailing ? (
          <div className="absolute inset-y-0 right-1.5 flex items-center">
            {trailing}
          </div>
        ) : null}
      </div>

      <div className="min-h-[18px] pt-1.5 text-[12px] leading-[18px]">
        <FieldMessage id={id} error={error} notice={notice} hint={hint} />
      </div>
    </div>
  )
})

export default TextField
