import { describe, expect, it } from 'vitest'
import { adjacentCardIds, cardIdsOfSuit, relatedCardIds, suitOf } from './cardLinks'
import { TAROT_YES_NO } from '../data/tarotYesNo'

describe('card link graph', () => {
  it('covers the deck with five suits of 22 + 4×14 cards', () => {
    expect(cardIdsOfSuit('major')).toHaveLength(22)
    for (const s of ['wands', 'cups', 'swords', 'pentacles'] as const) expect(cardIdsOfSuit(s)).toHaveLength(14)
    expect(suitOf(0)).toBe('major')
    expect(suitOf(22)).toBe('wands')
    expect(suitOf(77)).toBe('pentacles')
  })

  it('links every card to four distinct same-suit siblings, never itself or its neighbours', () => {
    for (let id = 0; id < 78; id++) {
      const related = relatedCardIds(id, 4)
      const { prev, next } = adjacentCardIds(id)
      expect(new Set(related).size).toBe(4)
      for (const r of related) {
        expect(suitOf(r)).toBe(suitOf(id))
        expect([id, prev, next]).not.toContain(r)
      }
    }
  })

  it('gives every card inbound links from its suit', () => {
    const inbound = new Map<number, number>()
    for (let id = 0; id < 78; id++) for (const r of relatedCardIds(id, 4)) inbound.set(r, (inbound.get(r) ?? 0) + 1)
    for (let id = 0; id < 78; id++) expect(inbound.get(id) ?? 0).toBeGreaterThanOrEqual(2)
  })

  it('has a yes/no answer for all 78 cards', () => {
    expect(TAROT_YES_NO).toHaveLength(78)
  })
})
