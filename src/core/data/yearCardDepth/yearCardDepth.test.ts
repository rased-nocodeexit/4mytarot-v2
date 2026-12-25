import { describe, expect, it } from 'vitest'
import { SUPPORTED_LANGUAGES } from '@core/i18n/types'
import { YEAR_CARD_DEPTH } from '.'

describe('year card depth texts', () => {
  for (const lang of SUPPORTED_LANGUAGES) {
    const d = YEAR_CARD_DEPTH[lang]

    it(`${lang}: love, work and pitfall for each of the 22 Major Arcana`, () => {
      expect(d.cards).toHaveLength(22)
      for (const label of Object.values(d.labels)) expect(label.trim()).not.toBe('')
      for (const [id, card] of d.cards.entries()) {
        for (const text of [card.love, card.work, card.challenge]) {
          expect(text.trim().length, `card ${id}`).toBeGreaterThan(40)
          expect(text.length, `card ${id}`).toBeLessThan(260)
          expect(text, `card ${id}`).not.toMatch(/[{}!]/)
        }
      }
      const all = d.cards.flatMap((c) => [c.love, c.work, c.challenge])
      expect(new Set(all).size).toBe(all.length)
    })
  }
})
