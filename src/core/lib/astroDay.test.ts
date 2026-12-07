import { describe, expect, it } from 'vitest'
import { cardFor, mondayOf, moonAspect, moonPhase, moonSign, moonSignsOfWeek } from './astroDay'

describe('lunar ephemeris', () => {
  // Reference dates from published lunar calendars.
  it.each([
    ['2024-01-25T12:00Z', 'leo', 'full'],
    ['2024-01-11T12:00Z', 'capricorn', 'new'],
    ['2024-04-08T18:00Z', 'aries', 'new'], // total solar eclipse
  ])('%s → Moon in %s, %s', (iso, sign, phase) => {
    expect(moonSign(new Date(iso))).toBe(sign)
    expect(moonPhase(new Date(iso))).toBe(phase)
  })

  it('splits a week into consecutive Moon-sign runs covering 7 days', () => {
    const runs = moonSignsOfWeek(mondayOf(new Date('2026-10-18T12:00Z')))
    const days = runs.reduce((n, r) => n + Math.round((+r.to - +r.from) / 86400000) + 1, 0)
    expect(days).toBe(7)
    expect(runs[0].from.toISOString().slice(0, 10)).toBe('2026-10-12')
  })

  it('reports a conjunction when the Moon is in the sign itself', () => {
    const d = new Date('2024-01-25T12:00Z')
    expect(moonAspect('leo', d)).toBe('conjunction')
    expect(moonAspect('aquarius', d)).toBe('opposition')
  })
})

describe('card of the day', () => {
  it('is deterministic per sign and day and stays inside the deck', () => {
    expect(cardFor('aries', 'day:2026-10-18')).toBe(cardFor('aries', 'day:2026-10-18'))
    const ids = new Set(['aries', 'taurus', 'gemini', 'cancer'].map((s) => cardFor(s, 'day:2026-10-18')))
    expect(ids.size).toBeGreaterThan(1)
    for (let i = 0; i < 365; i++) {
      const id = cardFor('leo', `day:${i}`)
      expect(id).toBeGreaterThanOrEqual(0)
      expect(id).toBeLessThan(78)
    }
  })
})
