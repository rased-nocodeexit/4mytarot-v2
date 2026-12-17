/**
 * POST /api/app/v1/reading/result and /reading/interpretation (docs/app/API.md, Milestone 4).
 * Server types: src/features/app/readingResult.ts (ReadingResult, ResultCard, LockedSection).
 */
export type Perspective = 'current' | 'nextWeeks' | 'nextStep';

export interface ReadingResultBody {
  key: string;
  lang: string;
  layout: string;
  cards: { id: number; reversed: boolean; position: string }[];
  topic: string;
  subtopic: string;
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

/** Refine against the server's ReadingResult when building the result screen. */
export interface ReadingResult {
  lang: string;
  layout: string;
  topic: string;
  subtopic: string;
  access: { premiumLayout: boolean; extendedFeatures: boolean; astroAnalysis: boolean; subscriptionOnly: boolean };
  unlocked: boolean;
  locked: LockedSection[];
  [section: string]: unknown;
  save: {
    topic: string;
    subtopic: string;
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
