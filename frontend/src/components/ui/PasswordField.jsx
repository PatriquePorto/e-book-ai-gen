import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import TextField from './TextField'

export default function PasswordField({
  id,
  label,
  labelAction,
  value,
  onChange,
  onBlur,
  error,
  hint,
  ...props
}) {
  const [visible, setVisible] = useState(false)
  const [capsLock, setCapsLock] = useState(false)

  const syncCapsLock = (event) => {
    if (typeof event.getModifierState === 'function') {
      setCapsLock(event.getModifierState('CapsLock'))
    }
  }

  return (
    <TextField
      {...props}
      id={id}
      label={label}
      labelAction={labelAction}
      error={error}
      notice={capsLock ? 'Caps Lock está ativado' : undefined}
      hint={hint}
      type={visible ? 'text' : 'password'}
      value={value}
      onChange={(event) => {
        syncCapsLock(event)
        onChange?.(event)
      }}
      onKeyUp={syncCapsLock}
      onBlur={(event) => {
        setCapsLock(false)
        onBlur?.(event)
      }}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
          aria-pressed={visible}
          className="grid h-10 w-10 place-items-center rounded-lg text-ink-400 transition-[color,background-color,transform] duration-150 ease-smooth hover:bg-paper-100 hover:text-ink-700 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/70 sm:h-9 sm:w-9"
        >
          {visible ? (
            <EyeOff size={17} strokeWidth={1.8} />
          ) : (
            <Eye size={17} strokeWidth={1.8} />
          )}
        </button>
      }
    />
  )
}
