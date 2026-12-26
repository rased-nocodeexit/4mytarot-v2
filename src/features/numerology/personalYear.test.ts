import { describe, expect, it } from 'vitest'
import { rootNumber } from '@core/utils/lifePath'
import { LOCALES } from '@/routes/locales'
import { PERSONAL_YEAR, fillPersonalYear, personalYearCalc, personalYearLookup } from './personalYear'

describe('personal year', () => {
  it('writes out the calculation', () => {
    expect(personalYearCalc(14, 3, 2027)).toEqual({ calc: '14 + 3 + 2027 = 2044 → 2 + 0 + 4 + 4 = 10 → 1 + 0 = 1', result: 1 })
  })

  it('lookup and calculation agree for every birthday', () => {
    for (const year of [2026, 2027, 2028, 2034])
      for (let month = 1; month <= 12; month++)
        for (let day = 1; day <= 31; day++) {
          const { result } = personalYearCalc(day, month, year)
          expect(personalYearLookup(result, year)).toBe(rootNumber(day + month))
        }
  })

  it.each([...LOCALES])('%s: nine distinct texts, every placeholder filled, no fixed year', (locale) => {
    const c = PERSONAL_YEAR[locale]
    expect(new Set(c.numbers).size).toBe(9)
    for (const text of [c.title, c.submit, c.yours, c.intro, c.example, c.heading, c.lookup, ...c.numbers]) {
      expect(text).not.toMatch(/20\d\d/)
      expect(fillPersonalYear(text, { year: 2027, n: 3, calc: 'x', result: 1 })).not.toMatch(/[{}]/)
    }
  })
})
