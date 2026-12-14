/**
 * Generated public horoscope texts (src/features/astro/fresh): one document per kind
 * ('daily' | 'weekly') × period (Zurich day key, or the Monday of the week) × sun sign ×
 * language. `facts` is the computed sky the text was written from; `reviewed` is for a later
 * editorial review workflow (pages show unreviewed texts too, the switch per language is in
 * the admin).
 */
import { z } from 'zod'
import type { HoroscopeFacts } from '@/features/astro/fresh/sky'
import { locale, objectId } from './common'

export const HOROSCOPE_TEXT_KINDS = ['daily', 'weekly'] as const
export const HOROSCOPE_TEXT_SIGNS = [
  'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo',
  'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces',
] as const

export const horoscopeSectionsSchema = z.object({
  overview: z.string().min(1),
  love: z.string().min(1),
  career: z.string().min(1),
  money: z.string().min(1),
  wellbeing: z.string().min(1),
  tip: z.string().min(1),
})

export const horoscopeTextSchema = z.object({
  _id: objectId,
  kind: z.enum(HOROSCOPE_TEXT_KINDS),
  /** YYYY-MM-DD: the Zurich day (daily) or the Monday of the week (weekly). */
  period: z.iso.date(),
  sign: z.enum(HOROSCOPE_TEXT_SIGNS),
  lang: locale,
  /** 'ok' = shown on the pages; 'failed' = every attempt was rejected (kept for the log, never shown). */
  status: z.enum(['ok', 'failed']),
  sections: horoscopeSectionsSchema.nullable(),
  facts: z.custom<HoroscopeFacts>((v) => typeof v === 'object' && v !== null),
  model: z.string().nullable(),
  /** AI calls spent on this document across runs. */
  attempts: z.number().int().min(0),
  /** Validation issues of rejected attempts (latest last). */
  issues: z.array(z.string()),
  reviewed: z.boolean(),
  reviewedAt: z.date().nullable(),
  reviewedBy: objectId.nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
})

export type HoroscopeText = z.infer<typeof horoscopeTextSchema>
