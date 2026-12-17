import { describe, expect, it } from 'vitest'
import { computeInsights, type InsightReading } from './insights'

const reading = (day: string, cards: [number, boolean][], topic: string | null = 'love', layout: string | null = 'basic'): InsightReading => ({
  day,
  topic,
  layout,
  cards: cards.map(([cardId, reversed]) => ({ cardId, reversed })),
})

describe('app insights', () => {
  const readings = [
    reading('2026-12-02', [[16, false], [36, true], [0, false]], 'love', 'basic'),
    reading('2026-12-10', [[16, true], [50, false], [64, false]], 'career', 'celticCross'),
    reading('2026-12-11', [[36, false]], 'love', 'basic'),
    reading('2026-11-30', [[1, false]], 'love', 'basic'),
  ]
  const daily = [
    { cardId: 16, reversed: false, day: '2026-12-15' },
    { cardId: 22, reversed: false, day: '2026-12-16' },
    { cardId: 23, reversed: true, day: '2026-12-17' },
    { cardId: 2, reversed: false, day: '2026-11-01' },
  ]

  it('counts one month: cards, suits, shares, recurring cards, topics, spreads, days', () => {
    const s = computeInsights(readings, daily, { month: '2026-12', today: '2026-12-17' })
    expect(s.month).toBe('2026-12')
    expect(s.readings).toBe(3)
    expect(s.dailyCards).toBe(3)
    expect(s.totalCards).toBe(10)
    expect(s.activeDays).toBe(6)
    expect(s.topCards[0]).toEqual({ cardId: 16, count: 3, reversed: 1 })
    expect(s.recurringCards).toEqual([
      { cardId: 16, count: 3, reversed: 1 },
      { cardId: 36, count: 2, reversed: 1 },
    ])
    expect(s.suits).toEqual({ major: 4, wands: 2, cups: 2, swords: 1, pentacles: 1 })
    expect(s.majorShare).toBe(0.4)
    expect(s.reversedShare).toBe(0.3)
    expect(s.topics).toEqual([
      { topic: 'love', count: 2 },
      { topic: 'career', count: 1 },
    ])
    expect(s.layouts).toEqual([
      { layout: 'basic', count: 2 },
      { layout: 'celticCross', count: 1 },
    ])
    expect(s.streak).toEqual({ current: 3, best: 3, drawnToday: true })
    expect(s.months).toEqual(['2026-12', '2026-11'])
    expect(s.allTime).toMatchObject({ readings: 4, dailyCards: 4, totalCards: 12 })
  })

  it('adds names when given and is empty for a month without data', () => {
    const names = Array.from({ length: 78 }, (_, i) => `Card ${i}`)
    const s = computeInsights(readings, daily, { month: '2026-10', today: '2026-12-17', names })
    expect(s.totalCards).toBe(0)
    expect(s.topCards).toEqual([])
    expect(s.majorShare).toBe(0)
    expect(s.reversedShare).toBe(0)
    expect(s.activeDays).toBe(0)
    expect(s.allTime.topCards[0]).toMatchObject({ cardId: 16, name: 'Card 16' })
  })

  it('handles no data at all', () => {
    const s = computeInsights([], [], { month: '2026-12', today: '2026-12-17' })
    expect(s).toMatchObject({ readings: 0, dailyCards: 0, totalCards: 0, recurringCards: [], topics: [], layouts: [], streak: { current: 0, best: 0, drawnToday: false } })
    expect(s.months).toEqual(['2026-12'])
  })
})
