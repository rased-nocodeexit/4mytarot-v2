/**
 * The app's content snapshot: card names and meanings, spreads and their positions, per
 * language. Same shape as GET /api/app/v1/content/[lang] and the bundled
 * assets/content/<lang>.json (written by `npm run app:content` in the repository root,
 * scripts/app/export-content.ts; contract: docs/app/API.md).
 */
export const LANGS = ['de', 'en', 'es', 'fr', 'it', 'tr'] as const;
export type Lang = (typeof LANGS)[number];
export const isLang = (value: unknown): value is Lang => typeof value === 'string' && (LANGS as readonly string[]).includes(value);

export type Suit = 'wands' | 'cups' | 'swords' | 'pentacles';
export type YesNo = 'yes' | 'no' | 'maybe';

export interface ContentCard {
  /** 0–21 Major Arcana, then Ace…King of wands, cups, swords, pentacles (22–77). */
  id: number;
  /** Language-neutral key, e.g. "major-16-tower" (basename of the image). */
  key: string;
  name: string;
  arcana: 'major' | 'minor';
  suit: Suit | null;
  number: number;
  /** Website path of the image ("/cards/<file>.jpg"); the app uses its bundled copy (cardImages.ts). */
  image: string;
  keywords: { upright: string[]; reversed: string[] };
  meaning: { upright: string; reversed: string };
  yesNo?: YesNo;
  love?: string;
  career?: string;
  advice?: string;
}

export interface ContentPosition {
  /** The layout's position id (e.g. "past"): what the reading, interpretation and save APIs expect. */
  id: string;
  label: string;
  description: string;
}

export interface ContentSpread {
  id: string;
  name: string;
  description: string;
  cardCount: number;
  access: 'free' | 'premium';
  /** Premium that a single-reading credit does not open (Decision Mirror). */
  subscriptionOnly?: boolean;
  categories: string[];
  positions: ContentPosition[];
}

export interface AppContent {
  /** Hash of the content (not ordered): a different version from the server replaces ours. */
  version: string;
  /** Changes only when the shape changes. */
  schema?: number;
  lang: Lang;
  cards: ContentCard[];
  spreads: ContentSpread[];
}

export const DECK_SIZE = 78;
