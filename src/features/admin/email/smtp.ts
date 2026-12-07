/**
 * SMTP settings logic (port of v1 manage-smtp-settings + test-smtp), pure and tested.
 * The stored password is AES-256-GCM encrypted with encryptSecret() from ../crypto
 * (format "iv.tag.data", read by decryptSecret() in src/server/mailer.ts) and never
 * leaves the server: the browser only learns whether one is set.
 */
import { z } from 'zod'
import type { SmtpSettings } from '@/db/schemas/system'

export const TLS_MODES = ['tls', 'starttls', 'none'] as const
export type TlsMode = (typeof TLS_MODES)[number]

/** v1 test-smtp address check. */
export const SIMPLE_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const smtpInputSchema = z.object({
  host: z.string().trim().min(1).max(255),
  port: z.number().int().min(1).max(65535),
  username: z.string().trim().max(255),
  /** Empty = keep the stored password. */
  password: z.string().max(1000),
  /** Remove the stored password (account without SMTP auth). */
  clearPassword: z.boolean().default(false),
  fromAddress: z.string().trim().min(3).max(320),
  tlsMode: z.enum(TLS_MODES),
})
export type SmtpInput = z.output<typeof smtpInputSchema>

/** What the browser gets (no password, not even encrypted). */
export interface SmtpPublic {
  host: string
  port: number
  username: string
  fromAddress: string
  tlsMode: TlsMode
  passwordSet: boolean
  updatedAt: Date | null
}

export interface SmtpState {
  settings: SmtpPublic
  /** No complete stored settings, SMTP_HOST in the environment: the mailer uses the environment. */
  envOverride: boolean
  encryptionKey: boolean
}

/** v1 defaults of the empty form. */
export const SMTP_DEFAULTS: SmtpPublic = {
  host: '',
  port: 465,
  username: '',
  fromAddress: '',
  tlsMode: 'tls',
  passwordSet: false,
  updatedAt: null,
}

export function toPublicSmtp(doc: SmtpSettings | null): SmtpPublic {
  if (!doc) return SMTP_DEFAULTS
  return {
    host: doc.host,
    port: doc.port,
    username: doc.username,
    fromAddress: doc.fromAddress,
    tlsMode: doc.tlsMode,
    passwordSet: Boolean(doc.passwordEncrypted),
    updatedAt: doc.updatedAt,
  }
}

/** v1 badge: configured once host and sender are filled in. */
export const isSmtpConfigured = (s: Pick<SmtpPublic, 'host' | 'fromAddress'>) => Boolean(s.host && s.fromAddress)

/**
 * The document to store. Password: new value → encrypted; empty → existing kept
 * (v1 sent a masked "•••" value for the same purpose); clearPassword → encrypted "".
 * An empty encrypted value keeps the mailer's decryptSecret() working.
 */
export function buildSmtpDoc(
  existing: SmtpSettings | null,
  input: SmtpInput,
  encrypt: (plain: string) => string,
  now: Date,
): { doc: SmtpSettings; passwordChanged: boolean } {
  let passwordEncrypted: string
  let passwordChanged = true
  if (input.clearPassword) passwordEncrypted = encrypt('')
  else if (input.password !== '') passwordEncrypted = encrypt(input.password)
  else if (existing?.passwordEncrypted) {
    passwordEncrypted = existing.passwordEncrypted
    passwordChanged = false
  } else passwordEncrypted = encrypt('')
  return {
    doc: {
      _id: 'smtp',
      host: input.host,
      port: input.port,
      username: input.username,
      passwordEncrypted,
      fromAddress: input.fromAddress,
      tlsMode: input.tlsMode,
      updatedAt: now,
    },
    passwordChanged,
  }
}

/** v1 test-smtp mail (texts verbatim), in the Lumen e-mail look. */
export function smtpTestEmail(now: Date): { subject: string; html: string } {
  const sentAt = now.toLocaleString('de-DE', { timeZone: 'Europe/Berlin' })
  return {
    subject: '✅ SMTP-Test von 4myTarot',
    html: `
        <div style="background: #f8f6f2; padding: 32px 12px;">
          <div style="font-family: -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 30px; background: #ffffff; color: #3b3846; border-radius: 24px; border: 1px solid #e4e1ec;">
            <h2 style="font-family: Georgia, 'Times New Roman', serif; font-weight: normal; font-size: 24px; color: #18141f; margin-top: 0;">SMTP-Test erfolgreich ✅</h2>
            <p style="line-height: 1.6;">Diese E-Mail bestätigt, dass die SMTP-Einstellungen korrekt konfiguriert sind.</p>
            <p style="color: #6b6878; font-size: 13px; margin-bottom: 0;">Gesendet am ${sentAt} über 4myTarot Admin.</p>
          </div>
        </div>
      `,
  }
}
