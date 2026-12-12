/** Card-group hub slugs (/de/tarotkarten/kelche/), ported from v1 src/data/tarotGroups.ts. */
import type { Locale } from './locales'

export const TAROT_GROUPS = ['major', 'minor', 'wands', 'cups', 'swords', 'pentacles', 'court'] as const
export type TarotGroup = (typeof TAROT_GROUPS)[number]

export const TAROT_GROUP_SLUGS: Record<Locale, Record<TarotGroup, string>> = {
  de: { major: 'grosse-arkana', minor: 'kleine-arkana', wands: 'staebe', cups: 'kelche', swords: 'schwerter', pentacles: 'muenzen', court: 'hofkarten' },
  en: { major: 'major-arcana', minor: 'minor-arcana', wands: 'wands', cups: 'cups', swords: 'swords', pentacles: 'pentacles', court: 'court-cards' },
  es: { major: 'arcanos-mayores', minor: 'arcanos-menores', wands: 'bastos', cups: 'copas', swords: 'espadas', pentacles: 'oros', court: 'figuras-de-la-corte' },
  it: { major: 'arcani-maggiori', minor: 'arcani-minori', wands: 'bastoni', cups: 'coppe', swords: 'spade', pentacles: 'denari', court: 'figure-di-corte' },
  fr: { major: 'arcanes-majeurs', minor: 'arcanes-mineurs', wands: 'batons', cups: 'coupes', swords: 'epees', pentacles: 'deniers', court: 'cartes-de-cour' },
  tr: { major: 'buyuk-arkana', minor: 'kucuk-arkana', wands: 'asalar', cups: 'kupalar', swords: 'kiliclar', pentacles: 'tilsimlar', court: 'saray-kartlari' },
}

export function groupFromSlug(locale: Locale, slug: string): TarotGroup | null {
  const hit = (Object.entries(TAROT_GROUP_SLUGS[locale]) as [TarotGroup, string][]).find(([, s]) => s === slug)
  return hit ? hit[0] : null
}

/**
 * Groups of the card-combination pages (/de/ratgeber/kombinationen/kelche/): the Major Arcana and
 * the four suits, so every card is on exactly one page. Same slugs as the card-group hubs.
 */
export const COMBINATION_GROUPS = ['major', 'wands', 'cups', 'swords', 'pentacles'] as const satisfies readonly TarotGroup[]
export type CombinationGroup = (typeof COMBINATION_GROUPS)[number]

export const isCombinationGroup = (group: TarotGroup): group is CombinationGroup => (COMBINATION_GROUPS as readonly TarotGroup[]).includes(group)
