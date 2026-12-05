import { Check } from 'lucide-react'

export default function Checkbox({
  id,
  label,
  checked,
  onChange,
  className = '',
}) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <span className="relative inline-flex shrink-0">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="peer h-[18px] w-[18px] cursor-pointer appearance-none rounded-[5px] border border-line bg-white shadow-input transition-[background-color,border-color,box-shadow] duration-150 ease-smooth checked:border-pine-800 checked:bg-pine-800 hover:border-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/70 focus-visible:ring-offset-2"
        />
        <Check
          size={11}
          strokeWidth={3.2}
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 scale-75 text-paper-50 opacity-0 transition-[opacity,transform] duration-150 ease-smooth peer-checked:scale-100 peer-checked:opacity-100"
        />
      </span>
      <label
        htmlFor={id}
        className="cursor-pointer select-none text-[13px] text-ink-600"
      >
        {label}
      </label>
    </div>
  )
}
