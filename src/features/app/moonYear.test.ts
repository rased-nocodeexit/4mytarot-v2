import { describe, expect, it } from 'vitest'
import { fullMoonOutlook, moonYear } from '@/features/calendar/moonYear'
import { retrogradesOfYear } from '@/features/calendar/astro'
import { LOCALES } from '@/routes/locales'
import { buildAppMoonYear } from './moonYear'
import { badStrings } from './testing'

describe('app moon year', () => {
  const data = moonYear(2027)
  const outlook = fullMoonOutlook('2026-12-18')
  const retro = retrogradesOfYear(2027)

  it.each(LOCALES)('names the full moons, eclipses and retrogrades in %s', (lang) => {
    const y = buildAppMoonYear(lang, 2027, data, outlook, retro)
    expect(y.next).toHaveLength(12)
    expect(y.next[0].daysUntil).toBeGreaterThanOrEqual(0)
    expect(y.fullMoons.length).toBeGreaterThanOrEqual(12)
    expect(y.newMoons.length).toBeGreaterThanOrEqual(12)
    expect(y.retrogrades.some((r) => r.planet === 'mercury')).toBe(true)
    expect(badStrings(y)).toEqual([])
  })

  it('matches the website computation', () => {
    const y = buildAppMoonYear('de', 2027, data, outlook, retro)
    expect(y.fullMoons.map((f) => f.time)).toEqual(data.fullMoons.map((f) => f.time))
    expect(y.next.map((f) => f.supermoon)).toEqual(outlook.fullMoons.map((f) => f.supermoon))
    expect(y.next.map((f) => f.lunarEclipse?.kind ?? null)).toEqual(outlook.fullMoons.map((f) => f.lunarEclipse))
    expect(y.next[0].zone).toBe('MEZ')
    expect(y.lunarEclipses.length + y.solarEclipses.length).toBe(data.lunarEclipses.length + data.solarEclipses.length)
  })
})
