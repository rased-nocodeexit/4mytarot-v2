import { MongoClient, ObjectId, type Db } from 'mongodb'
import { MongoMemoryServer } from 'mongodb-memory-server'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const sent = vi.hoisted(() => {
  process.env.JOB_MAIL_DELAY_MS = '0'
  process.env.SETTINGS_ENCRYPTION_KEY = 'test-secret-test-secret-test-secret'
  return { mails: [] as { type: string; to: string; subject: string; html: string; text?: string; headers?: Record<string, string> }[], db: null as Db | null }
})

vi.mock('server-only', () => ({}))
vi.mock('next/cache', () => ({ cacheLife: () => {}, cacheTag: () => {} }))
vi.mock('../../server/content', () => ({ listLexicon: async () => [], listCardArticles: async () => [] }))
vi.mock('../../server/mailer', async (importOriginal) => {
  const real = await importOriginal<typeof import('@/server/mailer')>()
  return {
    ...real,
    // Records the mail and writes the ledger row like the real sendMail does.
    sendMail: async (input: (typeof sent.mails)[number] & { userId?: ObjectId | null }) => {
      sent.mails.push(input)
      await sent.db!.collection('emailLogs').insertOne({
        _id: new ObjectId(),
        type: input.type,
        recipient: input.to,
        userId: input.userId ?? null,
        status: 'sent',
        error: null,
        requestIpHash: null,
        createdAt: new Date(),
      })
      return { status: 'sent' as const }
    },
  }
})

import { ensureIndexes } from '@/db/collections'
import type { NewsletterSubscriber } from '@/db/schemas/newsletter'
import { newsletterSubscriberSchema } from '@/db/schemas/newsletter'
import { userSchema, type User } from '@/db/schemas/users'
import { astroDayData } from '@/features/astro/horoscope/server'
import { dayKey } from '@/features/personal/period'
import { dailyMailContent } from './content'
import { dailyLedger, memberRecipients, selectRecipients, sendDailyHoroscopeEmails, subscriberRecipients, type Recipient } from './job'
import { confirmPageHtml } from './confirmPage'
import { checkConfirmation, confirmSubscription, purgeExpiredPending, subscribe, unsubscribe } from './server'
import { hashToken, isToken, memberToken, newToken, verifyMemberToken } from './tokens'

let server: MongoMemoryServer
let client: MongoClient
let db: Db

beforeAll(async () => {
  server = await MongoMemoryServer.create()
  client = await new MongoClient(server.getUri()).connect()
  db = client.db('newsletter-test')
  sent.db = db
  await ensureIndexes(db)
}, 120_000)

afterAll(async () => {
  await client?.close()
  await server?.stop()
})

beforeEach(async () => {
  sent.mails.length = 0
  for (const c of ['newsletterSubscribers', 'emailLogs', 'users']) await db.collection(c).deleteMany({})
})

const subs = () => db.collection<NewsletterSubscriber>('newsletterSubscribers')
const input = (email = 'luna@example.com') => ({ email, sign: 'leo' as const, locale: 'de' as const, source: 'daily' as const })

function user(over: Partial<User> = {}): User {
  const now = new Date()
  return {
    _id: new ObjectId(),
    email: `${new ObjectId().toHexString()}@example.com`,
    emailVerified: null,
    passwordHash: null,
    passwordAlgo: null,
    roles: ['user'],
    isBlocked: false,
    displayName: null,
    preferredLanguage: 'en',
    ageVerified: false,
    birth: { date: null, time: null, place: null },
    signOverrides: { sun: 'aries', moon: null, rising: null },
    emailOptIns: { weeklyImpulse: false, monthlyMessage: false, lunarEvents: false, annualReading: false, dailyHoroscope: true },
    weeklyImpulseTheme: null,
    stripeCustomerId: null,
    createdAt: now,
    updatedAt: now,
    ...over,
  }
}

describe('tokens', () => {
  it('creates 256-bit url-safe tokens and stores only a hash', () => {
    const a = newToken()
    expect(isToken(a)).toBe(true)
    expect(a).not.toBe(newToken())
    expect(hashToken(a)).toMatch(/^[0-9a-f]{64}$/)
    expect(hashToken(a)).toBe(hashToken(a))
    expect(isToken('short')).toBe(false)
    expect(isToken(`${a.slice(0, 42)}!`)).toBe(false)
  })

  it('signs member tokens and rejects tampering or a missing secret', () => {
    const id = new ObjectId().toHexString()
    const token = memberToken(id, 'secret-secret-secret')
    expect(verifyMemberToken(token, 'secret-secret-secret')).toBe(id)
    expect(verifyMemberToken(token, 'another-secret-value')).toBeNull()
    expect(verifyMemberToken(token.replace(id, new ObjectId().toHexString()), 'secret-secret-secret')).toBeNull()
    expect(verifyMemberToken(token, null)).toBeNull()
  })
})

describe('double opt-in', () => {
  it('subscribes, confirms once (idempotent) and unsubscribes with one click', async () => {
    const pending = await subscribe(db, input(), 'iphash')
    expect(pending?.token).toBeTruthy()
    const doc = (await subs().findOne({ email: 'luna@example.com' }))!
    expect(newsletterSubscriberSchema.parse(doc).status).toBe('pending')
    expect(doc.confirmTokenHash).toBe(hashToken(pending!.token))
    expect(doc.consent).toMatchObject({ ipHash: 'iphash', source: 'daily' })
    expect(doc.consent.textVersion).toMatch(/^daily-horoscope-/)

    expect(await confirmSubscription(db, 'x'.repeat(43))).toEqual({ status: 'invalid' })
    // Opening the link (GET → checkConfirmation) is read-only: a scanner confirms nothing.
    expect(await checkConfirmation(db, pending!.token)).toEqual({ status: 'pending', locale: 'de', sign: 'leo' })
    expect(await checkConfirmation(db, pending!.token)).toEqual({ status: 'pending', locale: 'de', sign: 'leo' })
    expect((await subs().findOne({}))!).toMatchObject({ status: 'pending', confirmedAt: null })
    // Only the button's POST (confirmSubscription) confirms.
    expect(await confirmSubscription(db, pending!.token)).toEqual({ status: 'confirmed', locale: 'de', sign: 'leo' })
    expect(await confirmSubscription(db, pending!.token)).toEqual({ status: 'confirmed', locale: 'de', sign: 'leo' })
    expect((await subs().findOne({}))!.confirmedAt).toBeInstanceOf(Date)
    expect(await checkConfirmation(db, pending!.token)).toEqual({ status: 'confirmed', locale: 'de', sign: 'leo' })

    // A confirmed address: same answer to the caller, nothing changes, no mail.
    expect(await subscribe(db, { ...input(), sign: 'virgo' }, 'other')).toBeNull()
    expect((await subs().findOne({}))!.sign).toBe('leo')

    expect(await unsubscribe(db, doc.unsubscribeToken)).toMatchObject({ status: 'unsubscribed', locale: 'de' })
    expect(await unsubscribe(db, doc.unsubscribeToken)).toMatchObject({ status: 'unsubscribed' })
    const after = (await subs().findOne({}))!
    expect(after.status).toBe('unsubscribed')
    expect(after.confirmTokenHash).toBeNull()
    // The old confirmation link must not re-subscribe.
    expect(await confirmSubscription(db, pending!.token)).toEqual({ status: 'invalid' })
    expect(await unsubscribe(db, newToken())).toEqual({ status: 'invalid' })
  })

  it('rejects expired links and purges expired pending sign-ups', async () => {
    const past = new Date(Date.now() - 8 * 86_400_000)
    const pending = await subscribe(db, input(), 'iphash', past)
    expect(await checkConfirmation(db, pending!.token)).toEqual({ status: 'invalid' })
    expect(await confirmSubscription(db, pending!.token)).toEqual({ status: 'invalid' })
    expect(await purgeExpiredPending(db)).toBe(1)
    expect(await subs().countDocuments()).toBe(0)
  })

  it('throttles confirmation mails per address without invalidating the last link', async () => {
    const first = await subscribe(db, input(), 'iphash')
    await db.collection('emailLogs').insertOne({ type: 'newsletter_confirm', recipient: 'luna@example.com', status: 'sent', createdAt: new Date() })
    expect(await subscribe(db, input(), 'iphash')).toBeNull()
    expect(await confirmSubscription(db, first!.token)).toMatchObject({ status: 'confirmed' })
  })

  it('lets a member switch the mail off with the signed token', async () => {
    const u = user()
    await db.collection<User>('users').insertOne(u)
    const token = memberToken(u._id.toHexString(), process.env.SETTINGS_ENCRYPTION_KEY!)
    expect(await unsubscribe(db, token)).toEqual({ status: 'unsubscribed', locale: 'en', sign: null })
    expect((await db.collection<User>('users').findOne({ _id: u._id }))!.emailOptIns.dailyHoroscope).toBe(false)
  })
})

describe('confirm page', () => {
  it('renders one same-origin POST button in the subscriber language and escapes values', () => {
    const html = confirmPageHtml({ locale: 'fr', signName: 'Lion <b>', token: 'tok"en', backHref: '/fr/horoscopes/' })
    expect(html).toContain('<html lang="fr">')
    expect(html).toContain('<meta name="robots" content="noindex,nofollow">')
    expect(html).toContain('<form method="post" action="/api/newsletter/confirm/">')
    expect(html).toContain('value="tok&quot;en"')
    expect(html).toContain('Lion &lt;b&gt;')
    expect(html).toContain("Confirmer l'abonnement")
    expect(html.match(/<button/g)).toHaveLength(1)
  })
})

describe('users schema', () => {
  it('accepts documents with and without the new opt-in', () => {
    const legacyOptIns: User['emailOptIns'] = { weeklyImpulse: true, monthlyMessage: true, lunarEvents: false, annualReading: true }
    expect(userSchema.safeParse(user({ emailOptIns: legacyOptIns })).success).toBe(true)
    expect(userSchema.safeParse(user()).success).toBe(true)
  })
})

describe('once per Zurich day', () => {
  const now = new Date('2026-12-01T08:00:00Z')
  const today = dayKey(now)

  it('counts only rows of the same Zurich calendar day', () => {
    const ledger = dailyLedger(
      [
        // 23:30 UTC on Nov 30 is 00:30 on Dec 1 in Zurich → today.
        { recipient: 'a@x.ch', status: 'sent', createdAt: new Date('2026-11-30T23:30:00Z') },
        // 22:30 UTC on Nov 30 is 23:30 on Nov 30 in Zurich → yesterday.
        { recipient: 'b@x.ch', status: 'sent', createdAt: new Date('2026-11-30T22:30:00Z') },
        ...[1, 2, 3].map(() => ({ recipient: 'c@x.ch', status: 'failed' as const, createdAt: now })),
        ...[1, 2].map(() => ({ recipient: 'd@x.ch', status: 'failed' as const, createdAt: now })),
      ],
      today,
    )
    expect(ledger.isPending('a@x.ch')).toBe(false)
    expect(ledger.isPending('A@X.CH')).toBe(false)
    expect(ledger.isPending('b@x.ch')).toBe(true)
    expect(ledger.isPending('c@x.ch')).toBe(false)
    expect(ledger.isPending('d@x.ch')).toBe(true)
  })

  it('selects one entry per address, members first, and skips members without a sign', () => {
    const shared = user({ email: 'both@x.ch', signOverrides: { sun: 'pisces', moon: null, rising: null } })
    const members = memberRecipients([
      shared,
      user({ signOverrides: { sun: null, moon: null, rising: null } }),
      user({ birth: { date: '1990-08-10', time: null, place: null }, signOverrides: { sun: null, moon: null, rising: null } }),
    ])
    expect(members.map((m) => m.sign)).toEqual(['pisces', 'leo'])
    const subscribers = subscriberRecipients([
      { email: 'both@x.ch', locale: 'de', sign: 'aries', unsubscribeToken: newToken() },
      { email: 'sent@x.ch', locale: 'it', sign: 'libra', unsubscribeToken: newToken() },
      { email: 'new@x.ch', locale: 'fr', sign: 'leo', unsubscribeToken: newToken() },
    ])
    const { total, pending } = selectRecipients(members, subscribers, (e) => e !== 'sent@x.ch')
    expect(total).toBe(4)
    expect(pending.map((r: Recipient) => [r.email, r.kind])).toEqual([
      ['both@x.ch', 'member'],
      [members[1].email, 'member'],
      ['new@x.ch', 'subscriber'],
    ])
  })
})

describe('send-daily-horoscope-emails', () => {
  it('drains 6 per tick, mails each address once per day and carries one-click unsubscribe headers', async () => {
    const docs: NewsletterSubscriber[] = Array.from({ length: 7 }, (_, i) => ({
      _id: new ObjectId(),
      email: `s${i}@example.com`,
      sign: 'leo',
      locale: i % 2 ? 'en' : 'de',
      status: 'confirmed',
      confirmTokenHash: null,
      confirmExpiresAt: null,
      unsubscribeToken: newToken(),
      consent: { at: new Date(), ipHash: 'x', textVersion: 'v', source: 'overview' },
      createdAt: new Date(),
      updatedAt: new Date(),
      confirmedAt: new Date(),
      unsubscribedAt: null,
    }))
    await subs().insertMany([...docs, { ...docs[0], _id: new ObjectId(), email: 'pending@example.com', status: 'pending', unsubscribeToken: newToken() }])
    await db
      .collection<User>('users')
      .insertMany([user({ email: 's0@example.com' }), user({ email: 'off@example.com', emailOptIns: { ...user().emailOptIns, dailyHoroscope: false } })])

    const first = await sendDailyHoroscopeEmails(db)
    expect(first).toMatchObject({ sent: 6, remaining: 1, total: 7 })
    const second = await sendDailyHoroscopeEmails(db)
    expect(second).toMatchObject({ sent: 1, remaining: 0 })
    expect((await sendDailyHoroscopeEmails(db)).sent).toBe(0)

    const recipients = sent.mails.map((m) => m.to).sort()
    expect(recipients).toEqual(docs.map((d) => d.email).sort())
    expect(recipients).not.toContain('pending@example.com')
    expect(recipients).not.toContain('off@example.com')

    // s0 is also a member: the member mail (English, signed token) wins.
    const memberMail = sent.mails.find((m) => m.to === 's0@example.com')!
    expect(memberMail.subject).toMatch(/^Aries: your horoscope for /)
    expect(memberMail.headers?.['List-Unsubscribe']).toMatch(/\/api\/newsletter\/unsubscribe\/\?token=m\./)
    const subMail = sent.mails.find((m) => m.to === 's2@example.com')!
    expect(subMail.headers!['List-Unsubscribe']).toMatch(/^<https?:\/\/[^>]+\/api\/newsletter\/unsubscribe\/\?token=[^>]+&lang=de>$/)
    expect(subMail.headers!['List-Unsubscribe-Post']).toBe('List-Unsubscribe=One-Click')
    expect(subMail.headers!['List-Unsubscribe']).toContain(encodeURIComponent(docs[2].unsubscribeToken))
    expect(subMail.html).toContain('Tageshoroskop für Löwe')
    expect(subMail.text).toContain('Mit einem Klick abbestellen')

    // The next Zurich day everyone is due again.
    expect((await sendDailyHoroscopeEmails(db, new Date(Date.now() + 86_400_000))).sent).toBe(6)
  }, 60_000)
})

describe('mail content', () => {
  it('uses the same Moon and tarot card of the day as the public page', async () => {
    for (const sign of ['aries', 'leo', 'pisces'] as const) {
      const [mail, page] = await Promise.all([dailyMailContent('de', sign, '2026-12-01'), astroDayData('de', sign, 'day', '2026-12-01')])
      expect(mail.card).toEqual({ id: page.card!.id, name: page.card!.name, text: page.card!.text, advice: page.card!.advice })
      expect(mail.moon).toContain('Mondphase:')
    }
  })
})
