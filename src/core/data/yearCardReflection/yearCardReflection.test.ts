import { beforeAll, describe, expect, it } from 'vitest'
import { SUPPORTED_LANGUAGES } from '@core/i18n/types'
import { getAllTranslations, loadTarotTranslations } from '@core/data/tarotTranslations'
import { YEAR_CARD_REFLECTION, fillReflection, methodExample } from '.'

/** Card names by id (0–77) in the language. */
const namesOf = (lang: (typeof SUPPORTED_LANGUAGES)[number]) => Array.from({ length: 78 }, (_, id) => getAllTranslations(lang)[id].name)

beforeAll(async () => {
  for (const lang of SUPPORTED_LANGUAGES) await loadTarotTranslations(lang)
})

describe('year card reflection texts', () => {
  for (const lang of SUPPORTED_LANGUAGES) {
    const r = YEAR_CARD_REFLECTION[lang]

    it(`${lang}: two or three questions and one example for each of the 22 Major Arcana`, () => {
      expect(r.cards).toHaveLength(22)
      for (const [id, card] of r.cards.entries()) {
        expect(card.questions.length, `card ${id}`).toBeGreaterThanOrEqual(2)
        expect(card.questions.length, `card ${id}`).toBeLessThanOrEqual(3)
        for (const q of card.questions) expect(q, `card ${id}`).toMatch(/\?$/)
        expect(card.example.trim(), `card ${id}`).not.toBe('')
      }
      const questions = r.cards.flatMap((c) => c.questions)
      expect(new Set(questions).size).toBe(questions.length)
      expect(new Set(r.cards.map((c) => c.example)).size).toBe(22)
    })

    it(`${lang}: placeholders only where the method example is filled in`, () => {
      const all = [...Object.values(r.labels), r.method.title, ...r.method.ours, r.method.differTitle, r.method.note, ...r.method.differ.flatMap((d) => [d.title, d.text]), ...r.cards.flatMap((c) => [...c.questions, c.example])]
      const withPlaceholders = all.filter((s) => /[{}]/.test(s))
      expect(withPlaceholders).toEqual([r.method.differ[0].text])
      const names = namesOf(lang)
      const filled = fillReflection(r.method.differ[0].text, methodExample(names))
      expect(filled).not.toMatch(/[{}]/)
      expect(filled).toContain('14 + 3 + 2027 = 2044 → 2 + 0 + 4 + 4 = 10')
      expect(filled).toContain('1 + 4 + 3 + 2 + 0 + 2 + 7 = 19')
      expect(filled).toContain(names[10])
      expect(filled).toContain(names[19])
    })

    it(`${lang}: the method section names the Rider-Waite-Smith numbers of Strength and Justice`, () => {
      const text = r.method.ours.join(' ')
      expect(text).toContain('Rider-Waite-Smith')
      expect(text).toContain('VIII')
      expect(text).toContain('XI')
      expect(text).toContain('22')
    })
  }

  it('compares our calculation with the plain digit sum', () => {
    const names = namesOf('en')
    expect(methodExample(names)).toEqual({
      ourSteps: '14 + 3 + 2027 = 2044 → 2 + 0 + 4 + 4 = 10',
      ourCard: 'Wheel of Fortune',
      digitSteps: '1 + 4 + 3 + 2 + 0 + 2 + 7 = 19',
      digitCard: 'The Sun',
    })
  })
})
