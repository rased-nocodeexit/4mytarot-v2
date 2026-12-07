/**
 * Stable, language-neutral key of each card, e.g. 16 → "major-16-tower",
 * 36 → "minor-cups-01-ace". It is the basename of the card image in src/assets/tarot/ and of
 * the per-card long-form file content/cards/<language>/<key>.md, so the build scripts can
 * find both without importing image modules.
 *
 * Card ids: 0-21 Major Arcana, then Ace…10, Page, Knight, Queen, King of wands (22-35),
 * cups (36-49), swords (50-63), pentacles (64-77) — the order of src/data/tarotCardImages.ts.
 */
const MAJOR_KEYS = [
  'fool', 'magician', 'priestess', 'empress', 'emperor', 'hierophant', 'lovers', 'chariot',
  'strength', 'hermit', 'wheel', 'justice', 'hangedman', 'death', 'temperance', 'devil',
  'tower', 'star', 'moon', 'sun', 'judgement', 'world',
]
const SUITS = ['wands', 'cups', 'swords', 'pentacles']
const COURT: Record<number, string> = { 1: '-ace', 11: '-page', 12: '-knight', 13: '-queen', 14: '-king' }

export const CARD_COUNT = 78

const pad2 = (n: number) => String(n).padStart(2, '0')

export function cardFileKey(cardId: number): string {
  if (!Number.isInteger(cardId) || cardId < 0 || cardId >= CARD_COUNT)
    throw new RangeError(`no tarot card with id ${cardId}`)
  if (cardId < MAJOR_KEYS.length) return `major-${pad2(cardId)}-${MAJOR_KEYS[cardId]}`
  const index = cardId - MAJOR_KEYS.length
  const rank = (index % 14) + 1
  return `minor-${SUITS[Math.floor(index / 14)]}-${pad2(rank)}${COURT[rank] ?? ''}`
}
