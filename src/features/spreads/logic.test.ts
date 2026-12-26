import { describe, expect, it } from 'vitest'
import { LAYOUTS, LAYOUT_ORDER } from '@/features/reading/logic'
import { LOCALES } from '@/routes/locales'
import { SPREADS, SPREAD_SLUGS, spreadFromSlug } from '@/routes/calendar'
import { href, resolvePath } from '@/routes/registry'
import { SPREADS_COPY, isSpreadLive, liveSpreadLocales, spreadLink } from './copy'
import {
  ADDED_SPREADS,
  DIAGRAMS,
  NEW_YEAR_CARD_COUNT,
  SPREAD_ORDER,
  isToolSpread,
  spreadAccess,
  spreadCardCount,
  spreadFromParam,
  spreadParams,
  startHref,
} from './logic'
import { NEW_YEAR_EXAMPLE_CARDS } from './newYearCopy'

describe('spreads library data', () => {
  it('covers exactly the reading tool layouts plus the page-only spreads, and the registered spread routes', () => {
    expect([...SPREAD_ORDER].sort()).toEqual([...SPREADS].sort())
    expect(SPREAD_ORDER.filter(isToolSpread).sort()).toEqual(Object.keys(LAYOUTS).sort())
    expect(SPREAD_ORDER.filter(isToolSpread)).toEqual([...LAYOUT_ORDER])
    expect(SPREAD_ORDER.filter((id) => !isToolSpread(id))).toEqual(['newYear'])
  })

  it('takes the access level from the tool; the New Year spread is free', () => {
    expect(spreadAccess('basic')).toBe('free')
    expect(spreadAccess('loveCross')).toBe('premium')
    expect(spreadAccess('celticCross')).toBe('premium')
    expect(spreadAccess('celticCross10')).toBe('premium')
    expect(spreadAccess('decisionMirror')).toBe('subscription')
    expect(spreadAccess('newYear')).toBe('free')
    expect(spreadAccess('fourElements')).toBe('free')
    expect(spreadAccess('dreamInterpretation')).toBe('free')
    for (const id of ['horseshoe', 'chakra', 'shadowWork', 'careerGuidance', 'treeOfLife', 'astroHouses'] as const) expect(spreadAccess(id), id).toBe('premium')
  })

  it('links into the tool with the layout preselected', () => {
    expect(startHref('/de/legung/', 'celticCross')).toBe('/de/legung/?layout=celticCross')
    expect(startHref('/en/reading/', 'astroHouses')).toBe('/en/reading/?layout=astroHouses')
  })

  it('maps the English slug param both ways', () => {
    for (const { spread } of spreadParams()) expect(spreadFromParam(spread)).not.toBeNull()
    expect(spreadParams()).toHaveLength(SPREADS.length)
    expect(spreadFromParam('keltisches-kreuz')).toBeNull()
    expect(spreadFromParam('celtic-cross')).toBe('celticCross')
    expect(spreadFromParam('new-year-spread')).toBe('newYear')
    expect(spreadFromParam('horseshoe-spread')).toBe('horseshoe')
  })

  it('draws one diagram slot per position, every card inside its box', () => {
    for (const id of SPREAD_ORDER) {
      const { width, height, card, slots } = DIAGRAMS[id]
      expect(slots, id).toHaveLength(spreadCardCount(id))
      const half = { x: card / 2, y: (card * 1.5) / 2 }
      for (const s of slots) {
        if (s.crossing) continue
        expect(s.x - half.x, id).toBeGreaterThanOrEqual(0)
        expect(s.x + half.x, id).toBeLessThanOrEqual(width)
        expect(s.y - half.y, id).toBeGreaterThanOrEqual(0)
        expect(s.y + half.y, id).toBeLessThanOrEqual(height)
      }
    }
    expect(spreadCardCount('newYear')).toBe(13)
    expect(spreadCardCount('astroHouses')).toBe(12)
  })

  it('keeps the New Year wheel inside its box, the motto card in the centre and optional', () => {
    const { slots } = DIAGRAMS.newYear
    // January at one o'clock (right of the top), December at twelve (straight up).
    expect(slots[0].x).toBeGreaterThan(50)
    expect(slots[11]).toEqual({ x: 50, y: 12 })
    expect(slots[12]).toEqual({ x: 50, y: 50, optional: true })
  })

  it('lays the houses counter-clockwise from the ascendant and the chakras from the bottom up', () => {
    const houses = DIAGRAMS.astroHouses.slots
    // House 1 just below nine o'clock, house 4 near the bottom, house 7 right, house 10 near the top.
    expect(houses[0].x).toBeLessThan(20)
    expect(houses[0].y).toBeGreaterThan(50)
    expect(houses[3].y).toBeGreaterThan(80)
    expect(houses[6].x).toBeGreaterThan(80)
    expect(houses[9].y).toBeLessThan(20)
    const chakras = DIAGRAMS.chakra.slots
    for (let i = 1; i < chakras.length; i++) expect(chakras[i].y).toBeLessThan(chakras[i - 1].y)
  })

  it('keeps the slugs unique, lowercase ASCII and resolvable in every language', () => {
    for (const locale of LOCALES) {
      const slugs = Object.values(SPREAD_SLUGS[locale])
      expect(new Set(slugs).size, locale).toBe(SPREADS.length)
      for (const id of SPREADS) {
        const slug = SPREAD_SLUGS[locale][id]
        expect(slug, `${locale} ${id}`).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
        expect(spreadFromSlug(locale, slug)).toBe(id)
        const url = href(locale, { key: 'spread', spread: id })
        expect(resolvePath(url)).toEqual({ kind: 'route', locale, route: { key: 'spread', spread: id } })
      }
    }
    expect(href('de', { key: 'spread', spread: 'horseshoe' })).toBe('/de/legesysteme/hufeisen-legung/')
    expect(href('en', { key: 'spread', spread: 'horseshoe' })).toBe('/en/tarot-spreads/horseshoe-spread/')
    expect(href('de', { key: 'spread', spread: 'astroHouses' })).toBe('/de/legesysteme/astrologische-haeuser-legung/')
  })
})

/** Words of every text field of a spread's copy. */
function wordCount(value: unknown): number {
  if (typeof value === 'string') return value.split(/\s+/).filter(Boolean).length
  if (Array.isArray(value)) return value.reduce((n: number, v) => n + wordCount(v), 0)
  if (value && typeof value === 'object') return Object.values(value).reduce((n: number, v) => n + wordCount(v), 0)
  return 0
}

describe('spreads copy', () => {
  it('has a reflection step per position and SEO-safe lengths for every live page', () => {
    for (const locale of LOCALES) {
      const copy = SPREADS_COPY[locale]
      expect(copy.hub.metaTitle.length, `${locale} hub title`).toBeLessThanOrEqual(60)
      expect(copy.hub.metaDescription.length, `${locale} hub description`).toBeLessThanOrEqual(155)
      expect(copy.page.cards).toContain('{count}')
      for (const id of SPREAD_ORDER) {
        const s = copy.spreads[id]
        // Draft titles and descriptions are already used (noindex) and must fit too.
        expect(s.metaTitle.replace('{year}', '2027').length, `${locale} ${id} title`).toBeLessThanOrEqual(60)
        expect(s.metaDescription.length, `${locale} ${id} description`).toBeLessThanOrEqual(155)
        expect(s.title.length, `${locale} ${id} h1`).toBeGreaterThan(0)
        if (s.draft) continue
        expect(s.example.steps, `${locale} ${id} steps`).toHaveLength(spreadCardCount(id))
      }
      // Every live spread is recommended on the hub: in the written list or by its own line.
      const recommended = new Set([...copy.hub.choose.map((c) => c.spread), ...SPREAD_ORDER.filter((id) => copy.spreads[id].situation)])
      for (const id of SPREAD_ORDER.filter((x) => isSpreadLive(locale, x))) expect(recommended.has(id), `${locale} ${id} in choose`).toBe(true)
    }
  })

  it('writes the added spreads in full in every language (700+ words, background, tips, FAQ)', () => {
    for (const locale of LOCALES) {
      for (const id of ADDED_SPREADS) {
        const s = SPREADS_COPY[locale].spreads[id]
        expect(s.draft, `${locale} ${id}`).toBeFalsy()
        expect(wordCount(s), `${locale} ${id} words`).toBeGreaterThanOrEqual(700)
        expect(s.faq?.length ?? 0, `${locale} ${id} faq`).toBeGreaterThanOrEqual(4)
        expect(s.faq?.length ?? 0, `${locale} ${id} faq`).toBeLessThanOrEqual(6)
        expect(s.background?.paragraphs.length ?? 0, `${locale} ${id} background`).toBeGreaterThan(0)
        expect(s.tips?.items.length ?? 0, `${locale} ${id} tips`).toBeGreaterThan(0)
        expect(s.situation, `${locale} ${id} situation`).toBeTruthy()
        expect(s.whenToUse.length && s.questions.length, `${locale} ${id} lists`).toBeTruthy()
      }
    }
  })

  it('has every spread live in all six languages', () => {
    for (const locale of LOCALES) for (const id of SPREAD_ORDER) expect(isSpreadLive(locale, id), `${locale} ${id}`).toBe(true)
    expect(liveSpreadLocales('horseshoe')).toEqual([...LOCALES])
    expect(liveSpreadLocales('celticCross')).toEqual([...LOCALES])
  })

  it('never links a draft page: it opens the tool with the spread preselected instead', () => {
    // No real page is a draft any more; mark one for the test and restore it afterwards.
    const s = SPREADS_COPY.tr.spreads.horseshoe
    s.draft = true
    try {
      expect(isSpreadLive('tr', 'horseshoe')).toBe(false)
      expect(liveSpreadLocales('horseshoe')).toEqual(LOCALES.filter((l) => l !== 'tr'))
      expect(spreadLink('tr', 'horseshoe')).toBe(`${href('tr', { key: 'reading' })}?layout=horseshoe`)
      expect(spreadLink('it', 'horseshoe')).toBe(href('it', { key: 'spread', spread: 'horseshoe' }))
    } finally {
      delete s.draft
    }
    expect(spreadLink('de', 'horseshoe')).toBe('/de/legesysteme/hufeisen-legung/')
    expect(spreadLink('tr', 'horseshoe')).toBe(href('tr', { key: 'spread', spread: 'horseshoe' }))
    expect(spreadLink('es', 'celticCross')).toBe(href('es', { key: 'spread', spread: 'celticCross' }))
    expect(spreadLink('tr', 'newYear')).toBe(href('tr', { key: 'spread', spread: 'newYear' }))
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
    expect(SPREADS_COPY.de.spreads.newYear.metaTitle.replace('{year}', '2027')).toBe('Tarot Neujahrslegung 2027: Silvester-Orakel mit 12 Karten')
    expect(SPREADS_COPY.de.spreads.newYear.title).toBe('Tarot Neujahrslegung: 12 Karten für das neue Jahr')
  })
})
