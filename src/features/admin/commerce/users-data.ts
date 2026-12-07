import 'server-only'
import type { ObjectId } from 'mongodb'
import { getDb } from '@/db/client'
import type { Purchase, Subscription } from '@/db/schemas/commerce'
import type { SavedReading } from '@/db/schemas/readings'
import type { User } from '@/db/schemas/users'
import { classifyProduct } from '@/server/entitlements'
import { userSubscriptionType, type UserRow } from './users-logic'

/** Completed purchases only: refunded / pending money is not revenue (v1 REVENUE_STATUS). */
const REVENUE_STATUS = 'completed'

/** Port of v1 useAdminUsers: every account with subscription, spend and reading count. */
export async function loadUserRows(): Promise<UserRow[]> {
  const db = await getDb()
  const [users, subs, spend, readings] = await Promise.all([
    db
      .collection<User>('users')
      .find({}, { projection: { passwordHash: 0, birth: 0, signOverrides: 0 } })
      .sort({ createdAt: -1 })
      .toArray(),
    db
      .collection<Subscription>('subscriptions')
      .find({ status: { $in: ['active', 'trialing'] } }, { projection: { userId: 1, stripePriceId: 1, stripeProductId: 1, subscriptionType: 1 } })
      .sort({ createdAt: -1 })
      .toArray(),
    db
      .collection<Purchase>('purchases')
      .aggregate<{ _id: ObjectId; cents: number; count: number }>([
        { $match: { status: REVENUE_STATUS } },
        { $group: { _id: '$userId', cents: { $sum: '$price.amount' }, count: { $sum: 1 } } },
      ])
      .toArray(),
    db
      .collection<SavedReading>('savedReadings')
      .aggregate<{ _id: ObjectId; count: number }>([{ $group: { _id: '$userId', count: { $sum: 1 } } }])
      .toArray(),
  ])
  const subByUser = new Map<string, (typeof subs)[number]>()
  for (const s of subs) if (!subByUser.has(s.userId.toHexString())) subByUser.set(s.userId.toHexString(), s)
  const spendByUser = new Map(spend.map((s) => [String(s._id), s]))
  const readingsByUser = new Map(readings.map((r) => [String(r._id), r.count]))

  return users.map((u) => {
    const id = u._id.toHexString()
    return {
      id,
      email: u.email,
      displayName: u.displayName,
      preferredLanguage: u.preferredLanguage,
      ageVerified: u.ageVerified,
      isBlocked: u.isBlocked ?? false,
      emailVerified: Boolean(u.emailVerified),
      createdAt: u.createdAt,
      roles: u.roles,
      subscriptionType: userSubscriptionType(subByUser.get(id), classifyProduct),
      totalSpentCents: spendByUser.get(id)?.cents ?? 0,
      purchasesCount: spendByUser.get(id)?.count ?? 0,
      readingsCount: readingsByUser.get(id) ?? 0,
    }
  })
}
