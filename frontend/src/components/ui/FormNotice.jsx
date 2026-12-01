import { CheckCircle2, Info } from 'lucide-react'

export default function FormNotice({ tone = 'success', children }) {
  const isSuccess = tone === 'success'

  return (
    <div
      role="status"
      className={`mt-5 flex items-start gap-2.5 rounded-xl border px-3.5 py-3 motion-safe:animate-fade-in ${
        isSuccess
          ? 'border-pine-200/80 bg-pine-50/80 text-pine-800'
          : 'border-line bg-white text-ink-600'
      }`}
    >
      {isSuccess ? (
        <CheckCircle2
          size={15}
          strokeWidth={1.8}
          className="mt-px shrink-0 text-pine-600"
        />
      ) : (
        <Info
          size={15}
          strokeWidth={1.8}
          className="mt-px shrink-0 text-ink-400"
        />
      )}
      <p className="text-[12.5px] leading-relaxed">{children}</p>
    </div>
  )
}
