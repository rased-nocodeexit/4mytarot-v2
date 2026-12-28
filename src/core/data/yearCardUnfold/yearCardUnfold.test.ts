import { describe, expect, it } from 'vitest'
import { SUPPORTED_LANGUAGES } from '@core/i18n/types'
import { YEAR_CARD_DEPTH } from '@core/data/yearCardDepth'
import { YEAR_CARD_REFLECTION } from '@core/data/yearCardReflection'
import { YEAR_CARD_UNFOLD } from '.'

/** The sentences of the texts, normalised so that case and spacing do not hide a repetition. */
const sentencesOf = (texts: string[]) =>
  texts
    .flatMap((t) => t.split(/(?<=[.?!…])\s+/u))
    .map((s) => s.replace(/\s+/gu, ' ').trim().toLowerCase())
    .filter(Boolean)

describe('year card unfold texts', () => {
  for (const lang of SUPPORTED_LANGUAGES) {
    const u = YEAR_CARD_UNFOLD[lang]
    const all = u.cards.flatMap((c) => [c.symbol, c.chance, c.course])

    it(`${lang}: symbol, chance and course for each of the 22 Major Arcana`, () => {
      expect(u.cards).toHaveLength(22)
      for (const label of Object.values(u.labels)) expect(label.trim()).not.toBe('')
      for (const [id, card] of u.cards.entries()) {
        for (const text of [card.symbol, card.chance, card.course]) {
          expect(text.trim(), `card ${id}`).not.toBe('')
          expect(text, `card ${id}`).toBe(text.trim())
          expect(text, `card ${id}`).not.toMatch(/[{}!]/)
          // The page rolls over to the next year by itself: no calendar year in the texts.
          expect(text, `card ${id}`).not.toMatch(/\b20\d\d\b/)
        }
        const length = card.symbol.length + card.chance.length + card.course.length
        expect(length, `card ${id}`).toBeGreaterThan(250)
        expect(length, `card ${id}`).toBeLessThan(900)
      }
    })

    it(`${lang}: no sentence appears twice or already stands in the other year card texts`, () => {
      const own = sentencesOf(all)
      expect(own.filter((s, i) => own.indexOf(s) !== i)).toEqual([])
      const existing = new Set(
        sentencesOf([
          ...YEAR_CARD_DEPTH[lang].cards.flatMap((c) => [c.love, c.work, c.challenge]),
          ...YEAR_CARD_REFLECTION[lang].cards.flatMap((c) => [...c.questions, c.example]),
        ]),
      )
      expect(own.filter((s) => existing.has(s))).toEqual([])
    })
  }
})
