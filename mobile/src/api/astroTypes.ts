/**
 * Shapes of the milestone 3 endpoints (docs/app/API.md "Astrology, moon, tools, lexicon,
 * insights"): horoscope, signs, ascendant, moon month, tools bundle, lexicon long texts,
 * insights. Only the fields the app shows are typed; everything is plain text.
 */
import type { Lang, YesNo } from '@/content/types';
import type { Phase, Sign } from '@/lib/astro';

import type { AppBlock } from './blocks';
import type { LifeArea } from './personalTypes';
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
  /** A life-area horoscope (?area=, period day): the area and its name; null/absent for the general one. */
  area?: LifeArea | null;
  areaName?: string | null;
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
  /** The twelve Chinese animals. */
  chinese?: ChineseSignInfo[];
  /** Chinese years 1930–2031: a date belongs to the year whose start ≤ date ≤ end. */
  chineseYears?: { year: number; sign: string; element: string; yinYang: 'yin' | 'yang'; start: string; end: string }[];
  /** Milestone 4: the moon signs page. */
  moonSigns?: MoonSignsPage;
  /** Milestone 4: written Chinese year texts (shown from showFrom to showUntil, Zurich dates). */
  chineseYearTexts?: ChineseYearText[];
}

export interface ChineseSignInfo {
  key: string;
  name: string;
  emoji: string;
  element: { key: string; name: string };
  yinYang: { key: 'yin' | 'yang'; name: string };
  personality: string;
  luckyNumbers: number[];
  luckyColors: { key: string; name: string }[];
  compatible: string[];
  incompatible: string[];
}

export interface MoonSignsPage {
  title: string;
  subtitle: string;
  symbolicNote: string;
  symbolicTooltip: string;
  introTitle: string;
  introText: string;
  sunSignTitle: string;
  sunSignDesc: string;
  moonSignTitle: string;
  moonSignDesc: string;
  allSignsTitle: string;
  cta: { title: string; text: string; button: string };
  signs: { key: Sign; name: string; symbol: string; element: { key: string; name: string }; emotional: string; keywords: string[] }[];
}

export interface ChineseYearText {
  year: number;
  showFrom: string;
  showUntil: string;
  hubH1: string;
  hubIntro: string | null;
  bannerTitle: string;
  bannerText: string;
  newYearTitle: string;
  newYear: string[];
  newYearFacts: { label: string; value: string }[];
  tableTitle: string;
  tableIntro: string;
  calculatorNote: string;
  relationsTitle: string;
  labels: Record<string, string>;
  animals: {
    sign: string;
    name: string;
    title: string;
    h1: string | null;
    relation: string;
    intro: string;
    love: string;
    career: string;
    family: string;
    wellbeing: string;
    tradition: string | null;
    mantra: string;
    question: string;
  }[];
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
  retrogrades: {
    planet: string;
    planetName: string;
    note: string;
    start: { time: string; sign: Sign; degree: number };
    end: { time: string; sign: Sign; degree: number };
  }[];
  labels: Record<string, string>;
  phases: Partial<Record<Phase, { name: string; text: string; question: string }>>;
  range: { min: string; max: string };
}

/** A tool page's FAQ (heading and questions in page order). */
export interface ToolFaq {
  title: string;
  items: { question: string; answer: string }[];
}

/** The website's instant draw (src/features/reading/quickDrawCopy.ts). */
export interface QuickDrawCopy {
  label: string;
  /** {position} */
  pick: string;
  /** {n} {total} */
  faceDown: string;
  auto: string;
  resultTitle: string;
  /** {card} */
  meaning: string;
  readingText: string;
  reading: string;
  again: string;
}

export interface ToolsBundle {
  version: string;
  schema: number;
  lang: Lang;
  names: string[];
  yesNo: {
    labels: Record<YesNo, string> & { heading: string };
    copy: {
      questionPlaceholder: string;
      draw: string;
      again: string;
      yourCard: string;
      reversedTitle: string;
      reversedText: string;
      limitsTitle: string;
      limitsText: string;
    };
    cards: { id: number; answer: YesNo; text: string }[];
    /** Milestone 5: the page's table of all 78 cards (grouped by answer) and its FAQ. */
    table?: { title: string; intro: string };
    faq?: ToolFaq;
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
    /** Milestone 5. */
    faq?: ToolFaq;
  };
  birthCard: {
    yearMin: number;
    copy: {
      form: { day: string; month: string; year: string; submit: string };
      result: { overline: string; personality: string; soul: string; both: string; middle: string; calc: string; again: string };
      how: string[];
    };
    cards: { id: number; text: string }[];
    /** Milestone 5: every number 2–22 with its cards (card ids), the overview of the 22 texts, the FAQ. */
    table?: {
      title: string;
      intro: string;
      head: { number: string; personality: string; soul: string };
      note: string;
      rows: { number: number; path: number[]; personality: number; middle: number | null; soul: number }[];
    };
    list?: { title: string; intro: string };
    faq?: ToolFaq;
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
    /**
     * Milestone 5: the list of the 22 themes and the FAQ, as templates for the year shown
     * ({year} {count} {n} {card} {sums}; FAQ also {steps} {cards} {min} {max}), see lib/tarotNumbers.
     */
    list?: { title: string; intro: string; year: string; heading: string; sums: string; notInYear: string };
    faq?: ToolFaq;
    /**
     * Result headings, per card (id 0–21) two or three reflection questions and a practical
     * example, and the page's method section (how the card is counted, why other calculators
     * can differ). Optional: older bundles have none.
     */
    reflection?: YearCardReflection;
  };
  /** Milestone 5: labels of the instant three-card draw (screen /quick-draw). */
  quickDraw?: QuickDrawCopy;
  /** Milestone 4: the life path number tool (all languages). */
  lifePath?: LifePathBundle;
  /** Milestone 4: the Rauhnächte (German only; the season the server built the bundle for). */
  rauhnaechte?: RauhnaechteBundle;
}

export interface YearCardReflection {
  labels: { path: string; questions: string; example: string };
  cards: { id: number; questions: string[]; example: string }[];
  method: { title: string; ours: string[]; differTitle: string; differ: { title: string; text: string }[]; note: string };
}

export interface LifePathBundle {
  yearMin: number;
  numbers: number[];
  masterNumbers: number[];
  /** "Lebenszahl {n}". */
  numberName: string;
  colon: string;
  heading: string;
  copy: {
    h1: string;
    lead: string;
    form: { day: string; month: string; year: string; submit: string };
    result: {
      overline: string;
      calc: string;
      day: string;
      month: string;
      year: string;
      sum: string;
      masterKept: string;
      master: string;
      readMore: string;
      readRoot: string;
      again: string;
      birthCard: string;
    };
    howTitle: string;
    how: string[];
    example: string;
    methodTitle: string;
    method: string;
    overviewTitle: string;
    numbersTitle: string;
    numbersIntro: string;
    mastersTitle: string;
    mastersIntro: string;
    labels: { essence: string; strengths: string; shadows: string; love: string; work: string; question: string; master: string; root: string };
    difference: { title: string; paragraphs: string[] };
    limits: { title: string; paragraphs: string[] };
    tarot: { title: string; text: string; birthCard: string; yearCard: string };
    faqTitle: string;
    faq: { question: string; answer: string }[];
  };
  texts: {
    number: number;
    name: string;
    keywords: string[];
    essence: string;
    strengths: string;
    shadows: string;
    love: string;
    work: string;
    question: string;
  }[];
}

export interface RauhnaechteBundle {
  season: number;
  seasonLabel: string;
  title: string;
  lead: string;
  nights: { night: number; label: string; start: string; month: string; question: string }[];
  /** "{month}", "{n}", "{date}" are placeholders. */
  copy: { standsFor: string; night: string; draw: string; reset: string };
  counts: { label: string; first: string; last: string; firstEvening: string; nights: number; note: string }[];
  guide: {
    start: { title: string; lead: string; firstEvening: string; nights: string; from: string; to: string; paragraphs: string[] };
    wishes: {
      title: string;
      lead: string;
      needTitle: string;
      need: string[];
      stepsTitle: string;
      steps: string[];
      troubleTitle: string;
      trouble: string[];
      honestTitle: string;
      honest: string;
      printTitle: string;
      printIntro: string;
      /** Milestone 5 (older bundles: none). */
      printButton?: string;
      sheetTitle: string;
      sheetNote: string;
    };
    switzerland: { title: string; paragraphs: string[] };
    faqTitle: string;
    faq: { question: string; answer: string }[];
    newYear: { title: string; text: string; link: string };
  };
  explainer: AppBlock[];
}

export type LexiconBlock =
  { type: 'heading'; level: number; text: string } | { type: 'paragraph'; text: string } | { type: 'list'; ordered: boolean; items: string[] };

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
