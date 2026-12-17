import { describe, expect, it } from 'vitest'
import { dueTimes, isDue, isValidTimeZone, localClock } from './schedule'

const device = (dailyCardTime: string | null, timeZone = 'Europe/Zurich', lastDailyCardDay: string | null = null) => ({ dailyCardTime, timeZone, lastDailyCardDay })

describe('daily-card push window', () => {
  // 2026-12-17 07:00 UTC = 08:00 in Zurich (CET, UTC+1).
  const at = (iso: string) => new Date(iso)

  it('reads the local clock of the device zone', () => {
    expect(localClock(at('2026-12-17T07:00:00Z'), 'Europe/Zurich')).toEqual({ day: '2026-12-17', minutes: 8 * 60 })
    expect(localClock(at('2026-12-17T07:00:00Z'), 'America/New_York')).toEqual({ day: '2026-12-17', minutes: 2 * 60 })
    // Kolkata is UTC+5:30: the half hour counts.
    expect(localClock(at('2026-12-17T02:30:00Z'), 'Asia/Kolkata')).toEqual({ day: '2026-12-17', minutes: 8 * 60 })
    // Summer time: Zurich is UTC+2 in July.
    expect(localClock(at('2026-07-01T06:00:00Z'), 'Europe/Zurich').minutes).toBe(8 * 60)
  })

  it('is due at the reminder minute and in the catch-up window after it, not before', () => {
    expect(isDue(device('08:00'), at('2026-12-17T07:00:00Z'))).toBe(true)
    expect(isDue(device('08:00'), at('2026-12-17T06:55:00Z'))).toBe(false)
    expect(isDue(device('08:00'), at('2026-12-17T07:05:00Z'))).toBe(true)
    expect(isDue(device('08:00'), at('2026-12-17T07:29:00Z'))).toBe(true)
    expect(isDue(device('08:00'), at('2026-12-17T07:30:00Z'))).toBe(false)
    // A time between two ticks goes out at the next tick.
    expect(isDue(device('08:03'), at('2026-12-17T07:05:00Z'))).toBe(true)
  })

  it('sends at most once a local day and never without a time or with a bad zone', () => {
    expect(isDue(device('08:00', 'Europe/Zurich', '2026-12-17'), at('2026-12-17T07:05:00Z'))).toBe(false)
    expect(isDue(device('08:00', 'Europe/Zurich', '2026-12-16'), at('2026-12-17T07:05:00Z'))).toBe(true)
    expect(isDue(device(null), at('2026-12-17T07:00:00Z'))).toBe(false)
    expect(isDue(device('08:00', 'Mars/Olympus'), at('2026-12-17T07:00:00Z'))).toBe(false)
    expect(isValidTimeZone('Europe/Istanbul')).toBe(true)
  })

  it('follows each device zone: one instant, different devices', () => {
    const now = at('2026-12-17T07:00:00Z')
    expect(isDue(device('08:00', 'Europe/Zurich'), now)).toBe(true)
    expect(isDue(device('08:00', 'Europe/Istanbul'), now)).toBe(false) // 10:00 there
    expect(isDue(device('10:00', 'Europe/Istanbul'), now)).toBe(true)
  })

  it('does not reach back over local midnight', () => {
    // 00:05 in Zurich: a 23:50 reminder is not sent as the new day's.
    const { day, times } = dueTimes(at('2026-12-16T23:05:00Z'), 'Europe/Zurich')
    expect(day).toBe('2026-12-17')
    expect(times[0]).toBe('00:00')
    expect(times.at(-1)).toBe('00:05')
    expect(isDue(device('23:50'), at('2026-12-16T23:05:00Z'))).toBe(false)
  })

  it('lists exactly the minutes of the window', () => {
    const { times } = dueTimes(at('2026-12-17T07:00:00Z'), 'Europe/Zurich', 30)
    expect(times).toHaveLength(30)
    expect(times[0]).toBe('07:31')
    expect(times.at(-1)).toBe('08:00')
  })
})
