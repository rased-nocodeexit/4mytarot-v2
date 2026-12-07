import 'server-only'
import { tarotDeck } from '@core/data/tarotDeck'
import type { TarotCardTranslation } from '@core/data/tarotTranslations'
import { loadCards } from '@/features/cards/server'
import { loadTable } from '@/i18n/server'
import { LANGUAGES, type CoverageLanguage, type Suit } from './coverage'

/**
 * Static data of the tarot admin tools: card tables of every language (server memory only,
 * ~300 KB each — never shipped whole to the browser) and the raw i18n tables.
 */

export interface DeckCard {
  id: number
  /** German deck name (v1 used tarotDeck names in selects and the matrix). */
  name: string
  suit: Suit
}

export function deckCards(): DeckCard[] {
  return tarotDeck.map((c) => ({ id: c.id, name: c.name, suit: c.suit }))
}

export async function loadAllCardTables(): Promise<Record<CoverageLanguage, (cardId: number) => TarotCardTranslation>> {
  const entries = await Promise.all(LANGUAGES.map(async (lang) => [lang, (await loadCards(lang)).card] as const))
  return Object.fromEntries(entries) as Record<CoverageLanguage, (cardId: number) => TarotCardTranslation>
}

export async function loadAllI18nTables(): Promise<Record<CoverageLanguage, Record<string, unknown>>> {
  const entries = await Promise.all(LANGUAGES.map(async (lang) => [lang, (await loadTable(lang)) as Record<string, unknown>] as const))
  return Object.fromEntries(entries) as Record<CoverageLanguage, Record<string, unknown>>
}
