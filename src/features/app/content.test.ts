import { describe, expect, it } from 'vitest'
import { LAYOUTS, type LayoutType } from '@/features/reading/logic'
import { LOCALES } from '@/routes/locales'
import { buildAppContent, contentVersion } from './content'
import { badStrings } from './testing'

describe('app content', () => {
  it.each(LOCALES)('has all 78 cards and every spread in %s, without empty texts', async (lang) => {
    const content = await buildAppContent(lang)
    expect(content.lang).toBe(lang)
    expect(content.cards).toHaveLength(78)
    expect(new Set(content.cards.map((c) => c.id)).size).toBe(78)
    for (const card of content.cards) {
      expect(card.name, `card ${card.id}`).not.toBe('')
      expect(card.meaning.upright, `card ${card.id} upright`).not.toBe('')
      expect(card.meaning.reversed, `card ${card.id} reversed`).not.toBe('')
      expect(card.keywords.upright.length, `card ${card.id} keywords`).toBeGreaterThan(0)
      expect(card.image).toMatch(/^\/cards\/rws\/[a-z0-9-]+\.jpg$/)
      expect(card.image).toBe(`/cards/rws/${card.key}.jpg`)
      expect(card.arcana === 'major' ? card.suit === null : card.suit !== null).toBe(true)
    }
    expect(content.cards.filter((c) => c.arcana === 'major')).toHaveLength(22)
    expect(content.spreads.length).toBeGreaterThan(0)
    for (const spread of content.spreads) {
      expect(spread.name, spread.id).not.toBe('')
      expect(spread.positions).toHaveLength(spread.cardCount)
      for (const p of spread.positions) expect(p.label, `${spread.id} position`).not.toBe('')
      // The ids the reading, interpretation and save APIs use, in the layout's order.
      expect(spread.positions.map((p) => p.id)).toEqual([...LAYOUTS[spread.id as LayoutType].positions])
    }
    expect(content.spreads.find((s) => s.id === 'basic')?.access).toBe('free')
  }, 60_000)

  it('keys the version on the content', async () => {
    const a = await buildAppContent('de')
    const b = await buildAppContent('de')
    expect(a.version).toBe(b.version)
    expect(a.version).toMatch(/^[0-9a-f]{16}$/)
    expect(contentVersion({ x: 1 })).not.toBe(contentVersion({ x: 2 }))
    expect((await buildAppContent('tr')).version).not.toBe(a.version)
  }, 60_000)
})

describe('app content, milestone 4', () => {
  it.each(LOCALES)('has spread details, diagrams, the New Year spread and the reading steps in %s', async (lang) => {
    const content = await buildAppContent(lang)
    for (const spread of content.spreads) {
      expect(spread.diagram.slots, spread.id).toHaveLength(spread.cardCount)
      expect(spread.detail.example.steps, spread.id).toHaveLength(spread.cardCount)
      expect(spread.detail.whenToUse.length, spread.id).toBeGreaterThan(0)
    }
    expect(content.spreads.find((s) => s.id === 'celticCross')?.diagram.slots[1].rotation).toBe(90)
    const ny = content.newYearSpread
    expect(ny.positions).toHaveLength(13)
    expect(ny.diagram.slots).toHaveLength(13)
    expect(ny.positions[12].optional).toBe(true)
    expect(ny.exampleCards).toHaveLength(13)
    expect(ny.related.rauhnaechte !== null).toBe(lang === 'de')
    expect(content.reading.topics).toHaveLength(7)
    expect(content.reading.topics.reduce((n, t) => n + t.subtopics.length, 0)).toBe(36)
    expect(content.reading.perspectives).toHaveLength(3)
    expect(badStrings({ spreads: content.spreads, newYearSpread: ny, spreadsCopy: content.spreadsCopy, reading: content.reading })).toEqual([])
  }, 60_000)
})
