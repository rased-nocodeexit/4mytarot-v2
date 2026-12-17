/**
 * Draws of the card tools, as on the website: yes/no and love tarot use upright cards only,
 * drawn uniformly from all 78 without repeats; the love text is one of the card's variants.
 */
import { DECK_SIZE } from '@/content/types';

/** `count` distinct card ids (0–77), uniformly at random. */
export function drawUpright(count: number, random: () => number = Math.random): number[] {
  const ids = Array.from({ length: DECK_SIZE }, (_, i) => i);
  for (let i = 0; i < Math.min(count, DECK_SIZE); i++) {
    const j = i + Math.floor(random() * (DECK_SIZE - i));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids.slice(0, Math.min(count, DECK_SIZE));
}

/** One text of a list (null for none). */
export function pickVariant<T>(list: readonly T[], random: () => number = Math.random): T | null {
  return list.length ? list[Math.floor(random() * list.length) % list.length] : null;
}
