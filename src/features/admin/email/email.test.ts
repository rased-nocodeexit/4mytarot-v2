import { createDecipheriv, randomBytes } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import type { SmtpSettings } from '@/db/schemas/system'
import { decryptSecretValue, encryptSecret } from '../crypto'
import { lastDayKeys, nextDayKey, zurichDayKey, zurichMidnight, zurichMonthStart } from './dates'
import {
  DEFAULT_LOG_FILTERS,
  EMAIL_LOG_TYPES,
  EMAIL_TYPE_LABEL_KEYS,
  buildLogMongoFilter,
  buildPageList,
  deliveryRate,
  hasActiveLogFilters,
  logFiltersToSearch,
  pageCountFor,
  parseLogFilters,
} from './logQuery'
import { PREVIEW_TEMPLATES, PREVIEW_TEMPLATE_META, previewInputSchema } from './previews'
import { buildSmtpDoc, isSmtpConfigured, smtpInputSchema, smtpTestEmail, toPublicSmtp } from './smtp'
import { chartDayLabel, computeEmailStats } from './stats'
import { DEFAULT_WEEKLY_SAMPLE, MAJOR_ARCANA_NAMES, randomMonthlyCards } from './templates'
import { EMAIL_TYPES } from '@/db/schemas/system'

const KEY = randomBytes(32).toString('base64')

/** Same algorithm as decryptSecret() in src/server/mailer.ts (server-only, not importable here). */
function mailerDecrypt(payload: string, secret: string) {
  const key = Buffer.from(secret, 'base64')
  const [iv, tag, data] = payload.split('.').map((p) => Buffer.from(p, 'base64'))
  const decipher = createDecipheriv('aes-256-gcm', key, iv)
  decipher.setAuthTag(tag)
  return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8')
}

describe('dates (Europe/Zurich)', () => {
  it('maps instants to Zurich days', () => {
    expect(zurichDayKey(new Date('2026-11-29T23:30:00Z'))).toBe('2026-11-30') // UTC+1
    expect(zurichDayKey(new Date('2026-07-01T21:59:00Z'))).toBe('2026-07-01') // UTC+2
    expect(zurichDayKey(new Date('2026-07-01T22:00:00Z'))).toBe('2026-07-02')
  })
  it('computes local midnight in winter, summer and across DST days', () => {
    expect(zurichMidnight('2026-11-29')?.toISOString()).toBe('2026-11-28T23:00:00.000Z')
    expect(zurichMidnight('2026-07-01')?.toISOString()).toBe('2026-06-30T22:00:00.000Z')
    expect(zurichMidnight('2026-03-29')?.toISOString()).toBe('2026-03-28T23:00:00.000Z')
    expect(zurichMidnight('2026-10-25')?.toISOString()).toBe('2026-10-24T22:00:00.000Z')
    expect(zurichMidnight('2026-02-30')).toBeNull()
    expect(zurichMidnight('nope')).toBeNull()
  })
  it('lists the last days and the month start', () => {
    expect(lastDayKeys(new Date('2026-03-02T10:00:00Z'), 3)).toEqual(['2026-02-28', '2026-03-01', '2026-03-02'])
    expect(nextDayKey('2026-12-31')).toBe('2027-01-01')
    expect(zurichMonthStart(new Date('2026-11-29T12:00:00Z')).toISOString()).toBe('2026-10-31T23:00:00.000Z')
  })
})

describe('computeEmailStats (v1 useEmailStats)', () => {
  const now = new Date('2026-11-29T12:00:00Z')
  const stats = computeEmailStats(
    [
      { day: '2026-11-29', type: 'weekly_impulse', status: 'sent', count: 3 },
      { day: '2026-11-29', type: 'weekly_impulse', status: 'failed', count: 1 },
      { day: '2026-11-25', type: 'monthly_message', status: 'sent', count: 2 },
      { day: '2026-11-10', type: 'password_reset', status: 'sent', count: 5 },
      { day: '2026-11-10', type: 'contact_form', status: 'skipped', count: 4 },
    ],
    now,
  )
  it('totals and per-type counts', () => {
    expect(stats.totalSent).toBe(10)
    expect(stats.totalFailed).toBe(1)
    expect(stats.totalSkipped).toBe(4)
    expect(stats.weeklyImpulseSent).toBe(3)
    expect(stats.weeklyImpulseFailed).toBe(1)
    expect(stats.monthlyMessageSent).toBe(2)
    expect(stats.monthlyMessageFailed).toBe(0)
    expect(stats.byType).toHaveLength(2)
  })
  it('daily series end today, oldest first', () => {
    expect(stats.last7Days).toHaveLength(7)
    expect(stats.last7Days.at(-1)).toEqual({ date: '2026-11-29', sent: 3, failed: 1 })
    expect(stats.last7Days[3]).toEqual({ date: '2026-11-26', sent: 0, failed: 0 })
    expect(stats.last7Days[2]).toEqual({ date: '2026-11-25', sent: 2, failed: 0 })
    expect(stats.last30Days).toHaveLength(30)
    expect(stats.last30Days.find((d) => d.date === '2026-11-10')).toEqual({ date: '2026-11-10', sent: 5, failed: 0 })
    expect(chartDayLabel('2026-11-09')).toBe('9.11')
  })
})

describe('email log query (v1 useEmailLog)', () => {
  it('parses and validates search params', () => {
    expect(parseLogFilters({})).toEqual(DEFAULT_LOG_FILTERS)
    expect(parseLogFilters({ type: 'weekly_impulse', status: 'failed', from: '2026-11-01', to: '2026-11-30', q: '  a@b ', page: '3' })).toEqual({
      type: 'weekly_impulse',
      status: 'failed',
      from: '2026-11-01',
      to: '2026-11-30',
      q: 'a@b',
      page: 3,
    })
    expect(parseLogFilters({ type: 'bogus', status: 'x', from: '2026-13-01', page: '-2' })).toEqual(DEFAULT_LOG_FILTERS)
    expect(parseLogFilters({ type: ['monthly_message', 'x'] }).type).toBe('monthly_message')
  })
  it('round-trips to a query string without defaults', () => {
    expect(logFiltersToSearch(DEFAULT_LOG_FILTERS)).toBe('')
    const f = { ...DEFAULT_LOG_FILTERS, status: 'sent' as const, q: 'x y', page: 2 }
    expect(logFiltersToSearch(f)).toBe('?status=sent&q=x+y&page=2')
    expect(parseLogFilters(Object.fromEntries(new URLSearchParams(logFiltersToSearch(f).slice(1))))).toEqual(f)
    expect(hasActiveLogFilters(DEFAULT_LOG_FILTERS)).toBe(false)
    expect(hasActiveLogFilters({ ...DEFAULT_LOG_FILTERS, page: 4 })).toBe(false)
    expect(hasActiveLogFilters({ ...DEFAULT_LOG_FILTERS, from: '2026-01-01' })).toBe(true)
  })
  it('builds the Mongo filter with escaped search and an inclusive Zurich date range', () => {
    expect(buildLogMongoFilter(DEFAULT_LOG_FILTERS)).toEqual({})
    const filter = buildLogMongoFilter({ ...DEFAULT_LOG_FILTERS, type: 'payment_failed', status: 'sent', q: 'a.b+c@x', from: '2026-11-01', to: '2026-11-30' })
    expect(filter.type).toBe('payment_failed')
    expect(filter.status).toBe('sent')
    expect(filter.recipient).toEqual({ $regex: 'a\\.b\\+c@x', $options: 'i' })
    expect(filter.createdAt?.$gte?.toISOString()).toBe('2026-10-31T23:00:00.000Z')
    expect(filter.createdAt?.$lt?.toISOString()).toBe('2026-11-30T23:00:00.000Z')
    // Reversed range is swapped, open ends are omitted.
    const swapped = buildLogMongoFilter({ ...DEFAULT_LOG_FILTERS, from: '2026-11-30', to: '2026-11-01' })
    expect(swapped.createdAt?.$gte?.toISOString()).toBe('2026-10-31T23:00:00.000Z')
    expect(buildLogMongoFilter({ ...DEFAULT_LOG_FILTERS, to: '2026-11-01' }).createdAt).toEqual({ $lt: new Date('2026-11-01T23:00:00.000Z') })
  })
  it('pages like v1', () => {
    expect(pageCountFor(0)).toBe(1)
    expect(pageCountFor(41)).toBe(3)
    expect(buildPageList(1, 5)).toEqual([1, 2, 3, 4, 5])
    expect(buildPageList(6, 20)).toEqual([1, 'ellipsis', 5, 6, 7, 'ellipsis', 20])
    expect(buildPageList(1, 20)).toEqual([1, 2, 'ellipsis', 20])
    expect(buildPageList(20, 20)).toEqual([1, 'ellipsis', 19, 20])
    expect(deliveryRate(0, 0)).toBeNull()
    expect(deliveryRate(2, 1)).toBe(67)
  })
  it('labels every logged email type', () => {
    expect([...EMAIL_LOG_TYPES].sort()).toEqual([...EMAIL_TYPES].sort())
    for (const type of EMAIL_TYPES) expect(EMAIL_TYPE_LABEL_KEYS[type]).toMatch(/^admin(v2)?\./)
  })
})

describe('SMTP settings (v1 manage-smtp-settings)', () => {
  const input = smtpInputSchema.parse({
    host: ' smtp.example.com ',
    port: 465,
    username: 'user',
    password: 'geheim',
    fromAddress: '4mytarot <kontakt@4mytarot.com>',
    tlsMode: 'tls',
  })
  const enc = (p: string) => encryptSecret(p, KEY)
  const now = new Date('2026-11-29T12:00:00Z')

  it('encrypts a new password in the mailer format', () => {
    const { doc, passwordChanged } = buildSmtpDoc(null, input, enc, now)
    expect(passwordChanged).toBe(true)
    expect(doc.host).toBe('smtp.example.com')
    expect(doc.passwordEncrypted.split('.')).toHaveLength(3)
    expect(doc.passwordEncrypted).not.toContain('geheim')
    expect(mailerDecrypt(doc.passwordEncrypted, KEY)).toBe('geheim')
    expect(decryptSecretValue(doc.passwordEncrypted, KEY)).toBe('geheim')
  })
  it('keeps the stored password when the field is empty, clears it on request', () => {
    const existing: SmtpSettings = { ...buildSmtpDoc(null, input, enc, now).doc }
    const kept = buildSmtpDoc(existing, { ...input, password: '' }, enc, now)
    expect(kept.passwordChanged).toBe(false)
    expect(kept.doc.passwordEncrypted).toBe(existing.passwordEncrypted)
    const cleared = buildSmtpDoc(existing, { ...input, password: '', clearPassword: true }, enc, now)
    expect(cleared.passwordChanged).toBe(true)
    expect(mailerDecrypt(cleared.doc.passwordEncrypted, KEY)).toBe('')
    const first = buildSmtpDoc(null, { ...input, password: '' }, enc, now)
    expect(mailerDecrypt(first.doc.passwordEncrypted, KEY)).toBe('')
  })
  it('never exposes the password publicly', () => {
    const { doc } = buildSmtpDoc(null, input, enc, now)
    const pub = toPublicSmtp(doc)
    expect(pub).toEqual({
      host: 'smtp.example.com',
      port: 465,
      username: 'user',
      fromAddress: '4mytarot <kontakt@4mytarot.com>',
      tlsMode: 'tls',
      passwordSet: true,
      updatedAt: now,
    })
    expect(JSON.stringify(pub)).not.toContain(doc.passwordEncrypted)
    expect(toPublicSmtp(null).port).toBe(465)
    expect(isSmtpConfigured({ host: 'h', fromAddress: '' })).toBe(false)
  })
  it('validates input', () => {
    expect(smtpInputSchema.safeParse({ ...input, port: 0 }).success).toBe(false)
    expect(smtpInputSchema.safeParse({ ...input, host: '  ' }).success).toBe(false)
    expect(smtpInputSchema.safeParse({ ...input, tlsMode: 'ssl' }).success).toBe(false)
  })
  it('test mail is the v1 text', () => {
    const mail = smtpTestEmail(now)
    expect(mail.subject).toBe('✅ SMTP-Test von 4myTarot')
    expect(mail.html).toContain('SMTP-Test erfolgreich ✅')
  })
})

describe('preview data (v1 AdminEmailPreview)', () => {
  it('card names cover all 22 Major Arcana in every language', () => {
    for (const names of Object.values(MAJOR_ARCANA_NAMES)) expect(Object.keys(names)).toHaveLength(22)
  })
  it('random monthly cards never repeat', () => {
    const seq = [0.1, 0.1, 0.1, 0.5, 0.2, 0.9]
    let i = 0
    const cards = randomMonthlyCards(() => seq[i++ % seq.length])
    expect(cards.focusCardId).toBe(2)
    expect(cards.challengeCardId).toBe(11)
    expect(cards.focusReversed).toBe(true)
    expect(cards.challengeReversed).toBe(false)
  })
  it('every template has label keys; the input schema rejects bad cards and unknown templates', () => {
    for (const id of PREVIEW_TEMPLATES) expect(PREVIEW_TEMPLATE_META[id].labelKey).toMatch(/^admin(v2)?\./)
    expect(previewInputSchema.safeParse({ template: 'weekly', locale: 'de' }).success).toBe(true)
    expect(previewInputSchema.safeParse({ template: 'new_moon', locale: 'tr' }).success).toBe(true)
    expect(previewInputSchema.safeParse({ template: 'weekly', locale: 'de', weekly: { ...DEFAULT_WEEKLY_SAMPLE, displayName: '', cardId: 22 } }).success).toBe(false)
    expect(previewInputSchema.safeParse({ template: 'verification', locale: 'de' }).success).toBe(false)
  })
})
