/**
 * Removes demo data only: documents whose ObjectId carries the demo marker, plus anything
 * that belongs to a demo account (any user on the 4mytarot.test domain — including ones
 * created through the UI while testing) or a demo partner. Nothing else is touched.
 */
import type { Db, Document, ObjectId } from 'mongodb'
import { DEMO_EMAIL_RE, demoIdFilter } from './lib'

const or = (...filters: Document[]): Document => ({ $or: filters })

export async function resetDemoData(db: Db): Promise<Record<string, number>> {
  const demo = demoIdFilter()
  const userIds = (await db.collection('users').find(or(demo, { email: DEMO_EMAIL_RE }), { projection: { _id: 1 } }).toArray()).map((u) => u._id as ObjectId)
  const partnerIds = (
    await db
      .collection('partners')
      .find(or(demo, { email: DEMO_EMAIL_RE }, { userId: { $in: userIds } }), { projection: { _id: 1 } })
      .toArray()
  ).map((p) => p._id as ObjectId)
  const couponIds = (await db.collection('coupons').find(or(demo, { partnerId: { $in: partnerIds } }), { projection: { _id: 1 } }).toArray()).map((c) => c._id as ObjectId)
  const blogIds = (await db.collection('blogPosts').find(demo, { projection: { _id: 1 } }).toArray()).map((b) => b._id as ObjectId)

  const byUser = (field = 'userId') => or(demo, { [field]: { $in: userIds } })
  const plan: [string, Document][] = [
    ['subscriptions', byUser()],
    ['purchases', byUser()],
    ['couponRedemptions', or(demo, { userId: { $in: userIds } }, { couponId: { $in: couponIds } })],
    ['coupons', or(demo, { _id: { $in: couponIds } })],
    ['savedReadings', byUser()],
    ['readingSessions', byUser()],
    ['dailyCardDraws', byUser()],
    ['personalContent', byUser()],
    ['astroCharts', byUser()],
    ['compatibilityAnalyses', byUser()],
    ['blogPosts', demo],
    ['contentRevisions', or(demo, { docId: { $in: blogIds } })],
    ['partnerReferrals', or(demo, { partnerId: { $in: partnerIds } }, { customerUserId: { $in: userIds } })],
    ['commissions', or(demo, { partnerId: { $in: partnerIds } }, { customerUserId: { $in: userIds } })],
    ['commissionStatements', or(demo, { partnerId: { $in: partnerIds } })],
    ['partners', or(demo, { _id: { $in: partnerIds } })],
    ['emailLogs', or(demo, { userId: { $in: userIds } }, { recipient: DEMO_EMAIL_RE })],
    ['adminAudit', or(demo, { actorId: { $in: userIds } })],
    ['jobRuns', demo],
    ['sessions', { userId: { $in: userIds } }],
    ['authTokens', { userId: { $in: userIds } }],
    ['adminMfa', { _id: { $in: userIds } }],
    // Login / reset throttles keyed by a demo e-mail ("login:<email>").
    ['rateLimits', or({ _id: /@4mytarot\.test$/i }, ...(userIds.length ? [{ _id: new RegExp(userIds.map((id) => id.toHexString()).join('|')) }] : []))],
    ['users', or(demo, { _id: { $in: userIds } })],
  ]
  const removed: Record<string, number> = {}
  for (const [name, filter] of plan) {
    const res = await db.collection(name).deleteMany(filter)
    if (res.deletedCount) removed[name] = res.deletedCount
  }
  return removed
}
