/**
 * v1 pickVariant: interpretations have up to 6 variants; a stable seed per saved card
 * keeps a reading showing the same text every time it is opened.
 */
export function pickVariant(field: string | string[], seed: string): string {
  if (!Array.isArray(field)) return field
  if (field.length === 0) return ''
  let hash = 0
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) | 0
  return field[Math.abs(hash) % field.length]
}
