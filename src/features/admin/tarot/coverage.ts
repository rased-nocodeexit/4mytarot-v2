/**
 * Variant coverage calculations of the tarot admin tools (pure, unit-tested):
 *  - card debugger (v1 AdminTarotDebug): variants per field of one card in one language
 *  - completeness matrix (v1 AdminTarotMatrix): cards × languages
 *  - text-variant overview (v1 AdminVariantsOverview): card texts + reading texts per language
 */

export const LANGUAGES = ['de', 'en', 'es', 'it', 'fr', 'tr'] as const
export type CoverageLanguage = (typeof LANGUAGES)[number]

/** v1 AdminVariantsOverview listed the languages in this order. */
export const OVERVIEW_LANGUAGES: CoverageLanguage[] = ['de', 'en', 'es', 'fr', 'it', 'tr']
export const LANGUAGE_NAMES: Record<CoverageLanguage, string> = {
  de: 'Deutsch',
  en: 'English',
  es: 'Español',
  fr: 'Français',
  it: 'Italiano',
  tr: 'Türkçe',
}
export const LANGUAGE_FLAGS: Record<CoverageLanguage, string> = {
  de: '🇩🇪',
  en: '🇬🇧',
  es: '🇪🇸',
  it: '🇮🇹',
  fr: '🇫🇷',
  tr: '🇹🇷',
}

export const INTERPRETATION_FIELDS = ['upright', 'reversed', 'advice', 'loveContext', 'careerContext', 'spiritualContext'] as const
export type InterpretationField = (typeof INTERPRETATION_FIELDS)[number]

/** Six styles: Direkt, Fließend, Reflektiv, Mystisch, Zeitgenössisch, Empathisch. */
export const VARIANTS_PER_FIELD = 6

export type FieldValue = string | readonly string[] | undefined | null
export type CardTexts = Partial<Record<InterpretationField, FieldValue>> & { name?: string; keywords?: readonly string[] }

export const SUITS = ['major', 'wands', 'cups', 'swords', 'pentacles'] as const
export type Suit = (typeof SUITS)[number]

// ───────────────────────────── debugger ─────────────────────────────

/** Non-blank variants of a field (v1 debugger / matrix count). */
export function countFilledVariants(field: FieldValue): number {
  if (Array.isArray(field)) return field.filter((v) => typeof v === 'string' && v.trim()).length
  return field ? 1 : 0
}

/** Does the field have a variant at `index`? (a plain string only counts as variant 0) */
export function hasVariantAt(field: FieldValue, index: number): boolean {
  if (Array.isArray(field)) return index < field.length && Boolean(field[index])
  return index === 0 && Boolean(field)
}

/** Text of variant `index`, falling back to variant 0, else "—" (v1 getVariant). */
export function variantText(field: FieldValue, index: number): string {
  if (Array.isArray(field)) return (field[index] as string | undefined) || (field[0] as string | undefined) || '—'
  return (field as string | null | undefined) || '—'
}

export interface CardCompleteness {
  fieldCounts: Record<InterpretationField, number>
  total: number
  max: number
  /** Rounded 0…100. */
  percentage: number
}

/** Variants per field, total and completeness of one card (target 6 per field). */
export function cardCompleteness(card: CardTexts): CardCompleteness {
  const fieldCounts = {} as Record<InterpretationField, number>
  let total = 0
  for (const field of INTERPRETATION_FIELDS) {
    const n = countFilledVariants(card[field])
    fieldCounts[field] = n
    total += Math.min(n, VARIANTS_PER_FIELD)
  }
  const max = INTERPRETATION_FIELDS.length * VARIANTS_PER_FIELD
  return { fieldCounts, total, max, percentage: Math.round((total / max) * 100) }
}

/** Fields without any variant (shown as "fehlt" in every style column). */
export function missingFields(card: CardTexts): InterpretationField[] {
  return INTERPRETATION_FIELDS.filter((f) => countFilledVariants(card[f]) === 0)
}

// ───────────────────────────── matrix ─────────────────────────────

export type CompletenessStatus = 'complete' | 'partial' | 'incomplete'
export type MatrixFilter = 'all' | CompletenessStatus

/** v1 thresholds: 100 → complete, ≥ 50 → partial, else incomplete. */
export function statusOf(percentage: number): CompletenessStatus {
  if (percentage >= 100) return 'complete'
  if (percentage >= 50) return 'partial'
  return 'incomplete'
}

export interface MatrixCard {
  cardId: number
  cardName: string
  suit: Suit
  /** Per language: rounded percentage + variants per field. */
  languages: Record<CoverageLanguage, { percentage: number; total: number; max: number; fieldCounts: Record<InterpretationField, number> }>
}

export function matrixCard(card: { id: number; name: string; suit: Suit }, textsFor: (lang: CoverageLanguage) => CardTexts): MatrixCard {
  const languages = {} as MatrixCard['languages']
  for (const lang of LANGUAGES) {
    const c = cardCompleteness(textsFor(lang))
    languages[lang] = { percentage: c.percentage, total: c.total, max: c.max, fieldCounts: c.fieldCounts }
  }
  return { cardId: card.id, cardName: card.name, suit: card.suit, languages }
}

/** Unrounded mean percentage over all languages (v1 filtered by this). */
export function averagePercentage(card: MatrixCard): number {
  return LANGUAGES.reduce((sum, lang) => sum + card.languages[lang].percentage, 0) / LANGUAGES.length
}

export interface LanguageOverall {
  complete: number
  partial: number
  incomplete: number
  avgPercentage: number
}

export function matrixOverall(cards: MatrixCard[]): Record<CoverageLanguage, LanguageOverall> {
  const out = {} as Record<CoverageLanguage, LanguageOverall>
  for (const lang of LANGUAGES) {
    const o: LanguageOverall = { complete: 0, partial: 0, incomplete: 0, avgPercentage: 0 }
    let sum = 0
    for (const card of cards) {
      const p = card.languages[lang].percentage
      sum += p
      o[statusOf(p)]++
    }
    o.avgPercentage = cards.length ? Math.round(sum / cards.length) : 0
    out[lang] = o
  }
  return out
}

export function filterMatrix(cards: MatrixCard[], suit: Suit | 'all', filter: MatrixFilter): MatrixCard[] {
  return cards.filter((card) => {
    if (suit !== 'all' && card.suit !== suit) return false
    if (filter === 'all') return true
    const avg = averagePercentage(card)
    if (filter === 'complete') return avg === 100
    if (filter === 'partial') return avg >= 50 && avg < 100
    return avg < 50
  })
}

// ───────────────────────────── overview ─────────────────────────────

/** v1 overview count: array length, or 1 for a non-empty string. */
export function countVariants(field: unknown): number {
  if (Array.isArray(field)) return field.length
  if (typeof field === 'string' && field.length > 0) return 1
  return 0
}

export interface VariantStats {
  total: number
  withVariants: number
  avgVariants: number
  /** Unrounded 0…100. */
  percentage: number
}

const ZODIAC_SIGNS = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'] as const
const ENERGY_TYPES = ['positive', 'challenging'] as const
const IMPULSE_SUITS = ['cups', 'wands', 'swords', 'pentacles'] as const
const PERSPECTIVE_TYPES = ['current', 'nextWeeks', 'nextStep'] as const
const MONTH_TEMPLATES = ['month1.template', 'month2.template', 'month3.template'] as const
const ACTION_KEYS = ['action1.title', 'action1.text', 'action2.title', 'action2.text', 'action3.title', 'action3.text'] as const
const PREMIUM_VARIANT_COUNT = 6

export const SUMMARY_KEYS = [
  'legung.result.summaryIntro',
  'legung.result.summaryMiddle',
  'legung.result.summaryEnd',
  'legung.result.summaryConclusions',
  'legung.result.summaryIntro5Card',
  'legung.result.summaryConclusions5Card',
] as const
export const THEMATIC_IMPULSE_KEYS = [
  'legung.result.closingImpulse.general',
  'legung.result.closingImpulse.love',
  'legung.result.closingImpulse.career',
  'legung.result.closingImpulse.spirituality',
] as const
export const ZODIAC_IMPULSE_KEYS = ZODIAC_SIGNS.map((s) => `legung.result.closingImpulse.zodiac.${s}`)
export const MOON_IMPULSE_KEYS = ZODIAC_SIGNS.map((s) => `legung.result.moonImpulse.${s}`)
export const ENERGY_IMPULSE_KEYS = ENERGY_TYPES.map((s) => `legung.result.closingImpulse.${s}`)
export const SUIT_IMPULSE_KEYS = IMPULSE_SUITS.map((s) => `legung.result.closingImpulse.suitEnergy.${s}`)

/** Impulse lists target 24 variants (6 styles × 4). */
export const IMPULSE_TARGET = 24

/** Stats of a list of i18n keys in one language table (no German fallback, as v1). */
export function keyStats(table: Record<string, unknown>, keys: readonly string[], target: number): VariantStats {
  let withVariants = 0
  let totalVariants = 0
  for (const key of keys) {
    const n = countVariants(table[key])
    totalVariants += n
    if (n >= target) withVariants++
  }
  const total = keys.length
  return {
    total,
    withVariants,
    avgVariants: total > 0 ? totalVariants / total : 0,
    percentage: total > 0 ? (withVariants / total) * 100 : 0,
  }
}

/** Card interpretation stats of one language (v1 getCardInterpretationStats). */
export function cardInterpretationStats(cards: CardTexts[]): VariantStats {
  let totalFields = 0
  let totalVariants = 0
  let withVariants = 0
  for (const card of cards) {
    for (const field of INTERPRETATION_FIELDS) {
      const n = countVariants(card[field])
      if (n > 0) {
        totalFields++
        totalVariants += n
        if (n >= VARIANTS_PER_FIELD) withVariants++
      }
    }
  }
  const expected = cards.length * INTERPRETATION_FIELDS.length
  return {
    total: expected,
    withVariants,
    avgVariants: totalFields > 0 ? totalVariants / totalFields : 0,
    percentage: expected > 0 ? (withVariants / expected) * 100 : 0,
  }
}

/** v1 getPremiumStats: fixed values (all premium templates have 6 variants). */
export function premiumStats(): VariantStats {
  const total = PERSPECTIVE_TYPES.length * MONTH_TEMPLATES.length + ACTION_KEYS.length
  return { total, withVariants: total, avgVariants: PREMIUM_VARIANT_COUNT, percentage: 100 }
}

export type OverviewCategoryId = 'cards' | 'summaries' | 'thematic' | 'zodiac' | 'suits' | 'moon' | 'energy' | 'premium'

export interface OverviewCategory {
  id: OverviewCategoryId
  stats: Record<CoverageLanguage, VariantStats>
}

export interface VariantOverview {
  categories: OverviewCategory[]
  overall: Record<CoverageLanguage, { total: number; withVariants: number; percentage: number }>
  deckSize: number
}

/**
 * All overview numbers. `cardsFor(lang)` = the 78 card tables, `tableFor(lang)` = the raw i18n
 * table of that language (v1 read `translations[lang][key]` without fallback).
 */
export function computeVariantOverview(
  cardsFor: (lang: CoverageLanguage) => CardTexts[],
  tableFor: (lang: CoverageLanguage) => Record<string, unknown>,
): VariantOverview {
  const per = (fn: (lang: CoverageLanguage) => VariantStats) =>
    Object.fromEntries(OVERVIEW_LANGUAGES.map((l) => [l, fn(l)])) as Record<CoverageLanguage, VariantStats>
  let deckSize = 0
  const categories: OverviewCategory[] = [
    {
      id: 'cards',
      stats: per((l) => {
        const cards = cardsFor(l)
        deckSize = cards.length
        return cardInterpretationStats(cards)
      }),
    },
    { id: 'summaries', stats: per((l) => keyStats(tableFor(l), SUMMARY_KEYS, VARIANTS_PER_FIELD)) },
    { id: 'thematic', stats: per((l) => keyStats(tableFor(l), THEMATIC_IMPULSE_KEYS, IMPULSE_TARGET)) },
    { id: 'zodiac', stats: per((l) => keyStats(tableFor(l), ZODIAC_IMPULSE_KEYS, IMPULSE_TARGET)) },
    { id: 'suits', stats: per((l) => keyStats(tableFor(l), SUIT_IMPULSE_KEYS, IMPULSE_TARGET)) },
    { id: 'moon', stats: per((l) => keyStats(tableFor(l), MOON_IMPULSE_KEYS, IMPULSE_TARGET)) },
    { id: 'energy', stats: per((l) => keyStats(tableFor(l), ENERGY_IMPULSE_KEYS, IMPULSE_TARGET)) },
    { id: 'premium', stats: per(() => premiumStats()) },
  ]
  const overall = {} as VariantOverview['overall']
  for (const lang of OVERVIEW_LANGUAGES) {
    let total = 0
    let withVariants = 0
    for (const c of categories) {
      total += c.stats[lang].total
      withVariants += c.stats[lang].withVariants
    }
    overall[lang] = { total, withVariants, percentage: total > 0 ? (withVariants / total) * 100 : 0 }
  }
  return { categories, overall, deckSize }
}

type T = (key: string) => string

/** Category title + v1 detail line ("78 Karten × 6 Felder = 468 Interpretationen" …). */
export function categoryText(id: OverviewCategoryId, deckSize: number, t: T): { name: string; details: string } {
  const v = t('admin.variants.variants')
  const perLang = t('admin.variants.impulsesPerLanguage')
  switch (id) {
    case 'cards':
      return {
        name: t('admin.variants.categoryCardInterpretations'),
        details: `${deckSize} ${t('admin.variants.cards')} × ${INTERPRETATION_FIELDS.length} ${t('admin.variants.fields')} = ${deckSize * INTERPRETATION_FIELDS.length} ${t('admin.variants.interpretations')}`,
      }
    case 'summaries':
      return { name: t('admin.variants.categorySummaries'), details: `${SUMMARY_KEYS.length} ${t('admin.variants.textBlocksPerLanguage')}` }
    case 'thematic':
      return { name: t('admin.variants.categoryThematicImpulses'), details: `${THEMATIC_IMPULSE_KEYS.length} ${t('admin.variants.topics')} × 24 ${v} = 96 ${perLang}` }
    case 'zodiac':
      return { name: t('admin.variants.categoryZodiacImpulses'), details: `${ZODIAC_SIGNS.length} ${t('admin.variants.signs')} × 24 ${v} = 288 ${perLang}` }
    case 'suits':
      return { name: t('admin.variants.categorySuitImpulses'), details: `${IMPULSE_SUITS.length} ${t('admin.variants.suits')} × 24 ${v} = 96 ${perLang}` }
    case 'moon':
      return { name: t('admin.variants.categoryMoonImpulses'), details: `${ZODIAC_SIGNS.length} ${t('admin.variants.moonSigns')} × 24 ${v} = 288 ${perLang}` }
    case 'energy':
      return { name: t('admin.variants.categoryEnergyImpulses'), details: `${ENERGY_TYPES.length} ${t('admin.variants.energyTypes')} × 24 ${v} = 48 ${perLang}` }
    case 'premium':
      return {
        name: t('admin.variants.categoryPremiumContent'),
        details: `${PERSPECTIVE_TYPES.length} ${t('admin.variants.perspectives')} × ${MONTH_TEMPLATES.length} ${t('admin.variants.months')} × 6 ${t('admin.variants.styles')} + ${ACTION_KEYS.length} ${t('admin.variants.actionFields')} × 6 ${t('admin.variants.styles')}`,
      }
  }
}
