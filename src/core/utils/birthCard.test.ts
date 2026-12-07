import { describe, expect, it } from 'vitest'
import { birthCardPair, birthCards, daysInMonth } from './birthCard'

describe('birthCards', () => {
  it('adds day, month and year, then takes the digit sum', () => {
    // 14 + 3 + 1985 = 2002 → 4 The Emperor, personality and soul card in one
    expect(birthCards(14, 3, 1985)).toEqual({ total: 2002, steps: [2002, 4], number: 4, personality: 4, soul: 4, middle: null, path: [4] })
    // 23 + 8 + 1976 = 2007 → 9 The Hermit
    expect(birthCards(23, 8, 1976)).toMatchObject({ total: 2007, personality: 9, soul: 9 })
  })

  it('gives two cards for a two-digit number', () => {
    // 1 + 1 + 1990 = 1992 → 21 The World → 3 The Empress
    expect(birthCards(1, 1, 1990)).toMatchObject({ steps: [1992, 21, 3], personality: 21, soul: 3, middle: null })
    // 30 + 11 + 1974 = 2015 → 8 … and 24 + 12 + 1961 = 1997 → 26 → 8 Strength
    expect(birthCards(24, 12, 1961)).toMatchObject({ steps: [1997, 26, 8], personality: 8, soul: 8 })
    // 6 + 5 + 1969 = 1980 → 18 The Moon → 9 The Hermit
    expect(birthCards(6, 5, 1969)).toMatchObject({ steps: [1980, 18, 9], personality: 18, soul: 9 })
  })

  it('reduces a digit sum above 22 once more before it names the personality card', () => {
    // 1 + 1 + 1997 = 1999 → 28 → 10 The Wheel of Fortune → 1 The Magician
    expect(birthCards(1, 1, 1997)).toMatchObject({ steps: [1999, 28, 10, 1], number: 10, personality: 10, soul: 1, middle: null })
  })

  it('returns three cards for 19: The Sun, The Wheel of Fortune, The Magician', () => {
    // 15 + 7 + 1968 = 1990 → 19 → 10 → 1
    expect(birthCards(15, 7, 1968)).toEqual({
      total: 1990,
      steps: [1990, 19, 10, 1],
      number: 19,
      personality: 19,
      soul: 1,
      middle: 10,
      path: [19, 10, 1],
    })
  })

  it('maps 22 to The Fool with The Emperor as soul card', () => {
    // 1 + 1 + 1991 = 1993 → 22
    expect(birthCards(1, 1, 1991)).toMatchObject({ steps: [1993, 22, 4], number: 22, personality: 0, soul: 4, middle: null })
  })

  it('checks the date against the real calendar', () => {
    expect(birthCards(29, 2, 1992).total).toBe(2023)
    expect(() => birthCards(29, 2, 1990)).toThrow(RangeError)
    expect(() => birthCards(31, 4, 1990)).toThrow(RangeError)
    expect(() => birthCards(0, 5, 1990)).toThrow(RangeError)
    expect(() => birthCards(5, 13, 1990)).toThrow(RangeError)
    expect(() => birthCards(1.5, 1, 1990)).toThrow(RangeError)
    expect(() => birthCards(1, 1, 0)).toThrow(RangeError)
  })

  it('always lands on a Major Arcana card with a soul card between 1 and 9', () => {
    const numbers = new Set<number>()
    const failures: string[] = []
    for (let year = 1900; year <= 2100; year++) {
      for (let month = 1; month <= 12; month++) {
        for (let day = 1; day <= daysInMonth(month, year); day++) {
          const cards = birthCards(day, month, year)
          numbers.add(cards.number)
          const ok =
            cards.personality >= 0 &&
            cards.personality <= 21 &&
            cards.soul >= 1 &&
            cards.soul <= 9 &&
            cards.steps[0] === day + month + year &&
            cards.steps.at(-1) === cards.soul
          if (!ok) failures.push(`${day}.${month}.${year}`)
        }
      }
    }
    expect(failures).toEqual([])
    // The page says so: every number from 2 to 22 occurs, the 1 on its own never does.
    expect([...numbers].sort((a, b) => a - b)).toEqual(Array.from({ length: 21 }, (_, i) => i + 2))
  })
})

describe('birthCardPair', () => {
  it('lists the constellation of every number', () => {
    expect(birthCardPair(7)).toEqual({ number: 7, personality: 7, soul: 7, middle: null, path: [7] })
    expect(birthCardPair(11)).toMatchObject({ personality: 11, soul: 2 })
    expect(birthCardPair(15)).toMatchObject({ personality: 15, soul: 6 })
    expect(birthCardPair(20)).toMatchObject({ personality: 20, soul: 2 })
    expect(birthCardPair(19)).toMatchObject({ personality: 19, middle: 10, soul: 1 })
    expect(birthCardPair(22)).toMatchObject({ personality: 0, soul: 4 })
    expect(() => birthCardPair(0)).toThrow(RangeError)
    expect(() => birthCardPair(23)).toThrow(RangeError)
  })
})

describe('daysInMonth', () => {
  it('knows leap years', () => {
    expect(daysInMonth(2, 1992)).toBe(29)
    expect(daysInMonth(2, 1900)).toBe(28)
    expect(daysInMonth(2, 2000)).toBe(29)
    expect(daysInMonth(4, 1990)).toBe(30)
    expect(daysInMonth(12, 1990)).toBe(31)
  })
})
