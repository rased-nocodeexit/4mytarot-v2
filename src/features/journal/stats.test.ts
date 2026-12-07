import { describe, expect, it } from 'vitest'
import { computeStreak, journalMonths, mirrorStats, previousDay, previousMonth, suitOf, topSuit } from './stats'

describe('suitOf', () => {
  it('maps the v1 deck order', () => {
    expect(suitOf(0)).toBe('major')
    expect(suitOf(21)).toBe('major')
    expect(suitOf(22)).toBe('wands')
    expect(suitOf(35)).toBe('wands')
    expect(suitOf(36)).toBe('cups')
    expect(suitOf(49)).toBe('cups')
    expect(suitOf(50)).toBe('swords')
    expect(suitOf(63)).toBe('swords')
    expect(suitOf(64)).toBe('pentacles')
    expect(suitOf(77)).toBe('pentacles')
  })
  it('rejects ids outside the deck', () => {
    expect(suitOf(-1)).toBeNull()
    expect(suitOf(78)).toBeNull()
    expect(suitOf(1.5)).toBeNull()
  })
})

describe('day and month arithmetic', () => {
  it('steps over month and year boundaries', () => {
    expect(previousDay('2026-03-01')).toBe('2026-02-28')
    expect(previousDay('2028-03-01')).toBe('2028-02-29')
    expect(previousDay('2027-01-01')).toBe('2026-12-31')
    expect(previousMonth('2027-01')).toBe('2026-12')
    expect(previousMonth('2026-11')).toBe('2026-10')
  })
})

describe('computeStreak', () => {
  it('is zero without draws', () => {
    expect(computeStreak([], '2026-12-01')).toEqual({ current: 0, best: 0, drawnToday: false })
  })
  it('counts consecutive days up to today', () => {
    expect(computeStreak(['2026-11-29', '2026-11-30', '2026-12-01'], '2026-12-01')).toEqual({ current: 3, best: 3, drawnToday: true })
  })
  it('keeps the streak alive until today is over', () => {
    expect(computeStreak(['2026-11-29', '2026-11-30'], '2026-12-01')).toEqual({ current: 2, best: 2, drawnToday: false })
  })
  it('breaks after a missed day and remembers the best run', () => {
    const days = ['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-04', '2026-11-28', '2026-11-29']
    expect(computeStreak(days, '2026-12-01')).toEqual({ current: 0, best: 4, drawnToday: false })
    expect(computeStreak([...days, '2026-12-01'], '2026-12-01')).toEqual({ current: 1, best: 4, drawnToday: true })
  })
  it('runs across month boundaries and ignores duplicates, order and future days', () => {
    expect(computeStreak(['2026-12-01', '2026-11-30', '2026-11-30', '2026-12-02', 'nonsense'], '2026-12-01')).toEqual({
      current: 2,
      best: 2,
      drawnToday: true,
    })
  })
})

describe('mirrorStats', () => {
  const readings = [
    {
      topic: 'Love',
      day: '2026-11-03',
      cards: [
        { cardId: 0, reversed: false },
        { cardId: 36, reversed: true },
        { cardId: 64, reversed: false },
      ],
    },
    { topic: 'Career', day: '2026-11-20', cards: [{ cardId: 0, reversed: true }] },
    { topic: 'Love', day: '2026-10-31', cards: [{ cardId: 50, reversed: false }] },
    { topic: ' ', day: '2026-11-21', cards: [{ cardId: 99, reversed: false }] },
  ]
  const daily = [
    { cardId: 36, reversed: false, day: '2026-11-04' },
    { cardId: 0, reversed: false, day: '2026-11-05' },
    { cardId: 22, reversed: true, day: '2026-12-01' },
  ]

  it('summarises one month', () => {
    const s = mirrorStats(readings, daily, { month: '2026-11' })
    expect(s.readings).toBe(3)
    expect(s.dailyCards).toBe(2)
    expect(s.totalCards).toBe(6) // the invalid card id 99 is skipped
    expect(s.topCards[0]).toEqual({ cardId: 0, count: 3, reversed: 1 })
    expect(s.topCards[1]).toEqual({ cardId: 36, count: 2, reversed: 1 })
    expect(s.suits).toEqual({ major: 3, wands: 0, cups: 2, swords: 0, pentacles: 1 })
    expect(s.reversedShare).toBeCloseTo(2 / 6)
    // A tie is ordered by name; the blank topic is not counted.
    expect(s.topics).toEqual([
      { topic: 'Career', count: 1 },
      { topic: 'Love', count: 1 },
    ])
  })

  it('summarises all time and respects the limit', () => {
    const s = mirrorStats(readings, daily, { limit: 2 })
    expect(s.readings).toBe(4)
    expect(s.dailyCards).toBe(3)
    expect(s.totalCards).toBe(8)
    expect(s.topCards).toHaveLength(2)
    expect(s.topics).toEqual([
      { topic: 'Love', count: 2 },
      { topic: 'Career', count: 1 },
    ])
    expect(s.suits.wands).toBe(1)
    expect(s.suits.swords).toBe(1)
  })

  it('is empty for a month without data', () => {
    const s = mirrorStats(readings, daily, { month: '2025-01' })
    expect(s).toMatchObject({ readings: 0, dailyCards: 0, totalCards: 0, topCards: [], topics: [], reversedShare: 0 })
    expect(topSuit(s.suits)).toBeNull()
  })
})

describe('topSuit', () => {
  it('picks the most frequent suit, deck order on ties', () => {
    expect(topSuit({ major: 1, wands: 3, cups: 3, swords: 0, pentacles: 2 })).toEqual({ suit: 'wands', count: 3 })
  })
})

describe('journalMonths', () => {
  it('lists months with data plus the current one, newest first', () => {
    expect(journalMonths(['2026-10-02', '2026-08-30', '2026-10-31', '2027-01-01', 'x'], '2026-12')).toEqual(['2026-12', '2026-10', '2026-08'])
    expect(journalMonths([], '2026-12')).toEqual(['2026-12'])
    expect(journalMonths(['2026-01-01', '2026-02-01', '2026-03-01'], '2026-03', 2)).toEqual(['2026-03', '2026-02'])
  })
})
