/**
 * Personal-content rows as the API returns them: the v1 table rows (snake_case), copied
 * from the v1 hooks (useDailyHoroscope, useMorningImpulse, …). `PersonalRow<T>` from
 * ../client adds id / language / created_at / seen_at.
 */
import type { AnnualCard, MonthlyImpulse, DailyEnergy, KeyDate } from '@core/types/personalContent'
import type { HarmonyType } from '@core/utils/elementHarmony'
import type { MoonPhase } from '@core/utils/moonPhases'

export type { AnnualCard, MonthlyImpulse, DailyEnergy, KeyDate }

export interface DailyHoroscopeData {
  date: string
  sun_sign: string | null
  moon_sign: string | null
  theme: string
  challenges: string | null
  opportunities: string | null
  advice: string | null
}

export interface MorningImpulseData {
  date: string
  sun_sign: string | null
  moon_sign: string | null
  message: string
  focus_word: string | null
  affirmation: string | null
}

export interface DailyTarotAstroFusionData {
  date: string
  card_id: number
  card_reversed: boolean
  sun_sign: string | null
  moon_sign: string | null
  fusion_narrative: string
  element_harmony: HarmonyType
  energy_score: number
  advice: string | null
  is_new_moon: boolean
  moon_phase: MoonPhase | null
}

export interface WeeklyImpulseData {
  week_start: string
  sun_sign: string | null
  moon_sign: string | null
  card_id: number
  card_reversed: boolean
  message: string
  advice: string | null
  theme: string | null
}

export interface DailyScore {
  day: string
  score: number
  label: string
}

export interface WeeklyEnergyData {
  week_start: string
  sun_sign: string | null
  moon_sign: string | null
  overview: string
  action_days: string[] | null
  rest_days: string[] | null
  focus_area: string | null
  daily_scores: DailyScore[] | null
  focus_card_id: number | null
  focus_card_reversed: boolean | null
  focus_card_message: string | null
}

export interface MonthlyMessageData {
  month_start: string
  sun_sign: string | null
  moon_sign: string | null
  focus_card_id: number
  focus_card_reversed: boolean
  challenge_card_id: number
  challenge_card_reversed: boolean
  message: string
  focus_advice: string | null
  challenge_advice: string | null
  theme: string | null
}

export interface MonthlyOutlookData {
  month_start: string
  sun_sign: string | null
  moon_sign: string | null
  overview: string
  key_dates: KeyDate[] | null
  daily_energies: DailyEnergy[] | null
  challenges: string | null
  opportunities: string | null
  advice: string | null
}

export interface AnnualReadingData {
  year: number
  sun_sign: string | null
  moon_sign: string | null
  cards: AnnualCard[]
  messages: MonthlyImpulse[]
  overall_theme: string | null
  overall_advice: string | null
}

/**
 * v1 generate-personal-summary answered { narrative, focusPoints, reflectionQuestion }.
 * The stored row may carry them camelCase or snake_case; read both.
 */
export interface PersonalSummaryRowData {
  narrative?: string
  focusPoints?: string[]
  focus_points?: string[]
  reflectionQuestion?: string | null
  reflection_question?: string | null
}
