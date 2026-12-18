/**
 * POST /api/app/v1/reading/result and /reading/interpretation (docs/app/API.md, Milestone 4).
 * Same shapes as the server's src/features/app/readingResult.ts (ReadingResult, ResultCard,
 * LockedSection); every text is resolved in the language, plain text.
 */
export type Perspective = 'current' | 'nextWeeks' | 'nextStep';

export interface ReadingResultBody {
  key: string;
  lang: string;
  layout: string;
  cards: { id: number; reversed: boolean; position: string }[];
  topic: string;
  subtopic: string | null;
  question: string;
  sun: string | null;
  moon: string | null;
  birthDate: string | null;
  perspective: Perspective;
  seed: number;
}

export type LockedSection =
  | 'summary'
  | 'decisionMirror'
  | 'suitDistribution'
  | 'timePerspective'
  | 'actionSteps'
  | 'moonImpulse'
  | 'closingImpulse'
  | 'astroSynergy'
  | 'chineseZodiac'
  | 'elementHarmony';

export interface Labeled {
  label: string;
  text: string;
}

export interface ResultCardDto {
  index: number;
  position: string;
  label: string;
  description: string;
  cardId: number;
  name: string;
  image: string;
  reversed: boolean;
  suit: string;
  suitName: string;
  element: string;
  keywords: string[];
  meaning: string;
  topic: Labeled;
  /** Decision Mirror only: the framing line of the position. */
  frame: string | null;
  impulse: Labeled;
  /** Astro access only: the card's element harmony with the sun/moon sign. */
  harmony: { type: string; percentage: number; label: string; description: string } | null;
}

export interface ResultAccess {
  premiumLayout: boolean;
  extendedFeatures: boolean;
  astroAnalysis: boolean;
  subscriptionOnly: boolean;
}

export interface ReadingResult {
  lang: string;
  layout: string;
  topic: string;
  subtopic: string | null;
  access: ResultAccess;
  unlocked: boolean;
  locked: LockedSection[];
  header: {
    title: string;
    topicLabel: string;
    subtopicLabel: string;
    sun: { label: string; sign: string; name: string } | null;
    moon: { label: string; sign: string; name: string; tooltip: string } | null;
  };
  question: { title: string; text: string; quoted: string };
  zodiacContext: { title: string; subtitle: string; topic: Labeled; decision: Labeled } | null;
  astroSynergy: {
    title: string;
    subtitle: string;
    sun: { label: string; sign: string; name: string; element: string };
    moon: { label: string; sign: string; name: string; element: string };
    dynamic: { key: string; label: string; name: string; text: string };
    elements: { key: string; name: string; text: string }[];
    tarotInfluence: Labeled;
  } | null;
  chineseZodiac: {
    title: string;
    subtitle: string;
    yinYang: { key: 'yin' | 'yang'; name: string };
    sign: { key: string; name: string; emoji: string; label: string };
    element: { key: string; name: string; label: string };
    impulse: Labeled;
    eastWest: {
      title: string;
      type: string;
      typeName: string;
      symbol: string;
      text: string;
      western: { sign: string; name: string; symbol: string; element: { key: string; name: string } };
      chinese: { sign: string; name: string; emoji: string; element: { key: string; name: string } };
    } | null;
    elementSynergy: {
      title: string;
      type: string;
      symbol: string;
      user: { key: string; name: string };
      dominant: { key: string; name: string };
      text: string;
    } | null;
  } | null;
  cards: ResultCardDto[];
  summary: {
    title: string;
    text: string;
    conclusion: string;
    parts: { intro: string; middle: string; end: string; conclusion: string };
    cards: { cardId: number; name: string; reversed: boolean; label: string }[];
  } | null;
  decisionMirror: { title: string; intro: string; conclusion: string; reflectionTitle: string; reflectionQuestion: string } | null;
  suitDistribution: {
    title: string;
    hint: string;
    total: number;
    dominant: string;
    items: { suit: string; name: string; icon: string; count: number; percent: number }[];
  } | null;
  timePerspective: { title: string; intro: string; months: Labeled[] } | null;
  actionSteps: {
    title: string;
    intro: string;
    decisionStyle: { label: string; zodiacName: string; decisionStyle: string; applicationTip: string } | null;
    items: { title: string; text: string }[];
  } | null;
  moonImpulse: { title: string; text: string } | null;
  closingImpulse: {
    title: string;
    impulse: string;
    energy: { type: 'positive' | 'challenging'; title: string; text: string };
    suitEnergy: { type: string; emoji: string; title: string; text: string } | null;
    zodiac: { title: string; text: string } | null;
    reminder: string;
  } | null;
  disclaimer: { title: string; text: string };
  /** The website's premium teaser and lock texts, for the locked sections. */
  teaser: { title: string; description: string; features: string[]; cta: string; note: string; locked: string; lockedReason: string };
  /** Ready for POST /api/readings (add `interpretationId` from the personal interpretation). */
  save: {
    topic: string;
    subtopic: string | null;
    question: string;
    layout: string;
    cards: { cardId: number; reversed: boolean; position: string }[];
    sunSign: string | null;
    moonSign: string | null;
  };
}

/** Body of the anonymous-capable personal AI interpretation (same as the website's). */
export interface ReadingInterpretationBody {
  locale: string;
  topic: string;
  subtopic: string | null;
  question: string | null;
  layout: string;
  cards: { id: number; reversed: boolean; position: string }[];
}
