/**
 * Cross-checks against published values:
 *  - full and new moons 2027, Zurich local time (timeanddate.com, "Moon Phases 2027 – Zürich",
 *    fetched 8 Dec 2026): every value agrees within two minutes (largest gap: full moon 18 Jul, 17:44 published, 17:45:36 computed).
 *  - eclipses 2027 (timeanddate.com, Zürich): penumbral lunar eclipse 20/21 Feb, 22:12–02:13 CET,
 *    maximum 00:12, visible; partial solar eclipse 2 Aug, maximum 11:07 CEST, magnitude 0.629
 *    (≈ 55 % of the Sun's area). Worldwide: annular 6 Feb, total 2 Aug; penumbral lunar
 *    eclipses 18 Jul and 17 Aug (NASA eclipse catalogue).
 *  - blue moon: two full moons in May 2026 (1 and 31 May).
 */
import { describe, expect, it } from 'vitest'
import { daysBetween, fullMoonOutlook, moonDistanceKm, moonYear, zurichOffsetHours } from './moonYear'

const MIN = 60_000
const zurich = (iso: string) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Zurich', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .format(new Date(iso))
    .replace(',', '')
/** Published "YYYY-MM-DD HH:MM" Zurich time within ±2 minutes of the computed instant (published times are whole minutes; the lunar theories differ by seconds to a minute or so). */
const matchesLocal = (iso: string, published: string) => {
  const [d, t] = published.split(' ')
  const [h, m] = t.split(':').map(Number)
  const offset = zurichOffsetHours(new Date(iso))
  const expected = Date.parse(`${d}T00:00:00Z`) + ((h - offset) * 60 + m) * MIN
  return Math.abs(new Date(iso).getTime() - expected) <= 2 * MIN
}

const y2027 = moonYear(2027)

describe('moon year 2027', () => {
  it('has the twelve published full moons, with the Moon in the opposite sign of the Sun', () => {
    const published = [
      '2027-01-22 13:17', '2027-02-21 00:23', '2027-03-22 11:43', '2027-04-21 00:27', '2027-05-20 12:59', '2027-06-19 02:44',
      '2027-07-18 17:44', '2027-08-17 09:28', '2027-09-16 01:03', '2027-10-15 15:47', '2027-11-14 04:25', '2027-12-13 17:08',
    ]
    expect(y2027.fullMoons).toHaveLength(12)
    y2027.fullMoons.forEach((f, i) => expect(matchesLocal(f.time, published[i]), `${zurich(f.time)} vs ${published[i]}`).toBe(true))
    expect(y2027.fullMoons.map((f) => f.sign)).toEqual([
      'leo', 'virgo', 'libra', 'scorpio', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces', 'aries', 'taurus', 'gemini',
    ])
  })

  it('has the thirteen published new moons', () => {
    const published = [
      '2027-01-07 21:24', '2027-02-06 16:56', '2027-03-08 10:29', '2027-04-07 01:51', '2027-05-06 12:58', '2027-06-04 21:40', '2027-07-04 05:02',
      '2027-08-02 12:05', '2027-08-31 19:41', '2027-09-30 04:36', '2027-10-29 15:36', '2027-11-28 04:24', '2027-12-27 21:12',
    ]
    expect(y2027.newMoons).toHaveLength(13)
    y2027.newMoons.forEach((n, i) => expect(matchesLocal(n.time, published[i]), `${zurich(n.time)} vs ${published[i]}`).toBe(true))
  })

  it('uses Zurich day boundaries: the full moon of 20 Feb 23:24 UTC is on 21 Feb', () => {
    expect(zurich(y2027.fullMoons[1].time).startsWith('2027-02-21')).toBe(true)
  })

  it('marks supermoons by distance (< 360,000 km) and finds no blue moon in 2027', () => {
    expect(y2027.fullMoons.filter((f) => f.supermoon).map((f) => f.time.slice(0, 10))).toEqual(['2027-01-22'])
    expect(y2027.fullMoons[0].distanceKm).toBeGreaterThan(355_000)
    expect(y2027.fullMoons[0].distanceKm).toBeLessThan(360_000)
    // Apogee-side full moon in July: far away.
    expect(y2027.fullMoons[6].distanceKm).toBeGreaterThan(400_000)
    expect(y2027.fullMoons.some((f) => f.blueMoon)).toBe(false)
  })

  it('lists the eclipses of 2027 with their visibility from Zurich', () => {
    expect(y2027.lunarEclipses.map((e) => [e.peak.slice(0, 10), e.kind, e.visibility])).toEqual([
      ['2027-02-20', 'penumbral', 'visible'],
      ['2027-07-18', 'penumbral', 'none'],
      ['2027-08-17', 'penumbral', 'none'],
    ])
    const feb = y2027.lunarEclipses[0]
    expect(matchesLocal(feb.start, '2027-02-20 22:12')).toBe(true)
    expect(matchesLocal(feb.peak, '2027-02-21 00:12')).toBe(true)
    expect(matchesLocal(feb.end, '2027-02-21 02:13')).toBe(true)

    expect(y2027.solarEclipses.map((e) => [e.peak.slice(0, 10), e.kind])).toEqual([
      ['2027-02-06', 'annular'],
      ['2027-08-02', 'total'],
    ])
    expect(y2027.solarEclipses[0].local).toBeNull()
    const aug = y2027.solarEclipses[1].local!
    expect(aug.visibility).toBe('visible')
    expect(matchesLocal(aug.peak, '2027-08-02 11:07')).toBe(true)
    expect(aug.obscurationPercent).toBeGreaterThanOrEqual(50)
    expect(aug.obscurationPercent).toBeLessThanOrEqual(60)
  })
})

describe('other years', () => {
  it('finds the blue moon of May 2026 and the 2026 total lunar eclipse below the Swiss horizon', () => {
    const y2026 = moonYear(2026)
    expect(y2026.fullMoons.filter((f) => f.blueMoon).map((f) => f.time.slice(0, 10))).toEqual(['2026-05-31'])
    expect(y2026.fullMoons.find((f) => f.time.startsWith('2026-05-01'))!.blueMoon).toBe(false)
    // 3 Mar 2026: total, but at 12:33 Zurich time, with the Moon below the horizon.
    expect(y2026.lunarEclipses[0]).toMatchObject({ kind: 'total', visibility: 'none', umbralPercent: 100 })
  })
})

describe('full moon outlook', () => {
  it('lists the next twelve full moons from a day, with eclipses', () => {
    const o = fullMoonOutlook('2026-12-08')
    expect(o.fullMoons).toHaveLength(12)
    expect(o.fullMoons[0].time.slice(0, 10)).toBe('2026-12-24')
    expect(o.fullMoons[0].sign).toBe('cancer')
    expect(o.fullMoons[0].supermoon).toBe(true)
    expect(o.fullMoons[2]).toMatchObject({ lunarEclipse: 'penumbral' })
    expect(o.fullMoons[1].lunarEclipse).toBeNull()
  })

  it('keeps a full moon that happened earlier the same Zurich day', () => {
    // Full moon 22 Jan 2027, 13:17 Zurich time: the outlook of that day starts with it.
    expect(fullMoonOutlook('2027-01-22', 1).fullMoons[0].time.slice(0, 10)).toBe('2027-01-22')
    expect(fullMoonOutlook('2027-01-23', 1).fullMoons[0].time.slice(0, 10)).toBe('2027-02-20')
  })
})

describe('helpers', () => {
  it('counts calendar days and knows the Zurich offset', () => {
    expect(daysBetween('2026-12-08', '2026-12-24')).toBe(16)
    expect(daysBetween('2027-03-27', '2027-03-29')).toBe(2)
    expect(daysBetween('2026-12-08', '2026-12-08')).toBe(0)
    expect(zurichOffsetHours(new Date('2027-01-22T12:17:00Z'))).toBe(1)
    expect(zurichOffsetHours(new Date('2027-07-18T15:45:00Z'))).toBe(2)
    expect(moonDistanceKm(new Date('2027-01-22T12:17:50Z'))).toBeCloseTo(357_635, -2)
  })
})
