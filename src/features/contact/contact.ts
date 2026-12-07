/**
 * Contact form contract (pure; shared by the route handler and its tests).
 *
 * POST /api/contact  { name, email, subject, message, language, website }
 *   website   honeypot: must be empty (bots fill it) → silently answered 200 { ok: true }
 *   200 { ok: true }                         accepted (sent, or logged as skipped without SMTP)
 *   400 { ok: false, error: 'invalid', fields: string[] }
 *   429 { ok: false, error: 'rate_limited' } more than 3 per hour from one (hashed) IP
 *   500 { ok: false, error: 'send_failed' }
 */
import { z } from 'zod'
import { contactFormSchema } from '@core/lib/validation'
import { LOCALES } from '@/routes/locales'

/** v1 sent every message here (supabase/functions/send-email). */
export const CONTACT_RECIPIENT = 'kontakt@4mytarot.com'
export const CONTACT_LIMIT_PER_HOUR = 3

export const contactRequestSchema = contactFormSchema.extend({
  language: z.enum(LOCALES).catch('de'),
  website: z.string().max(500).optional().default(''),
})

export type ContactRequest = z.infer<typeof contactRequestSchema>

/** HTML entity escaping for user input placed into the mail body (v1 escapeHtml). */
export function escapeHtml(text: string | null | undefined): string {
  if (text === null || text === undefined) return ''
  const map: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
  return String(text).replace(/[&<>"']/g, (c) => map[c] ?? c)
}

/** The notification mail, identical in content to v1. */
export function contactEmail(data: ContactRequest) {
  const name = escapeHtml(data.name.trim())
  const email = escapeHtml(data.email.trim())
  const subject = escapeHtml(data.subject.trim())
  const message = escapeHtml(data.message.trim())
  const language = escapeHtml(data.language || 'de')
  const row = (label: string, value: string) =>
    `<tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>${label}:</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${value}</td></tr>`
  const html = `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
<h2 style="color: #333;">Neue Kontaktanfrage</h2>
<table style="width: 100%; border-collapse: collapse;">
${row('Name', name)}
${row('E-Mail', `<a href="mailto:${email}">${email}</a>`)}
${row('Betreff', subject)}
${row('Sprache', language)}
</table>
<div style="margin-top: 20px; padding: 15px; background-color: #f9f9f9; border-radius: 5px;">
<h3 style="margin-top: 0; color: #333;">Nachricht:</h3>
<p style="white-space: pre-wrap; line-height: 1.6;">${message}</p>
</div>
<p style="margin-top: 20px; font-size: 12px; color: #666;">Diese E-Mail wurde über das Kontaktformular auf 4mytarot.com gesendet.</p>
</div>`
  const text = [
    'Neue Kontaktanfrage',
    '',
    `Name: ${data.name.trim()}`,
    `E-Mail: ${data.email.trim()}`,
    `Betreff: ${data.subject.trim()}`,
    `Sprache: ${data.language}`,
    '',
    'Nachricht:',
    data.message.trim(),
    '',
    'Diese E-Mail wurde über das Kontaktformular auf 4mytarot.com gesendet.',
  ].join('\n')
  // Subject line is a header, not HTML: strip line breaks instead of escaping.
  return { subject: `[Kontakt] ${data.subject.trim().replace(/[\r\n]+/g, ' ')}`, html, text, replyTo: data.email.trim() }
}
