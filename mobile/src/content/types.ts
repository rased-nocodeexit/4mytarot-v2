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
  /** Milestone 4 (optional: snapshots before it lack them): the spread page's copy. */
  detail?: SpreadDetail;
  /** Milestone 4: the spread page's diagram (box units, card centres). */
  diagram?: SpreadDiagram;
  /** Milestone 4: how the website's tool lays the cards on its board. */
  board?: BoardKind;
}

export type BoardKind = 'row' | 'grid4' | 'arc' | 'column' | 'tree' | 'houses';

/** The copy of a spread page (website src/features/spreads/copy.ts). */
export interface SpreadDetail {
  title: string;
  bestFor: string;
  purpose: string;
  whenToUse: string[];
  notFor: string;
  questions: string[];
  /** Worked example: a question and one reflection prompt per position. */
  example: { question: string; steps: string[] };
  background: { title: string; paragraphs: string[] } | null;
  tips: { title: string; items: string[] } | null;
  faq: { question: string; answer: string }[];
  situation: string | null;
}

/**
 * Diagram geometry (website DIAGRAMS): a width × height box, card centres in box units from
 * the top left, card width `card` (cards are 2:3, height 1.5 × card), slots in position order;
 * rotation 90 = laid across; the number badge sits at x + labelDx, y + labelDy.
 */
export interface SpreadDiagram {
  width: number;
  height: number;
  card: number;
  slots: { x: number; y: number; rotation: 0 | 90; optional: boolean; labelDx: number; labelDy: number }[];
}

/** The New Year spread (12 months + optional motto), free, upright only, names only. */
export interface NewYearSpread {
  id: 'newYear';
  name: string;
  summary: string;
  cardsLabel: string;
  cardCount: number;
  access: 'free';
  categories: string[];
  positionsIntro: string;
  /** 13: January … December, then the motto card (optional). */
  positions: { label: string; description: string; optional: boolean }[];
  howTitle: string;
  howSteps: string[];
  draw: { title: string; intro: string; drawMonths: string; drawMotto: string; mottoLabel: string; optional: string; reset: string };
  start: string;
  startNote: string;
  exampleIntro: string;
  exampleCards: number[];
  limitsTitle: string;
  limits: string[];
  related: { title: string; yearCard: { title: string; text: string }; rauhnaechte: { title: string; text: string } | null };
  cta: { title: string; text: string; button: string };
  detail: SpreadDetail;
  diagram: SpreadDiagram;
}

/** Labels of the spread pages and the library. */
export interface SpreadsCopy {
  nav: string;
  hub: {
    title: string;
    intro: string;
    compareTitle: string;
    compareIntro: string;
    howTitle: string;
    howParagraphs: string[];
    chooseTitle: string;
    choose: { situation: string; spread: string }[];
    faqTitle: string;
    faq: { question: string; answer: string }[];
    ctaTitle: string;
    ctaText: string;
    ctaButton: string;
  };
  /** Page headings ("{count}" in `cards` is a placeholder). */
  page: Record<string, string>;
  access: { free: string; premium: string; subscription: string; freeText: string; premiumText: string; subscriptionText: string; prices: string };
}

/** The reading tool's steps: topics, subtopics, time perspectives and its UI texts. */
export interface ReadingFlowContent {
  /** Subtopic `name`: short name for the option rows and chips (content snapshots before December 2026 have only `label`). */
  topics: { id: string; label: string; suggestedLayout: string | null; subtopics: { id: string; label: string; name?: string }[] }[];
  perspectives: { id: 'current' | 'nextWeeks' | 'nextStep'; label: string; description: string; question: string; snapshot: string }[];
  rules: { minQuestionLength: number; maxQuestionLength: number; reversedChance: number };
  /** UI texts of the steps, keyed by the website key without "reading." (e.g. "layout.basicFree"). */
  copy: Record<string, string>;
}

export interface AppContent {
  /** Hash of the content (not ordered): a different version from the server replaces ours. */
  version: string;
  /** Changes only when the shape changes. */
  schema?: number;
  lang: Lang;
  cards: ContentCard[];
  spreads: ContentSpread[];
  /** Milestone 4 (missing in older stored snapshots: fall back to the bundled one). */
  newYearSpread?: NewYearSpread;
  spreadsCopy?: SpreadsCopy;
  reading?: ReadingFlowContent;
}

export const DECK_SIZE = 78;
