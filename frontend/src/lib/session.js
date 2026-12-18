const TOKEN_KEY = 'token'
const USER_KEY = 'user'

function decodeBase64Url(value) {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/')
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')
  const binary = atob(padded)
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

export function decodeToken(token) {
  if (!token) return null

  try {
    const payload = token.split('.')[1]
    if (!payload) return null
    return JSON.parse(decodeBase64Url(payload))
  } catch {
    return null
  }
}

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function saveSession(token, user) {
  try {
    localStorage.setItem(TOKEN_KEY, token)
    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify(user))
    }
  } catch {
    // Storage may be unavailable (private mode). The auth flow still works
    // for the current tab, but the session won't persist after a reload.
  }
}

export function updateSessionUser(partial) {
  const next = { ...(getUser() || {}), ...partial }
  try {
    localStorage.setItem(USER_KEY, JSON.stringify(next))
  } catch {
    // The in-memory copy still updates for the current render cycle.
  }
  try {
    window.dispatchEvent(new CustomEvent('ebookflow:user-updated', { detail: next }))
  } catch {
    // Event dispatch is unavailable outside a browser context.
  }
  return next
}

export function clearSession() {
  try {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  } catch {
    // Nothing to clean up when storage is unavailable.
  }
}

function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : null
  } catch {
    return null
  }
}

export function getUser() {
  const stored = getStoredUser()
  if (stored) return stored

  // Older sessions only persisted the token. The login JWT contains the
  // user's name and email, so we can recover a friendly profile from it.
  const payload = decodeToken(getToken())
  if (!payload) return null

  return {
    id: payload.id,
    name: payload.name,
    email: payload.email,
  }
}

export function isAuthenticated() {
  const token = getToken()
  if (!token) return false

  const payload = decodeToken(token)
  if (!payload) return false
  if (payload.exp && payload.exp * 1000 <= Date.now()) return false

  return true
}
