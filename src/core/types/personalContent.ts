// Types of the per-user AI content, extracted from v1 hooks (useAnnualReading, useAstroChart, useMonthlyOutlook).
export interface AnnualCard {
  month: number;      // 1-12
  card_id: number;    // Major Arcana ID (0-21)
  reversed: boolean;
}

export interface MonthlyImpulse {
  month: number;
  impulse: string;
}

export interface AnnualReading {
  id: string;
  user_id: string;
  year: number;
  sun_sign: string | null;
  moon_sign: string | null;
  cards: AnnualCard[];
  messages: MonthlyImpulse[];
  overall_theme: string | null;
  overall_advice: string | null;
  created_at: string;
}

interface UseAnnualReadingState {
  reading: AnnualReading | null;
  isLoading: boolean;
  isGenerating: boolean;
  error: string | null;
  isNew: boolean;
}

export interface AstroChartStrength {
  title: string;
  description: string;
}

export interface AstroChartWeakness {
  title: string;
  description: string;
  growth: string;
}

export interface AstroChartAnalysis {
  personalityAnalysis: string;
  strengths: AstroChartStrength[];
  weaknesses: AstroChartWeakness[];
  careerGuidance: string;
  relationshipInsights: string;
  cached?: boolean;
}

interface AstroChartParams {
  sunSign: string;
  moonSign: string;
  risingSign?: string;
}

export interface KeyDate {
  date: string
  description: string
}

export interface DailyEnergy {
  date: string
  score: number
  symbol?: 'sun' | 'moon' | 'star' | 'sparkle' | null
  label?: string
}

export interface MonthlyOutlook {
  id: string
  user_id: string
  month_start: string
  sun_sign: string | null
  moon_sign: string | null
  overview: string
  key_dates: KeyDate[] | null
  daily_energies: DailyEnergy[] | null
  challenges: string | null
  opportunities: string | null
  advice: string | null
  created_at: string
}

export interface MonthlyOutlookState {
  outlook: MonthlyOutlook | null
  isLoading: boolean
  error: string | null
  isNew: boolean
}

