'use server'

import { z } from 'zod'
import { getDb } from '@/db/client'
import type { SmtpSettings } from '@/db/schemas/system'
import { sendTrialConversionTestEmail } from '@/features/billing/server'
import { resetMailTransport } from '@/server/mailer'
import { encryptSecret, hasEncryptionKey } from '../crypto'
import { AdminError, adminAction } from '../server/action'
import { previewInputSchema } from './previews'
import {
  findUserByRef,
  latestLogOutcome,
  renderPreview,
  runBatch,
  runPeriodicTest,
  sendSmtpTestMail,
  type BatchResult,
  type PeriodicTestResult,
  type SendOutcome,
} from './server'
import { SIMPLE_EMAIL_RE, buildSmtpDoc, smtpInputSchema } from './smtp'

/* ------------------------------------------------ SMTP (v1 manage-smtp-settings) */

export const saveSmtpSettings = adminAction('email.smtp.save', smtpInputSchema, async (input, ctx) => {
  if (!hasEncryptionKey()) throw new AdminError('encryption_key_missing')
  const settings = (await getDb()).collection<SmtpSettings>('settings')
  const existing = await settings.findOne({ _id: 'smtp' })
  const { doc, passwordChanged } = buildSmtpDoc(existing, input, (plain) => encryptSecret(plain), new Date())
  await settings.replaceOne({ _id: 'smtp' }, doc, { upsert: true })
  resetMailTransport()
  ctx.audit('settings:smtp', {
    host: doc.host,
    port: doc.port,
    username: doc.username,
    fromAddress: doc.fromAddress,
    tlsMode: doc.tlsMode,
    // Keys avoid the audit sanitiser's secret pattern ("pass…") so the flags stay readable.
    credentialChanged: passwordChanged,
    credentialCleared: input.clearPassword,
  })
  return null
})

/* ------------------------------------------------------- v1 test-smtp */

export const sendSmtpTest = adminAction(
  'email.smtp.test',
  z.object({ to: z.string().trim().max(320).regex(SIMPLE_EMAIL_RE, 'invalid_email') }),
  async ({ to }, ctx): Promise<SendOutcome> => {
    ctx.audit(`email:${to}`)
    return sendSmtpTestMail(to, ctx.user._id)
  },
)

/* --------------------------------- v1 generate-weekly-impulse / -monthly-message */

export const sendPeriodicTest = adminAction(
  'email.periodicTest',
  z.object({ kind: z.enum(['weekly', 'monthly']) }),
  async ({ kind }, ctx): Promise<PeriodicTestResult> => {
    const result = await runPeriodicTest(kind, ctx.user._id)
    ctx.audit(`email:${result.email}`, { kind, isNew: result.isNew, status: result.status })
    return result
  },
)

/* ------------------- v1 send-weekly-impulse-emails / send-monthly-message-emails */

export const runEmailBatch = adminAction(
  'email.batch',
  z.object({ kind: z.enum(['weekly', 'monthly']) }),
  async ({ kind }, ctx): Promise<BatchResult> => {
    const result = await runBatch(kind)
    ctx.audit(`job:${kind === 'weekly' ? 'send-weekly-impulse-emails' : 'send-monthly-message-emails'}`, { kind, ...result })
    return result
  },
)

/* ------------------------------------------- previews (read-only rendering) */

export const renderEmailPreview = adminAction('email.preview', previewInputSchema, async (input) => renderPreview(input), {
  audit: false,
})

/* --------------------------------------- v1 test-trial-conversion-email */

export const sendTrialConversionTest = adminAction(
  'email.trialConversionTest',
  z.object({ target: z.string().trim().min(1).max(320) }),
  async ({ target }, ctx): Promise<SendOutcome & { email: string; language: string }> => {
    const user = await findUserByRef(target)
    if (!user?.email) throw new AdminError('not_found')
    ctx.audit(`user:${user._id.toHexString()}`)
    const since = new Date()
    const sent = await sendTrialConversionTestEmail(user._id)
    const outcome = (await latestLogOutcome(user._id, 'trial_conversion_test', since)) ?? {
      status: sent ? 'sent' : 'failed',
      error: null,
    }
    return { ...outcome, email: user.email, language: user.preferredLanguage }
  },
)
