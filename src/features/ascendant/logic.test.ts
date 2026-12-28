import { describe, expect, it } from 'vitest'
import { LOCALES } from '@/routes/locales'
import { ASCENDANT_COPY } from './copy'
import { ASCENDANT_SIGNS, computeChart, formatOffset, localToUtc, parseDate, parseTime, timeZoneList } from './logic'

describe('input parsing', () => {
  it('validates calendar dates', () => {
    expect(parseDate('1990-02-28')).toEqual({ year: 1990, month: 2, day: 28 })
    expect(parseDate('1990-02-30')).toBeNull()
    expect(parseDate('1990-2-3')).toBeNull()
    expect(parseDate('')).toBeNull()
  })

  it('validates times', () => {
    expect(parseTime('07:05')).toEqual({ hour: 7, minute: 5 })
    expect(parseTime('23:59:00')).toEqual({ hour: 23, minute: 59 })
    expect(parseTime('24:00')).toBeNull()
    expect(parseTime('7')).toBeNull()
  })
})

describe('localToUtc', () => {
  it('applies standard and summer time of the zone', () => {
    expect(localToUtc('1990-01-15', '12:00', 'Europe/Berlin')).toEqual({ date: '1990-01-15', time: '11:00', offsetMinutes: 60 })
    expect(localToUtc('1990-07-15', '12:00', 'Europe/Berlin')).toEqual({ date: '1990-07-15', time: '10:00', offsetMinutes: 120 })
  })

  it('crosses the date line correctly', () => {
    expect(localToUtc('2000-03-01', '00:30', 'Europe/Berlin')).toEqual({ date: '2000-02-29', time: '23:30', offsetMinutes: 60 })
    expect(localToUtc('2000-12-31', '20:00', 'America/New_York')).toEqual({ date: '2001-01-01', time: '01:00', offsetMinutes: -300 })
  })

  it('handles half-hour zones', () => {
    expect(localToUtc('2010-06-01', '12:00', 'Asia/Kolkata')?.time).toBe('06:30')
  })

  it('resolves a time inside the spring-forward gap', () => {
    // 2021-03-28 02:30 does not exist in Berlin; the offset before the change (+1 h) is used.
    expect(localToUtc('2021-03-28', '02:30', 'Europe/Berlin')).toEqual({ date: '2021-03-28', time: '01:30', offsetMinutes: 60 })
  })

  it('rejects invalid input', () => {
    expect(localToUtc('2021-03-28', '02:30', 'Mars/Olympus')).toBeNull()
    expect(localToUtc('2021-02-30', '02:30', 'Europe/Berlin')).toBeNull()
  })

  it('formats offsets', () => {
    expect(formatOffset(60)).toBe('UTC+01:00')
    expect(formatOffset(-330)).toBe('UTC−05:30')
    expect(formatOffset(0)).toBe('UTC±00:00')
  })
})

describe('computeChart', () => {
  it('returns rising, sun and moon sign for a valid birth', () => {
    const chart = computeChart({ date: '1990-07-15', time: '12:00', timeZone: 'Europe/Berlin', latitude: 52.52, longitude: 13.405 })
    expect(chart).not.toBeNull()
    expect(ASCENDANT_SIGNS).toContain(chart!.ascendant.sign)
    expect(chart!.ascendant.degree).toBeGreaterThanOrEqual(0)
    expect(chart!.ascendant.degree).toBeLessThan(30)
    expect(chart!.sun).toBe('cancer')
    expect(chart!.moon).not.toBeNull()
    expect(chart!.zoneMismatch).toBe(false)
  })

  it('takes the Sun’s sign from the birth time on the day the Sun changes sign (20 March 2027, 21:25 in Zurich)', () => {
    const at = (time: string) => computeChart({ date: '2027-03-20', time, timeZone: 'Europe/Zurich', latitude: 47.37, longitude: 8.54 })!.sun
    expect(at('20:30')).toBe('pisces')
    expect(at('22:30')).toBe('aries')
  })

  it('uses UT, so the same wall-clock time in summer and in UTC differ by two hours', () => {
    const local = computeChart({ date: '1990-07-15', time: '12:00', timeZone: 'Europe/Berlin', latitude: 52.52, longitude: 13.405 })
    const utc = computeChart({ date: '1990-07-15', time: '10:00', timeZone: 'UTC', latitude: 52.52, longitude: 13.405 })
    expect(local!.ascendant).toEqual(utc!.ascendant)
  })

  it('puts the Sun’s sign on the ascendant at sunrise and the opposite sign at sunset (Berlin, mid-July)', () => {
    const at = (time: string) => computeChart({ date: '1990-07-15', time, timeZone: 'Europe/Berlin', latitude: 52.52, longitude: 13.405 })!.ascendant.sign
    expect(at('05:00')).toBe('cancer')
    expect(at('12:00')).toBe('libra')
    expect(at('21:30')).toBe('capricorn')
  })

  it('flags a time zone far from the place', () => {
    const chart = computeChart({ date: '1990-07-15', time: '12:00', timeZone: 'Asia/Tokyo', latitude: 52.52, longitude: 13.405 })
    expect(chart!.zoneMismatch).toBe(true)
  })

  it('the rising sign changes over the day', () => {
    const signs = new Set(
      Array.from(
        { length: 24 },
        (_, h) => computeChart({ date: '1990-07-15', time: `${String(h).padStart(2, '0')}:00`, timeZone: 'UTC', latitude: 48, longitude: 11 })!.ascendant.sign,
      ),
    )
    expect(signs.size).toBeGreaterThanOrEqual(10)
  })

  it('lists time zones including the current one', () => {
    expect(timeZoneList('Europe/Berlin')).toContain('Europe/Berlin')
  })
})

describe('ascendant copy', () => {
  it('has SEO-safe lengths and all twelve signs in every language', () => {
    for (const locale of LOCALES) {
      const c = ASCENDANT_COPY[locale]
      expect(c.meta.title.length, `${locale} title`).toBeLessThanOrEqual(60)
      expect(c.meta.description.length, `${locale} description`).toBeLessThanOrEqual(155)
      for (const sign of ASCENDANT_SIGNS) expect(c.signs.items[sign].length, `${locale} ${sign}`).toBeGreaterThan(80)
      expect(c.signs.heading).toContain('{sign}')
      expect(c.result.degree).toContain('{degree}')
      expect(c.result.timeZoneUsed).toContain('{offset}')
    }
  })
})
