/**
 * The 2027 sky behind the yearly horoscopes, checked against published ephemerides:
 *   - Cafe Astrology event pages (fetched 8 Dec 2026): Mercury stations retrograde 9 Feb 2027,
 *     12:36 pm EST at 5°59′ Pisces and direct 3 Mar 2027 at 20°55′ Aquarius; Jupiter enters
 *     Virgo 26 Jul 2027, 12:49 am EDT.
 *   - Chani "2027 astrological key dates: retrogrades" (search summary, 8 Dec 2026): Mercury
 *     retrograde 9 Feb–3 Mar, 10 Jun–4 Jul (6°22′ Cancer → 27°28′ Gemini), 7–28 Oct (direct
 *     at 19°18′ Libra).
 *   - NASA GSFC eclipse tables (eclipse.gsfc.nasa.gov, SEdecade2021 / LEdecade2021, fetched
 *     8 Dec 2026), greatest eclipse in TD (TD − UT ≈ 70 s in 2027): annular solar 6 Feb
 *     16:00:47, total solar 2 Aug 10:07:49, penumbral lunar 20 Feb 23:14:06, 18 Jul 16:04:09,
 *     17 Aug 07:14:59.
 * Tolerances are a few minutes: different ephemerides and the TD/UT difference disagree by
 * about that much, and the pages show dates only.
 */
import { describe, expect, it } from 'vitest'
import { zurichDayKey } from '@/features/calendar/astro'
import { ECLIPSE_HOUSES, eclipsesOfYear, keyPeriodsForSign, planetIngresses, signAspect, solarHouse, yearSky, type YearSky } from './transits'

const MIN = 60_000
const near = (iso: string, expected: string, minutes: number) => expect(Math.abs(new Date(iso).getTime() - new Date(expected).getTime())).toBeLessThan(minutes * MIN)

let cached: YearSky | null = null
const sky2027 = () => (cached ??= yearSky(2027))

describe('ingresses', () => {
  it('finds Jupiter entering Virgo on 26 July 2027 (Cafe Astrology: 04:49 UTC)', () => {
    const list = planetIngresses('jupiter', new Date('2027-01-01T00:00:00Z'), new Date('2028-01-01T00:00:00Z'))
    expect(list.map((i) => i.sign)).toEqual(['virgo'])
    near(list[0].time, '2027-07-26T04:49:00Z', 10)
  })

  it('keeps Jupiter in Leo, then Virgo, and Saturn in Aries for the whole of 2027', () => {
    const sky = sky2027()
    expect(sky.stays.jupiter.map((s) => s.sign)).toEqual(['leo', 'virgo'])
    expect(sky.stays.jupiter[0].start).toBeNull()
    expect(sky.stays.jupiter[1].end).toBeNull()
    expect(sky.stays.saturn).toEqual([{ planet: 'saturn', sign: 'aries', start: null, end: null }])
    expect(sky.outer).toEqual({ uranus: ['gemini'], neptune: ['aries'], pluto: ['aquarius'] })
  })

  it('follows Mars back into Leo during its retrograde and out again', () => {
    expect(sky2027().stays.mars.map((s) => s.sign)).toEqual(['virgo', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn'])
    const [, leo] = sky2027().stays.mars
    expect(zurichDayKey(new Date(leo.start!))).toBe('2027-02-21')
    expect(zurichDayKey(new Date(leo.end!))).toBe('2027-05-14')
  })
})

describe('retrogrades', () => {
  it('has the three Mercury retrogrades of 2027 with their published dates and signs', () => {
    const merc = sky2027().retrogrades.mercury
    expect(merc.map((r) => [zurichDayKey(new Date(r.start.time)), zurichDayKey(new Date(r.end.time))])).toEqual([
      ['2027-02-09', '2027-03-03'],
      ['2027-06-10', '2027-07-04'],
      ['2027-10-07', '2027-10-28'],
    ])
    expect(merc.map((r) => [r.start.sign, r.end.sign])).toEqual([
      ['pisces', 'aquarius'],
      ['cancer', 'gemini'],
      ['scorpio', 'libra'],
    ])
    // Cafe Astrology: 12:36 pm EST = 17:36 UTC at 5°59′ Pisces; direct at 20°55′ Aquarius.
    near(merc[0].start.time, '2027-02-09T17:36:00Z', 15)
    expect([merc[0].start.degree, merc[0].end.degree]).toEqual([5, 20])
    // Chani: direct at 27°28′ Gemini and 19°18′ Libra.
    expect([merc[1].end.degree, merc[2].end.degree]).toEqual([27, 19])
  })

  it('has no Venus retrograde in 2027, one of Mars (Virgo → Leo) and Jupiter turning direct in April', () => {
    const sky = sky2027()
    expect(sky.retrogrades.venus).toEqual([])
    expect(sky.retrogrades.mars).toHaveLength(1)
    const mars = sky.retrogrades.mars[0]
    expect([zurichDayKey(new Date(mars.start.time)), mars.start.sign, zurichDayKey(new Date(mars.end.time)), mars.end.sign]).toEqual([
      '2027-01-10',
      'virgo',
      '2027-04-01',
      'leo',
    ])
    expect(sky.retrogrades.jupiter.map((r) => [zurichDayKey(new Date(r.start.time)), zurichDayKey(new Date(r.end.time))])).toEqual([['2026-12-13', '2027-04-13']])
    expect(sky.retrogrades.saturn.map((r) => [zurichDayKey(new Date(r.start.time)), zurichDayKey(new Date(r.end.time))])).toEqual([['2027-08-09', '2027-12-24']])
  })
})

describe('eclipses', () => {
  it('finds the five eclipses of 2027 within minutes of NASA, with the eclipse point', () => {
    const list = eclipsesOfYear(2027)
    expect(list.map((e) => [e.body, e.type, e.sign])).toEqual([
      ['sun', 'annular', 'aquarius'],
      ['moon', 'penumbral', 'virgo'],
      ['moon', 'penumbral', 'capricorn'],
      ['sun', 'total', 'leo'],
      ['moon', 'penumbral', 'aquarius'],
    ])
    const nasaTd = ['2027-02-06T16:00:47Z', '2027-02-20T23:14:06Z', '2027-07-18T16:04:09Z', '2027-08-02T10:07:49Z', '2027-08-17T07:14:59Z']
    list.forEach((e, i) => near(e.time, nasaTd[i], 4))
    // The total solar eclipse of 2 August falls at about 10° Leo.
    expect(list[3].degree).toBe(9)
  })
})

describe('relation to a sun sign', () => {
  it('counts whole-sign solar houses and the aspects between signs', () => {
    expect(solarHouse('aries', 'aries')).toBe(1)
    expect(solarHouse('leo', 'aries')).toBe(5)
    expect(solarHouse('aries', 'libra')).toBe(7)
    expect(solarHouse('virgo', 'pisces')).toBe(7)
    expect(solarHouse('pisces', 'aries')).toBe(12)
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(signAspect)).toEqual([
      'conjunction', null, 'sextile', 'square', 'trine', null, 'opposition', null, 'trine', 'square', 'sextile', null,
    ])
  })

  it('gives every sign its own list of key periods, in time order', () => {
    const sky = sky2027()
    const signs = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'] as const
    const lists = signs.map((s) => keyPeriodsForSign(sky, s))
    expect(new Set(lists.map((l) => JSON.stringify(l))).size).toBe(12)
    for (const list of lists) {
      expect(list.filter((p) => p.kind === 'retrograde')).toHaveLength(6) // 3 × Mercury, Mars, Jupiter, Saturn
      for (const p of list) if (p.kind === 'eclipse') expect(ECLIPSE_HOUSES).toContain(p.house)
    }
    // Leo: Jupiter in its own sign until July, the total solar eclipse in its sign, Mars passing through.
    const leo = keyPeriodsForSign(sky, 'leo')
    expect(leo.find((p) => p.kind === 'stay' && p.planet === 'jupiter')).toMatchObject({ sign: 'leo', house: 1 })
    expect(leo.filter((p) => p.kind === 'eclipse').map((p) => p.kind === 'eclipse' && p.eclipse.type)).toEqual(['annular', 'total', 'penumbral'])
    expect(leo.filter((p) => p.kind === 'visit').map((p) => p.kind === 'visit' && p.planet)).toEqual(['mars', 'venus'])
    // Libra: Saturn in the opposite sign all year.
    expect(keyPeriodsForSign(sky, 'libra').find((p) => p.kind === 'stay' && p.planet === 'saturn')).toMatchObject({ sign: 'aries', house: 7 })
  })
})
