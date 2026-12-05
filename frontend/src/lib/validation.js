const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function emailError(value) {
  if (!value.trim()) return 'Informe seu e-mail.'
  if (!EMAIL_PATTERN.test(value.trim())) return 'Esse e-mail não parece válido.'
  return undefined
}

export function validateLogin(values) {
  const errors = {}
  const email = emailError(values.email)

  if (email) errors.email = email
  if (!values.password) errors.password = 'Informe sua senha.'

  return errors
}

export function validateSignUp(values) {
  const errors = {}
  const email = emailError(values.email)

  if (!values.fullName.trim()) {
    errors.fullName = 'Informe seu nome completo.'
  } else if (values.fullName.trim().length < 2) {
    errors.fullName = 'Use pelo menos 2 caracteres.'
  }

  if (email) errors.email = email

  if (!values.password) {
    errors.password = 'Crie uma senha.'
  } else if (values.password.length < 8) {
    errors.password = 'Use pelo menos 8 caracteres.'
  }

  return errors
}

export function passwordStrength(password) {
  if (!password) return { score: 0, label: '' }

  let score = 0

  if (password.length >= 8) score += 1
  if (password.length >= 12) score += 1
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1

  const normalized = Math.max(1, Math.min(4, score))
  const labels = { 1: 'Fraca', 2: 'Razoável', 3: 'Boa', 4: 'Forte' }

  return { score: normalized, label: labels[normalized] }
}
