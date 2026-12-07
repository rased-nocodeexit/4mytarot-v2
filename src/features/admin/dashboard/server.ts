import 'server-only'
import type { ObjectId } from 'mongodb'
import { getDb } from '@/db/client'
import type { Coupon, Purchase, Subscription } from '@/db/schemas/commerce'
import type { LanguageSetting } from '@/db/schemas/content'
import type { ReadingSession } from '@/db/schemas/readings'
import type { User } from '@/db/schemas/users'
import { ZONE, lastTwelveMonths, periodStarts, revenueSeries, subscriptionKind, subscriptionTier } from './logic'

/** Revenue counts only money we kept (v1 REVENUE_STATUS: refunds/pending excluded). */
const REVENUE_STATUS = 'completed'

export interface DashboardStats {
  totalUsers: number
  verifiedUsers: number
  activeCoupons: number
  enabledLanguages: number
  totalLanguages: number
  totalRevenue: number
  monthlySubscriptions: number
  yearlySubscriptions: number
  trialSubscriptions: number
  convertedTrials: number
  readingsToday: number
  readingsMonth: number
  readingsYear: number
  singleCardReadings: number
  freeReadings: number
  paidReadings: number
  purchasesCount: number
  revenueByMonth: { month: string; label: string; revenue: number }[]
  trialHistory: {
    id: string
    email: string | null
    kind: 'trial' | 'manual_grant' | 'regular'
    status: string
    createdAt: Date
    updatedAt: Date
  }[]
}

/** Port of v1 useAdminStats: the same figures, aggregated in MongoDB. */
export async function loadDashboardStats(now = new Date()): Promise<DashboardStats> {
  const db = await getDb()
  const users = db.collection<User>('users')
  const subs = db.collection<Subscription>('subscriptions')
  const purchases = db.collection<Purchase>('purchases')
  const readings = db.collection<ReadingSession>('readingSessions')
  const starts = periodStarts(now)

  const [
    totalUsers,
    verifiedUsers,
    activeCoupons,
    languages,
    activeSubs,
    revenueTotal,
    revenueMonths,
    purchasesCount,
    readingsToday,
    readingsMonth,
    readingsYear,
    singleCardReadings,
    usedPurchaseUsers,
    trialSubscriptions,
    convertedTrials,
    recent,
  ] = await Promise.all([
    users.countDocuments({}),
    users.countDocuments({ ageVerified: true }),
    db.collection<Coupon>('coupons').countDocuments({ isActive: true }),
    db.collection<LanguageSetting>('languageSettings').find({}, { projection: { isEnabled: 1 } }).toArray(),
    subs.find({ status: 'active' }, { projection: { userId: 1, stripePriceId: 1, stripeProductId: 1 } }).toArray(),
    purchases.aggregate<{ total: number }>([{ $match: { status: REVENUE_STATUS } }, { $group: { _id: null, total: { $sum: '$price.amount' } } }]).toArray(),
    purchases
      .aggregate<{ _id: string; total: number }>([
        { $match: { status: REVENUE_STATUS, createdAt: { $gte: starts.twelveMonths } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt', timezone: ZONE } }, total: { $sum: '$price.amount' } } },
      ])
      .toArray(),
    purchases.countDocuments({ status: REVENUE_STATUS }),
    readings.countDocuments({ createdAt: { $gte: starts.today } }),
    readings.countDocuments({ createdAt: { $gte: starts.month } }),
    readings.countDocuments({ createdAt: { $gte: starts.year } }),
    readings.countDocuments({ cardCount: 1 }),
    purchases.distinct('userId', { status: REVENUE_STATUS, usedAt: { $ne: null } }),
    subs.countDocuments({ subscriptionType: 'trial', status: { $in: ['active', 'trialing'] } }),
    // v1: subscription_type 'regular' (= not trial) and not a manual grant.
    subs.countDocuments({ subscriptionType: { $ne: 'trial' }, stripeSubscriptionId: { $not: /^manual_grant_/ } }),
    subs
      .find({}, { projection: { userId: 1, subscriptionType: 1, stripeSubscriptionId: 1, status: 1, createdAt: 1, updatedAt: 1 } })
      .sort({ updatedAt: -1 })
      .limit(20)
      .toArray(),
  ])

  // A reading is paid when it is premium, or its user has an active subscription or
  // has used a purchase credit (v1 rule). Counted in the DB instead of in the browser.
  const payingUsers = new Map<string, ObjectId>()
  for (const s of activeSubs) payingUsers.set(s.userId.toHexString(), s.userId)
  for (const id of usedPurchaseUsers as ObjectId[]) payingUsers.set(id.toHexString(), id)
  const [allReadings, paidReadings] = await Promise.all([
    readings.countDocuments({}),
    readings.countDocuments({ $or: [{ isPremium: true }, { userId: { $in: [...payingUsers.values()] } }] }),
  ])

  const emails = new Map(
    (
      await users
        .find({ _id: { $in: recent.map((r) => r.userId) } }, { projection: { email: 1 } })
        .toArray()
    ).map((u) => [u._id.toHexString(), u.email]),
  )

  return {
    totalUsers,
    verifiedUsers,
    activeCoupons,
    enabledLanguages: languages.filter((l) => l.isEnabled).length,
    totalLanguages: languages.length,
    totalRevenue: (revenueTotal[0]?.total ?? 0) / 100,
    monthlySubscriptions: activeSubs.filter((s) => subscriptionTier(s) === 'monthly').length,
    yearlySubscriptions: activeSubs.filter((s) => subscriptionTier(s) === 'yearly').length,
    trialSubscriptions,
    convertedTrials,
    readingsToday,
    readingsMonth,
    readingsYear,
    singleCardReadings,
    freeReadings: allReadings - paidReadings,
    paidReadings,
    purchasesCount,
    revenueByMonth: revenueSeries(lastTwelveMonths(now), Object.fromEntries(revenueMonths.map((r) => [r._id, r.total]))),
    trialHistory: recent.map((s) => ({
      id: s._id.toHexString(),
      email: emails.get(s.userId.toHexString()) ?? null,
      kind: subscriptionKind(s),
      status: s.status,
      createdAt: s.createdAt,
      updatedAt: s.updatedAt,
    })),
  }
}
