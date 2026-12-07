/**
 * Pure rules of the tarot tools (ported from v1 Legung.tsx, TarotResult.tsx and
 * useSubscription.ts). No React, no browser APIs: shared by the client islands and
 * covered by logic.test.ts.
 */
import type { TarotCardTranslation, TarotCardTranslationResolved } from '@core/data/tarotTranslations'
import { getSuitFromId } from '@core/utils/cardEnergyAnalysis'
import { calculateMoonSign, calculateSunSign } from '@core/utils/moonCalculator'
import type { Entitlements } from '@/features/session/client'

// ---------------------------------------------------------------------------
// Reading configuration (v1 Legung.tsx)
// ---------------------------------------------------------------------------

export const TOPICS = [
  {
    id: 'love',
    subtopics: ['newLove', 'existing', 'separation', 'trust', 'distance', 'selfLove'],
  },
  {
    id: 'career',
    subtopics: ['change', 'development', 'climate', 'selfEmployed', 'finance', 'balance'],
  },
  { id: 'decision', subtopics: ['important', 'change', 'move', 'priorities', 'past'] },
  { id: 'personal', subtopics: ['identity', 'blocks', 'strengths', 'fears', 'goals'] },
  { id: 'family', subtopics: ['conflicts', 'parentChild', 'friendships', 'boundaries', 'reconciliation'] },
  { id: 'spiritual', subtopics: ['meaning', 'development', 'intuition', 'letGo', 'peace'] },
  { id: 'general', subtopics: ['orientation', 'daily', 'weekly', 'free'] },
] as const

export type TopicId = (typeof TOPICS)[number]['id']

export const topicKey = (topic: TopicId) => `reading.topic.${topic}`
export const subtopicKey = (topic: TopicId, subtopic: string) => `reading.subtopic.${topic}.${subtopic}`

export type LayoutType = 'basic' | 'loveCross' | 'celticCross' | 'celticCross10' | 'decisionMirror'

export interface LayoutConfig {
  id: LayoutType
  cardCount: 3 | 5 | 10
  isPremium: boolean
  /** Only an active subscription unlocks it (no single purchase). */
  isSubscriptionOnly: boolean
  positions: readonly string[]
}

export const LAYOUTS: Record<LayoutType, LayoutConfig> = {
  basic: { id: 'basic', cardCount: 3, isPremium: false, isSubscriptionOnly: false, positions: ['past', 'present', 'future'] },
  loveCross: {
    id: 'loveCross',
    cardCount: 5,
    isPremium: true,
    isSubscriptionOnly: false,
    positions: ['you', 'partner', 'connection', 'challenge', 'outcome'],
  },
  celticCross: {
    id: 'celticCross',
    cardCount: 5,
    isPremium: true,
    isSubscriptionOnly: false,
    positions: ['situation', 'obstacle', 'foundation', 'recentPast', 'potential'],
  },
  /**
   * The classic ten-card Celtic Cross (v1 advertised it, "Keltisches Kreuz Tarot (10 Karten)",
   * but only had the five-card variant): the cross (1–6) and the staff (7–10).
   */
  celticCross10: {
    id: 'celticCross10',
    cardCount: 10,
    isPremium: true,
    isSubscriptionOnly: false,
    positions: ['situation', 'obstacle', 'foundation', 'recentPast', 'potential', 'nearFuture', 'self', 'environment', 'hopesFears', 'finalOutcome'],
  },
  decisionMirror: {
    id: 'decisionMirror',
    cardCount: 3,
    isPremium: true,
    isSubscriptionOnly: true,
    positions: ['chance', 'risk', 'blockade'],
  },
}

export const isLayoutType = (value: unknown): value is LayoutType => typeof value === 'string' && Object.prototype.hasOwnProperty.call(LAYOUTS, value)

/**
 * The layout preselected by a link (`/legung/?layout=celticCross`, from the spreads library),
 * or null when the parameter is missing or unknown. Accepts a query string or URLSearchParams.
 * Only a preference: the tool still applies its normal premium / subscription gating.
 */
export function layoutFromSearch(search: string | URLSearchParams | null | undefined): LayoutType | null {
  if (!search) return null
  const params = typeof search === 'string' ? new URLSearchParams(search) : search
  const value = params.get('layout')?.trim()
  return isLayoutType(value) ? value : null
}

export const PERSPECTIVES = ['current', 'nextWeeks', 'nextStep'] as const
export type Perspective = (typeof PERSPECTIVES)[number]

/** Question minimum, as in v1. */
export const MIN_QUESTION_LENGTH = 10
/** Saved readings store at most 500 characters (db schema). */
export const MAX_QUESTION_LENGTH = 500
/** Chance of a reversed card, as in v1. */
export const REVERSED_CHANCE = 0.3
export const DECK_SIZE = 78

const THREE_CARD_POSITIONS = new Set(['past', 'present', 'future'])

/** Label key of a position (3-card positions live under legung.*, the rest under reading.*). */
export function positionLabelKey(position: string): string {
  return THREE_CARD_POSITIONS.has(position) ? `legung.position.${position}` : `reading.position.${position}`
}

export function positionDescKey(position: string): string {
  return `${positionLabelKey(position)}Desc`
}

// ---------------------------------------------------------------------------
// Drawing
// ---------------------------------------------------------------------------

/** `count` distinct card ids (Fisher-Yates over the 78-card deck). */
export function drawCardIds(count: number, random: () => number = Math.random): number[] {
  const ids = Array.from({ length: DECK_SIZE }, (_, i) => i)
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[ids[i], ids[j]] = [ids[j], ids[i]]
  }
  return ids.slice(0, count)
}

export type Suit = 'major' | 'wands' | 'cups' | 'swords' | 'pentacles'
export const suitOf = (cardId: number): Suit => getSuitFromId(cardId) ?? 'major'

export const SUIT_ICONS: Record<Suit, string> = { major: '✦', wands: '🔥', cups: '💧', swords: '⚔️', pentacles: '🌿' }

// ---------------------------------------------------------------------------
// Text variants (v1 picked at random per reading; here once, after a user action)
// ---------------------------------------------------------------------------

export function pickVariant(value: string | readonly string[] | undefined, index: number): string {
  if (value === undefined) return ''
  if (typeof value === 'string') return value
  if (!value.length) return ''
  return value[((index % value.length) + value.length) % value.length] ?? value[0]
}

export function randomVariant(value: string | readonly string[] | undefined, random: () => number = Math.random): string {
  if (value === undefined || typeof value === 'string') return value ?? ''
  return pickVariant(value, Math.floor(random() * value.length))
}

/** One variant per field, chosen independently, exactly like v1 resolveCardTranslation. */
export function resolveCardVariants(card: TarotCardTranslation, random: () => number = Math.random): TarotCardTranslationResolved {
  return {
    name: card.name,
    keywords: card.keywords,
    upright: randomVariant(card.upright, random),
    reversed: randomVariant(card.reversed, random),
    advice: randomVariant(card.advice, random),
    loveContext: randomVariant(card.loveContext, random),
    careerContext: randomVariant(card.careerContext, random),
    spiritualContext: randomVariant(card.spiritualContext, random),
  }
}

/** Stable small hash for seeded variant picks. */
export function hashSeed(seed: string): number {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0
  return Math.abs(h)
}

// ---------------------------------------------------------------------------
// Topic themes (v1 matched the localised topic label; same mapping by id here)
// ---------------------------------------------------------------------------

export type TopicTheme = 'love' | 'career' | 'spirituality' | 'general'

export function topicTheme(topic: string): TopicTheme {
  if (topic === 'love') return 'love'
  if (topic === 'career') return 'career'
  if (topic === 'spiritual') return 'spirituality'
  return 'general'
}

/** "Zu deinem Thema": reversed meaning for a reversed card, else the topic context. */
export function contextualMeaning(card: TarotCardTranslationResolved, topic: string, reversed: boolean): string {
  if (reversed) return card.reversed
  switch (topicTheme(topic)) {
    case 'love':
      return card.loveContext
    case 'career':
      return card.careerContext
    case 'spirituality':
      return card.spiritualContext
    default:
      return card.upright
  }
}

/** Which zodiacProfile field the astrological context shows for a topic. */
export function zodiacContextField(topic: string): { field: 'love' | 'career' | 'character'; labelKey: string } {
  const theme = topicTheme(topic)
  if (theme === 'love') return { field: 'love', labelKey: 'zodiacContext.topicLabel' }
  if (theme === 'career') return { field: 'career', labelKey: 'zodiacContext.topicLabel' }
  return { field: 'character', labelKey: 'zodiacContext.characterLabel' }
}

// ---------------------------------------------------------------------------
// Signs
// ---------------------------------------------------------------------------

export const ZODIAC_KEYS = [
  'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo',
  'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces',
] as const
export type ZodiacKey = (typeof ZODIAC_KEYS)[number]

export const CHINESE_KEYS = ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig'] as const

export const isZodiacKey = (value: unknown): value is ZodiacKey =>
  typeof value === 'string' && (ZODIAC_KEYS as readonly string[]).includes(value)

/** Sun and moon sign: the profile's signs when chosen, else calculated from the birth date. */
export function resolveSigns(opts: {
  useProfile: boolean
  profileSun: string | null | undefined
  profileMoon: string | null | undefined
  birthdate: string
}): { sun: ZodiacKey | null; moon: ZodiacKey | null } {
  const fromDate = (calc: () => string | null | undefined) => {
    const v = opts.birthdate ? calc() : null
    return isZodiacKey(v) ? v : null
  }
  const sun = opts.useProfile && isZodiacKey(opts.profileSun) ? opts.profileSun : fromDate(() => calculateSunSign(opts.birthdate))
  const moon =
    opts.useProfile && isZodiacKey(opts.profileMoon) ? opts.profileMoon : fromDate(() => calculateMoonSign(opts.birthdate)?.sign)
  return { sun, moon }
}

/** Year, month, day of a YYYY-MM-DD date without time-zone shifts. */
export function parseIsoDate(value: string | null | undefined): { year: number; month: number; day: number } | null {
  const m = value?.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!m) return null
  const [year, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])]
  const d = new Date(Date.UTC(year, month - 1, day))
  if (d.getUTCFullYear() !== year || d.getUTCMonth() !== month - 1 || d.getUTCDate() !== day) return null
  return { year, month, day }
}

// ---------------------------------------------------------------------------
// Entitlements (v1 resolveEntitlements on the v2 account contract)
// ---------------------------------------------------------------------------

export interface Access {
  /** 5-card layouts: subscription or any unused single reading. */
  premiumLayout: boolean
  /** PDF, unblurred summary/charts: same rule as layouts. */
  extendedFeatures: boolean
  /** Astro analysis: subscription, or a PREMIUM one-time purchase only. */
  astroAnalysis: boolean
  /** Decision Mirror: subscription only. */
  subscriptionOnly: boolean
}

export const NO_ACCESS: Access = { premiumLayout: false, extendedFeatures: false, astroAnalysis: false, subscriptionOnly: false }

/**
 * v1 told single and premium purchases apart: only a premium purchase unlocked the
 * astro analysis. `singleReadings` counts both; `premiumReadings` only the premium tier.
 */
export function accessFrom(ent: Entitlements): Access {
  const sub = ent.subscription
  const anyPurchase = ent.singleReadings > 0
  const premiumPurchase = ent.premiumReadings > 0
  return {
    premiumLayout: sub || anyPurchase,
    extendedFeatures: sub || anyPurchase,
    astroAnalysis: sub || premiumPurchase,
    subscriptionOnly: sub,
  }
}

/** Access is only ever widened for an open result (v1 latch), never revoked. */
export function widenAccess(prev: Access, next: Access): Access {
  const merged: Access = {
    premiumLayout: prev.premiumLayout || next.premiumLayout,
    extendedFeatures: prev.extendedFeatures || next.extendedFeatures,
    astroAnalysis: prev.astroAnalysis || next.astroAnalysis,
    subscriptionOnly: prev.subscriptionOnly || next.subscriptionOnly,
  }
  return (Object.keys(merged) as (keyof Access)[]).every((k) => merged[k] === prev[k]) ? prev : merged
}

/** A one-time credit is used when the result opens with access that came from it (not a subscription). */
export function shouldConsumeCredit(ent: Entitlements): boolean {
  return !ent.subscription && ent.singleReadings > 0
}

/** Seed of one reading: fixes every text variant of its result. */
export const randomSeed = (random: () => number = Math.random) => Math.floor(random() * 1_000_000_000)
