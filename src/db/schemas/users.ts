/**
 * users = v1 auth.users + profiles + user_roles in one document.
 * Auth.js keeps its own accounts / sessions / verificationTokens collections.
 */
import { z } from 'zod'
import { legacyId, locale, objectId, timestamps, westernSign } from './common'

export const ROLES = ['user', 'admin', 'partner'] as const

export const userSchema = z.object({
  _id: objectId,
  legacyId,
  email: z.email().toLowerCase(),
  emailVerified: z.date().nullable(),
  /** bcrypt (copied from Supabase GoTrue) until first login, then scrypt. */
  passwordHash: z.string().nullable(),
  passwordAlgo: z.enum(['bcrypt', 'scrypt']).nullable(),
  /** Linked sign-in providers (provider subject ids); absent on password-only accounts. */
  oauth: z.object({ google: z.string().nullable(), apple: z.string().nullable() }).partial().optional(),
  roles: z.array(z.enum(ROLES)).min(1),
  isBlocked: z.boolean(),
  displayName: z.string().max(80).nullable(),
  preferredLanguage: locale,
  /** Language of the admin back office only; absent = preferredLanguage. Kept apart so switching the
   *  admin UI never changes the language of the member's own e-mails and content. */
  adminLanguage: locale.optional(),
  ageVerified: z.boolean(),
  birth: z.object({
    date: z.iso.date().nullable(),
    time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/).nullable(),
    place: z.string().max(200).nullable(),
  }),
  /** Manual overrides; null = calculated from birth data. */
  signOverrides: z.object({
    sun: westernSign.nullable(),
    moon: westernSign.nullable(),
    rising: westernSign.nullable(),
  }),
  emailOptIns: z.object({
    weeklyImpulse: z.boolean(),
    monthlyMessage: z.boolean(),
    lunarEvents: z.boolean(),
    annualReading: z.boolean(),
    /** Free daily horoscope mail for the profile's sun sign (new in v2; absent = off). */
    dailyHoroscope: z.boolean().optional(),
  }),
  weeklyImpulseTheme: z.string().max(60).nullable(),
  stripeCustomerId: z.string().nullable(),
  ...timestamps,
})

export type User = z.infer<typeof userSchema>

/**
 * E-mail opt-ins of a new account, as v1 created them (profiles columns DEFAULT true for the
 * weekly impulse, monthly message and annual reading; lunar events DEFAULT false).
 */
export const DEFAULT_EMAIL_OPT_INS: User['emailOptIns'] = {
  weeklyImpulse: true,
  monthlyMessage: true,
  lunarEvents: false,
  annualReading: true,
  dailyHoroscope: false,
}
