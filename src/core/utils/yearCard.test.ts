import { describe, expect, it } from 'vitest'
import { defaultYearCardYear, universalYearCard, yearCard } from './yearCard'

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
