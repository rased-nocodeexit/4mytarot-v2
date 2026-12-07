import { describe, expect, it } from 'vitest'
import { LAYOUTS } from '@/features/reading/logic'
import { LOCALES } from '@/routes/locales'
import { SPREADS } from '@/routes/calendar'
import { SPREADS_COPY } from './copy'
import { DIAGRAMS, SPREAD_ORDER, spreadAccess, spreadFromParam, spreadParams, startHref } from './logic'

describe('spreads library data', () => {
  it('covers exactly the reading tool layouts and the registered spread routes', () => {
    expect([...SPREAD_ORDER].sort()).toEqual([...SPREADS].sort())
  })

  it('takes the access level from the tool', () => {
    expect(spreadAccess('basic')).toBe('free')
    expect(spreadAccess('loveCross')).toBe('premium')
    expect(spreadAccess('celticCross')).toBe('premium')
    expect(spreadAccess('celticCross10')).toBe('premium')
    expect(spreadAccess('decisionMirror')).toBe('subscription')
  })

  it('links into the tool with the layout preselected', () => {
    expect(startHref('/de/legung/', 'celticCross')).toBe('/de/legung/?layout=celticCross')
  })

  it('maps the English slug param both ways', () => {
    for (const { spread } of spreadParams()) expect(spreadFromParam(spread)).not.toBeNull()
    expect(spreadFromParam('keltisches-kreuz')).toBeNull()
    expect(spreadFromParam('celtic-cross')).toBe('celticCross')
  })

  it('draws one diagram slot per position', () => {
    for (const id of SPREAD_ORDER) expect(DIAGRAMS[id].slots).toHaveLength(LAYOUTS[id].cardCount)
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
        expect(s.example.steps, `${locale} ${id} steps`).toHaveLength(LAYOUTS[id].cardCount)
        expect(s.metaTitle.length, `${locale} ${id} title`).toBeLessThanOrEqual(60)
        expect(s.metaDescription.length, `${locale} ${id} description`).toBeLessThanOrEqual(155)
      }
      expect(new Set(copy.hub.choose.map((c) => c.spread)).size).toBe(SPREAD_ORDER.length)
    }
  })
})
