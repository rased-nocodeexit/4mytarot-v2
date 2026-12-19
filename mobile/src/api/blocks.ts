/**
 * Long-form texts (essays, articles, legal pages, explainers) as plain blocks, never HTML
 * (server: src/features/app/blocks.ts; contract docs/app/API.md "Long-form blocks").
 */

/** A screen of the app a link can open; unknown screens fall back to the website URL. */
export type AppTarget =
  | { screen: 'lexicon'; cardId: number }
  | { screen: 'article'; kind: 'guide' | 'card' | 'blog'; slug: string }
  | { screen: 'spread'; id: string }
  | { screen: 'horoscope'; sign: string; period: 'day' | 'tomorrow' | 'week' | 'month' | 'year'; year?: number; area?: 'love' | 'career' | 'finance' | 'health' }
  | { screen: 'sign'; sign: string }
  | { screen: 'chineseSign'; sign: string }
  | { screen: 'moon'; year?: number; month?: number }
  | { screen: 'retrogrades'; year?: number }
  | { screen: 'combinations'; group?: string }
  | { screen: 'legal'; page: string }
  /** Shared analyses (public links below the astro profile and compatibility folders). */
  | { screen: 'sharedAstro'; shareId: string }
  | { screen: 'sharedCompatibility'; shareId: string }
  | { screen: string };

export interface AppLink {
  /** The label as it appears in the block's text (underline that occurrence). */
  text: string;
  /** Absolute website URL (or mailto:). */
  url: string;
  app: AppTarget | null;
}

export type AppBlock =
  | { type: 'heading'; level: 2 | 3; text: string; links?: AppLink[] }
  | { type: 'paragraph'; text: string; links?: AppLink[] }
  | { type: 'list'; ordered: boolean; items: string[]; links?: AppLink[] }
  | { type: 'quote'; text: string; links?: AppLink[] }
  | { type: 'image'; url: string; alt: string }
  | { type: 'definitions'; items: { term: string; text: string }[] };
