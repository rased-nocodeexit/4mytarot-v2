import 'server-only'
import { cacheLife, cacheTag } from 'next/cache'
import type { TarotCardTranslation } from '@core/data/tarotTranslations'
import { rauhnachtSeason } from '@core/utils/rauhnaechte'
import { defaultYearCardYear } from '@core/utils/yearCard'
import { getCardLinkIndex, loadCards } from '@/features/cards/server'
import { pickMessages } from '@/i18n/server'
import type { Locale } from '@/routes/locales'
import { TAGS } from '@/server/content'
import { DECK_SIZE, REVERSED_CHANCE, drawCardIds, resolveCardVariants, suitOf, type Suit } from './logic'
import { isPremiumResultKey, MESSAGE_GROUPS, PREMIUM_RESULT_PREFIXES, type MessageGroup } from './messages'

/** A lazily loaded message group (whole result text set for one language, paid texts excluded). */
export async function toolMessages(locale: Locale, group: MessageGroup) {
  'use cache'
  cacheLife('max')
  const messages = await pickMessages(locale, [...MESSAGE_GROUPS[group]])
  for (const key of Object.keys(messages)) if (isPremiumResultKey(key)) delete messages[key]
  return messages
}

/** The paid result texts (PREMIUM_RESULT_PREFIXES), sent only by the reading unlock. */
export async function premiumResultMessages(locale: Locale) {
  'use cache'
  cacheLife('max')
  return pickMessages(locale, [...PREMIUM_RESULT_PREFIXES])
}

export interface CardText {
  id: number
  suit: Suit
  /** German deck name, the value v1 sent to GTM (card_drawn.card_name). */
  baseName: string
  /** All text variants; the client picks one per field. */
  text: TarotCardTranslation
}

/** Texts of the drawn cards only (a few KB instead of the 300 KB deck table). */
export async function cardTexts(locale: Locale, ids: number[]): Promise<CardText[]> {
  'use cache'
  cacheLife('max')
  const [cards, de] = await Promise.all([loadCards(locale), loadCards('de')])
  return ids.map((id) => ({ id, suit: suitOf(id), baseName: de.name(id), text: cards.card(id) }))
}

/** Every card's localised name and its lexicon URL (null when the entry is missing). */
export async function cardDirectory(locale: Locale): Promise<{ names: string[]; lexicon: (string | null)[] }> {
  'use cache'
  cacheLife('days')
  cacheTag(TAGS.lexicon)
  const [cards, index] = await Promise.all([loadCards(locale), getCardLinkIndex(locale)])
  const ids = Array.from({ length: DECK_SIZE }, (_, id) => id)
  return {
    names: ids.map((id) => cards.name(id)),
    lexicon: ids.map((id) => index.lexicon.get(id)?.href ?? null),
  }
}

/** One card of the instant draw: only what the result shows. */
export interface QuickCard {
  id: number
  reversed: boolean
  name: string
  keywords: string[]
  meaning: string
  /** Lexicon entry; null when it is missing in this language. */
  href: string | null
}

/** Three random cards, one text variant each. Never cached: every call is a new draw. */
export async function quickCards(locale: Locale): Promise<QuickCard[]> {
  const [cards, { lexicon }] = await Promise.all([loadCards(locale), cardDirectory(locale)])
  return drawCardIds(3).map((id) => {
    const reversed = Math.random() < REVERSED_CHANCE
    const text = resolveCardVariants(cards.card(id))
    return { id, reversed, name: text.name, keywords: text.keywords.slice(0, 3), meaning: reversed ? text.reversed : text.upright, href: lexicon[id] }
  })
}

/** Today's date in Zurich as a local Date (v1 computed these in the visitor's browser). */
function zurichToday(): Date {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Zurich', year: 'numeric', month: '2-digit', day: '2-digit' })
    .formatToParts(new Date())
    .reduce<Record<string, string>>((acc, p) => ((acc[p.type] = p.value), acc), {})
  return new Date(Number(parts.year), Number(parts.month) - 1, Number(parts.day), 12)
}

/** The year the year-card page is about (the coming year from October on). */
export async function currentYearCardYear(): Promise<number> {
  'use cache'
  cacheLife('hours')
  return defaultYearCardYear(zurichToday())
}

/** The current year in Zurich: the latest birth year the birth-card calculator offers. */
export async function currentZurichYear(): Promise<number> {
  'use cache'
  cacheLife('hours')
  return zurichToday().getFullYear()
}

/** Today's year and month in Zurich (month 1–12), for links that follow the calendar. */
export async function currentZurichMonth(): Promise<{ year: number; month: number }> {
  'use cache'
  cacheLife('hours')
  const today = zurichToday()
  return { year: today.getFullYear(), month: today.getMonth() + 1 }
}

/** The Rauhnächte season running or coming up (2026 for 2026/27). */
export async function currentRauhnachtSeason(): Promise<number> {
  'use cache'
  cacheLife('hours')
  return rauhnachtSeason(zurichToday())
}

/** "Tarot Legung … | 4mytarot" → "Tarot Legung …" (page titles carry the brand, headings do not). */
export function withoutBrand(title: string): string {
  return title.replace(/\s*[|–-]\s*4mytarot(\.com)?\s*$/i, '').trim()
}
