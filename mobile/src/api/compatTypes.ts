/**
 * Compatibility: GET /api/app/v1/compat/{lang}, POST /compat/analysis, the website's
 * /api/compatibility-analyses (docs/app/API.md). Server: src/features/app/compat.ts (AppCompat,
 * CompatAnalysis) and src/app/api/compatibility-analyses/route.ts.
 */

export type CompatRating = 'veryGood' | 'good' | 'challenging';

export interface SunPair {
  a: string;
  b: string;
  scores: { overall: number; love: number; communication: number; trust: number; values: number };
  /** harmonious | creative_tension | challenging | transformative */
  dynamics: string;
  rating: CompatRating;
  /** Text key of the premium relationship tip (texts[tip]), where the website shows one. */
  tip: string | null;
}

export interface MoonPair {
  a: string;
  b: string;
  scores: { overall: number; emotional: number; intuition: number; comfort: number };
  dynamics: string;
  /** Full text key of the dynamics label ("moonCompatibility.dynamics.creativeTension"). */
  dynamicsKey: string;
}

export interface ChinesePair {
  a: string;
  b: string;
  scores: { overall: number; love: number; friendship: number; business: number; communication: number };
  /** soulmates | harmonious | neutral | challenging | conflicting */
  dynamics: string;
  trineGroup: boolean;
}

export interface CompatBundle {
  version: string;
  schema: number;
  lang: string;
  /** Sign keys and names in table order. */
  western: { key: string; name: string; element: string }[];
  chinese: { key: string; name: string; element: string }[];
  /** overall ≥ veryGood → veryGood, ≥ good → good, else challenging. */
  ratingMin: { veryGood: number; good: number };
  /** 144 ordered pairs (symmetric). */
  sun: SunPair[];
  /** 144 ordered pairs. */
  moon: MoonPair[];
  /** 144 ordered pairs; look up with person 1 as `a` (the website's order). */
  chineseTable: ChinesePair[];
  /** Every text of the comparison tools by the website's key (first variant). */
  texts: Record<string, string>;
  /** Sign, animal, element, quality and ruler names ("zodiac.leo", "chineseZodiac.rat", "element.fire" …). */
  names: Record<string, string>;
}

export interface CompatPersonInput {
  name?: string | null;
  /** YYYY-MM-DD */
  birthDate: string;
  /** HH:MM or null */
  birthTime?: string | null;
}

export interface CompatAnalysisBody {
  lang: string;
  person1: CompatPersonInput;
  person2: CompatPersonInput;
}

export interface CompatAnalysisPerson {
  name: string | null;
  birthDate: string;
  birthTime: string | null;
  sun: { sign: string; name: string };
  /** null when the Moon cannot be computed; `exact` needs a birth time; `nearBoundary` → maybe `boundarySign`. */
  moon: { sign: string; name: string; exact: boolean; nearBoundary: boolean; boundarySign: string | null } | null;
  chinese: { sign: string; name: string };
}

export interface CompatSaveBody {
  person1: { name: string | null; birthDate: string; birthTime: string | null; sunSign: string; moonSign: string | null; chineseSign: string };
  person2: { name: string | null; birthDate: string; birthTime: string | null; sunSign: string; moonSign: string | null; chineseSign: string };
  westernScore: number;
  moonScore: number | null;
  chineseScore: number;
  combinedScore: number;
  analysisData: { westernDynamics: string; chineseDynamics: string; moonDynamics: string | null };
}

export interface CompatAnalysis {
  lang: string;
  person1: CompatAnalysisPerson;
  person2: CompatAnalysisPerson;
  western: { scores: Record<string, number>; dynamics: string; dynamicsLabel: string };
  /** Scored with the sun-sign table (overall + the sun sub-scores). */
  moon: { scores: Record<string, number>; dynamics: string; dynamicsLabel: string } | null;
  chinese: { scores: Record<string, number>; dynamics: string; dynamicsLabel: string; trineGroup: boolean };
  /** 40 % sun, 30 % moon, 30 % Chinese (sun 60 % without a moon). */
  combinedScore: number;
  premium: boolean;
  insights: { title: string; synthesis: string; strengthsTitle: string; strength: string; challengesTitle: string; challenge: string } | null;
  locked: 'insights'[];
  /** Body for POST /api/compatibility-analyses. */
  save: CompatSaveBody;
}

/** GET /api/compatibility-analyses item. */
export interface SavedCompatAnalysis {
  id: string;
  shareId?: string | null;
  person1: CompatSaveBody['person1'];
  person2: CompatSaveBody['person2'];
  scores: { western: number; moon: number | null; chinese: number; combined: number };
  analysis: { westernDynamics: string; chineseDynamics: string; moonDynamics: string | null } | null;
  createdAt: string;
}
