/** Registry of the per-type generators (ports of v1 supabase/functions/generate-*). */
import { annualReading } from './annualReading'
import { dailyHoroscope } from './dailyHoroscope'
import { dailyTarotAstroFusion } from './dailyTarotAstroFusion'
import { lifeAreaHoroscope } from './lifeAreaHoroscope'
import { monthlyMessage } from './monthlyMessage'
import { monthlyOutlook } from './monthlyOutlook'
import { morningImpulse } from './morningImpulse'
import { personalSummary } from './personalSummary'
import type { PersonalContentType, PersonalGenerator } from './types'
import { weeklyEnergy } from './weeklyEnergy'
import { weeklyHoroscope } from './weeklyHoroscope'
import { weeklyImpulse } from './weeklyImpulse'

export const GENERATORS: Record<PersonalContentType, PersonalGenerator> = {
  dailyHoroscope,
  weeklyHoroscope,
  lifeAreaHoroscope,
  dailyTarotAstroFusion,
  morningImpulse,
  weeklyEnergy,
  weeklyImpulse,
  monthlyMessage,
  monthlyOutlook,
  annualReading,
  personalSummary,
}
