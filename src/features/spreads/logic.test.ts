import { describe, expect, it } from 'vitest'
import { LAYOUTS } from '@/features/reading/logic'
import { LOCALES } from '@/routes/locales'
import { SPREADS } from '@/routes/calendar'
import { SPREADS_COPY } from './copy'
import { DIAGRAMS, NEW_YEAR_CARD_COUNT, SPREAD_ORDER, isToolSpread, spreadAccess, spreadCardCount, spreadFromParam, spreadParams, startHref } from './logic'
import { NEW_YEAR_EXAMPLE_CARDS } from './newYearCopy'

describe('spreads library data', () => {
  it('covers exactly the reading tool layouts plus the page-only spreads, and the registered spread routes', () => {
    expect([...SPREAD_ORDER].sort()).toEqual([...SPREADS].sort())
    expect(SPREAD_ORDER.filter(isToolSpread).sort()).toEqual(Object.keys(LAYOUTS).sort())
    expect(SPREAD_ORDER.filter((id) => !isToolSpread(id))).toEqual(['newYear'])
  })

  it('takes the access level from the tool; the New Year spread is free', () => {
    expect(spreadAccess('basic')).toBe('free')
    expect(spreadAccess('loveCross')).toBe('premium')
    expect(spreadAccess('celticCross')).toBe('premium')
    expect(spreadAccess('celticCross10')).toBe('premium')
    expect(spreadAccess('decisionMirror')).toBe('subscription')
    expect(spreadAccess('newYear')).toBe('free')
  })

  it('links into the tool with the layout preselected', () => {
    expect(startHref('/de/legung/', 'celticCross')).toBe('/de/legung/?layout=celticCross')
  })

  it('maps the English slug param both ways', () => {
    for (const { spread } of spreadParams()) expect(spreadFromParam(spread)).not.toBeNull()
    expect(spreadFromParam('keltisches-kreuz')).toBeNull()
    expect(spreadFromParam('celtic-cross')).toBe('celticCross')
    expect(spreadFromParam('new-year-spread')).toBe('newYear')
  })

  it('draws one diagram slot per position', () => {
    for (const id of SPREAD_ORDER) expect(DIAGRAMS[id].slots).toHaveLength(spreadCardCount(id))
    expect(spreadCardCount('newYear')).toBe(13)
  })

  it('keeps the New Year wheel inside its box, the motto card in the centre and optional', () => {
    const { width, height, card, slots } = DIAGRAMS.newYear
    const half = { x: card / 2, y: (card * 1.5) / 2 }
    for (const s of slots) {
      expect(s.x - half.x).toBeGreaterThanOrEqual(0)
      expect(s.x + half.x).toBeLessThanOrEqual(width)
      expect(s.y - half.y).toBeGreaterThanOrEqual(0)
      expect(s.y + half.y).toBeLessThanOrEqual(height)
    }
    // January at one o'clock (right of the top), December at twelve (straight up).
    expect(slots[0].x).toBeGreaterThan(50)
    expect(slots[11]).toEqual({ x: 50, y: 12 })
    expect(slots[12]).toEqual({ x: 50, y: 50, optional: true })
  })
})

describe('spreads copy', () => {
  it('has a reflection step per position and SEO-safe lengths in every language', () => {
    for (const locale of LOCALES) {
      const copy = SPREADS_COPY[locale]
      expect(copy.hub.metaTitle.length, `${locale} hub title`).toBeLessThanOrEqual(60)
      expect(copy.hub.metaDescription.length, `${locale} hub description`).toBeLessThanOrEqual(155)
      expect(copy.page.cards).toContain('{count}')
      for (const id of SPREAD_ORDER) {
        const s = copy.spreads[id]
        expect(s.example.steps, `${locale} ${id} steps`).toHaveLength(spreadCardCount(id))
        // The New Year title carries the year (4 digits) in place of {year}.
        expect(s.metaTitle.replace('{year}', '2027').length, `${locale} ${id} title`).toBeLessThanOrEqual(60)
        expect(s.metaDescription.length, `${locale} ${id} description`).toBeLessThanOrEqual(155)
      }
      expect(new Set(copy.hub.choose.map((c) => c.spread)).size).toBe(SPREAD_ORDER.length)
    }
  })

  it('gives the New Year spread twelve months, a motto, an example card per position and the year in its title', () => {
    expect(NEW_YEAR_EXAMPLE_CARDS).toHaveLength(NEW_YEAR_CARD_COUNT)
    expect(new Set(NEW_YEAR_EXAMPLE_CARDS).size).toBe(NEW_YEAR_CARD_COUNT)
    for (const locale of LOCALES) {
      const s = SPREADS_COPY[locale].spreads.newYear
      expect(s.positions, locale).toHaveLength(NEW_YEAR_CARD_COUNT)
      expect(s.metaTitle, locale).toContain('{year}')
      expect(s.title, locale).not.toMatch(/\d{4}/)
      expect(new Set(s.positions.map((p) => p.label)).size, locale).toBe(NEW_YEAR_CARD_COUNT)
      // Rauhnächte exists only in German; the related link must not be offered elsewhere.
      expect(Boolean(s.related.rauhnaechte), locale).toBe(locale === 'de')
    }
    expect(SPREADS_COPY.de.spreads.newYear.metaTitle.replace('{year}', '2027')).toBe('Tarot Neujahrslegung 2027: 12 Karten für 12 Monate')
    expect(SPREADS_COPY.de.spreads.newYear.title).toBe('Tarot Neujahrslegung: 12 Karten für das neue Jahr')
  })
})
