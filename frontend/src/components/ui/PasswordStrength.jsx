import { passwordStrength } from '../../lib/validation'

const tones = {
  1: { bar: 'bg-danger', text: 'text-danger' },
  2: { bar: 'bg-clay-500', text: 'text-clay-600' },
  3: { bar: 'bg-pine-400', text: 'text-pine-600' },
  4: { bar: 'bg-pine-700', text: 'text-pine-800' },
}

export default function PasswordStrength({ value }) {
  const { score, label } = passwordStrength(value)

  if (!value) return null

  const tone = tones[score]

  return (
    <div className="flex items-center gap-2.5">
      <div className="flex flex-1 gap-1" aria-hidden="true">
        {[1, 2, 3, 4].map((step) => (
          <span
            key={step}
            className={`h-[3px] flex-1 rounded-full transition-colors duration-300 ease-smooth ${
              step <= score ? tone.bar : 'bg-line'
            }`}
          />
        ))}
      </div>
      <span
        aria-live="polite"
        className={`w-9 text-right text-[11px] font-medium ${tone.text}`}
      >
        {label}
      </span>
    </div>
  )
}
