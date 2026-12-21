const messages = {
  'Invalid email or password!': 'E-mail ou senha incorretos.',
  'Email already exists!': 'Já existe uma conta com esse e-mail.',
  'Please provide all the required details!':
    'Preencha todos os campos para continuar.',
  'Error comparing passwords!':
    'Não foi possível verificar suas credenciais. Tente novamente.',
  'Database connection is not available.':
    'O serviço está temporariamente indisponível. Tente novamente em instantes.',
}

export function translateAuthMessage(message, fallback) {
  if (!message) return fallback
  return messages[message] || message
}
