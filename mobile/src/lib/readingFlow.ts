/**
 * The reading tool's steps, as on the website (src/features/reading/ReadingTool.client.tsx):
 * topic → subtopic → question → sun / moon sign → time perspective → spread → ritual.
 * Pure state machine (React holds the state in reading/new.tsx); covered by readingFlow.test.ts.
 */
import type { Perspective, ReadingResultBody } from '@/api/readingTypes';
import { isSign, moonAt, sunSign, type Sign } from '@/lib/astro';

export const FLOW_STEPS = ['topic', 'subtopic', 'question', 'signs', 'perspective', 'spread'] as const;
export type FlowStep = (typeof FLOW_STEPS)[number];

export interface FlowRules {
  minQuestionLength: number;
  maxQuestionLength: number;
}

export const DEFAULT_RULES: FlowRules = { minQuestionLength: 10, maxQuestionLength: 500 };

export interface FlowState {
  step: FlowStep;
  topic: string | null;
  subtopic: string | null;
  question: string;
  sun: Sign | null;
  moon: Sign | null;
  /** YYYY-MM-DD, for the Chinese zodiac section (profile or entered), or null. */
  birthDate: string | null;
  perspective: Perspective;
  spread: string | null;
  /** The spread came with the link (spread page, deep link): the spread step is skipped. */
  fixedSpread: boolean;
}

export type FlowAction =
  /** `suggested` is preselected only when the member may use it (website rule). */
  | { type: 'topic'; id: string; suggested: string | null; suggestedAllowed: boolean }
  | { type: 'subtopic'; id: string }
  | { type: 'question'; text: string }
  | { type: 'signs'; sun: Sign | null; moon: Sign | null; birthDate?: string | null }
  | { type: 'perspective'; id: Perspective }
  | { type: 'spread'; id: string }
  | { type: 'next'; rules?: FlowRules }
  | { type: 'back' };

export function initialFlow(opts: { spread?: string | null; sun?: Sign | null; moon?: Sign | null; birthDate?: string | null } = {}): FlowState {
  return {
    step: 'topic',
    topic: null,
    subtopic: null,
    question: '',
    sun: opts.sun ?? null,
    moon: opts.moon ?? null,
    birthDate: opts.birthDate ?? null,
    perspective: 'current',
    spread: opts.spread ?? null,
    fixedSpread: Boolean(opts.spread),
  };
}

/** The steps this flow goes through (without the spread step when it came with the link). */
export function stepsOf(state: Pick<FlowState, 'fixedSpread'>): FlowStep[] {
  return state.fixedSpread ? FLOW_STEPS.filter((s) => s !== 'spread') : [...FLOW_STEPS];
}

export const questionLength = (text: string) => text.trim().length;

export function questionValid(text: string, rules: FlowRules = DEFAULT_RULES): boolean {
  const n = questionLength(text);
  return n >= rules.minQuestionLength && n <= rules.maxQuestionLength;
}

/** May the user leave the current step forward? */
export function canAdvance(state: FlowState, rules: FlowRules = DEFAULT_RULES): boolean {
  switch (state.step) {
    case 'topic':
      return state.topic !== null;
    case 'subtopic':
      return state.subtopic !== null;
    case 'question':
      return questionValid(state.question, rules);
    case 'signs':
    case 'perspective':
      return true;
    case 'spread':
      return state.spread !== null;
  }
}

/** True when the flow is complete and the ritual can start. */
export function isComplete(state: FlowState, rules: FlowRules = DEFAULT_RULES): boolean {
  return state.topic !== null && state.subtopic !== null && questionValid(state.question, rules) && state.spread !== null;
}

export function flowReducer(state: FlowState, action: FlowAction): FlowState {
  switch (action.type) {
    case 'topic': {
      if (state.topic === action.id) return state;
      const spread = state.fixedSpread ? state.spread : action.suggested && action.suggestedAllowed ? action.suggested : state.spread;
      return { ...state, topic: action.id, subtopic: null, spread };
    }
    case 'subtopic':
      return { ...state, subtopic: action.id };
    case 'question':
      return { ...state, question: action.text.slice(0, 600) };
    case 'signs':
      return { ...state, sun: action.sun, moon: action.moon, birthDate: action.birthDate === undefined ? state.birthDate : action.birthDate };
    case 'perspective':
      return { ...state, perspective: action.id };
    case 'spread':
      return state.fixedSpread ? state : { ...state, spread: action.id };
    case 'next': {
      if (!canAdvance(state, action.rules)) return state;
      const steps = stepsOf(state);
      const i = steps.indexOf(state.step);
      return i < steps.length - 1 ? { ...state, step: steps[i + 1] } : state;
    }
    case 'back': {
      const steps = stepsOf(state);
      const i = steps.indexOf(state.step);
      return i > 0 ? { ...state, step: steps[i - 1] } : state;
    }
  }
}

/** Position of the step in the flow (1-based) and the number of steps. */
export function progress(state: FlowState): { current: number; total: number } {
  const steps = stepsOf(state);
  return { current: steps.indexOf(state.step) + 1, total: steps.length };
}

/**
 * Sun and moon sign as the website resolves them: the profile's signs when there are any, else
 * calculated from the birth date (the Moon at noon of that day, like calculateMoonSign).
 */
export function signsFrom(profile: { sun?: string | null; moon?: string | null }, birthDate: string | null | undefined): { sun: Sign | null; moon: Sign | null } {
  const sun = isSign(profile.sun) ? profile.sun : sunSign(birthDate);
  let moon: Sign | null = isSign(profile.moon) ? profile.moon : null;
  if (!moon && birthDate && sunSign(birthDate)) {
    const [y, m, d] = birthDate.split('-').map(Number);
    moon = moonAt(new Date(Date.UTC(y, m - 1, d, 12))).sign;
  }
  return { sun, moon };
}

/** The parameters the ritual screen receives (strings in the route). */
export interface RitualParams {
  spread: string;
  topic: string;
  subtopic: string;
  question: string;
  perspective: Perspective;
  sun?: string;
  moon?: string;
  birthDate?: string;
}

export function ritualParams(state: FlowState): RitualParams | null {
  if (!state.topic || !state.subtopic || !state.spread) return null;
  return {
    spread: state.spread,
    topic: state.topic,
    subtopic: state.subtopic,
    question: state.question.trim(),
    perspective: state.perspective,
    ...(state.sun ? { sun: state.sun } : {}),
    ...(state.moon ? { moon: state.moon } : {}),
    ...(state.birthDate ? { birthDate: state.birthDate } : {}),
  };
}

const PERSPECTIVES: readonly Perspective[] = ['current', 'nextWeeks', 'nextStep'];
export const isPerspective = (v: unknown): v is Perspective => typeof v === 'string' && (PERSPECTIVES as readonly string[]).includes(v);

/** The body of POST /api/app/v1/reading/result for drawn cards (cards in position order). */
export function resultBody(input: {
  key: string;
  seed: number;
  lang: string;
  params: RitualParams;
  cards: readonly { id: number; reversed: boolean }[];
  positions: readonly string[];
}): ReadingResultBody {
  const { params } = input;
  return {
    key: input.key,
    lang: input.lang,
    layout: params.spread,
    cards: input.cards.map((c, i) => ({ id: c.id, reversed: c.reversed, position: input.positions[i] })),
    topic: params.topic,
    subtopic: params.subtopic || null,
    question: params.question.trim(),
    sun: isSign(params.sun) ? params.sun : null,
    moon: isSign(params.moon) ? params.moon : null,
    birthDate: params.birthDate && /^\d{4}-\d{2}-\d{2}$/.test(params.birthDate) ? params.birthDate : null,
    perspective: isPerspective(params.perspective) ? params.perspective : 'current',
    seed: input.seed,
  };
}

/** A random seed for the text variants of one result (0 … 10⁹), fixed per reading. */
export const newSeed = (random: () => number = Math.random) => Math.floor(random() * 1_000_000_000);
