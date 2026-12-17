import { describe, expect, it } from 'vitest'
import { dayPeriodRange, isAppHoroscopePeriod, monthRange, pickHoroscopeYear, yearRange } from './horoscopePeriod'

describe('app horoscope periods', () => {
  it('day and tomorrow are single Zurich days', () => {
    expect(dayPeriodRange('day', '2026-12-17')).toEqual({ from: '2026-12-17', to: '2026-12-17' })
    expect(dayPeriodRange('tomorrow', '2026-12-17')).toEqual({ from: '2026-12-18', to: '2026-12-18' })
    expect(dayPeriodRange('tomorrow', '2026-12-31')).toEqual({ from: '2027-01-01', to: '2027-01-01' })
  })

  it('week runs Monday to Sunday, also across a month or year end', () => {
    // 2026-12-17 is a Thursday.
    expect(dayPeriodRange('week', '2026-12-17')).toEqual({ from: '2026-12-14', to: '2026-12-20' })
    expect(dayPeriodRange('week', '2026-12-14')).toEqual({ from: '2026-12-14', to: '2026-12-20' })
    expect(dayPeriodRange('week', '2026-12-20')).toEqual({ from: '2026-12-14', to: '2026-12-20' })
    expect(dayPeriodRange('week', '2027-01-01')).toEqual({ from: '2026-12-28', to: '2027-01-03' })
    // Across the end of summer time (2026-10-25) the week still has seven days.
    expect(dayPeriodRange('week', '2026-10-25')).toEqual({ from: '2026-10-19', to: '2026-10-25' })
  })

  it('month and year ranges', () => {
    expect(monthRange(2027, 2)).toEqual({ from: '2027-02-01', to: '2027-02-28' })
    expect(monthRange(2028, 2)).toEqual({ from: '2028-02-01', to: '2028-02-29' })
    expect(monthRange(2026, 12)).toEqual({ from: '2026-12-01', to: '2026-12-31' })
    expect(yearRange(2027)).toEqual({ from: '2027-01-01', to: '2027-12-31' })
  })

  it('picks the current year, else the coming one, else the newest', () => {
    expect(pickHoroscopeYear([2027], 2026)).toBe(2027)
    expect(pickHoroscopeYear([2027], 2027)).toBe(2027)
    expect(pickHoroscopeYear([2026, 2027], 2026)).toBe(2026)
    expect(pickHoroscopeYear([2027, 2029, 2028], 2026)).toBe(2027)
    expect(pickHoroscopeYear([2027], 2029)).toBe(2027)
    expect(pickHoroscopeYear([], 2027)).toBeNull()
  })

  it('knows its periods', () => {
    expect(isAppHoroscopePeriod('week')).toBe(true)
    expect(isAppHoroscopePeriod('weekly')).toBe(false)
  })
})
