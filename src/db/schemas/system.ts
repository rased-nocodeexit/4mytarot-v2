import { z } from 'zod'
import { legacyId, objectId } from './common'

export const EMAIL_TYPES = [
  'contact_form',
  'password_reset',
  'email_verification',
  'new_moon_reminder',
  'annual_reading',
  'monthly_message',
  'weekly_impulse',
  'partner_approval',
  'partner_received',
  'partner_rejected',
  'partner_paused',
  'partner_reactivated',
  'partner_payout_changed',
  'sitemap_health_alert',
  'payment_failed',
  'trial_conversion',
  'trial_conversion_test',
  'smtp_test',
  'daily_horoscope',
  'newsletter_confirm',
] as const

export const emailLogSchema = z.object({
  _id: objectId,
  legacyId,
  type: z.enum(EMAIL_TYPES),
  recipient: z.string(),
  userId: objectId.nullable(),
  status: z.enum(['sent', 'failed', 'skipped']),
  error: z.string().nullable(),
  /** For contact-form throttling (hashed, never the raw IP). */
  requestIpHash: z.string().nullable(),
  createdAt: z.date(),
})

/** Single-document settings, keyed by name. The SMTP password is AES-GCM encrypted. */
export const smtpSettingsSchema = z.object({
  _id: z.literal('smtp'),
  host: z.string(),
  port: z.number().int().min(1).max(65535),
  username: z.string(),
  passwordEncrypted: z.string(),
  fromAddress: z.string(),
  tlsMode: z.enum(['starttls', 'tls', 'none']),
  updatedAt: z.date(),
})

/** Atomic counters (credit-note numbers). */
export const counterSchema = z.object({
  _id: z.string(),
  value: z.number().int().nonnegative(),
})

export type EmailLog = z.infer<typeof emailLogSchema>
export type SmtpSettings = z.infer<typeof smtpSettingsSchema>
export type Counter = z.infer<typeof counterSchema>
