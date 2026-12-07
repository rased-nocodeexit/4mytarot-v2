/**
 * Cross-checks against published values (UTC unless noted):
 *  - moon phases 2026 (USNO / timeanddate): full moon 3 Jan 10:03, full moon + total lunar
 *    eclipse 3 Mar 11:38, new moon + annular eclipse 17 Feb 12:01, new moon + total solar
 *    eclipse 12 Aug 17:37, full moon 24 Dec 01:28
 *  - Mercury retrograde 2026: 26 Feb (22°34' Pisces) – 20 Mar (8°30' Pisces), 29 Jun (26° Cancer)
 *    – 23 Jul (16° Cancer), 24 Oct (20°58' Scorpio) – 13 Nov (5° Scorpio); Venus 3 Oct 2026
 *    (8°29' Scorpio) – 13/14 Nov (22°51' Libra); Mars 6 Dec 2024 (6° Leo) – 24 Feb 2025 (17° Cancer)
 *  - void-of-course Moon, March 2026 (authorityastrology.com): 13 windows; 2 Mar Leo→Virgo
 *    about 5 minutes; 5–7 Mar Libra→Scorpio about 28.6 hours; about 21 hours before Taurus on 21 Mar
 */
import { describe, expect, it } from 'vitest'
import { moonIngresses, moonLongitude, moonMonth, moonNow, moonQuarters, retrogradesOfYear, signOf, zurichMidnight, type QuarterKey } from './astro'

const MIN = 60_000
const near = (iso: string, expected: string, toleranceMin: number) => Math.abs(new Date(iso).getTime() - new Date(expected).getTime()) <= toleranceMin * MIN

describe('Zurich calendar', () => {
  it('finds local midnight in winter and summer time', () => {
    expect(zurichMidnight(2026, 1, 15).toISOString()).toBe('2026-01-14T23:00:00.000Z')
    expect(zurichMidnight(2026, 7, 15).toISOString()).toBe('2026-07-14T22:00:00.000Z')
    // Days of the clock changes.
    expect(zurichMidnight(2026, 3, 29).toISOString()).toBe('2026-03-28T23:00:00.000Z')
    expect(zurichMidnight(2026, 10, 25).toISOString()).toBe('2026-10-24T22:00:00.000Z')
  })
})

describe('moon phases', () => {
  const quarters2026 = moonQuarters(new Date('2026-01-01T00:00:00Z'), new Date('2027-01-01T00:00:00Z'))
  const find = (phase: QuarterKey, day: string) => quarters2026.find((q) => q.phase === phase && q.time.startsWith(day))

  it.each([
    ['fullMoon', '2026-01-03T10:03:00Z'],
    ['fullMoon', '2026-03-03T11:38:00Z'],
    ['newMoon', '2026-02-17T12:01:00Z'],
    ['newMoon', '2026-08-12T17:37:00Z'],
    ['fullMoon', '2026-12-24T01:28:00Z'],
  ] as const)('%s at %s', (phase, expected) => {
    const q = find(phase, expected.slice(0, 10))
    expect(q).toBeDefined()
    expect(near(q!.time, expected, 3)).toBe(true)
  })

  it('has 12 or 13 of each main phase in a year, in order', () => {
    for (const phase of ['newMoon', 'fullMoon'] as const) expect(quarters2026.filter((q) => q.phase === phase).length).toBeGreaterThanOrEqual(12)
    for (let i = 1; i < quarters2026.length; i++) {
      const prev = ['newMoon', 'firstQuarter', 'fullMoon', 'lastQuarter'].indexOf(quarters2026[i - 1].phase)
      expect(quarters2026[i].phase).toBe(['newMoon', 'firstQuarter', 'fullMoon', 'lastQuarter'][(prev + 1) % 4])
    }
  })
})

describe('moon month', () => {
  const march = moonMonth(2026, 3)

  it('lists every day with the main phases on the right days', () => {
    expect(march.days).toHaveLength(31)
    expect(march.days[2]).toMatchObject({ date: '2026-03-03', phase: 'fullMoon', illumination: 100 })
    // New moon 19 Mar 01:24 UTC = 02:24 Zurich.
    expect(march.days[18].phase).toBe('newMoon')
    expect(march.days[18].illumination).toBeLessThanOrEqual(1)
    expect(march.days.filter((d) => d.quarter).length).toBe(4)
    expect(march.days[0].phase).toBe('waxingGibbous')
    expect(march.days[6].phase).toBe('waningGibbous')
  })

  it('puts sign changes exactly on sign boundaries', () => {
    const ingresses = moonIngresses(new Date('2026-03-01T00:00:00Z'), new Date('2026-04-01T00:00:00Z'))
    expect(ingresses.length).toBeGreaterThanOrEqual(12)
    for (const ingress of ingresses) {
      const t = new Date(ingress.time).getTime()
      expect(signOf(moonLongitude(new Date(t + 5000)))).toBe(ingress.sign)
      expect(signOf(moonLongitude(new Date(t - 5000)))).not.toBe(ingress.sign)
    }
    // A day's sign is the sign at midnight; the next day starts in the sign entered.
    march.days.forEach((d, i) => {
      if (d.ingress && i + 1 < march.days.length) expect(march.days[i + 1].sign).toBe(d.ingress.sign)
    })
  })

  it('matches published void-of-course windows', () => {
    const ending = march.voids.filter((v) => v.end.startsWith('2026-03'))
    expect(ending).toHaveLength(13)
    const hours = (v: { start: string; end: string }) => (new Date(v.end).getTime() - new Date(v.start).getTime()) / 3_600_000
    const virgo = ending.find((v) => v.sign === 'virgo' && v.end.startsWith('2026-03-02'))!
    expect(hours(virgo) * 60).toBeGreaterThan(3)
    expect(hours(virgo) * 60).toBeLessThan(8)
    const scorpio = ending.find((v) => v.sign === 'scorpio')!
    expect(scorpio.start.startsWith('2026-03-05')).toBe(true)
    expect(scorpio.end.startsWith('2026-03-07')).toBe(true)
    expect(hours(scorpio)).toBeCloseTo(28.6, 0)
    const taurus = ending.find((v) => v.sign === 'taurus')!
    expect(taurus.end.startsWith('2026-03-21')).toBe(true)
    expect(Math.round(hours(taurus))).toBe(21)
    for (const v of march.voids) expect(new Date(v.start) < new Date(v.end)).toBe(true)
  })

  it('describes the Moon at a given moment', () => {
    const now = moonNow(new Date('2026-03-10T10:00:00Z'))
    expect(now.day.date).toBe('2026-03-10')
    expect(now.nextNew.time.startsWith('2026-03-19')).toBe(true)
    expect(now.nextFull.time.startsWith('2026-04-02')).toBe(true)
  })
})

describe('retrogrades', () => {
  const y2026 = retrogradesOfYear(2026)

  it('matches the published Mercury retrogrades of 2026', () => {
    const mercury = y2026.mercury.map((p) => [p.start.time.slice(0, 10), p.start.sign, p.start.degree, p.end.time.slice(0, 10), p.end.sign, p.end.degree])
    expect(mercury).toEqual([
      ['2026-02-26', 'pisces', 22, '2026-03-20', 'pisces', 8],
      ['2026-06-29', 'cancer', 26, '2026-07-23', 'cancer', 16],
      ['2026-10-24', 'scorpio', 20, '2026-11-13', 'scorpio', 5],
    ])
  })

  it('matches Venus 2026 and carries periods across the year boundary', () => {
    expect(y2026.venus).toHaveLength(1)
    expect(y2026.venus[0].start).toMatchObject({ sign: 'scorpio', degree: 8 })
    expect(y2026.venus[0].start.time.slice(0, 10)).toBe('2026-10-03')
    expect(y2026.venus[0].end).toMatchObject({ sign: 'libra', degree: 22 })
    expect(y2026.mars).toHaveLength(0)
    // Jupiter turned retrograde in Nov 2025 and direct in Mar 2026.
    expect(y2026.jupiter[0].start.time.slice(0, 7)).toBe('2025-11')
    expect(y2026.jupiter[0].end.time.slice(0, 7)).toBe('2026-03')
    expect(y2026.pluto[0].start).toMatchObject({ sign: 'aquarius', degree: 5 })
  })

  it('finds the Mars retrograde of 2024/25 from both years', () => {
    const fromEnd = retrogradesOfYear(2025).mars[0]
    const fromStart = retrogradesOfYear(2024).mars.at(-1)!
    expect(fromEnd.start.time).toBe(fromStart.start.time)
    expect(fromEnd.start.time.slice(0, 10)).toBe('2024-12-06')
    expect(fromEnd.start).toMatchObject({ sign: 'leo', degree: 6 })
    expect(fromEnd.end.time.slice(0, 10)).toBe('2025-02-24')
    expect(fromEnd.end).toMatchObject({ sign: 'cancer', degree: 17 })
  })
})
