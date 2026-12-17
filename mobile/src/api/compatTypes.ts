/**
 * Compatibility: GET /api/app/v1/compat/{lang}, POST /compat/analysis, the website's
 * /api/compatibility-analyses (docs/app/API.md). Server: src/features/app/compat.ts.
 */
export interface CompatPairScores {
  [score: string]: number;
}

export interface CompatBundle {
  version: string;
  schema: number;
  lang: string;
  western: { key: string; name: string; element: string }[];
  chinese: { key: string; name: string; element: string }[];
  ratingMin: { veryGood: number; good: number };
  sun: { a: string; b: string; scores: { overall: number; love: number; communication: number; trust: number; values: number }; dynamics: string; rating: 'veryGood' | 'good' | 'challenging'; tip: string | null }[];
  moon: { a: string; b: string; scores: { overall: number; emotional: number; intuition: number; comfort: number }; dynamics: string; dynamicsKey: string }[];
  chineseTable: { a: string; b: string; scores: { overall: number; love: number; friendship: number; business: number; communication: number }; dynamics: string; trineGroup: boolean }[];
  texts: Record<string, string>;
  names: Record<string, unknown>;
}

export interface CompatPersonInput {
  name?: string | null;
  birthDate: string;
  birthTime?: string | null;
}

export interface CompatAnalysisBody {
  lang: string;
  person1: CompatPersonInput;
  person2: CompatPersonInput;
}

/** Refine against the server's CompatAnalysis. */
export interface CompatAnalysis {
  lang: string;
  combinedScore: number;
  premium: boolean;
  locked: string[];
  save: Record<string, unknown>;
  [section: string]: unknown;
}

export interface SavedCompatAnalysis {
  id: string;
  [field: string]: unknown;
}
