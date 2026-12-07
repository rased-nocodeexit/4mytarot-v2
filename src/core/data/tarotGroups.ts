/**
 * The card-group hub pages: Major Arcana, Minor Arcana, the four suits and the court
 * cards — /de/tarotkarten/kelche/ etc. Each hub lists its cards with meaning, yes/no and
 * links to the lexicon entry and the four life-area articles, so it is both a page people
 * search for ("kelche tarot bedeutung") and a link hub into ~70 card pages.
 *
 * The slugs are copied into supabase/functions/sitemap/index.ts (TAROT_GROUP_SLUGS);
 * src/data/tarotGroups.test.ts keeps the copy in sync.
 */
import type { Language } from '../i18n/types'
import { cardIdsOfSuit } from '../utils/cardLinks'

export const TAROT_GROUPS = ['major', 'minor', 'wands', 'cups', 'swords', 'pentacles', 'court'] as const
export type TarotGroup = (typeof TAROT_GROUPS)[number]

export const TAROT_GROUP_SLUGS: Record<Language, Record<TarotGroup, string>> = {
  de: { major: 'grosse-arkana', minor: 'kleine-arkana', wands: 'staebe', cups: 'kelche', swords: 'schwerter', pentacles: 'muenzen', court: 'hofkarten' },
  en: { major: 'major-arcana', minor: 'minor-arcana', wands: 'wands', cups: 'cups', swords: 'swords', pentacles: 'pentacles', court: 'court-cards' },
  es: { major: 'arcanos-mayores', minor: 'arcanos-menores', wands: 'bastos', cups: 'copas', swords: 'espadas', pentacles: 'oros', court: 'figuras-de-la-corte' },
  it: { major: 'arcani-maggiori', minor: 'arcani-minori', wands: 'bastoni', cups: 'coppe', swords: 'spade', pentacles: 'denari', court: 'figure-di-corte' },
  fr: { major: 'arcanes-majeurs', minor: 'arcanes-mineurs', wands: 'batons', cups: 'coupes', swords: 'epees', pentacles: 'deniers', court: 'cartes-de-cour' },
  tr: { major: 'buyuk-arkana', minor: 'kucuk-arkana', wands: 'asalar', cups: 'kupalar', swords: 'kiliclar', pentacles: 'tilsimlar', court: 'saray-kartlari' },
}

export function groupFromSlug(language: Language, slug: string | undefined): TarotGroup | null {
  if (!slug) return null
  const hit = (Object.entries(TAROT_GROUP_SLUGS[language]) as [TarotGroup, string][]).find(([, s]) => s === slug)
  return hit ? hit[0] : null
}

const SUITS = ['wands', 'cups', 'swords', 'pentacles'] as const

/** Card ids shown on a group hub, in deck order. Court = Page, Knight, Queen, King of each suit. */
export function cardIdsOfGroup(group: TarotGroup): number[] {
  if (group === 'minor') return SUITS.flatMap((s) => cardIdsOfSuit(s))
  if (group === 'court') return SUITS.flatMap((s) => cardIdsOfSuit(s).slice(10))
  return cardIdsOfSuit(group)
}

/** The group a card's own suit hub belongs to (for "more cards" links). */
export function groupOfCard(cardId: number): TarotGroup {
  if (cardId <= 21) return 'major'
  return SUITS[Math.floor((cardId - 22) / 14)]
}
