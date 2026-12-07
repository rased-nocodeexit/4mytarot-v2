import 'server-only'
import { z } from 'zod'
import type { User } from '@/db/schemas/users'
import { WESTERN_SIGNS } from '@/routes/astro'
import { LOCALES } from '@/routes/locales'

/**
 * Profile updates (v1 profiles via AuthContext.updateProfile, AstroProfile, dashboard
 * settings). Omitted field = unchanged, null = cleared.
 */
const sign = z.enum(WESTERN_SIGNS).nullable().optional()
const emptyToNull = (v: unknown) => (v === '' ? null : v)

export const BirthSignsShape = {
  birth: z
    .object({
      date: z.preprocess(emptyToNull, z.iso.date().nullable().optional()),
      time: z.preprocess(emptyToNull, z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/).nullable().optional()),
      place: z.preprocess(emptyToNull, z.string().trim().max(200).nullable().optional()),
    })
    .optional(),
  signs: z
    .object({
      sun: z.preprocess(emptyToNull, sign),
      moon: z.preprocess(emptyToNull, sign),
      rising: z.preprocess(emptyToNull, sign),
    })
    .optional(),
}

export const AstroUpdate = z.object(BirthSignsShape)

export const ProfileUpdate = z.object({
  ...BirthSignsShape,
  displayName: z.preprocess(emptyToNull, z.string().trim().max(80).nullable().optional()),
  preferredLanguage: z.enum(LOCALES).optional(),
  emailOptIns: z
    .object({
      weeklyImpulse: z.boolean().optional(),
      monthlyMessage: z.boolean().optional(),
      lunarEvents: z.boolean().optional(),
      annualReading: z.boolean().optional(),
      dailyHoroscope: z.boolean().optional(),
    })
    .optional(),
  weeklyImpulseTheme: z.enum(['general', 'love', 'career', 'spirituality']).nullable().optional(),
})

type Update = z.infer<typeof ProfileUpdate>

/** MongoDB $set for the given update (dotted paths so untouched sub-fields stay). */
export function profileSet(input: Update): Record<string, unknown> {
  const set: Record<string, unknown> = {}
  const put = (path: string, v: unknown) => {
    if (v !== undefined) set[path] = v
  }
  put('displayName', input.displayName)
  put('preferredLanguage', input.preferredLanguage)
  put('birth.date', input.birth?.date)
  put('birth.time', input.birth?.time)
  put('birth.place', input.birth?.place)
  put('signOverrides.sun', input.signs?.sun)
  put('signOverrides.moon', input.signs?.moon)
  put('signOverrides.rising', input.signs?.rising)
  for (const k of ['weeklyImpulse', 'monthlyMessage', 'lunarEvents', 'annualReading', 'dailyHoroscope'] as const)
    put(`emailOptIns.${k}`, input.emailOptIns?.[k])
  put('weeklyImpulseTheme', input.weeklyImpulseTheme)
  return set
}

export type { User }
