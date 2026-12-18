import type { AppLink } from '@/api/blocks';

export type Run = { text: string; link?: AppLink };

/**
 * Splits a block's text into plain runs and link runs: each link underlines the next
 * occurrence of its label (links are listed in text order). `used` carries links already
 * placed across the items of one list.
 */
export function splitLinks(text: string, links: readonly AppLink[] | undefined, used: Set<AppLink> = new Set()): Run[] {
  if (!links?.length) return [{ text }];
  const runs: Run[] = [];
  let cursor = 0;
  for (const link of links) {
    if (used.has(link) || !link.text) continue;
    const at = text.indexOf(link.text, cursor);
    if (at < 0) continue;
    if (at > cursor) runs.push({ text: text.slice(cursor, at) });
    runs.push({ text: link.text, link });
    used.add(link);
    cursor = at + link.text.length;
  }
  if (cursor < text.length) runs.push({ text: text.slice(cursor) });
  return runs.length ? runs : [{ text }];
}
