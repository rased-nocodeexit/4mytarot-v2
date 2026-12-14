import { describe, expect, it } from 'vitest'
import { LOCALES } from '@/routes/locales'
import { hrefOrNull } from '@/routes/registry'
import { CATALOG, CATEGORIES, READING_TOOLS, SPREAD_CATEGORIES, TOOL_CATEGORIES, categoriesOf, categoryFromHash, filterHash, relatedSpreads } from './catalog'
import { CATALOG_COPY } from './catalogCopy'
import { SPREAD_ORDER } from './logic'

describe('spreads overview catalogue', () => {
  it('lists every spread and the six tools once', () => {
    expect(CATALOG).toHaveLength(SPREAD_ORDER.length + READING_TOOLS.length)
    expect(CATALOG.filter((e) => e.kind === 'spread').map((e) => e.id)).toEqual([...SPREAD_ORDER])
    expect(new Set(CATALOG.map((e) => `${e.kind}:${e.id}`)).size).toBe(CATALOG.length)
  })

  it('maps every entry to one to three distinct categories', () => {
    for (const entry of CATALOG) {
      const cats = categoriesOf(entry)
      expect(cats.length, entry.id).toBeGreaterThanOrEqual(1)
      expect(cats.length, entry.id).toBeLessThanOrEqual(3)
      expect(new Set(cats).size, entry.id).toBe(cats.length)
      for (const c of cats) expect(CATEGORIES, entry.id).toContain(c)
    }
  })

  it('leaves no category empty in any language (the German-only Rauhnächte not counted)', () => {
    for (const locale of LOCALES) {
      const available = CATALOG.filter((e) => e.kind === 'spread' || hrefOrNull(locale, { key: e.id }))
      for (const c of CATEGORIES) expect(available.filter((e) => categoriesOf(e).includes(c)).length, `${locale} ${c}`).toBeGreaterThanOrEqual(3)
    }
  })

  it('files the spreads where a reader would look for them', () => {
    expect(SPREAD_CATEGORIES.loveCross).toContain('love')
    expect(SPREAD_CATEGORIES.careerGuidance).toContain('career')
    expect(SPREAD_CATEGORIES.shadowWork).toEqual(['personal'])
    expect(SPREAD_CATEGORIES.astroHouses).toContain('annual')
    expect(SPREAD_CATEGORIES.chakra).toContain('spiritual')
    expect(SPREAD_CATEGORIES.horseshoe).toEqual(['decision', 'love', 'career'])
    expect(TOOL_CATEGORIES.yesNo).toEqual(['decision'])
    expect(TOOL_CATEGORIES.yearCard).toContain('annual')
  })

  it('filters through the URL fragment only', () => {
    for (const c of CATEGORIES) {
      expect(filterHash(c)).toBe(`filter-${c}`)
      expect(categoryFromHash(`#${filterHash(c)}`)).toBe(c)
    }
    expect(categoryFromHash('')).toBeNull()
    expect(categoryFromHash('#faq')).toBeNull()
    expect(categoryFromHash('#filter-__proto__')).toBeNull()
  })

  it('suggests spreads that share the most categories with a tool or spread', () => {
    expect(relatedSpreads({ kind: 'tool', id: 'loveTarot' })).toEqual(['basic', 'loveCross', 'horseshoe'])
    expect(relatedSpreads({ kind: 'tool', id: 'yearCard' })[0]).toBe('astroHouses')
    expect(relatedSpreads({ kind: 'spread', id: 'chakra' })).not.toContain('chakra')
    expect(relatedSpreads({ kind: 'tool', id: 'yesNo' }, ['loveCross'])).toEqual([])
  })

  it('has filter and tool texts in every language', () => {
    for (const locale of LOCALES) {
      const c = CATALOG_COPY[locale]
      expect(c.results, locale).toContain('{count}')
      for (const cat of CATEGORIES) expect(c.categories[cat], `${locale} ${cat}`).toBeTruthy()
      for (const tool of READING_TOOLS) expect(c.tools[tool].name && c.tools[tool].summary && c.tools[tool].cards, `${locale} ${tool}`).toBeTruthy()
    }
  })
})
