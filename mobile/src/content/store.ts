/**
 * Which content snapshot the app shows: the bundled one, or a copy downloaded from
 * GET /api/app/v1/content/[lang] and kept in local storage with its version. Versions are
 * content hashes (not ordered), so the rule is:
 *
 * - the server is authoritative: a valid answer with a different version replaces ours;
 * - a stored copy is used only while the app still ships the bundle it was downloaded on top
 *   of (`base`). After an app update the new bundle wins until the next download.
 *
 * Pure rules here; the React side is ContentProvider.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

import { bundledContent } from './bundled';
import { DECK_SIZE, type AppContent, type Lang } from './types';

const storageKey = (lang: Lang) => `content.v2.${lang}`;

/** The shape this app understands (`schema` of the snapshot). */
export const SUPPORTED_SCHEMA = 1;

export interface StoredContent {
  /** Version of the bundled snapshot when this copy was downloaded. */
  base: string;
  content: AppContent;
}

/** A usable snapshot for this language, or null (wrong language or schema, missing cards or spreads). */
export function validateContent(raw: unknown, lang: Lang): AppContent | null {
  if (!raw || typeof raw !== 'object') return null;
  const c = raw as Partial<AppContent>;
  if (typeof c.version !== 'string' || !c.version || c.lang !== lang) return null;
  if (c.schema !== undefined && c.schema !== SUPPORTED_SCHEMA) return null;
  if (!Array.isArray(c.cards) || c.cards.length !== DECK_SIZE || !Array.isArray(c.spreads)) return null;
  const ids = new Set<number>();
  for (const card of c.cards) {
    if (!card || typeof card.id !== 'number' || typeof card.name !== 'string' || typeof card.key !== 'string') return null;
    if (!card.meaning || typeof card.meaning.upright !== 'string' || typeof card.meaning.reversed !== 'string') return null;
    if (!card.keywords || !Array.isArray(card.keywords.upright) || !Array.isArray(card.keywords.reversed)) return null;
    ids.add(card.id);
  }
  if (ids.size !== DECK_SIZE || [...ids].some((id) => id < 0 || id >= DECK_SIZE)) return null;
  for (const spread of c.spreads) {
    if (!spread || typeof spread.id !== 'string' || typeof spread.name !== 'string' || !Array.isArray(spread.positions)) return null;
    if (spread.positions.length !== spread.cardCount) return null;
    // Position ids are what the API expects (snapshots before them are not used).
    if (spread.positions.some((p) => !p || typeof p.id !== 'string' || !p.id)) return null;
  }
  // Card order by id, so content.cards[id] is the card.
  const cards = [...c.cards].sort((x, y) => x.id - y.id);
  return { ...(c as AppContent), cards };
}

/** The stored copy when it was downloaded on top of this very bundle, else the bundle. */
export function pickContent(bundled: AppContent, stored: StoredContent | null): AppContent {
  if (!stored || stored.base !== bundled.version) return bundled;
  return stored.content;
}

export async function readStoredContent(lang: Lang): Promise<StoredContent | null> {
  try {
    const raw = await AsyncStorage.getItem(storageKey(lang));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredContent>;
    const content = validateContent(parsed.content, lang);
    return content && typeof parsed.base === 'string' ? { base: parsed.base, content } : null;
  } catch {
    return null;
  }
}

export async function storeContent(stored: StoredContent): Promise<void> {
  await AsyncStorage.setItem(storageKey(stored.content.lang), JSON.stringify(stored));
}

/** Bundled snapshot, validated (sorted by id). Throws if the bundle itself is broken. */
export function initialContent(lang: Lang): AppContent {
  const content = validateContent(bundledContent(lang), lang);
  if (!content) throw new Error(`bundled content for ${lang} is invalid`);
  return content;
}

/**
 * Best snapshot for a language (see the rules above). With a fetcher, the API is asked too;
 * a valid answer with another version is stored and returned. Offline: what we have.
 */
export async function loadContent(lang: Lang, fetchRemote?: () => Promise<unknown>): Promise<AppContent> {
  const bundled = initialContent(lang);
  let current = pickContent(bundled, await readStoredContent(lang));
  if (!fetchRemote) return current;
  try {
    const remote = validateContent(await fetchRemote(), lang);
    if (remote && remote.version !== current.version) {
      if (remote.version === bundled.version) await AsyncStorage.removeItem(storageKey(lang));
      else await storeContent({ base: bundled.version, content: remote });
      current = remote;
    }
  } catch {
    // Offline or the endpoint is not reachable: keep what we have.
  }
  return current;
}
