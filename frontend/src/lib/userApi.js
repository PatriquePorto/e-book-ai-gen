import { api_base_url } from '../helper.js'
import { getToken } from './session.js'

const ERROR_MESSAGES = {
  AUTH_REQUIRED: 'Sua sessão expirou. Entre novamente para continuar.',
  AUTH_INVALID: 'Sua sessão expirou. Entre novamente para continuar.',
  INVALID_PASSWORD: 'A senha atual está incorreta.',
  INVALID_INPUT: 'Confira os dados informados e tente novamente.',
  RATE_LIMITED: 'Muitas tentativas. Aguarde alguns minutos e tente novamente.',
  USER_NOT_FOUND: 'Conta não encontrada. Entre novamente para continuar.',
  DATABASE_UNAVAILABLE:
    'Não foi possível salvar agora. O serviço está temporariamente indisponível.',
  SERVER_ERROR: 'Não foi possível salvar agora. Tente novamente.',
}

const FALLBACK_MESSAGE = 'Não foi possível salvar agora. Tente novamente.'

export class UserApiError extends Error {
  constructor(message, code, fields) {
    super(message)
    this.name = 'UserApiError'
    this.code = code
    this.fields = fields
  }
}

async function request(path, options = {}) {
  const token = getToken()

  if (!token) {
    throw new UserApiError(ERROR_MESSAGES.AUTH_REQUIRED, 'AUTH_REQUIRED')
  }

  let response

  try {
    response = await fetch(`${api_base_url}${path}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    })
  } catch {
    throw new UserApiError(
      'Não foi possível conectar ao servidor. Verifique sua conexão.',
      'NETWORK_ERROR',
    )
  }

  const data = await response.json().catch(() => null)

  if (!response.ok || !data?.success) {
    const code = data?.code || 'SERVER_ERROR'
    throw new UserApiError(
      ERROR_MESSAGES[code] || FALLBACK_MESSAGE,
      code,
      data?.fields,
    )
  }

  return data
}

export async function updateProfile({ name }) {
  const data = await request('/users/me', {
    method: 'PATCH',
    body: JSON.stringify({ name }),
  })
  return data.user
}

export async function changePassword({ currentPassword, newPassword }) {
  return request('/users/me/password', {
    method: 'PATCH',
    body: JSON.stringify({ currentPassword, newPassword }),
  })
}

export async function deleteAccount({ password }) {
  return request('/users/me', {
    method: 'DELETE',
    body: JSON.stringify({ password }),
  })
}
