/**
 * Personal premium content: /api/app/v1/personal/* (docs/app/API.md, "Personal premium content").
 * Server: src/features/app/personal.ts, personalDto.ts. `content` keys are camelCase.
 */
export const PERSONAL_TYPES = [
  'daily-horoscope',
  'weekly-horoscope',
  'life-area-horoscope',
  'daily-tarot-astro-fusion',
  'morning-impulse',
  'weekly-energy',
  'weekly-impulse',
  'monthly-message',
  'monthly-outlook',
  'annual-reading',
  'personal-summary',
] as const;
export type PersonalType = (typeof PERSONAL_TYPES)[number];

export type LifeArea = 'love' | 'career' | 'finance' | 'health';

export interface PersonalRow {
  id: string;
  language: string;
  createdAt: string;
  seenAt: string | null;
  [field: string]: unknown;
}

export interface PersonalResponse<T extends PersonalRow = PersonalRow> {
  type: string;
  isNew: boolean;
  content: T | null;
}

export interface PersonalArchive<T extends PersonalRow = PersonalRow> {
  items: T[];
  hasMore: boolean;
}

export interface PersonalNew {
  hasNewWeeklyImpulse: boolean;
  hasNewMonthlyMessage: boolean;
  hasAnyNew: boolean;
}

/** GET/POST /api/personal/astro-chart (website endpoint, camelCase). */
export interface AstroChartAnalysis {
  personalityAnalysis: string;
  strengths: { title: string; description: string }[];
  weaknesses: { title: string; description: string; growth: string }[];
  careerGuidance: string;
  relationshipInsights: string;
  cached?: boolean;
}
