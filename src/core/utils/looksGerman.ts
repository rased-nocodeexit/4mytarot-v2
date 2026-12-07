/**
 * Heuristic: is this text German? Used to keep German database text off non-German pages.
 * The tarot_lexicon rows for en/es/it/fr/tr were stored with German content, which made
 * 390 pages German duplicates under foreign-language URLs. Until those rows are
 * regenerated (scripts/regenerate-lexicon.ts), pages skip any layer that reads as German.
 *
 * Pure module.
 */
const GERMAN_WORDS = new Set([
  'der', 'die', 'das', 'und', 'ist', 'nicht', 'ein', 'eine', 'einen', 'dem', 'den', 'des',
  'sich', 'mit', 'auf', 'für', 'auch', 'wird', 'oder', 'sie', 'du', 'dich', 'dir', 'zu',
  'im', 'vom', 'zum', 'zur', 'von', 'wie', 'bei', 'nach', 'über', 'durch', 'werden', 'kann',
])

/** `minWords`: below this many words there is too little to judge (lower it for titles). */
export function looksGerman(text: string | null | undefined, minWords = 8): boolean {
  const words = (text || '').toLowerCase().match(/[a-zäöüß]+/g)
  if (!words || words.length < minWords) return false
  let hits = 0
  for (const w of words) if (GERMAN_WORDS.has(w)) hits++
  return hits / words.length > 0.12
}
