import { describe, expect, it } from 'vitest'
import { ZODIAC_ORDER } from '@core/lib/astroDay'
import { bodyLongitude } from '@/features/calendar/astro'
import { LOCALES } from '@/routes/locales'
import { SIGN_FINDER_COPY } from './signFinderCopy'
import { sunChanges } from './signFinder'
import { sunLongitude, sunSignOn } from './sunSign'

describe('sun sign of a birth date', () => {
  it('stays within 0.02° of astronomy-engine, 1920–2035', () => {
    for (let y = 1920; y <= 2035; y += 5)
      for (let m = 0; m < 12; m++) {
        const t = Date.UTC(y, m, 20, 12)
        const diff = Math.abs(((sunLongitude(t) - bodyLongitude('sun', new Date(t)) + 540) % 360) - 180)
        expect(diff).toBeLessThan(0.02)
      }
  })

  it('finds every change of sign on the same day as astronomy-engine, within an hour', () => {
    for (const zone of ['Europe/Zurich', 'Europe/Istanbul'] as const)
      for (const c of sunChanges(2027, zone)) {
        const local = new Date(new Date(c.time).toLocaleString('en-US', { timeZone: zone }))
        const found = sunSignOn(2027, c.month, local.getDate(), zone)
        expect(found.sign).toBe(c.from)
        expect(found.change?.sign).toBe(c.to)
        expect(Math.abs(found.change!.hour - (local.getHours() + local.getMinutes() / 60))).toBeLessThan(1)
      }
  })

  it('gives one sign on ordinary days', () => {
    expect(sunSignOn(1990, 10, 10, 'Europe/Zurich')).toEqual({ sign: 'libra' })
    expect(sunSignOn(2000, 1, 1, 'Europe/Istanbul')).toEqual({ sign: 'capricorn' })
    expect(sunSignOn(1984, 2, 29, 'Europe/Zurich')).toEqual({ sign: 'pisces' })
  })

  it('has one change a month, in zodiac order', () => {
    const changes = sunChanges(2027, 'Europe/Zurich')
    expect(changes.map((c) => c.to)).toEqual([...ZODIAC_ORDER.slice(10), ...ZODIAC_ORDER.slice(0, 10)])
    expect(changes[2].time.slice(0, 13)).toBe('2027-03-20T20')
  })

  it('fills the placeholders in every language', () => {
    for (const l of LOCALES) {
      const c = SIGN_FINDER_COPY[l]
      for (const p of ['{hour}', '{from}', '{to}']) expect(c.change).toContain(p)
      expect(c.read).toContain('{sign}')
      expect(c.tableTitle).toContain('{year}')
    }
  })
})
