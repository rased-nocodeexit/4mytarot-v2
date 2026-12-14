import { describe, expect, it } from 'vitest'
import { addDays, horoscopeFacts, mondayKeyOf, periodSky, signSky, solarHouse, weekdayOf } from './sky'

describe('calendar helpers', () => {
  it('adds days and finds the Monday across month, year and DST edges', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2027-03-28', 1)).toBe('2027-03-29')
    expect(mondayKeyOf('2026-12-20')).toBe('2026-12-14')
    expect(mondayKeyOf('2026-12-14')).toBe('2026-12-14')
    expect(mondayKeyOf('2027-01-01')).toBe('2026-12-28')
    expect(weekdayOf('2026-12-19')).toBe(6)
  })

  it('counts whole-sign solar houses from the sun sign', () => {
    expect(solarHouse('aries', 'aries')).toBe(1)
    expect(solarHouse('pisces', 'aries')).toBe(12)
    expect(solarHouse('libra', 'aries')).toBe(7)
    expect(solarHouse('aries', 'pisces')).toBe(2)
  })
})

describe('periodSky (daily)', () => {
  const sky = periodSky('daily', '2026-12-15')

  it('reports the Moon leaving Aquarius for Pisces early on 15 December 2026 (Zurich)', () => {
    expect(sky.days).toEqual(['2026-12-15'])
    expect(sky.moon.map((m) => m.sign)).toEqual(['aquarius', 'pisces'])
    const [first, second] = sky.moon
    expect(first).toMatchObject({ enters: false, leaves: true })
    expect(second).toMatchObject({ enters: true, leaves: false })
    // Ingress 05:35 Zurich = 04:35 UTC; stays are cut at Zurich midnight (23:00 UTC in winter).
    expect(second.start.slice(0, 16)).toBe('2026-12-15T04:35')
    expect(first.start).toBe('2026-12-14T23:00:00.000Z')
    expect(second.end).toBe('2026-12-15T23:00:00.000Z')
  })

  it('has the phase, the Sun and the retrograde planets of the day', () => {
    expect(sky.phase).toBe('waxingCrescent')
    expect(sky.illumination).toBeGreaterThan(20)
    expect(sky.illumination).toBeLessThan(45)
    expect(sky.sun).toBe('sagittarius')
    expect(sky.retrogrades.map((r) => r.planet)).toEqual(expect.arrayContaining(['jupiter', 'uranus']))
    expect(sky.events).toEqual([])
  })

  it('lists the Sun entering Capricorn on 21 December 2026', () => {
    const solstice = periodSky('daily', '2026-12-21')
    expect(solstice.events).toContainEqual(expect.objectContaining({ kind: 'ingress', body: 'sun', sign: 'capricorn', day: '2026-12-21' }))
    expect(solstice.sun).toBe('sagittarius')
  })

  it('reads the sky per sign: the house of each Moon stay differs by sign', () => {
    expect(signSky(sky, 'aries').moon.map((m) => m.house)).toEqual([11, 12])
    expect(signSky(sky, 'virgo').moon.map((m) => m.house)).toEqual([6, 7])
    expect(signSky(sky, 'pisces').moon.map((m) => m.house)).toEqual([12, 1])
    expect(signSky(sky, 'aries').retrogrades.find((r) => r.planet === 'jupiter')?.house).toBe(5)
  })
})

describe('periodSky (weekly)', () => {
  it('covers Monday to Sunday with every Moon stay and the first quarter on Thursday', () => {
    const sky = periodSky('weekly', '2026-12-14')
    expect(sky.days).toHaveLength(7)
    expect(sky.days.at(-1)).toBe('2026-12-20')
    expect(sky.moon.map((m) => m.sign)).toEqual(['aquarius', 'pisces', 'aries', 'taurus'])
    expect(sky.events).toContainEqual(expect.objectContaining({ kind: 'quarter', phase: 'firstQuarter', sign: 'pisces', day: '2026-12-17' }))
    // Key days for Aries: the quarter, and the Moon in Aries (17–19 December).
    expect(horoscopeFacts('weekly', '2026-12-14', 'aries').forSign.keyDays).toEqual(['2026-12-17', '2026-12-18', '2026-12-19'])
  })

  it('glues a Moon stay across a month boundary and rejects a period that is not a Monday', () => {
    const sky = periodSky('weekly', '2026-12-28')
    for (let i = 1; i < sky.moon.length; i++) expect(sky.moon[i].sign).not.toBe(sky.moon[i - 1].sign)
    expect(() => periodSky('weekly', '2026-12-15')).toThrow(/Monday/)
  })
})
