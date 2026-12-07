import { describe, expect, it } from 'vitest'
import { currentNewMoonInstant, isNewMoonDay, newMoonWindowStart, nextNewMoon } from './moon'

describe('new moon window (v1 send-new-moon-emails)', () => {
  it('detects the reference new moon and its ±12 h window', () => {
    const instant = new Date('2000-01-06T18:14:00Z')
    expect(isNewMoonDay(instant)).toBe(true)
    expect(isNewMoonDay(new Date(instant.getTime() + 11 * 3600_000))).toBe(true)
    expect(isNewMoonDay(new Date(instant.getTime() - 11 * 3600_000))).toBe(true)
    expect(isNewMoonDay(new Date(instant.getTime() + 3 * 86_400_000))).toBe(false)
  })

  it('keys both sides of midnight to the same new moon', () => {
    const instant = nextNewMoon(new Date('2026-11-29T12:00:00Z'))
    const before = new Date(instant.getTime() - 6 * 3600_000)
    const after = new Date(instant.getTime() + 6 * 3600_000)
    expect(Math.abs(currentNewMoonInstant(before).getTime() - currentNewMoonInstant(after).getTime())).toBeLessThan(1000)
    expect(newMoonWindowStart(before).getTime()).toBeLessThan(before.getTime())
  })

  it('finds a new moon roughly every 29.5 days', () => {
    const a = nextNewMoon(new Date('2026-01-01T00:00:00Z'))
    const b = nextNewMoon(new Date(a.getTime() + 86_400_000))
    expect((b.getTime() - a.getTime()) / 86_400_000).toBeCloseTo(29.53, 1)
  })
})
