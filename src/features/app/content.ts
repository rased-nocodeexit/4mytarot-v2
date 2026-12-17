/**
 * The offline content of the mobile apps: all 78 cards and the reading tool's spreads in one
 * language, built from the same data modules the website renders (card tables, reversed
 * keywords, yes/no readings, the tool's layouts and their translations). Served by
 * GET /api/app/v1/content/<lang> and written to mobile/assets/content/<lang>.json by
 * scripts/app/export-content.ts, so the app ships a snapshot and refreshes it when `version`
 * changes. No server-only imports: the export script runs it under plain tsx.
 *
 * Texts that have variants (the card tables keep up to six per field) use variant 0, the
 * "direct" one, as the website does for anything indexed. Optional fields are left out when a
 * language has no text for them; nothing is invented here.
 */
import { createHash } from 'node:crypto'
import type { TranslationTable, TranslationValue } from '@core/i18n/translations'
import { cardImages } from '@core/data/tarotCardImages'
import { cardFileKey, CARD_COUNT } from '@core/data/tarotCardKeys'
import { tarotDeck } from '@core/data/tarotDeck'
import { getAllTranslations, loadTarotTranslations } from '@core/data/tarotTranslations'
import { TAROT_YES_NO, type YesNo } from '@core/data/tarotYesNo'
import { reversedKeywords } from '@core/data/reversedKeywords'
import { LAYOUTS, LAYOUT_ORDER, layoutAccessLevel, positionDescKey, positionLabelKey } from '@/features/reading/logic'
import { SPREAD_CATEGORIES } from '@/features/spreads/catalog'
import type { Locale } from '@/routes/locales'

/** Bumped when the shape changes (the app can refuse a snapshot it does not understand). */
export const APP_CONTENT_SCHEMA = 1

export type Suit = 'wands' | 'cups' | 'swords' | 'pentacles'

export interface AppCard {
  id: number
  /** Language-neutral key, e.g. "major-16-tower" (also the image's basename). */
  key: string
  name: string
  arcana: 'major' | 'minor'
  suit: Suit | null
  /** Major: 0–21; minor: 1 (ace) … 10, 11 page, 12 knight, 13 queen, 14 king. */
  number: number
  /** Site path of the 512×768 JPEG, e.g. "/cards/major-16-tower.jpg". */
  image: string
  keywords: { upright: string[]; reversed: string[] }
  meaning: { upright: string; reversed: string }
  yesNo?: YesNo
  love?: string
  career?: string
  advice?: string
}

export interface AppSpread {
  id: string
  name: string
  description: string
  cardCount: number
  access: 'free' | 'premium'
  /** Premium that only a subscription opens (no single-reading credit). */
  subscriptionOnly: boolean
  categories: string[]
  /** `id` is the layout's position id, as the reading, interpretation and save APIs expect it. */
  positions: { id: string; label: string; description: string }[]
}

export interface AppContent {
  version: string
  schema: number
  lang: Locale
  cards: AppCard[]
  spreads: AppSpread[]
}

const UI_TABLES: Record<Locale, () => Promise<TranslationTable>> = {
  de: () => import('@core/i18n/translations/de').then((m) => m.de as TranslationTable),
  en: () => import('@core/i18n/translations/en').then((m) => m.en as TranslationTable),
  es: () => import('@core/i18n/translations/es').then((m) => m.es as TranslationTable),
  it: () => import('@core/i18n/translations/it').then((m) => m.it as TranslationTable),
  fr: () => import('@core/i18n/translations/fr').then((m) => m.fr as TranslationTable),
  tr: () => import('@core/i18n/translations/tr').then((m) => m.tr as TranslationTable),
}

/** First variant of a text, trimmed; undefined when there is none. */
function first(value: TranslationValue | undefined | null): string | undefined {
  const text = (Array.isArray(value) ? value[0] : value) as string | undefined
  return text?.trim() || undefined
}

/** A UI text of the language (German where the language lacks the key, like the website). */
async function uiTranslator(lang: Locale) {
  const table = (await UI_TABLES[lang]()) as Record<string, TranslationValue>
  const fallback = lang === 'de' ? table : ((await UI_TABLES.de()) as Record<string, TranslationValue>)
  return (key: string) => first(table[key]) ?? first(fallback[key]) ?? ''
}

async function buildCards(lang: Locale): Promise<AppCard[]> {
  await loadTarotTranslations(lang)
  const table = getAllTranslations(lang)
  return tarotDeck.map((card): AppCard => {
    const t = table[card.id]
    const out: AppCard = {
      id: card.id,
      key: cardFileKey(card.id),
      name: t.name.trim(),
      arcana: card.suit === 'major' ? 'major' : 'minor',
      suit: card.suit === 'major' ? null : card.suit,
      number: card.number,
      image: cardImages[card.id],
      keywords: { upright: t.keywords.map((k) => k.trim()).filter(Boolean), reversed: reversedKeywords(lang, card.id) },
      meaning: { upright: first(t.upright) ?? '', reversed: first(t.reversed) ?? '' },
    }
    const yesNo = TAROT_YES_NO[card.id]
    if (yesNo) out.yesNo = yesNo
    const love = first(t.loveContext)
    const career = first(t.careerContext)
    const advice = first(t.advice)
    if (love) out.love = love
    if (career) out.career = career
    if (advice) out.advice = advice
    return out
  })
}

async function buildSpreads(lang: Locale): Promise<AppSpread[]> {
  const t = await uiTranslator(lang)
  return LAYOUT_ORDER.map((id): AppSpread => {
    const layout = LAYOUTS[id]
    const level = layoutAccessLevel(id)
    return {
      id,
      name: t(`reading.layout.${id}`),
      description: t(`reading.layout.${id}Desc`),
      cardCount: layout.cardCount,
      access: level === 'free' ? 'free' : 'premium',
      subscriptionOnly: level === 'subscription',
      categories: [...SPREAD_CATEGORIES[id]],
      positions: layout.positions.map((position) => ({ id: position, label: t(positionLabelKey(position, id)), description: t(positionDescKey(position, id)) })),
    }
  })
}

/** A short hash of the content: changes exactly when a text, image or rule changes. */
export function contentVersion(value: unknown): string {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0, 16)
}

export async function buildAppContent(lang: Locale): Promise<AppContent> {
  const [cards, spreads] = await Promise.all([buildCards(lang), buildSpreads(lang)])
  if (cards.length !== CARD_COUNT) throw new Error(`app content: ${cards.length} cards for ${lang}, expected ${CARD_COUNT}`)
  const body = { schema: APP_CONTENT_SCHEMA, lang, cards, spreads }
  return { version: contentVersion(body), ...body }
}
