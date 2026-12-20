import { describe, expect, it } from 'vitest'
import { MAJOR_NUMERALS, defaultYearCardYear, possibleYearCards, universalYearCard, yearCard, yearCardPath, yearCardSteps } from './yearCard'

describe('yearCard', () => {
  it('adds day, month and year, then takes the digit sum', () => {
    expect(yearCard(14, 3, 2027)).toBe(10) // 2044 → 10 Wheel of Fortune
    expect(yearCard(25, 7, 2027)).toBe(16) // 2059 → 16 The Tower
    expect(yearCard(1, 1, 2027)).toBe(13) // 2029 → 13 Death
    expect(yearCard(31, 12, 1989)).toBe(7) // 2032 → 7 The Chariot
  })

  it('keeps reducing while the number is above 22', () => {
    expect(yearCard(2, 1, 1975)).toBe(7) // 1978 → 25 → 7
    expect(yearCard(29, 9, 9969)).toBe(8) // 10007 → 8
  })

  it('maps 22 to The Fool (0)', () => {
    expect(yearCard(10, 10, 2)).toBe(0) // 22
  })

  it('always returns a Major Arcana card', () => {
    for (let month = 1; month <= 12; month++)
      for (let day = 1; day <= 31; day++) {
        if (new Date(Date.UTC(2000, month - 1, day)).getUTCMonth() !== month - 1) continue
        const id = yearCard(day, month, 2027)
        expect(id).toBeGreaterThanOrEqual(0)
        expect(id).toBeLessThanOrEqual(21)
      }
  })

  it('accepts 29 February for every year', () => {
    expect(yearCard(29, 2, 2027)).toBe(15) // 2058 → 15 The Devil
  })

  it('rejects impossible input', () => {
    expect(() => yearCard(31, 2, 2027)).toThrow(RangeError)
    expect(() => yearCard(0, 5, 2027)).toThrow(RangeError)
    expect(() => yearCard(5, 13, 2027)).toThrow(RangeError)
    expect(() => yearCard(1.5, 1, 2027)).toThrow(RangeError)
    expect(() => yearCard(1, 1, 0)).toThrow(RangeError)
  })
})

describe('yearCardSteps', () => {
  it('writes out the calculation of yearCard()', () => {
    expect(yearCardSteps(14, 3, 2027)).toBe('14 + 3 + 2027 = 2044 → 2 + 0 + 4 + 4 = 10')
    expect(yearCardSteps(2, 1, 1975)).toBe('2 + 1 + 1975 = 1978 → 1 + 9 + 7 + 8 = 25 → 2 + 5 = 7')
  })
})

describe('yearCardPath', () => {
  it('ends the calculation on the card name and its Rider-Waite-Smith numeral', () => {
    expect(yearCardPath(14, 3, 2027, 'Rad des Schicksals')).toBe('14 + 3 + 2027 = 2044 → 2 + 0 + 4 + 4 = 10 → Rad des Schicksals (X)')
    expect(yearCardPath(10, 10, 2, 'Der Narr')).toBe('10 + 10 + 2 = 22 → Der Narr (0)')
  })

  it('numbers Strength VIII and Justice XI', () => {
    expect(MAJOR_NUMERALS).toHaveLength(22)
    expect(MAJOR_NUMERALS[8]).toBe('VIII')
    expect(MAJOR_NUMERALS[11]).toBe('XI')
    expect(MAJOR_NUMERALS[21]).toBe('XXI')
  })
})

describe('possibleYearCards', () => {
  it('lists exactly the cards that some birthday gives in that year, with all its day + month sums', () => {
    for (const year of [2026, 2027, 2028, 2029]) {
      const expected = new Map<number, Set<number>>()
      for (let month = 1; month <= 12; month++)
        for (let day = 1; day <= 31; day++) {
          if (new Date(Date.UTC(2000, month - 1, day)).getUTCMonth() !== month - 1) continue
          const id = yearCard(day, month, year)
          expected.set(id, (expected.get(id) ?? new Set()).add(day + month))
        }
      const got = possibleYearCards(year)
      expect([...got.keys()].sort((a, b) => a - b)).toEqual([...expected.keys()].sort((a, b) => a - b))
      for (const [id, sums] of got) expect(sums).toEqual([...expected.get(id)!].sort((a, b) => a - b))
    }
  })

  it('gives the thirteen cards 5 to 17 in 2027', () => {
    expect([...possibleYearCards(2027).keys()].sort((a, b) => a - b)).toEqual([5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17])
  })
})

describe('universalYearCard', () => {
  it('is the digit sum of the year', () => {
    expect(universalYearCard(2026)).toBe(10) // Wheel of Fortune
    expect(universalYearCard(2027)).toBe(11) // Justice
    expect(universalYearCard(2028)).toBe(12) // The Hanged Man
  })
})

describe('defaultYearCardYear', () => {
  it('looks ahead to the coming year from October on', () => {
    expect(defaultYearCardYear(new Date(2026, 8, 30))).toBe(2026)
    expect(defaultYearCardYear(new Date(2026, 9, 1))).toBe(2027)
    expect(defaultYearCardYear(new Date(2026, 10, 3))).toBe(2027)
    expect(defaultYearCardYear(new Date(2027, 0, 5))).toBe(2027)
  })
})
