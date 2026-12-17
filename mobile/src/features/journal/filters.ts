/**
 * Journal list filters (pure; covered by profile.test.ts): topic and spread facets, free-text
 * search over question, note, spread name and card names.
 */
import { TOPIC_IDS, type TopicId } from '@/api/types';
import { bundledContent } from '@/content/bundled';
import { LANGS } from '@/content/types';
import type { JournalReading } from '@/lib/journal';

/**
 * The topic id of a saved reading: the app saves ids, the website the label in the language
 * of the moment ("Tarot Liebe online – persönliche Deutungen"); labels are matched against the
 * reading tool's topics of the UI language. Unknown labels stay as they are.
 */
export function topicId(topic: string, labels: readonly { id: string; label: string }[]): TopicId | null {
  if ((TOPIC_IDS as readonly string[]).includes(topic)) return topic as TopicId;
  const hit = labels.find((l) => l.label === topic || l.id === topic);
  if (hit && (TOPIC_IDS as readonly string[]).includes(hit.id)) return hit.id as TopicId;
  // Saved on the website in another language: the topic labels of all six languages.
  const any = allTopicLabels().get(topic);
  return any && (TOPIC_IDS as readonly string[]).includes(any) ? (any as TopicId) : null;
}

let cache: Map<string, string> | null = null;
/** Label → topic id over every language's reading tool (bundled snapshots), built once. */
function allTopicLabels(): Map<string, string> {
  if (cache) return cache;
  cache = new Map();
  for (const lang of LANGS) for (const topic of bundledContent(lang).reading?.topics ?? []) cache.set(topic.label, topic.id);
  return cache;
}

export interface JournalFilter {
  topic: string | null;
  layout: string | null;
  query: string;
}

export const NO_FILTER: JournalFilter = { topic: null, layout: null, query: '' };

/** Facet key of a reading's topic: its id when known, else the raw label. */
export const topicKey = (r: Pick<JournalReading, 'topic'>, labels: readonly { id: string; label: string }[]) => topicId(r.topic, labels) ?? r.topic;

export function filterReadings(
  readings: readonly JournalReading[],
  filter: JournalFilter,
  ctx: { labels: readonly { id: string; label: string }[]; spreadName: (id: string) => string; cardName: (id: number) => string },
): JournalReading[] {
  const q = filter.query.trim().toLocaleLowerCase();
  return readings.filter((r) => {
    if (filter.topic && topicKey(r, ctx.labels) !== filter.topic) return false;
    if (filter.layout && r.layout !== filter.layout) return false;
    if (!q) return true;
    const hay = [r.question ?? '', r.note ?? '', ctx.spreadName(r.layout), r.topic, ...r.cards.map((c) => ctx.cardName(c.cardId))].join(' ').toLocaleLowerCase();
    return hay.includes(q);
  });
}

/** Distinct facet values with counts, most used first. */
export function facets(values: readonly string[]): { value: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  return [...counts.entries()].map(([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
}
