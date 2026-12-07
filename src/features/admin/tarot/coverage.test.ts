import { describe, expect, it } from 'vitest'
import { loadAllTarotTranslations, getCardTranslation } from '@core/data/tarotTranslations'
import { tarotDeck } from '@core/data/tarotDeck'
import {
  INTERPRETATION_FIELDS,
  LANGUAGES,
  OVERVIEW_LANGUAGES,
  averagePercentage,
  cardCompleteness,
  cardInterpretationStats,
  categoryText,
  computeVariantOverview,
  countFilledVariants,
  countVariants,
  filterMatrix,
  hasVariantAt,
  keyStats,
  matrixCard,
  matrixOverall,
  missingFields,
  premiumStats,
  statusOf,
  variantText,
  type CardTexts,
} from './coverage'
import { parseCardParam, parseLangParam, debugHref } from './paths'

const full: CardTexts = Object.fromEntries(INTERPRETATION_FIELDS.map((f) => [f, ['1', '2', '3', '4', '5', '6']]))

describe('debugger helpers', () => {
  it('counts non-blank variants', () => {
    expect(countFilledVariants(['a', ' ', '', 'b'])).toBe(2)
    expect(countFilledVariants('x')).toBe(1)
    expect(countFilledVariants('')).toBe(0)
    expect(countFilledVariants(undefined)).toBe(0)
  })

  it('knows which variant exists and falls back to variant 0', () => {
    expect(hasVariantAt(['a', 'b'], 1)).toBe(true)
    expect(hasVariantAt(['a', 'b'], 2)).toBe(false)
    expect(hasVariantAt('a', 0)).toBe(true)
    expect(hasVariantAt('a', 1)).toBe(false)
    expect(variantText(['a', 'b'], 5)).toBe('a')
    expect(variantText([], 0)).toBe('—')
    expect(variantText('s', 3)).toBe('s')
  })

  it('computes completeness against 6 variants per field', () => {
    expect(cardCompleteness(full)).toMatchObject({ total: 36, max: 36, percentage: 100 })
    const half: CardTexts = { ...full, upright: ['1', '2', '3'], reversed: 'one', advice: [] }
    const c = cardCompleteness(half)
    expect(c.fieldCounts).toMatchObject({ upright: 3, reversed: 1, advice: 0, loveContext: 6 })
    expect(c.total).toBe(3 + 1 + 0 + 18)
    expect(c.percentage).toBe(Math.round((22 / 36) * 100))
    expect(missingFields(half)).toEqual(['advice'])
  })

  it('never exceeds 100% when a field has more than 6 variants', () => {
    expect(cardCompleteness({ ...full, upright: Array(9).fill('x') }).percentage).toBe(100)
  })
})

describe('matrix', () => {
  const deck = [
    { id: 0, name: 'A', suit: 'major' as const },
    { id: 22, name: 'B', suit: 'wands' as const },
    { id: 36, name: 'C', suit: 'cups' as const },
  ]
  const cards = deck.map((c) =>
    matrixCard(c, (lang) => (c.id === 0 ? full : c.id === 22 ? (lang === 'tr' ? {} : full) : { upright: ['1'] })),
  )

  it('applies the v1 status thresholds', () => {
    expect(statusOf(100)).toBe('complete')
    expect(statusOf(99)).toBe('partial')
    expect(statusOf(50)).toBe('partial')
    expect(statusOf(49)).toBe('incomplete')
  })

  it('aggregates per language', () => {
    const o = matrixOverall(cards)
    expect(o.de).toEqual({ complete: 2, partial: 0, incomplete: 1, avgPercentage: Math.round((100 + 100 + 3) / 3) })
    expect(o.tr).toEqual({ complete: 1, partial: 0, incomplete: 2, avgPercentage: Math.round((100 + 0 + 3) / 3) })
  })

  it('filters by suit and by the average over all languages', () => {
    expect(averagePercentage(cards[1])).toBeCloseTo((100 * 5) / 6)
    expect(filterMatrix(cards, 'all', 'all')).toHaveLength(3)
    expect(filterMatrix(cards, 'wands', 'all').map((c) => c.cardId)).toEqual([22])
    expect(filterMatrix(cards, 'all', 'complete').map((c) => c.cardId)).toEqual([0])
    expect(filterMatrix(cards, 'all', 'partial').map((c) => c.cardId)).toEqual([22])
    expect(filterMatrix(cards, 'all', 'incomplete').map((c) => c.cardId)).toEqual([36])
    expect(filterMatrix(cards, 'major', 'incomplete')).toEqual([])
  })
})

describe('overview', () => {
  it('counts variants like v1 (array length / non-empty string)', () => {
    expect(countVariants(['', ''])).toBe(2)
    expect(countVariants('x')).toBe(1)
    expect(countVariants('')).toBe(0)
    expect(countVariants(3)).toBe(0)
  })

  it('computes key stats against a target', () => {
    const table = { a: Array(24).fill('x'), b: Array(12).fill('x'), c: 'single' }
    expect(keyStats(table, ['a', 'b', 'c', 'missing'], 24)).toEqual({ total: 4, withVariants: 1, avgVariants: (24 + 12 + 1) / 4, percentage: 25 })
    expect(keyStats({}, [], 24)).toEqual({ total: 0, withVariants: 0, avgVariants: 0, percentage: 0 })
  })

  it('computes card interpretation stats', () => {
    const s = cardInterpretationStats([full, { upright: ['1', '2'] }])
    expect(s.total).toBe(12)
    expect(s.withVariants).toBe(6)
    expect(s.avgVariants).toBeCloseTo((36 + 2) / 7)
    expect(s.percentage).toBe(50)
  })

  it('reports premium content as complete (fixed v1 values)', () => {
    expect(premiumStats()).toEqual({ total: 15, withVariants: 15, avgVariants: 6, percentage: 100 })
  })

  it('builds categories and overall numbers', () => {
    const o = computeVariantOverview(
      () => [full, full],
      (lang) => (lang === 'de' ? { 'legung.result.summaryIntro': Array(6).fill('x') } : {}),
    )
    expect(o.deckSize).toBe(2)
    expect(o.categories.map((c) => c.id)).toEqual(['cards', 'summaries', 'thematic', 'zodiac', 'suits', 'moon', 'energy', 'premium'])
    const total = 12 + 6 + 4 + 12 + 4 + 12 + 2 + 15
    expect(o.overall.de).toEqual({ total, withVariants: 12 + 1 + 15, percentage: ((12 + 1 + 15) / total) * 100 })
    expect(o.overall.en.withVariants).toBe(12 + 15)
    expect(Object.keys(o.overall)).toEqual(OVERVIEW_LANGUAGES)
  })

  it('writes the v1 detail lines', () => {
    const t = (k: string) => k.split('.').pop()!
    expect(categoryText('cards', 78, t).details).toBe('78 cards × 6 fields = 468 interpretations')
    expect(categoryText('zodiac', 78, t).details).toBe('12 signs × 24 variants = 288 impulsesPerLanguage')
    expect(categoryText('premium', 78, t).details).toBe('3 perspectives × 3 months × 6 styles + 6 actionFields × 6 styles')
  })
})

describe('real tables', () => {
  it('every card has all six variants in every language', async () => {
    await loadAllTarotTranslations()
    const cards = tarotDeck.map((c) => matrixCard(c, (lang) => getCardTranslation(c.id, lang)))
    const overall = matrixOverall(cards)
    for (const lang of LANGUAGES) expect(overall[lang].complete).toBe(tarotDeck.length)
  })
})

describe('params', () => {
  it('parses ?card and ?lang defensively', () => {
    expect(parseCardParam('12', 78)).toBe(12)
    expect(parseCardParam('78', 78)).toBe(0)
    expect(parseCardParam('-1', 78)).toBe(0)
    expect(parseCardParam('abc', 78)).toBe(0)
    expect(parseCardParam(undefined, 78)).toBe(0)
    expect(parseLangParam('tr', LANGUAGES)).toBe('tr')
    expect(parseLangParam('xx', LANGUAGES)).toBe('de')
    expect(debugHref(3)).toBe('/admin/tarot-debug/?card=3')
    expect(debugHref(3, 'fr')).toBe('/admin/tarot-debug/?card=3&lang=fr')
  })
})
