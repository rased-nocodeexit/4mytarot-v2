import 'server-only'
import { createDecipheriv } from 'node:crypto'
import nodemailer, { type Transporter } from 'nodemailer'
import type { ObjectId } from 'mongodb'
import { getDb } from '@/db/client'
import type { EmailLog, SmtpSettings } from '@/db/schemas/system'

/**
 * SMTP sending for system mails (auth, notifications, partner). Configuration like v1
 * (common/smtp.ts): the admin-managed `settings` doc "smtp" first (password AES-256-GCM
 * encrypted with SETTINGS_ENCRYPTION_KEY), else env (SMTP_HOST/PORT/USER/PASS/FROM). Every
 * attempt is logged to emailLogs; without configuration the mail is logged as "skipped".
 * Like v1, at most EMAILS_PER_HOUR mails go out per hour across all senders (verification and
 * reset mails — GoTrue's in v1 — are exempt); over the limit a mail is logged as "skipped"
 * with error "rate_limited", which the batch jobs do not count as a failure.
 */
let transporter: { key: string; t: Transporter; from: string } | null = null

export function decryptSecret(payload: string): string {
  const key = Buffer.from(process.env.SETTINGS_ENCRYPTION_KEY ?? '', 'base64')
  const [iv, tag, data] = payload.split('.').map((p) => Buffer.from(p, 'base64'))
  const decipher = createDecipheriv('aes-256-gcm', key, iv, { authTagLength: 16 })
  decipher.setAuthTag(tag)
  return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8')
}

/** v1 common/smtp.ts EMAILS_PER_HOUR: shared by contact, batch, partner and test mails. */
export const EMAILS_PER_HOUR = 80
// newsletter_confirm is a verification mail too; src/features/newsletter caps it on its own.
const UNLIMITED_TYPES: EmailLog['type'][] = ['email_verification', 'password_reset', 'newsletter_confirm']

async function getTransport(): Promise<{ t: Transporter; from: string } | null> {
  let cfg: { host: string; port: number; user: string; pass: string; from: string; secure: boolean } | null = null
  const doc = await (await getDb()).collection<SmtpSettings>('settings').findOne({ _id: 'smtp' })
  if (doc?.host && doc.username && doc.passwordEncrypted) {
    cfg = {
      host: doc.host,
      port: doc.port,
      user: doc.username,
      pass: decryptSecret(doc.passwordEncrypted),
      from: doc.fromAddress || doc.username,
      secure: doc.tlsMode === 'tls',
    }
  } else if (process.env.SMTP_HOST) {
    const port = Number(process.env.SMTP_PORT ?? 587)
    cfg = {
      host: process.env.SMTP_HOST,
      port,
      user: process.env.SMTP_USER ?? '',
      pass: process.env.SMTP_PASS ?? '',
      from: process.env.SMTP_FROM ?? '4mytarot.com <kontakt@4mytarot.com>',
      secure: port === 465,
    }
  }
  if (!cfg) return null
  const key = `${cfg.host}:${cfg.port}:${cfg.user}:${cfg.from}`
  if (!transporter || transporter.key !== key) {
    transporter = {
      key,
      from: cfg.from,
      t: nodemailer.createTransport({
        host: cfg.host,
        port: cfg.port,
        secure: cfg.secure,
        auth: cfg.user ? { user: cfg.user, pass: cfg.pass } : undefined,
      }),
    }
  }
  return transporter
}

/** Forget the cached transport (after the admin changes SMTP settings). */
export function resetMailTransport() {
  transporter = null
}

export interface MailInput {
  type: EmailLog['type']
  to: string
  subject: string
  html: string
  text?: string
  userId?: ObjectId | null
  replyTo?: string
  requestIpHash?: string | null
  attachments?: { filename: string; content: Buffer; contentType?: string }[]
  /** Extra headers, e.g. List-Unsubscribe / List-Unsubscribe-Post (RFC 8058). */
  headers?: Record<string, string>
}

export async function sendMail(input: MailInput): Promise<{ status: 'sent' | 'failed' | 'skipped'; error?: string }> {
  const log = async (status: 'sent' | 'failed' | 'skipped', error: string | null) => {
    const { ObjectId: Oid } = await import('mongodb')
    await (await getDb()).collection<EmailLog>('emailLogs').insertOne({
      _id: new Oid(),
      type: input.type,
      recipient: input.to,
      userId: input.userId ?? null,
      status,
      error,
      requestIpHash: input.requestIpHash ?? null,
      createdAt: new Date(),
    })
  }
  try {
    if (!UNLIMITED_TYPES.includes(input.type)) {
      const sentLastHour = await (await getDb())
        .collection<EmailLog>('emailLogs')
        .countDocuments({ status: 'sent', type: { $nin: UNLIMITED_TYPES }, createdAt: { $gte: new Date(Date.now() - 3_600_000) } })
      if (sentLastHour >= EMAILS_PER_HOUR) {
        await log('skipped', 'rate_limited')
        return { status: 'skipped', error: 'rate_limited' }
      }
    }
    const transport = await getTransport()
    if (!transport) {
      await log('skipped', 'smtp_not_configured')
      return { status: 'skipped' }
    }
    await transport.t.sendMail({
      from: transport.from,
      to: input.to,
      subject: input.subject,
      html: input.html,
      text: input.text,
      replyTo: input.replyTo,
      attachments: input.attachments,
      headers: input.headers,
    })
    await log('sent', null)
    return { status: 'sent' }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    await log('failed', message.slice(0, 500))
    return { status: 'failed', error: message }
  }
}

/**
 * Lumen e-mail palette (hex on purpose: mail clients ignore CSS variables). Mirrors
 * globals.css: porcelain page, white card, ink text, ultraviolet accent.
 */
const MAIL_COLORS = {
  page: '#f8f6f2',
  card: '#ffffff',
  line: '#e4e1ec',
  ink: '#18141f',
  body: '#3b3846',
  muted: '#6b6878',
  faint: '#8f8c9b',
  accent: '#582de0',
  accentDeep: '#4620b6',
  accentSoft: '#f1edff',
  accentLine: '#dcd3ff',
  ember: '#ef5a36',
} as const

/**
 * Branded HTML shell for system mails (Lumen): porcelain background, white rounded card,
 * serif headline, ultraviolet button and code box. Table layout + inline styles only, so
 * Gmail, Apple Mail and Outlook render it the same; the button is a "bulletproof" table cell.
 */
export function brandedEmail(opts: {
  lang: string
  heading: string
  paragraphs: string[]
  button?: { label: string; url: string }
  code?: string
  footnote?: string
  /** A link under the footnote (v1: the "turn off e-mails" link to the account settings). */
  footnoteLink?: { label: string; url: string }
}): string {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  const site = (process.env.SITE_URL ?? 'https://4mytarot.com').replace(/\/$/, '')
  const c = MAIL_COLORS
  const sans = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif"
  const serif = "Georgia,'Times New Roman',Times,serif"
  return `<!DOCTYPE html>
<html lang="${opts.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${esc(opts.heading)}</title></head>
<body style="margin:0;padding:0;background:${c.page};-webkit-text-size-adjust:100%;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${c.page}" style="background:${c.page};"><tr><td align="center" style="padding:36px 12px 40px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">
<tr><td align="center" style="padding:0 0 22px;"><a href="${site}/" style="text-decoration:none;"><img src="${site}/img/logo.png" width="164" height="40" alt="4mytarot.com" style="display:inline-block;width:164px;max-width:164px;height:auto;border:0;font-family:${serif};font-size:22px;color:${c.ink};"></a></td></tr>
<tr><td bgcolor="${c.card}" style="background:${c.card};border:1px solid ${c.line};border-radius:24px;box-shadow:0 12px 32px -16px rgba(24,20,31,.18);">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr><td style="padding:0 28px;"><div style="height:4px;line-height:4px;font-size:0;border-radius:0 0 4px 4px;background:${c.accent};background-image:linear-gradient(90deg,${c.accent},${c.ember});">&nbsp;</div></td></tr>
<tr><td style="padding:32px 32px 0;font-family:${serif};font-size:28px;line-height:1.2;font-weight:normal;letter-spacing:-0.4px;color:${c.ink};">${esc(opts.heading)}</td></tr>
<tr><td style="padding:16px 32px 4px;font-family:${sans};font-size:15px;line-height:1.65;color:${c.body};">${opts.paragraphs.map((p) => `<p style="margin:0 0 14px;">${esc(p)}</p>`).join('')}</td></tr>
${opts.code ? `<tr><td style="padding:6px 32px 10px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="${c.accentSoft}" style="background:${c.accentSoft};border:1px solid ${c.accentLine};border-radius:16px;padding:18px 12px;font-family:'SFMono-Regular',Menlo,Consolas,monospace;font-size:32px;line-height:1;font-weight:bold;letter-spacing:10px;color:${c.accentDeep};">${esc(opts.code)}</td></tr></table></td></tr>` : ''}
${opts.button ? `<tr><td style="padding:12px 32px 8px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="${c.accent}" style="background:${c.accent};background-image:linear-gradient(135deg,#6d45f0,${c.accentDeep});border-radius:999px;"><a href="${esc(opts.button.url)}" style="display:inline-block;padding:14px 30px;font-family:${sans};font-size:15px;font-weight:bold;line-height:1.2;color:#ffffff;text-decoration:none;border-radius:999px;">${esc(opts.button.label)}</a></td></tr></table></td></tr>` : ''}
${opts.footnote ? `<tr><td style="padding:16px 32px 0;"><div style="background:${c.line};height:1px;line-height:1px;font-size:0;">&nbsp;</div></td></tr>
<tr><td style="padding:14px 32px 0;font-family:${sans};font-size:12px;line-height:1.6;color:${c.muted};">${esc(opts.footnote)}${opts.footnoteLink ? `<br><a href="${esc(opts.footnoteLink.url)}" style="color:${c.accentDeep};text-decoration:underline;">${esc(opts.footnoteLink.label)}</a>` : ''}${opts.button && !opts.footnoteLink ? `<br><a href="${esc(opts.button.url)}" style="word-break:break-all;color:${c.accentDeep};text-decoration:underline;">${esc(opts.button.url)}</a>` : ''}</td></tr>` : ''}
<tr><td style="padding:0 0 28px;font-size:0;line-height:0;">&nbsp;</td></tr>
</table>
</td></tr>
<tr><td align="center" style="padding:20px 12px 0;font-family:${sans};font-size:11px;line-height:1.6;color:${c.faint};">© ${new Date().getFullYear()} <a href="${site}/" style="color:${c.faint};text-decoration:none;">4mytarot.com</a></td></tr>
</table>
</td></tr></table></body></html>`
}
