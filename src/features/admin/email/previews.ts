/**
 * Templates of the admin e-mail preview (v1 AdminEmailPreview: weekly, monthly, trial
 * conversion; v2 adds the other system mails that have a reusable builder). The HTML is
 * rendered on the server (src/features/admin/email/server.ts) with the real v2 builders
 * (jobs/emails, billing/emails, auth/resetEmail, contact). Pure: ids, labels and the input schema.
 */
import { z } from 'zod'
import { LOCALES } from '@/routes/locales'

export const PREVIEW_TEMPLATES = [
  'weekly',
  'monthly',
  'new_moon',
  'annual_reading',
  'trial_conversion',
  'payment_failed',
  'password_reset',
  'email_verification',
  'contact_form',
  'smtp_test',
] as const
export type PreviewTemplate = (typeof PREVIEW_TEMPLATES)[number]

/** Label / description keys (v1 keys for the three v1 templates). */
export const PREVIEW_TEMPLATE_META: Record<PreviewTemplate, { labelKey: string; descriptionKey: string; localized: boolean }> = {
  weekly: { labelKey: 'admin.emailPreview.templateWeekly', descriptionKey: 'admin.emailPreview.templateWeeklyDescription', localized: true },
  monthly: { labelKey: 'admin.emailPreview.templateMonthly', descriptionKey: 'admin.emailPreview.templateMonthlyDescription', localized: true },
  new_moon: { labelKey: 'adminv2.email.preview.newMoon', descriptionKey: 'adminv2.email.preview.newMoonDescription', localized: true },
  annual_reading: { labelKey: 'adminv2.email.preview.annualReading', descriptionKey: 'adminv2.email.preview.annualReadingDescription', localized: true },
  trial_conversion: { labelKey: 'admin.emailPreview.templateTrial', descriptionKey: 'admin.emailPreview.templateTrialDescription', localized: true },
  payment_failed: { labelKey: 'adminv2.email.preview.paymentFailed', descriptionKey: 'adminv2.email.preview.paymentFailedDescription', localized: true },
  password_reset: { labelKey: 'adminv2.email.preview.passwordReset', descriptionKey: 'adminv2.email.preview.passwordResetDescription', localized: true },
  email_verification: {
    labelKey: 'adminv2.email.preview.emailVerification',
    descriptionKey: 'adminv2.email.preview.emailVerificationDescription',
    localized: true,
  },
  contact_form: { labelKey: 'adminv2.email.preview.contactForm', descriptionKey: 'adminv2.email.preview.contactFormDescription', localized: false },
  smtp_test: { labelKey: 'adminv2.email.preview.smtpTest', descriptionKey: 'adminv2.email.preview.smtpTestDescription', localized: false },
}

const card = z.number().int().min(0).max(21)
const text = z.string().max(4000)

export const weeklySampleSchema = z.object({
  displayName: z.string().max(100),
  cardId: card,
  reversed: z.boolean(),
  message: text,
  advice: text,
})

export const monthlySampleSchema = z.object({
  displayName: z.string().max(100),
  focusCardId: card,
  focusReversed: z.boolean(),
  challengeCardId: card,
  challengeReversed: z.boolean(),
  message: text,
  focusAdvice: text,
  challengeAdvice: text,
})

export const previewInputSchema = z.object({
  template: z.enum(PREVIEW_TEMPLATES),
  locale: z.enum(LOCALES),
  /** Recipient name for the single-name templates (trial conversion, payment failed, annual reading, contact). */
  displayName: z.string().max(100).default(''),
  weekly: weeklySampleSchema.optional(),
  monthly: monthlySampleSchema.optional(),
})
export type PreviewInput = z.input<typeof previewInputSchema>

/** v1 viewport widths. */
export const VIEWPORTS = { mobile: '375px', desktop: '640px', fullwidth: '100%' } as const
export type Viewport = keyof typeof VIEWPORTS

/** v1 language select labels. */
export const PREVIEW_LANGUAGES: { value: (typeof LOCALES)[number]; label: string }[] = [
  { value: 'de', label: '🇩🇪 Deutsch' },
  { value: 'en', label: '🇬🇧 English' },
  { value: 'es', label: '🇪🇸 Español' },
  { value: 'fr', label: '🇫🇷 Français' },
  { value: 'it', label: '🇮🇹 Italiano' },
  { value: 'tr', label: '🇹🇷 Türkçe' },
]
