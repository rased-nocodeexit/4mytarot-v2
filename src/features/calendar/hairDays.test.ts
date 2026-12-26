import { describe, expect, it } from 'vitest'
import { LOCALES } from '@/routes/locales'
import { moonMonth } from './astro'
import { HAIR_COPY } from './hairCopy'
import { dayRuns, hairDays, nextHairDays, signAtNoon } from './hairDays'

const dates = (days: { date: string }[]) => days.map((d) => d.date.slice(5))

describe('hair-cutting days', () => {
  // Same dates as an independent moon calendar (mondzahl.de): favourable 22–26, avoided 11–13 and 20–21 January 2027.
  it('finds the Leo and Virgo days of January 2027, split at the full moon', () => {
    const h = hairDays(moonMonth(2027, 1).days)
    expect(dates(h.waxing)).toEqual(['01-22'])
    expect(dates(h.waning)).toEqual(['01-23', '01-24', '01-25', '01-26'])
    expect(dayRuns(h.avoid)).toEqual([
      [11, 13],
      [20, 21],
    ])
  })

  it('takes the sign at noon: an ingress in the morning already counts', () => {
    const ingress = (time: string) => ({ sign: 'cancer' as const, ingress: { sign: 'leo' as const, time } })
    expect(signAtNoon(ingress('2027-01-22T10:59:00.000Z'))).toBe('leo')
    expect(signAtNoon(ingress('2027-01-22T11:01:00.000Z'))).toBe('cancer')
    expect(signAtNoon({ sign: 'cancer', ingress: null })).toBe('cancer')
  })

  it('offers the next favourable days across the turn of the year, today included', () => {
    const days = [...moonMonth(2026, 12).days, ...moonMonth(2027, 1).days]
    expect(nextHairDays(days, '2026-12-27', 5).map((d) => d.date)).toEqual(['2026-12-27', '2026-12-28', '2026-12-29', '2027-01-22', '2027-01-23'])
  })

  it('has days in every month of a year and never lists one day twice', () => {
    for (let month = 1; month <= 12; month++) {
      const h = hairDays(moonMonth(2027, month).days)
      const all = dates([...h.waxing, ...h.waning, ...h.avoid])
      expect(h.waxing.length + h.waning.length, String(month)).toBeGreaterThan(0)
      expect(new Set(all).size).toBe(all.length)
    }
  })

  it.each([...LOCALES])('%s: complete copy that names the custom as tradition', (locale) => {
    const c = HAIR_COPY[locale]
    expect(c.monthTitle('X', 2027)).toMatch(/X 2027/)
    expect(c.yearTitle(2027)).toContain('2027')
    expect(c.faq).toHaveLength(2)
    for (const key of ['waxing', 'waning', 'avoid'] as const) expect(c[key].title && c[key].hint && c[key].short).toBeTruthy()
    expect(c.note.length).toBeGreaterThan(80)
  })
})
