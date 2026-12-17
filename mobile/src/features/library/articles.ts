/** Filtering of the article directory (pure; tested). */
import type { ArticleItem, ArticleList } from '@/api/libraryTypes';

export type ArticleSection = 'guides' | 'cards' | 'blog';

/** Case- and accent-insensitive search text. */
export const fold = (s: string, lang: string) =>
  s
    .toLocaleLowerCase(lang)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

export function matches(item: ArticleItem, query: string, lang: string): boolean {
  const q = fold(query.trim(), lang);
  if (!q) return true;
  return fold(`${item.title} ${item.summary} ${item.category ?? ''}`, lang).includes(q);
}

/**
 * The items of a section: guides by category, card articles by life area (the website's
 * directory lists only indexable card articles; a search finds every one), blog newest first.
 */
export function sectionItems(list: ArticleList, section: ArticleSection, filter: string | null, query: string, lang: string): ArticleItem[] {
  if (section === 'guides') return list.guides.filter((g) => (!filter || g.category === filter) && matches(g, query, lang));
  if (section === 'blog') return [...list.blog].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '')).filter((b) => matches(b, query, lang));
  const searching = query.trim().length > 0;
  return list.cards
    .filter((c) => (!filter || c.context === filter) && (searching || c.indexable !== false))
    .filter((c) => matches(c, query, lang))
    .sort((a, b) => (a.cardId ?? 0) - (b.cardId ?? 0));
}

/** The other life-area articles of the same card. */
export const otherAreas = (list: ArticleList | null, item: Pick<ArticleItem, 'cardId' | 'slug'>) =>
  list && item.cardId != null ? list.cards.filter((c) => c.cardId === item.cardId && c.slug !== item.slug) : [];
