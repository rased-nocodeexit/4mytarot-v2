import { describe, expect, it } from 'vitest'
import { LIFE_PATH_NUMBERS, daysInMonth, digitSumLine, isMasterNumber, lifePath, reduceSteps, rootNumber } from './lifePath'

describe('reduceSteps', () => {
  it('takes digit sums down to one digit', () => {
    expect(reduceSteps(1996)).toEqual([1996, 25, 7])
    expect(reduceSteps(1990)).toEqual([1990, 19, 10, 1])
    expect(reduceSteps(7)).toEqual([7])
  })

  it('stops at the master numbers 11, 22 and 33', () => {
    expect(reduceSteps(29)).toEqual([29, 11])
    expect(reduceSteps(1993)).toEqual([1993, 22])
    expect(reduceSteps(33)).toEqual([33])
    expect(reduceSteps(2009)).toEqual([2009, 11])
  })

  it('rejects what is not a positive integer', () => {
    expect(() => reduceSteps(0)).toThrow(RangeError)
    expect(() => reduceSteps(1.5)).toThrow(RangeError)
  })
})

describe('lifePath', () => {
  it('reduces day, month and year separately, then their sum', () => {
    // 17 → 8, 12 → 3, 1992 → 21 → 3; 8 + 3 + 3 = 14 → 5
    const r = lifePath(17, 12, 1992)
    expect(r.day.steps).toEqual([17, 8])
    expect(r.month.steps).toEqual([12, 3])
    expect(r.year.steps).toEqual([1992, 21, 3])
    expect(r.sum).toBe(14)
    expect(r.sumSteps).toEqual([14, 5])
    expect(r.number).toBe(5)
    expect(r.master).toBe(false)
    expect(lifePath(15, 6, 1990).number).toBe(4) // 6 + 6 + 1 = 13 → 4
    expect(lifePath(1, 1, 1960).number).toBe(9) // 1 + 1 + 7 = 9
  })

  it('keeps the master numbers 11, 22 and 33 as the result', () => {
    expect(lifePath(1, 1, 2007)).toMatchObject({ sum: 11, number: 11, master: true }) // 1 + 1 + 9
    expect(lifePath(4, 11, 2005)).toMatchObject({ sum: 22, number: 22, master: true }) // 4 + 11 + 7
    expect(lifePath(22, 9, 2000)).toMatchObject({ sum: 33, number: 33, master: true }) // 22 + 9 + 2
    expect(lifePath(11, 11, 2009)).toMatchObject({ sum: 33, number: 33, master: true }) // 11 + 11 + 11
  })

  it('keeps master numbers in day, month and year, but reduces a sum that is not one', () => {
    const r = lifePath(29, 11, 1990) // 11 + 11 + 1 = 23 → 5
    expect([r.day.reduced, r.month.reduced, r.year.reduced]).toEqual([11, 11, 1])
    expect(r.sumSteps).toEqual([23, 5])
    expect(lifePath(29, 11, 1993).number).toBe(8) // 11 + 11 + 22 = 44 → 8
    // All eight digits at once would give 33 here; this method gives 7 + 3 + 5 = 15 → 6.
    expect(lifePath(25, 12, 1985).number).toBe(6)
  })

  it('handles 29 February in leap years and rejects it otherwise', () => {
    expect(lifePath(29, 2, 1996)).toMatchObject({ sum: 20, number: 2 }) // 11 + 2 + 7
    expect(lifePath(29, 2, 2000)).toMatchObject({ sum: 15, number: 6 }) // 11 + 2 + 2
    expect(() => lifePath(29, 2, 1999)).toThrow(RangeError)
    expect(() => lifePath(29, 2, 1900)).toThrow(RangeError) // 1900 was not a leap year
  })

  it('rejects impossible dates', () => {
    expect(() => lifePath(31, 4, 1990)).toThrow(RangeError)
    expect(() => lifePath(0, 1, 1990)).toThrow(RangeError)
    expect(() => lifePath(1, 13, 1990)).toThrow(RangeError)
    expect(() => lifePath(1.5, 1, 1990)).toThrow(RangeError)
  })

  it('always gives 1-9, 11, 22 or 33 with the same root as the sum of all digits of the date', () => {
    const valid = new Set<number>(LIFE_PATH_NUMBERS)
    const seen = new Set<number>()
    const wrong: string[] = []
    for (let year = 1900; year <= 2030; year++)
      for (let month = 1; month <= 12; month++)
        for (let day = 1; day <= daysInMonth(month, year); day++) {
          const { number } = lifePath(day, month, year)
          seen.add(number)
          const allDigits = `${day}${month}${year}`.split('').reduce((s, d) => s + Number(d), 0)
          if (!valid.has(number) || rootNumber(number) !== rootNumber(allDigits)) wrong.push(`${day}.${month}.${year} → ${number}`)
        }
    expect(wrong).toEqual([])
    expect([...seen].sort((a, b) => a - b)).toEqual([...LIFE_PATH_NUMBERS])
  })
})

describe('helpers', () => {
  it('knows the master numbers and their roots', () => {
    expect([11, 22, 33].every(isMasterNumber)).toBe(true)
    expect(isMasterNumber(44)).toBe(false)
    expect([11, 22, 33, 7].map(rootNumber)).toEqual([2, 4, 6, 7])
  })

  it('counts the days of February by leap year', () => {
    expect(daysInMonth(2, 2024)).toBe(29)
    expect(daysInMonth(2, 2026)).toBe(28)
    expect(daysInMonth(2, 2000)).toBe(29)
    expect(daysInMonth(12, 2026)).toBe(31)
  })

  it('writes a digit-sum line', () => {
    expect(digitSumLine(1996, 25)).toBe('1 + 9 + 9 + 6 = 25')
  })
})
