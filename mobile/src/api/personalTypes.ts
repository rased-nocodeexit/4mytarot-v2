/**
 * Personal premium content: /api/app/v1/personal/* (docs/app/API.md, "Personal premium content").
 * Server: src/features/app/personal.ts, personalDto.ts. `content` is the website's row with
 * camelCase keys; the field lists below are the generators' output (src/features/personal/generators).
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
export const isPersonalType = (value: unknown): value is PersonalType => typeof value === 'string' && (PERSONAL_TYPES as readonly string[]).includes(value);

export const LIFE_AREAS = ['love', 'career', 'finance', 'health'] as const;
export type LifeArea = (typeof LIFE_AREAS)[number];
export const isLifeArea = (value: unknown): value is LifeArea => typeof value === 'string' && (LIFE_AREAS as readonly string[]).includes(value);

export interface PersonalRow {
  id: string;
  language: string;
  createdAt: string;
  seenAt: string | null;
  sunSign?: string | null;
  moonSign?: string | null;
}

export interface DailyHoroscopeRow extends PersonalRow {
  date: string;
  theme: string;
  challenges: string;
  opportunities: string;
  advice: string;
}

export interface WeeklyHoroscopeRow extends PersonalRow {
  weekStart: string;
  theme: string;
  challenges: string;
  opportunities: string;
  advice: string;
  luckyDays: string[];
  focusAreas: string[];
}

export interface LifeAreaRow extends PersonalRow {
  date: string;
  lifeArea: LifeArea;
  theme: string;
  currentEnergy: string;
  opportunities: string;
  challenges: string;
  advice: string;
}

export interface FusionRow extends PersonalRow {
  date: string;
  cardId: number;
  cardReversed: boolean;
  fusionNarrative: string;
  elementHarmony: string;
  energyScore: number;
  advice: string;
  isNewMoon: boolean;
  moonPhase: string;
}

export interface MorningImpulseRow extends PersonalRow {
  date: string;
  message: string;
  focusWord: string;
  affirmation: string;
}

export interface WeeklyEnergyRow extends PersonalRow {
  weekStart: string;
  overview: string;
  actionDays: string[];
  restDays: string[];
  focusArea: string;
  dailyScores: { day: string; score: number; label: string }[];
  focusCardId: number | null;
  focusCardReversed: boolean | null;
  focusCardMessage: string | null;
}

export interface WeeklyImpulseRow extends PersonalRow {
  weekStart: string;
  cardId: number;
  cardReversed: boolean;
  message: string;
  advice: string;
  theme: string | null;
}

export interface MonthlyMessageRow extends PersonalRow {
  monthStart: string;
  focusCardId: number;
  focusCardReversed: boolean;
  challengeCardId: number;
  challengeCardReversed: boolean;
  message: string;
  focusAdvice: string;
  challengeAdvice: string;
  theme: string | null;
}

export interface MonthlyOutlookRow extends PersonalRow {
  monthStart: string;
  overview: string;
  keyDates: { date: string; description: string }[];
  dailyEnergies: { date: string; score: number; symbol: string | null; label: string }[];
  challenges: string;
  opportunities: string;
  advice: string;
}

export interface AnnualReadingRow extends PersonalRow {
  year: number;
  cards: { month: number; cardId: number; reversed: boolean }[];
  messages: { month: number; impulse: string }[];
  overallTheme: string;
  overallAdvice: string;
}

export interface PersonalSummaryRow extends PersonalRow {
  narrative: string;
  focusPoints: string[];
  reflectionQuestion: string;
}

export interface PersonalRows {
  'daily-horoscope': DailyHoroscopeRow;
  'weekly-horoscope': WeeklyHoroscopeRow;
  'life-area-horoscope': LifeAreaRow;
  'daily-tarot-astro-fusion': FusionRow;
  'morning-impulse': MorningImpulseRow;
  'weekly-energy': WeeklyEnergyRow;
  'weekly-impulse': WeeklyImpulseRow;
  'monthly-message': MonthlyMessageRow;
  'monthly-outlook': MonthlyOutlookRow;
  'annual-reading': AnnualReadingRow;
  'personal-summary': PersonalSummaryRow;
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

/** The website's summaryInputSchema (POST personal-summary `{ summaryData }`). */
export interface SummaryData {
  sunSign: string | null;
  moonSign: string | null;
  personalityAnalysis: string | null;
  strengths: string[];
  recentCards: { cardId: number; name: string; count: number }[];
  dominantSuit: string | null;
  morningMessage: string | null;
  weeklyOverview: string | null;
  monthlyOverview: string | null;
  dailyTheme: string | null;
  annualTheme: string | null;
  totalReadings: number;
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
