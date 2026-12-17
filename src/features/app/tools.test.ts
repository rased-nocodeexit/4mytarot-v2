import { describe, expect, it } from 'vitest'
import { birthCards } from '@core/utils/birthCard'
import { yearCard } from '@core/utils/yearCard'
import { LOCALES } from '@/routes/locales'
import { buildAppTools } from './tools'

/** Every string anywhere in a value. */
function strings(value: unknown, path = ''): [string, string][] {
  if (typeof value === 'string') return [[path, value]]
  if (Array.isArray(value)) return value.flatMap((v, i) => strings(v, `${path}[${i}]`))
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => strings(v, path ? `${path}.${k}` : k))
  return []
}

describe('app tools bundle', () => {
  it.each(LOCALES)('is complete in %s: 78 yes/no and love cards, 22 birth and year cards, no empty text', async (lang) => {
    const tools = await buildAppTools(lang)
    expect(tools.lang).toBe(lang)
    expect(tools.names).toHaveLength(78)
    expect(tools.yesNo.cards.map((c) => c.id)).toEqual(Array.from({ length: 78 }, (_, i) => i))
    expect(tools.love.cards.map((c) => c.id)).toEqual(Array.from({ length: 78 }, (_, i) => i))
    expect(tools.birthCard.cards.map((c) => c.id)).toEqual(Array.from({ length: 22 }, (_, i) => i))
    expect(tools.yearCard.cards.map((c) => c.id)).toEqual(Array.from({ length: 22 }, (_, i) => i))
    for (const card of tools.love.cards) expect(card.texts.length, `love ${card.id}`).toBeGreaterThan(0)
    for (const card of tools.yesNo.cards) {
      expect(['yes', 'no', 'maybe']).toContain(card.answer)
      expect(card.text).toContain(tools.names[card.id])
    }
    const empty = strings(tools).filter(([, s]) => !s.trim())
    expect(empty, empty.map(([p]) => p).join(', ')).toEqual([])
    // Card placeholders of the birth-card copy are filled with the deck's names.
    expect(strings(tools.birthCard).filter(([, s]) => /\{c\d+\}/.test(s))).toEqual([])
  }, 60_000)

  it('has a version that changes with the content', async () => {
    const [de, de2, en] = await Promise.all([buildAppTools('de'), buildAppTools('de'), buildAppTools('en')])
    expect(de.version).toMatch(/^[0-9a-f]{16}$/)
    expect(de.version).toBe(de2.version)
    expect(de.version).not.toBe(en.version)
  })
})


describe('tool algorithms the app re-implements (test vectors for docs/app/API.md)', () => {
  it('birth cards', () => {
    expect(birthCards(14, 3, 1985)).toMatchObject({ total: 2002, steps: [2002, 4], number: 4, personality: 4, soul: 4, middle: null })
    expect(birthCards(6, 5, 1969)).toMatchObject({ total: 1980, steps: [1980, 18, 9], personality: 18, soul: 9, middle: null })
    expect(birthCards(1, 1, 1997)).toMatchObject({ total: 1999, steps: [1999, 28, 10, 1], personality: 10, soul: 1, middle: null })
    // 19 → 10 → 1: The Sun with the Wheel of Fortune and the Magician.
    expect(birthCards(1, 1, 1988)).toMatchObject({ total: 1990, steps: [1990, 19, 10, 1], personality: 19, middle: 10, soul: 1 })
    // 22 stands for The Fool (card 0); its soul card is 4.
    expect(birthCards(1, 1, 1991)).toMatchObject({ total: 1993, steps: [1993, 22, 4], number: 22, personality: 0, soul: 4 })
    expect(() => birthCards(30, 2, 2000)).toThrow(RangeError)
    expect(() => birthCards(29, 2, 1999)).toThrow(RangeError)
  })

  it('year cards', () => {
    // 14 + 3 + 2027 = 2044 → 2 + 0 + 4 + 4 = 10.
    expect(yearCard(14, 3, 2027)).toBe(10)
    // 29 February counts in every year: 29 + 2 + 2027 = 2058 → 15.
    expect(yearCard(29, 2, 2027)).toBe(15)
    // 1 + 1 + 1991 = 1993 → 22 → The Fool (0).
    expect(yearCard(1, 1, 1991)).toBe(0)
    expect(() => yearCard(31, 4, 2027)).toThrow(RangeError)
  })
})
