import TextField from '../ui/TextField'

export default function EmailField({ value, error, onChange, onBlur }) {
  return (
    <TextField
      id="email"
      name="email"
      type="email"
      label="E-mail"
      placeholder="voce@exemplo.com"
      autoComplete="email"
      inputMode="email"
      autoCapitalize="none"
      spellCheck={false}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      error={error}
    />
  )
}
