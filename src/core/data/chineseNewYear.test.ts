/**
 * The fixed New Year list against the sky: the first lunar month starts with the second new
 * moon after the start of the month that holds the winter solstice (Beijing dates, UTC+8).
 * No leap 11th or 12th month falls between 1930 and 2032, so the rule holds for every row.
 */
import { SearchMoonPhase, Seasons } from 'astronomy-engine'
import { describe, expect, it } from 'vitest'
import {
  CHINESE_NEW_YEAR,
  CHINESE_NEW_YEAR_FIRST,
  CHINESE_NEW_YEAR_LAST,
  chineseYearOfDate,
  chineseYearRow,
  chineseYearTable,
  formatDateDe,
} from './chineseNewYear'

const beijingDay = (d: Date) => new Date(d.getTime() + 8 * 3600_000).toISOString().slice(0, 10)

function computedNewYear(year: number): string {
  const solstice = Seasons(year - 1).dec_solstice
  const solsticeDay = beijingDay(solstice.date)
  // The new moon that opens the solstice month: on or before the solstice (Beijing date).
  let monthStart = SearchMoonPhase(0, solstice.AddDays(-31), 40)!
  for (;;) {
    const next = SearchMoonPhase(0, monthStart.AddDays(1), 40)!
    if (beijingDay(next.date) > solsticeDay) break
    monthStart = next
  }
  const twelfth = SearchMoonPhase(0, monthStart.AddDays(1), 40)!
  const first = SearchMoonPhase(0, twelfth.AddDays(1), 40)!
  return beijingDay(first.date)
}

describe('Chinese New Year dates', () => {
  it('matches the new moons for every year from 1930 to 2032', () => {
    const wrong: string[] = []
    for (let y = CHINESE_NEW_YEAR_FIRST; y <= CHINESE_NEW_YEAR_LAST + 1; y++) {
      const computed = computedNewYear(y)
      if (CHINESE_NEW_YEAR[y] !== computed) wrong.push(`${y}: list ${CHINESE_NEW_YEAR[y]}, computed ${computed}`)
    }
    expect(wrong).toEqual([])
  })

  it('has known dates', () => {
    expect(CHINESE_NEW_YEAR[1979]).toBe('1979-01-28')
    expect(CHINESE_NEW_YEAR[1985]).toBe('1985-02-20') // solstice and new moon on the same Beijing day
    expect(CHINESE_NEW_YEAR[2015]).toBe('2015-02-19') // likewise
    expect(CHINESE_NEW_YEAR[2026]).toBe('2026-02-17')
    expect(CHINESE_NEW_YEAR[2027]).toBe('2027-02-06')
  })
})

describe('year table', () => {
  const table = chineseYearTable()

  it('covers 1930 to 2031 without gaps', () => {
    expect(table).toHaveLength(102)
    expect(table[0].year).toBe(1930)
    expect(table.at(-1)!.year).toBe(2031)
    table.forEach((row, i) => {
      expect(row.year).toBe(1930 + i)
      expect(row.start < row.end).toBe(true)
      if (i > 0) expect(table[i - 1].end < row.start).toBe(true)
    })
  })

  it('gives animal, element and days of sample years', () => {
    expect(chineseYearRow(1979)).toEqual({ year: 1979, sign: 'goat', element: 'earth', yinYang: 'yin', start: '1979-01-28', end: '1980-02-15' })
    expect(chineseYearRow(2027)).toEqual({ year: 2027, sign: 'goat', element: 'fire', yinYang: 'yin', start: '2027-02-06', end: '2028-01-25' })
    expect(chineseYearRow(1967)).toMatchObject({ sign: 'goat', element: 'fire' })
    expect(chineseYearRow(1930)).toMatchObject({ sign: 'horse', element: 'metal', start: '1930-01-30' })
    expect(chineseYearRow(1984)).toMatchObject({ sign: 'rat', element: 'wood', yinYang: 'yang' })
    expect(chineseYearRow(2031)).toMatchObject({ sign: 'pig', element: 'metal', end: '2032-02-10' })
    expect(chineseYearRow(1929)).toBeNull()
    expect(chineseYearRow(2032)).toBeNull()
  })

  it('puts January births into the previous year', () => {
    expect(chineseYearOfDate('1979-01-27')).toMatchObject({ year: 1978, sign: 'horse' })
    expect(chineseYearOfDate('1979-01-28')).toMatchObject({ year: 1979, sign: 'goat' })
    expect(chineseYearOfDate('2027-02-05')).toMatchObject({ year: 2026, sign: 'horse', element: 'fire' })
    expect(chineseYearOfDate('2027-02-06')).toMatchObject({ year: 2027, sign: 'goat' })
  })

  it('formats German dates', () => {
    expect(formatDateDe('2027-02-06')).toBe('6. Februar 2027')
    expect(formatDateDe('1979-01-28', false)).toBe('28. Januar')
  })
})
