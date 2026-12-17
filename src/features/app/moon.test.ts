import { describe, expect, it } from 'vitest'
import { moonMonth, retrogradesOfYear } from '@/features/calendar/astro'
import { LOCALES } from '@/routes/locales'
import { buildAppMoon, parseMoonMonth, retrogradesInMonth } from './moon'

describe('app moon calendar', () => {
  const data = moonMonth(2027, 1)
  const retro = retrogradesOfYear(2027)

  it.each(LOCALES)('builds January 2027 in %s', (lang) => {
    const m = buildAppMoon(lang, data, retro)
    expect(m.days).toHaveLength(31)
    expect(m.days[0].date).toBe('2027-01-01')
    expect(m.mainPhases.length).toBeGreaterThanOrEqual(4)
    for (const d of m.days) {
      expect(d.phaseName).not.toBe('')
      expect(d.signName).not.toBe('')
    }
    for (const q of m.mainPhases) expect(q.title && q.question).toBeTruthy()
    expect(m.days.filter((d) => d.quarter).length).toBe(m.mainPhases.length)
    expect(m.monthName).not.toBe('')
  }, 30_000)

  it('lists the retrogrades that overlap the month', () => {
    const list = retrogradesInMonth(retro, 2027, 1)
    for (const p of list) {
      expect(new Date(p.start.time) < new Date('2027-02-01T00:00:00+01:00')).toBe(true)
      expect(new Date(p.end.time) >= new Date('2027-01-01T00:00:00+01:00')).toBe(true)
    }
    // Pluto and Neptune are never all year direct, but at least one slow planet is retrograde in some months.
    expect(retrogradesInMonth(retro, 2027, 8).length).toBeGreaterThan(0)
  }, 30_000)

  it('parses the query', () => {
    const now = { year: 2026, month: 12 }
    expect(parseMoonMonth(null, null, now)).toEqual(now)
    expect(parseMoonMonth('2027', '3', now)).toEqual({ year: 2027, month: 3 })
    expect(parseMoonMonth('2027', '03', now)).toEqual({ year: 2027, month: 3 })
    expect(parseMoonMonth('2027', null, now)).toBeNull()
    expect(parseMoonMonth('2027', '13', now)).toBeNull()
    expect(parseMoonMonth('2023', '12', now)).toBeNull()
    expect(parseMoonMonth('2036', '1', now)).toBeNull()
  })
})
