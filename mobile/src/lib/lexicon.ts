import type { ContentCard } from '@/content/types';

import { suitOf, type Suit } from './insights';

/** Lower-case, accents removed, Turkish dotted/dotless i folded: "Aşık" ~ "asik". */
export function fold(text: string, lang: string): string {
  return text
    .toLocaleLowerCase(lang)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ı/g, 'i');
}

/** Cards matching a search (name or keyword, any word order) and a suit filter. */
export function filterCards(cards: readonly ContentCard[], query: string, suit: Suit | null, lang: string): ContentCard[] {
  const words = fold(query.trim(), lang).split(/\s+/).filter(Boolean);
  return cards.filter((c) => {
    if (suit && suitOf(c.id) !== suit) return false;
    if (!words.length) return true;
    const hay = fold([c.name, ...c.keywords.upright, ...c.keywords.reversed].join(' '), lang);
    return words.every((w) => hay.includes(w));
  });
}
