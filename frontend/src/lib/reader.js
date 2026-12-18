export const READER_FONT_SIZES = {
  sm: { label: 'Pequeno', px: 15 },
  md: { label: 'Médio', px: 17 },
  lg: { label: 'Grande', px: 19 },
}

export function chapterDomId(chapter, index) {
  const safe = String(chapter?.id || '').replace(/[^a-zA-Z0-9_-]/g, '')
  return `reader-${safe || `chapter-${index + 1}`}-${index}`
}
