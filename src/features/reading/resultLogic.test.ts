import { describe, expect, it } from 'vitest'
import { cardElementSynergy, decisionMirrorTexts, eastWestHarmony, moonBadgeLabel, seededPicker, summaryParts } from './resultLogic'
import { hashSeed, pickVariant } from './logic'

describe('reading result logic', () => {
  it('relates western and Chinese elements like v1', () => {
    expect(eastWestHarmony('fire', 'fire')).toBe('identical')
    expect(eastWestHarmony('air', 'metal')).toBe('identical')
    expect(eastWestHarmony('fire', 'earth')).toBe('productive')
    expect(eastWestHarmony('water', 'fire')).toBe('conflicting')
    expect(eastWestHarmony('earth', 'fire')).toBe('productive')
  })

  it('finds the dominant card element (≥ 40 % of the minor arcana)', () => {
    // wands 22, 23 (fire), cups 36 (water), major 0.
    expect(cardElementSynergy('fire', [22, 23, 36, 0])).toEqual({ dominant: 'fire', synergy: 'same' })
    expect(cardElementSynergy('wood', [22, 23, 36])).toEqual({ dominant: 'fire', synergy: 'supports' })
    expect(cardElementSynergy('water', [22, 23, 36])).toEqual({ dominant: 'fire', synergy: 'weakens' })
    expect(cardElementSynergy('fire', [0, 1, 2])).toEqual({ dominant: null, synergy: null })
  })

  it('picks seeded variants and summary parts from one style index', () => {
    const table: Record<string, unknown> = {
      'legung.result.summaryIntro': ['i0', 'i1'],
      'legung.result.summaryMiddle': ['m0', 'm1'],
      'legung.result.summaryEnd': ['e0', 'e1'],
      'legung.result.summaryConclusions': ['c0', 'c1'],
      list: ['a', 'b', 'c'],
    }
    const raw = (k: string) => table[k]
    const index = hashSeed('7:summary') % 2
    expect(summaryParts(raw, 3, 7)).toEqual({ intro: `i${index}`, middle: `m${index}`, end: `e${index}`, conclusion: `c${index}` })
    expect(seededPicker(raw, 7)('list')).toBe(pickVariant(['a', 'b', 'c'], hashSeed('7:list:')))
    expect(seededPicker(raw, 7)('missing')).toBe('missing')
    expect(decisionMirrorTexts(() => ['x', 'y', 'z'], [1, 2]).intro).toBe('x')
    expect(moonBadgeLabel('Mondzeichen (symbolisch)')).toBe('Mondzeichen')
  })
})
