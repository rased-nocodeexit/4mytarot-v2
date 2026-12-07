import { describe, expect, it } from 'vitest'
import {
  cardEnergyScore,
  cardStatistics,
  chartPoints,
  dominantSuit,
  energyBand,
  heatmapGrid,
  heatmapLevel,
  pickVariant,
  singleCardEnergy,
  smoothPath,
  twoCardEnergy,
  weekDisplay,
  wheelSegmentPath,
} from './logic'

describe('card statistics (v1 useCardStatistics)', () => {
  const readings = [
    { cards: [{ cardId: 0, reversed: false }, { cardId: 22, reversed: true }, { cardId: 0, reversed: true }] },
    { cards: [{ cardId: 40, reversed: false }] },
  ]
  const impulses = [
    { card_id: 0, card_reversed: false },
    { card_id: 13, card_reversed: true },
  ]

  it('counts readings and impulses per card, sorted by total', () => {
    const s = cardStatistics(readings, impulses, 5)
    expect(s.totalReadings).toBe(2)
    expect(s.totalImpulses).toBe(2)
    expect(s.totalCardsDrawn).toBe(6)
    expect(s.topCards[0]).toMatchObject({ cardId: 0, totalCount: 3, readingsCount: 2, impulsesCount: 1, reversedCount: 1, suit: 'major' })
  })

  it('breaks down suits and respects the limit', () => {
    const s = cardStatistics(readings, impulses, 2)
    expect(s.suitBreakdown).toEqual({ major: 4, wands: 1, cups: 1, swords: 0, pentacles: 0 })
    expect(s.topCards).toHaveLength(2)
    expect(dominantSuit(s.suitBreakdown)).toBe('major')
  })

  it('ignores invalid card ids', () => {
    const s = cardStatistics([{ cards: [{ cardId: 99, reversed: false }] }], [])
    expect(s.topCards).toHaveLength(0)
    expect(s.totalCardsDrawn).toBe(1)
  })
})

describe('card energy (v1 weekly/monthly/annual cards)', () => {
  it('single card: reversed or challenging Major Arcana', () => {
    expect(singleCardEnergy(1, false)).toBe('positive')
    expect(singleCardEnergy(1, true)).toBe('challenging')
    expect(singleCardEnergy(16, false)).toBe('challenging')
  })

  it('two cards: challenging from a score of 2', () => {
    expect(twoCardEnergy([{ id: 1, reversed: true }, { id: 2, reversed: false }])).toBe('positive')
    expect(twoCardEnergy([{ id: 13, reversed: true }, { id: 2, reversed: false }])).toBe('challenging')
  })

  it('picks variants with the v1 seed', () => {
    expect(pickVariant(['a', 'b', 'c'], 4)).toBe('b')
    expect(pickVariant('x', 7)).toBe('x')
    expect(pickVariant(undefined, 1)).toBe('')
  })

  it('annual energy scores and bands', () => {
    expect(cardEnergyScore(19, false)).toBe(85) // The Sun
    expect(cardEnergyScore(19, true)).toBe(60)
    expect(cardEnergyScore(16, false)).toBe(35) // The Tower
    expect(cardEnergyScore(16, true)).toBe(45)
    expect(cardEnergyScore(52, false)).toBe(35) // Three of Swords
    expect(energyBand(85)).toBe('high')
    expect(energyBand(60)).toBe('balanced')
    expect(energyBand(45)).toBe('reflective')
    expect(energyBand(30)).toBe('deep')
  })
})

describe('dates', () => {
  it('formats the week like v1', () => {
    expect(weekDisplay('2026-11-30')).toBe('30.11. - 6.12.2026')
    expect(weekDisplay('2026-12-28')).toBe('28.12. - 3.1.2027')
  })
})

describe('heatmap grid (v1 MonthlyHeatmap)', () => {
  it('pads to Monday-based weeks and fills missing days deterministically', () => {
    // December 2026 starts on a Tuesday.
    const g = heatmapGrid('2026-12-01', [{ date: '2026-12-03', score: 90, symbol: 'sun' }])
    expect(g.cells[0]).toBeNull()
    expect(g.cells[1]?.day).toBe(1)
    expect(g.cells[3]).toMatchObject({ day: 3, score: 90, symbol: 'sun' })
    expect(g.cells.length % 7).toBe(0)
    const again = heatmapGrid('2026-12-01', [])
    expect(again.cells[1]?.score).toBe(heatmapGrid('2026-12-01', []).cells[1]?.score)
  })

  it('maps scores to six levels', () => {
    expect([20, 40, 50, 60, 70, 90].map(heatmapLevel)).toEqual([0, 1, 2, 3, 4, 5])
  })
})

describe('chart geometry', () => {
  it('maps 0–100 into the padded box', () => {
    const pts = chartPoints([0, 100], 100, 100, { top: 0, right: 0, bottom: 0, left: 0 })
    expect(pts).toEqual([
      { x: 0, y: 100 },
      { x: 100, y: 0 },
    ])
  })

  it('builds a smooth path and wheel segments', () => {
    expect(smoothPath([{ x: 0, y: 0 }, { x: 10, y: 10 }])).toMatch(/^M0,0 C/)
    expect(wheelSegmentPath(0)).toMatch(/^M 150\.000 50\.000 A 100 100/)
  })
})
