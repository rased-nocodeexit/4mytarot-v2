/** Saved readings, usage stats and the per-user AI content (12 v1 tables → personalContent). */
import { z } from 'zod'
import { drawnCard, legacyId, locale, objectId, timestamps, westernSign } from './common'

/**
 * Personal AI interpretation of a drawn reading (src/features/reading/interpretation*.ts):
 * per card a text and a reflection question, a synthesis and a closing question. Stored in
 * the interpretation cache and copied into a saved reading.
 */
export const INTERPRETATION_NOTICES = ['health', 'legal', 'financial'] as const
export const personalInterpretationSchema = z.object({
  cards: z.array(z.object({ position: z.string().max(40), text: z.string().max(900), reflection: z.string().max(300) })).max(20),
  synthesis: z.string().max(1400),
  closing: z.string().max(300),
  /** Gentle "please also ask a professional" note shown with it. */
  notice: z.enum(INTERPRETATION_NOTICES).nullable(),
  lang: locale,
  model: z.string().max(120),
  createdAt: z.date(),
})

/** Mood of a saved reading, picked in the app's journal (website shows no mood UI yet). */
export const READING_MOODS = ['calm', 'hopeful', 'curious', 'unsure', 'heavy'] as const
export type ReadingMood = (typeof READING_MOODS)[number]

export const savedReadingSchema = z.object({
  _id: objectId,
  legacyId,
  userId: objectId,
  topic: z.string(),
  subtopic: z.string().nullable(),
  question: z.string().max(500).nullable(),
  layout: z.string(),
  cards: z.array(drawnCard.extend({ position: z.string() })),
  sunSign: westernSign.nullable(),
  moonSign: westernSign.nullable(),
  createdAt: z.date(),
  /** Reading journal (v2): private note, later reflection ("how did it turn out?"). Absent on migrated v1 rows. */
  note: z.string().max(2000).nullable().optional(),
  reflection: z.string().max(2000).nullable().optional(),
  /** How the reading felt (app journal); absent until set. */
  mood: z.enum(READING_MOODS).nullable().optional(),
  noteUpdatedAt: z.date().nullable().optional(),
  /** Personal AI interpretation shown when the reading was drawn (v2). Absent on older readings. */
  interpretation: personalInterpretationSchema.nullable().optional(),
})

export const readingSessionSchema = z.object({
  _id: objectId,
  legacyId,
  userId: objectId.nullable(),
  topic: z.string(),
  subtopic: z.string().nullable(),
  layout: z.string(),
  cardCount: z.number().int().positive(),
  isPremium: z.boolean(),
  createdAt: z.date(),
})

/**
 * One collection for every AI-generated personal text. `periodKey` identifies the
 * period it covers: 2026-11-29 (day), 2026-W48 (ISO week), 2026-11 (month), 2026 (year);
 * life-area horoscopes append the area (2026-11-29:love).
 */
export const PERSONAL_CONTENT_TYPES = [
  'dailyHoroscope',
  'weeklyHoroscope',
  'lifeAreaHoroscope',
  'dailyTarotAstroFusion',
  'morningImpulse',
  'weeklyEnergy',
  'weeklyImpulse',
  'monthlyMessage',
  'monthlyOutlook',
  'annualReading',
  'personalSummary',
] as const

export const personalContentSchema = z.object({
  _id: objectId,
  legacyId,
  userId: objectId,
  type: z.enum(PERSONAL_CONTENT_TYPES),
  periodKey: z.string().regex(/^\d{4}(-\d{2}(-\d{2})?|-W\d{2})?(:[a-z]+)?$/),
  lang: locale,
  sunSign: westernSign.nullable(),
  moonSign: westernSign.nullable(),
  /** Type-specific fields (theme, advice, cards, scores …), validated per type in features/ai. */
  data: z.record(z.string(), z.unknown()),
  /** Set when the user has opened it (drives the "new content" badge). */
  seenAt: z.date().nullable(),
  model: z.string().nullable(),
  ...timestamps,
})

export const astroChartSchema = z.object({
  _id: objectId,
  legacyId,
  userId: objectId,
  shareId: z.string().nullable(),
  lang: locale,
  sunSign: westernSign,
  moonSign: westernSign,
  risingSign: westernSign.nullable(),
  personalityAnalysis: z.string().nullable(),
  relationshipInsights: z.string().nullable(),
  careerGuidance: z.string().nullable(),
  /** v1 shape; legacy rows with plain strings are normalised when read. */
  strengths: z.array(z.object({ title: z.string(), description: z.string() })),
  weaknesses: z.array(z.object({ title: z.string(), description: z.string(), growth: z.string() })),
  /** AI model that produced the text (null for a fallback). */
  model: z.string().nullable().optional(),
  ...timestamps,
})

const person = z.object({
  name: z.string().max(80).nullable(),
  birthDate: z.iso.date(),
  birthTime: z.string().nullable(),
  sunSign: westernSign,
  moonSign: westernSign.nullable(),
  chineseSign: z.string(),
})

export const compatibilityAnalysisSchema = z.object({
  _id: objectId,
  legacyId,
  userId: objectId,
  shareId: z.string().nullable(),
  person1: person,
  person2: person,
  scores: z.object({
    western: z.number(),
    moon: z.number().nullable(),
    chinese: z.number(),
    combined: z.number(),
  }),
  analysis: z.record(z.string(), z.unknown()).nullable(),
  createdAt: z.date(),
})

export type SavedReading = z.infer<typeof savedReadingSchema>
export type PersonalInterpretation = z.infer<typeof personalInterpretationSchema>
export type ReadingSession = z.infer<typeof readingSessionSchema>
export type PersonalContent = z.infer<typeof personalContentSchema>
export type AstroChart = z.infer<typeof astroChartSchema>
export type CompatibilityAnalysis = z.infer<typeof compatibilityAnalysisSchema>
