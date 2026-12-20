/**
 * Pure helpers of the reading screens (covered by readingFlow.test.ts): which result sections
 * show, which are locked (the website's rules, docs/app/API.md "reading/result"), the geometry
 * of the spread board, and the share text of a reading.
 */
import type { LockedSection, ReadingResult } from '@/api/readingTypes';
import type { Lang, SpreadDiagram } from '@/content/types';
import { quoteText } from '@/i18n/quotes';

// ---------------------------------------------------------------------------------------------
// Result sections

export type SectionKey =
  | 'question'
  | 'zodiacContext'
  | 'astroSynergy'
  | 'chineseZodiac'
  | 'cards'
  | 'personal'
  | 'summary'
  | 'decisionMirror'
  | 'suitDistribution'
  | 'timePerspective'
  | 'actionSteps'
  | 'premiumTeaser'
  | 'moonImpulse'
  | 'closingImpulse'
  | 'disclaimer';

export interface SectionPlan {
  key: SectionKey;
  /** show: the server sent it; locked: a paid section left out (show the lock in its place). */
  mode: 'show' | 'locked';
}

/** Sections the website hides silently when they are not open (astro analysis). */
const SILENT: readonly LockedSection[] = ['astroSynergy', 'chineseZodiac', 'elementHarmony'];

/**
 * The result in the website's order. A paid section is shown when the server sent it, locked
 * when the server names it in `locked`, else left out (not part of this layout / no signs).
 * Time perspective and action steps share one premium teaser when locked (website).
 */
export function planSections(result: Pick<ReadingResult, 'locked' | 'zodiacContext' | 'astroSynergy' | 'chineseZodiac' | 'summary' | 'decisionMirror' | 'suitDistribution' | 'timePerspective' | 'actionSteps' | 'moonImpulse' | 'closingImpulse' | 'layout'>): SectionPlan[] {
  const locked = new Set(result.locked);
  const plan: SectionPlan[] = [{ key: 'question', mode: 'show' }];
  const add = (key: SectionKey, present: boolean, lockKey: LockedSection | null = null) => {
    if (present) plan.push({ key, mode: 'show' });
    else if (lockKey && locked.has(lockKey) && !SILENT.includes(lockKey)) plan.push({ key, mode: 'locked' });
  };
  add('zodiacContext', result.zodiacContext !== null);
  add('astroSynergy', result.astroSynergy !== null, 'astroSynergy');
  add('chineseZodiac', result.chineseZodiac !== null, 'chineseZodiac');
  plan.push({ key: 'cards', mode: 'show' });
  plan.push({ key: 'personal', mode: 'show' });
  if (result.layout === 'decisionMirror') add('decisionMirror', result.decisionMirror !== null, 'decisionMirror');
  else add('summary', result.summary !== null, 'summary');
  add('suitDistribution', result.suitDistribution !== null, 'suitDistribution');
  const tpLocked = locked.has('timePerspective') || locked.has('actionSteps');
  if (result.timePerspective || result.actionSteps) {
    add('timePerspective', result.timePerspective !== null);
    add('actionSteps', result.actionSteps !== null);
  } else if (tpLocked) plan.push({ key: 'premiumTeaser', mode: 'locked' });
  add('moonImpulse', result.moonImpulse !== null, 'moonImpulse');
  add('closingImpulse', result.closingImpulse !== null, 'closingImpulse');
  plan.push({ key: 'disclaimer', mode: 'show' });
  return plan;
}

/** True when anything paid is missing (offer the unlock once at the top of the locked parts). */
export const hasLockedSections = (result: Pick<ReadingResult, 'locked'>) => result.locked.some((k) => !SILENT.includes(k));

// ---------------------------------------------------------------------------------------------
// Spread board geometry

export interface BoardSlot {
  index: number;
  /** Top left of the (unrotated) card box, in px. */
  left: number;
  top: number;
  width: number;
  height: number;
  rotation: 0 | 90;
  optional: boolean;
  /** Centre of the number badge, in px. */
  badgeX: number;
  badgeY: number;
}

export interface BoardLayout {
  width: number;
  height: number;
  cardWidth: number;
  cardHeight: number;
  slots: BoardSlot[];
}

/**
 * Scales a spread diagram (box units: card centres, card width; cards are 2:3) to `width` px.
 * A card laid across (rotation 90) keeps its box and is rotated around its centre.
 */
export function boardLayout(diagram: SpreadDiagram, width: number): BoardLayout {
  const scale = width / diagram.width;
  const cardWidth = diagram.card * scale;
  const cardHeight = cardWidth * 1.5;
  return {
    width,
    height: diagram.height * scale,
    cardWidth,
    cardHeight,
    slots: diagram.slots.map((s, index) => ({
      index,
      left: s.x * scale - cardWidth / 2,
      top: s.y * scale - cardHeight / 2,
      width: cardWidth,
      height: cardHeight,
      rotation: s.rotation,
      optional: s.optional,
      badgeX: (s.x + s.labelDx) * scale,
      badgeY: (s.y + s.labelDy) * scale,
    })),
  };
}

/** Board width for a screen: the content column, a bit larger on tablets, never wider than `max`. */
export function boardWidth(windowWidth: number, tablet: boolean, max = 640): number {
  const column = windowWidth - 40;
  return Math.round(Math.min(column, tablet ? max : 520));
}

// ---------------------------------------------------------------------------------------------
// Sharing

/** The line shared with a reading: spread, question in quotes and the card names. */
export function readingShareLine(lang: Lang, input: { spread: string; question?: string | null; cards: readonly string[] }): string {
  const parts = [input.spread];
  const q = input.question?.trim();
  if (q) parts.push(quoteText(lang, q));
  if (input.cards.length) parts.push(input.cards.join(' · '));
  return parts.join('\n');
}

// ---------------------------------------------------------------------------------------------
// Seasons

/**
 * The Rauhnächte are a German custom: the page shows from 18 December (a few days before as a
 * teaser) until 6 January. Pure (tested in readingFlow.test.ts).
 */
export function rauhnaechteInSeason(lang: string, now: Date = new Date()): boolean {
  if (lang !== 'de') return false;
  const m = now.getMonth() + 1;
  const d = now.getDate();
  return (m === 12 && d >= 18) || (m === 1 && d <= 6);
}

// ---------------------------------------------------------------------------------------------
// New Year spread

/**
 * The New Year spread's draw (website): twelve distinct cards for the months and one more distinct
 * card as the motto, all upright (only the names are shown). Returns 13 card ids.
 */
export function newYearDraw(random: () => number = Math.random, deckSize = 78): number[] {
  const ids = Array.from({ length: deckSize }, (_, i) => i);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids.slice(0, 13);
}
