import { describe, expect, it } from 'vitest'
import { foreignLexiconCard } from './slugIndex'

describe('foreignLexiconCard', () => {
  const cards = new Map([
    ['der-gehaengte-tarot-lexikon', 12],
    ['le-pendu-tarot-lexikon', 12],
    ['buyucu-tarot-lexikon', 1],
    ['der-magier-tarot-lexikon', 1],
  ])

  it('finds the card of a slug from another language, with or without the suffix', () => {
    expect(foreignLexiconCard(cards, 'der-magier')).toBe(1)
    expect(foreignLexiconCard(cards, 'der-magier-tarot-lexikon')).toBe(1)
  })

  it('reads an old spelling by the rules of the language it came from (Search Console, 21 Dec 2026)', () => {
    // /fr/lexique/der-geh%C3%A4ngte: German "ä" is "ae" in the German slug.
    expect(foreignLexiconCard(cards, 'der-geh%C3%A4ngte')).toBe(12)
    expect(foreignLexiconCard(cards, 'der-gehängte')).toBe(12)
    expect(foreignLexiconCard(cards, 'Der-Gehängte-tarot-lexikon')).toBe(12)
    expect(foreignLexiconCard(cards, 'büyücü')).toBe(1)
  })

  it('knows no card for anything else', () => {
    expect(foreignLexiconCard(cards, 'der-gehangte-xyz')).toBeUndefined()
    expect(foreignLexiconCard(cards, '')).toBeUndefined()
  })
})
