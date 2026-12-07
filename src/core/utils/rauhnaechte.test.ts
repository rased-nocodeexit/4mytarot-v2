import { describe, expect, it } from 'vitest'
import { NIGHT_COUNT, drawNightCard, nightLabel, rauhnachtSeason, seasonLabel } from './rauhnaechte'

describe('rauhnachtSeason', () => {
  it('names the season by its December', () => {
    expect(rauhnachtSeason(new Date(2026, 10, 4))).toBe(2026)
    expect(rauhnachtSeason(new Date(2026, 11, 31))).toBe(2026)
  })

  it('keeps the old season until the last night is over', () => {
    expect(rauhnachtSeason(new Date(2027, 0, 5))).toBe(2026)
    expect(rauhnachtSeason(new Date(2027, 0, 6))).toBe(2026)
    expect(rauhnachtSeason(new Date(2027, 0, 7))).toBe(2027)
  })
})

describe('seasonLabel', () => {
  it('pads the following year', () => {
    expect(seasonLabel(2026)).toBe('2026/27')
    expect(seasonLabel(2099)).toBe('2099/00')
    expect(seasonLabel(2008)).toBe('2008/09')
  })
})

describe('nightLabel', () => {
  it('runs from 24/25 December to 4/5 January', () => {
    expect(nightLabel(0)).toBe('24./25. Dezember')
    expect(nightLabel(6)).toBe('30./31. Dezember')
    expect(nightLabel(7)).toBe('31. Dezember/1. Januar')
    expect(nightLabel(8)).toBe('1./2. Januar')
    expect(nightLabel(NIGHT_COUNT - 1)).toBe('4./5. Januar')
  })
})

describe('drawNightCard', () => {
  it('never repeats a card and stays inside the deck', () => {
    const drawn: number[] = []
    for (let i = 0; i < 78; i++) {
      const card = drawNightCard(drawn)
      expect(card).not.toBeNull()
      expect(card).toBeGreaterThanOrEqual(0)
      expect(card).toBeLessThan(78)
      expect(drawn).not.toContain(card)
      drawn.push(card as number)
    }
    expect(drawNightCard(drawn)).toBeNull()
  })

  it('handles the top of the random range', () => {
    expect(drawNightCard([], () => 0)).toBe(0)
    expect(drawNightCard([], () => 0.999999)).toBe(77)
  })
})
