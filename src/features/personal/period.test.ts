import { describe, expect, it } from 'vitest'
import { pickVariant } from '@/features/member/variant'
import { dayKey, isoWeekKey, mondayOfIsoWeek, monthKey, monthStartKey, PERIOD_KEY_RE, weekStartKey, yearKey } from './period'
import { userSigns } from './signs'

describe('period keys (Europe/Zurich)', () => {
  it('uses the Zurich calendar day', () => {
    // 23:30 UTC on 29 Nov = 00:30 on 30 Nov in Zurich (CET, UTC+1).
    expect(dayKey(new Date('2026-11-29T23:30:00Z'))).toBe('2026-11-30')
    expect(dayKey(new Date('2026-11-29T22:30:00Z'))).toBe('2026-11-29')
    // Summer time (UTC+2).
    expect(dayKey(new Date('2026-06-30T22:30:00Z'))).toBe('2026-07-01')
  })

  it('weeks start on Monday and use ISO week numbers', () => {
    const sunday = new Date('2026-11-29T12:00:00Z')
    expect(weekStartKey(sunday)).toBe('2026-11-23')
    expect(isoWeekKey(sunday)).toBe('2026-W48')
    expect(isoWeekKey(new Date('2026-11-30T12:00:00Z'))).toBe('2026-W49')
    // Year boundaries: 1 Jan 2027 (Fri) belongs to 2026-W53; 29 Dec 2025 (Mon) to 2026-W01.
    expect(isoWeekKey(new Date('2027-01-01T12:00:00Z'))).toBe('2026-W53')
    expect(isoWeekKey(new Date('2025-12-29T12:00:00Z'))).toBe('2026-W01')
    expect(mondayOfIsoWeek('2026-W48')).toBe('2026-11-23')
    expect(mondayOfIsoWeek('2026-W01')).toBe('2025-12-29')
    expect(mondayOfIsoWeek('nope')).toBeNull()
  })

  it('months and years', () => {
    const now = new Date('2026-12-31T23:30:00Z') // already 2027 in Zurich
    expect(monthKey(now)).toBe('2027-01')
    expect(monthStartKey(now)).toBe('2027-01-01')
    expect(yearKey(now)).toBe('2027')
  })

  it('every key matches the schema pattern', () => {
    const now = new Date()
    for (const k of [dayKey(now), isoWeekKey(now), monthKey(now), yearKey(now), `${dayKey(now)}:love`]) expect(k).toMatch(PERIOD_KEY_RE)
    expect('2026-11-29:Love').not.toMatch(PERIOD_KEY_RE)
  })
})

describe('userSigns', () => {
  const base = { birth: { date: null, time: null, place: null }, signOverrides: { sun: null, moon: null, rising: null } }
  it('prefers manual signs', () => {
    expect(userSigns({ ...base, signOverrides: { sun: 'leo', moon: 'pisces', rising: 'aries' } })).toEqual({ sun: 'leo', moon: 'pisces', rising: 'aries' })
  })
  it('calculates sun and moon from the birth date', () => {
    const s = userSigns({ ...base, birth: { date: '1990-08-10', time: '12:00', place: null } })
    expect(s.sun).toBe('leo')
    expect(s.moon).not.toBeNull()
    expect(s.rising).toBeNull()
  })
  it('null without data', () => {
    expect(userSigns(base)).toEqual({ sun: null, moon: null, rising: null })
  })
})

describe('pickVariant (v1 saved readings)', () => {
  it('is stable per seed and passes plain strings through', () => {
    const v = ['a', 'b', 'c', 'd']
    expect(pickVariant(v, 'x-1')).toBe(pickVariant(v, 'x-1'))
    expect(v).toContain(pickVariant(v, 'seed'))
    expect(pickVariant('plain', 's')).toBe('plain')
    expect(pickVariant([], 's')).toBe('')
  })
})
