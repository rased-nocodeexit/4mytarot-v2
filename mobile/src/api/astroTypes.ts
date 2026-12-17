/**
 * Shapes of the milestone 3 endpoints (docs/app/API.md "Astrology, moon, tools, lexicon,
 * insights"): horoscope, signs, ascendant, moon month, tools bundle, lexicon long texts,
 * insights. Only the fields the app shows are typed; everything is plain text.
 */
import type { Lang, YesNo } from '@/content/types';
import type { Phase, Sign } from '@/lib/astro';
import type { Insights } from '@/lib/insights';

export const PERIODS = ['day', 'tomorrow', 'week', 'month', 'year'] as const;
export type Period = (typeof PERIODS)[number];
export const isPeriod = (value: unknown): value is Period => typeof value === 'string' && (PERIODS as readonly string[]).includes(value);

export interface HoroscopeSection {
  key: string;
  title: string;
  paragraphs: string[];
}

export interface Horoscope {
  lang: Lang;
  sign: Sign;
  signName: string;
  period: Period;
  from: string;
  to: string;
  title: string;
  source: 'generated' | 'static' | 'written' | 'pending';
  sections: HoroscopeSection[];
  note: string | null;
  method?: string[] | null;
  sky?: { title: string; lines: string[]; note?: string | null } | null;
  moon?: {
    kind: 'day' | 'week';
    title: string;
    sign?: Sign;
    signName?: string;
    phase?: Phase;
    phaseLabel?: string;
    phaseMeaning?: string;
    lines?: string[];
    runs?: { sign: Sign; signName: string; from: string; to: string; phase: Phase; phaseLabel: string }[];
  } | null;
  card?: { title: string; id: number; name: string; text: string; advice?: string | null } | null;
  keyDays?: { title: string; intro?: string | null; items: { date: string; title: string; text: string }[] } | null;
  keyPeriods?: {
    title: string;
    intro?: string | null;
    columns: { when: string; what: string; forYou: string };
    items: { start: string; when: string; what: string; forYou: string; strong?: boolean }[];
  } | null;
  updatedAt?: string | null;
}

export interface SignInfo {
  key: Sign;
  name: string;
  symbol: string;
  dates: { from: string; to: string };
  element: { key: string; name: string };
  modality: { key: string; name: string };
  ruler: { key: string; name: string; symbol?: string };
  summary: string;
  profile: Partial<Record<'personality' | 'strengths' | 'challenges' | 'love' | 'career' | 'compatibility', string>>;
  compatibility: { best: Sign[]; good: Sign[]; challenging: Sign[] };
}

export interface SignsBundle {
  version: string;
  schema: number;
  lang: Lang;
  western: SignInfo[];
  labels: Record<string, string>;
}

export interface AscendantResult {
  ascendant: { sign: Sign; name?: string; degree: number; text?: string | null };
  sun: { sign: Sign; name?: string };
  moon: { sign: Sign; name?: string; nearBoundary: boolean; note?: string | null };
  utc: { date: string; time: string; offsetMinutes: number; offset: string };
  zoneMismatch: boolean;
  zoneMismatchNote?: string | null;
}

export interface MoonDay {
  date: string;
  phase: Phase;
  phaseName: string;
  illumination: number;
  elongation: number;
  sign: Sign;
  signName: string;
  quarter: { phase: Phase; time: string } | null;
  ingress: { sign: Sign; signName: string; time: string } | null;
  void: { start: string; end: string } | null;
}

export interface MoonMonth {
  lang: Lang;
  year: number;
  month: number;
  monthName: string;
  timeZone: string;
  timeNote: string;
  days: MoonDay[];
  mainPhases: { phase: Phase; time: string; sign: Sign; title: string; text: string; question: string }[];
  voids: { start: string; end: string; sign: Sign }[];
  retrogrades: { planet: string; planetName: string; note: string; start: { time: string; sign: Sign; degree: number }; end: { time: string; sign: Sign; degree: number } }[];
  labels: Record<string, string>;
  phases: Partial<Record<Phase, { name: string; text: string; question: string }>>;
  range: { min: string; max: string };
}

export interface ToolsBundle {
  version: string;
  schema: number;
  lang: Lang;
  names: string[];
  yesNo: {
    labels: Record<YesNo, string> & { heading: string };
    copy: { questionPlaceholder: string; draw: string; again: string; yourCard: string; reversedTitle: string; reversedText: string; limitsTitle: string; limitsText: string };
    cards: { id: number; answer: YesNo; text: string }[];
  };
  love: {
    copy: {
      prompt: string;
      one: string;
      three: string;
      again: string;
      single: string;
      positions: [string, string, string];
      reflect: string;
      questions: [string, string, string];
      singleQuestion: string;
      limitsTitle: string;
      limitsText: string;
    };
    cards: { id: number; texts: string[] }[];
  };
  birthCard: {
    yearMin: number;
    copy: {
      form: { day: string; month: string; year: string; submit: string };
      result: { overline: string; personality: string; soul: string; both: string; middle: string; calc: string; again: string };
      how: string[];
    };
    cards: { id: number; text: string }[];
  };
  yearCard: {
    copy: {
      form: { day: string; month: string; year: string; submit: string };
      result: string;
      again: string;
      universalTitle: string;
      universalText: string;
      how: string[];
    };
    cards: { id: number; theme: string }[];
  };
}

export type LexiconBlock =
  | { type: 'heading'; level: number; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; ordered: boolean; items: string[] };

export interface LexiconEntry {
  version: string;
  schema: number;
  lang: Lang;
  cardId: number;
  name: string;
  otherNames?: string | null;
  element?: string | null;
  sections: { id: string; heading: string; paragraphs: string[] }[];
  feelings?: { heading: string; upright: string; reversed: string } | null;
  layers?: {
    core?: { title: string; text: string };
    reflection?: { title: string; text: string };
    questions?: { title: string; items: string[] };
    delimitation?: { title: string; text: string };
  } | null;
  deepDive?: { title: string; blocks: LexiconBlock[] } | null;
  path?: string | null;
}

/** GET /api/app/v1/insights: the device's own computation has the same shape (+ card names). */
export type InsightsResponse = Insights & { topCards: (Insights['topCards'][number] & { name?: string })[] };
