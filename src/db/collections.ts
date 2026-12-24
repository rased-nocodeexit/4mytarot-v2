/**
 * Collection names, document types and indexes in one place. The migration scripts,
 * the repositories and the index script all read this map.
 */
import type { Db, IndexDescription } from 'mongodb'
import type { Coupon, CouponRedemption, Purchase, Subscription } from './schemas/commerce'
import type { AdTag, BlogPost, CardArticle, Guide, LanguageSetting, LexiconEntry, Media, PageContent, Redirect, SocialLink } from './schemas/content'
import type { Commission, CommissionStatement, Partner, PartnerReferral } from './schemas/partners'
import type { AstroChart, CompatibilityAnalysis, PersonalContent, ReadingSession, SavedReading } from './schemas/readings'
import type { HoroscopeText } from './schemas/horoscopes'
import type { DailyCardDraw } from './schemas/journal'
import type { NewsletterSubscriber } from './schemas/newsletter'
import type { PushDevice } from './schemas/push'
import type { Counter, EmailLog, SmtpSettings } from './schemas/system'
import type { User } from './schemas/users'
import type { SeoBacklinkEntry, SeoSnapshot } from './schemas/seo'
import type { VisitCounter, Visitor, VisitorDay } from './schemas/visitors'

export interface Collections {
  users: User
  subscriptions: Subscription
  purchases: Purchase
  coupons: Coupon
  couponRedemptions: CouponRedemption
  savedReadings: SavedReading
  readingSessions: ReadingSession
  /** Reading journal: one daily-card draw per user and Zurich day (streak, monthly mirror). */
  dailyCardDraws: DailyCardDraw
  personalContent: PersonalContent
  /** Generated public daily / weekly horoscopes per period, sign and language (src/features/astro/fresh). */
  horoscopeTexts: HoroscopeText
  astroCharts: AstroChart
  compatibilityAnalyses: CompatibilityAnalysis
  lexiconEntries: LexiconEntry
  cardArticles: CardArticle
  guides: Guide
  blogPosts: BlogPost
  pageContents: PageContent
  media: Media
  socialLinks: SocialLink
  languageSettings: LanguageSetting
  adTags: AdTag
  redirects: Redirect
  partners: Partner
  partnerReferrals: PartnerReferral
  commissions: Commission
  commissionStatements: CommissionStatement
  emailLogs: EmailLog
  settings: SmtpSettings
  counters: Counter
  /** Free daily horoscope by e-mail (double opt-in), src/features/newsletter. */
  newsletterSubscribers: NewsletterSubscriber
  /** Visitor statistics without IPs or cookies (admin "Besucher", src/features/visitors). */
  visitorDays: VisitorDay
  visitors: Visitor
  visitCounters: VisitCounter
  /** Weekly Search Console snapshots and hand-read backlink counts (admin "SEO-Erfolgskontrolle"). */
  seoSnapshots: SeoSnapshot
  seoBacklinks: SeoBacklinkEntry
  sessions: {
    _id: string
    userId: import('mongodb').ObjectId
    createdAt: Date
    expiresAt: Date
    userAgent: string | null
    /** Set once an admin passed the 2FA step in this session. */
    mfaVerifiedAt?: Date | null
    /** 'app' for the bearer sessions of the mobile apps (src/server/auth/session.ts). */
    client?: 'web' | 'app'
  }
  /** Phones of the mobile apps for push notifications (src/features/push). */
  pushDevices: PushDevice
  /** Sign in with Apple refresh tokens (encrypted), only to revoke them on account deletion (src/server/auth/appleTokens.ts). */
  appleTokens: import('@/server/auth/appleTokens').AppleTokenDoc
  /** Processed RevenueCat webhook events (_id = event id), so a redelivery is a no-op. */
  revenuecatEvents: { _id: string; type: string; receivedAt: Date }
  authTokens: { _id: string; userId: import('mongodb').ObjectId; type: string; codeHash: string | null; attempts: number; createdAt: Date; expiresAt: Date }
  rateLimits: { _id: string; count: number; expiresAt: Date }
  /** Access decided for one drawn reading (_id = "<userId>:<key>", src/features/reading/unlock.ts). */
  readingUnlocks: { _id: string; userId: import('mongodb').ObjectId; fingerprint: string; access: import('@/features/reading/logic').Access | null; createdAt: Date; expiresAt: Date }
  /** Personal AI interpretation of one drawn reading (_id = hash of its inputs, src/features/reading/interpretation.ts). */
  readingInterpretations: import('@/features/reading/interpretation').InterpretationDoc
  /** Processed Stripe webhook events (_id = Stripe event id), so a redelivery is a no-op. */
  stripeEvents: { _id: string; type: string; receivedAt: Date; processedAt?: Date | null }
  /** One lock per cron job (_id = job name) so a job never runs twice at once. */
  jobLocks: { _id: string; lockedUntil: Date; owner?: string }
  /** Admin actions (who, what, target, ok), secrets masked. */
  adminAudit: { _id: import('mongodb').ObjectId; at: Date; actorId: import('mongodb').ObjectId | null; action: string; ok: boolean; [field: string]: unknown }
  /** Admin TOTP enrolment, _id = user id; the secret is AES-GCM encrypted. */
  adminMfa: { _id: import('mongodb').ObjectId; [field: string]: unknown }
  /** Snapshots before every admin save / policy change / delete. */
  contentRevisions: { _id: import('mongodb').ObjectId; kind: string; docId: import('mongodb').ObjectId; savedAt: Date; [field: string]: unknown }
  jobRuns: { _id: import('mongodb').ObjectId; job: string; startedAt: Date; finishedAt?: Date | null; ok?: boolean; summary?: unknown }
}

export type CollectionName = keyof Collections

/**
 * Unique only among documents where the field holds a string. Nullable fields are
 * stored as null, and a sparse index still indexes nulls, so two nulls would collide.
 */
function uniqueWhenSet(field: string): IndexDescription {
  return { key: { [field]: 1 }, unique: true, partialFilterExpression: { [field]: { $type: 'string' } } }
}

const legacy = uniqueWhenSet('legacyId')

export const INDEXES: { [K in CollectionName]: IndexDescription[] } = {
  users: [
    legacy,
    { key: { email: 1 }, unique: true },
    uniqueWhenSet('oauth.google'),
    uniqueWhenSet('oauth.apple'),
    { key: { stripeCustomerId: 1 }, sparse: true },
    { key: { roles: 1 } },
  ],
  subscriptions: [legacy, { key: { stripeSubscriptionId: 1 }, unique: true }, { key: { userId: 1, status: 1 } }],
  purchases: [legacy, uniqueWhenSet('stripeCheckoutSessionId'), uniqueWhenSet('stripePaymentIntentId'), { key: { userId: 1, usedAt: 1 } }],
  coupons: [legacy, { key: { code: 1 }, unique: true }, { key: { partnerId: 1 }, sparse: true }],
  couponRedemptions: [
    legacy,
    { key: { couponId: 1, userId: 1 } },
    // One redemption per checkout session (the reservation is made when the session is created).
    {
      key: { couponId: 1, stripeCheckoutSessionId: 1 },
      unique: true,
      partialFilterExpression: { stripeCheckoutSessionId: { $type: 'string' } },
    },
  ],
  savedReadings: [legacy, { key: { userId: 1, createdAt: -1 } }],
  readingSessions: [legacy, { key: { createdAt: -1 } }, { key: { layout: 1, createdAt: -1 } }],
  // One draw per user and day (the first one wins); the same index serves the streak/mirror reads.
  dailyCardDraws: [{ key: { userId: 1, day: 1 }, unique: true }],
  personalContent: [
    legacy,
    { key: { userId: 1, type: 1, periodKey: 1, lang: 1 }, unique: true },
    { key: { userId: 1, seenAt: 1 } },
    // Archive pages (weekly impulses, monthly messages), newest first.
    { key: { userId: 1, type: 1, lang: 1, periodKey: -1 } },
  ],
  // One text per kind, period, sign and language (the job's idempotency key); the hub and sitemap read a period per language.
  horoscopeTexts: [{ key: { kind: 1, period: 1, sign: 1, lang: 1 }, unique: true }, { key: { kind: 1, period: 1, lang: 1, status: 1 } }],
  // v1 cache key: one analysis per user, sign combination and language.
  astroCharts: [legacy, { key: { userId: 1, sunSign: 1, moonSign: 1, risingSign: 1, lang: 1 }, unique: true }, uniqueWhenSet('shareId')],
  compatibilityAnalyses: [legacy, { key: { userId: 1, createdAt: -1 } }, uniqueWhenSet('shareId')],
  lexiconEntries: [legacy, { key: { lang: 1, slug: 1 }, unique: true }, { key: { cardId: 1, lang: 1 }, unique: true }, { key: { indexable: 1, lang: 1 } }],
  cardArticles: [
    legacy,
    { key: { lang: 1, slug: 1 }, unique: true },
    { key: { cardId: 1, context: 1, lang: 1 }, unique: true },
    { key: { indexable: 1, lang: 1 } },
  ],
  guides: [legacy, { key: { slug: 1 }, unique: true }, { key: { sortOrder: 1 } }],
  blogPosts: [legacy, { key: { slug: 1 }, unique: true }, { key: { isPublished: 1, publishedAt: -1 } }],
  pageContents: [legacy, { key: { pageKey: 1, sectionKey: 1, lang: 1 }, unique: true }],
  media: [legacy, { key: { bucket: 1, storageKey: 1 }, unique: true }],
  socialLinks: [legacy, { key: { sortOrder: 1 } }],
  languageSettings: [],
  adTags: [legacy, { key: { isActive: 1, placement: 1, sortOrder: 1 } }],
  redirects: [],
  partners: [legacy, { key: { email: 1 }, unique: true }, uniqueWhenSet('discountCode'), { key: { userId: 1 }, sparse: true }],
  // A customer belongs to at most one partner (first referral wins).
  partnerReferrals: [legacy, { key: { partnerId: 1, createdAt: -1 } }, { key: { customerUserId: 1 }, unique: true }],
  commissions: [
    legacy,
    { key: { partnerId: 1, status: 1, releaseDate: 1 } },
    uniqueWhenSet('stripe.paymentIntentId'),
    uniqueWhenSet('stripe.reference'),
    // One-time commission: one row per customer and type; refund adjustments may repeat.
    {
      key: { customerUserId: 1, type: 1 },
      unique: true,
      partialFilterExpression: { customerUserId: { $type: 'objectId' }, type: { $in: ['trial', 'monthly', 'annual', 'upgrade'] } },
    },
  ],
  commissionStatements: [legacy, { key: { partnerId: 1, period: 1 }, unique: true }, { key: { creditNoteNumber: 1 }, unique: true }],
  emailLogs: [
    legacy,
    { key: { createdAt: -1 } },
    { key: { type: 1, recipient: 1, createdAt: -1 } },
    // Contact-form throttling only needs recent entries.
    { key: { requestIpHash: 1, createdAt: -1 }, sparse: true },
    { key: { status: 1, createdAt: -1 } },
  ],
  settings: [],
  counters: [],
  newsletterSubscribers: [
    { key: { email: 1 }, unique: true },
    { key: { unsubscribeToken: 1 }, unique: true },
    uniqueWhenSet('confirmTokenHash'),
    // The daily job drains confirmed subscribers in _id order; the cleanup finds expired pending rows.
    { key: { status: 1, _id: 1 } },
    { key: { status: 1, confirmExpiresAt: 1 } },
  ],
  // Unique visitors of a day range (distinct v), the week rows group by `week`.
  visitorDays: [{ key: { day: 1, v: 1 } }, { key: { week: 1, v: 1 } }],
  visitors: [{ key: { firstDay: 1 } }],
  visitCounters: [{ key: { kind: 1, day: 1 } }],
  seoSnapshots: [{ key: { weekStart: -1 } }],
  seoBacklinks: [{ key: { day: -1 } }],
  // TTL indexes: MongoDB deletes the document once expiresAt has passed.
  sessions: [{ key: { expiresAt: 1 }, expireAfterSeconds: 0 }, { key: { userId: 1, createdAt: -1 } }],
  authTokens: [{ key: { expiresAt: 1 }, expireAfterSeconds: 0 }, { key: { userId: 1, type: 1 } }],
  rateLimits: [{ key: { expiresAt: 1 }, expireAfterSeconds: 0 }],
  readingUnlocks: [{ key: { expiresAt: 1 }, expireAfterSeconds: 0 }],
  readingInterpretations: [{ key: { expiresAt: 1 }, expireAfterSeconds: 0 }],
  stripeEvents: [{ key: { receivedAt: -1 } }],
  // One row per Expo token; the daily-card job queries by zone and reminder time.
  pushDevices: [{ key: { expoPushToken: 1 }, unique: true }, { key: { userId: 1, updatedAt: -1 } }, { key: { timeZone: 1, dailyCardTime: 1 } }],
  // Event ids are only needed while RevenueCat may still redeliver (it retries for days).
  revenuecatEvents: [{ key: { receivedAt: 1 }, expireAfterSeconds: 90 * 24 * 3600 }],
  appleTokens: [{ key: { userId: 1 } }],
  jobLocks: [],
  jobRuns: [{ key: { job: 1, startedAt: -1 } }],
  adminAudit: [{ key: { at: -1 } }, { key: { actorId: 1, at: -1 } }, { key: { action: 1, at: -1 } }, { key: { ok: 1, at: -1 } }],
  adminMfa: [],
  contentRevisions: [{ key: { kind: 1, docId: 1, savedAt: -1 } }],
}

export function collection<K extends CollectionName>(db: Db, name: K) {
  return db.collection<Collections[K]>(name)
}

/** Creates every index (idempotent). Run by scripts/db-indexes.ts and on deploy. */
export async function ensureIndexes(db: Db): Promise<void> {
  // Every collection is attempted, so one data conflict (e.g. a duplicate from v1 that a
  // unique index rejects) is reported together with all others instead of hiding them.
  const failures: string[] = []
  for (const [name, indexes] of Object.entries(INDEXES)) {
    if (indexes.length === 0) continue
    try {
      await db.collection(name).createIndexes(indexes)
    } catch {
      // Retry one by one. An index whose definition changed (same auto name, other options:
      // IndexOptionsConflict 85 / IndexKeySpecsConflict 86) is dropped and created again.
      for (const index of indexes) {
        try {
          await db.collection(name).createIndexes([index])
        } catch (error) {
          const code = (error as { code?: number }).code
          const indexName = (error as Error).message.match(/existing index: .*?name: "([^"]+)"/)?.[1]
          try {
            if ((code === 85 || code === 86) && indexName) {
              await db.collection(name).dropIndex(indexName)
              await db.collection(name).createIndexes([index])
            } else throw error
          } catch (retryError) {
            failures.push(`${name}: ${(retryError as Error).message}`)
          }
        }
      }
    }
  }
  if (failures.length) throw new Error(['Index creation failed:', ...failures].join('\n'))
}
