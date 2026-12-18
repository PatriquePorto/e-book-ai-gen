const STORAGE_KEY = 'ebookflow:preferences'

export const defaultPreferences = {
  theme: 'prisma',
  style: 'professional',
  language: 'pt-BR',
  chapters: 8,
  readerSize: 'md',
}

const ALLOWED_READER_SIZES = ['sm', 'md', 'lg']

export function sanitizePreferences(value = {}) {
  const merged = { ...defaultPreferences }

  if (typeof value.theme === 'string' && value.theme.trim()) {
    merged.theme = value.theme
  }
  if (typeof value.style === 'string' && value.style.trim()) {
    merged.style = value.style
  }
  if (typeof value.language === 'string' && value.language.trim()) {
    merged.language = value.language
  }

  const chapters = Number(value.chapters)
  if (Number.isInteger(chapters) && chapters >= 1 && chapters <= 20) {
    merged.chapters = chapters
  }

  if (ALLOWED_READER_SIZES.includes(value.readerSize)) {
    merged.readerSize = value.readerSize
  }

  return merged
}

export function getPreferences() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...defaultPreferences }
    return sanitizePreferences(JSON.parse(raw))
  } catch {
    return { ...defaultPreferences }
  }
}

export function savePreferences(partial) {
  const next = sanitizePreferences({ ...getPreferences(), ...partial })
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Preferences stay in memory when storage is unavailable.
  }
  return next
}

export function resetPreferences() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Nothing to clean up when storage is unavailable.
  }
  return { ...defaultPreferences }
}
