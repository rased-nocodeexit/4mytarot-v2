'use server'

import { ObjectId } from 'mongodb'
import { z } from 'zod'
import { getDb } from '@/db/client'
import type { Subscription } from '@/db/schemas/commerce'
import type { Partner } from '@/db/schemas/partners'
import type { User } from '@/db/schemas/users'
import {
  cancelUserSubscription,
  getBillingSummary,
  grantManualSubscription,
  grantPremiumCredit,
  reconcileSubscriptions,
  revokeManualSubscription,
  syncSubscriptionFromStripe,
} from '@/features/billing/server'
import { StripeUnavailableError } from '@/features/billing/ports'
import { deleteRevenueCatCustomer } from '@/features/billing/revenuecatCustomer'
import { isStripeSubscription } from '@/features/billing/sources'
import { stripeClient } from '@/features/billing/stripe'
import { revokeAppleTokens } from '@/server/auth/appleTokens'
import { destroyAllSessions } from '@/server/auth/session'
import { AdminError, adminAction, zObjectId } from '../server/action'
import { nextRoles, selfActionError } from './users-logic'

/**
 * Port of v1 admin-user-actions (block / unblock / delete / cancel-subscription /
 * grant-premium / grant-subscription), the user_roles edits of AdminUsers.tsx and the
 * convert-trial-subscriptions trigger ("Mit Stripe abgleichen" / "Testlauf").
 * Billing operations reuse the payments workstream's helpers (@/features/billing/server).
 */

const users = async () => (await getDb()).collection<User>('users')

async function findUser(id: string): Promise<User> {
  const user = await (await users()).findOne({ _id: new ObjectId(id) })
  if (!user) throw new AdminError('not_found')
  return user
}

function stripeError(error: unknown): never {
  if (error instanceof StripeUnavailableError || (error instanceof Error && /STRIPE_SECRET_KEY/.test(error.message))) {
    throw new AdminError('stripe_unavailable')
  }
  throw error
}

export const setUserRole = adminAction(
  'users.setRole',
  z.object({ userId: zObjectId, role: z.enum(['admin', 'partner']), enabled: z.boolean() }),
  async ({ userId, role, enabled }, ctx) => {
    ctx.audit(`user:${userId}`)
    if (role === 'admin' && !enabled) {
      const err = selfActionError(ctx.user._id.toHexString(), userId, 'removeAdmin')
      if (err) throw new AdminError(err)
    }
    const user = await findUser(userId)
    const roles = nextRoles(user.roles, role, enabled)
    if (role === 'admin' && !enabled && user.roles.includes('admin')) {
      // Never leave the site without an administrator.
      const admins = await (await users()).countDocuments({ roles: 'admin', isBlocked: { $ne: true } })
      if (admins <= 1) throw new AdminError('last_admin')
    }
    await (await users()).updateOne({ _id: user._id }, { $set: { roles, updatedAt: new Date() } })
    // A removed admin must not keep an elevated session open.
    if (role === 'admin' && !enabled) await destroyAllSessions(user._id)
    return { roles }
  },
)

export const setUserBlocked = adminAction(
  'users.setBlocked',
  z.object({ userId: zObjectId, blocked: z.boolean() }),
  async ({ userId, blocked }, ctx) => {
    ctx.audit(`user:${userId}`)
    if (blocked) {
      const err = selfActionError(ctx.user._id.toHexString(), userId, 'block')
      if (err) throw new AdminError(err)
    }
    const user = await findUser(userId)
    await (await users()).updateOne({ _id: user._id }, { $set: { isBlocked: blocked, updatedAt: new Date() } })
    // v1 banned the account in GoTrue; here the flag is enforced at login and on every
    // session lookup, and blocking also signs the user out everywhere.
    if (blocked) await destroyAllSessions(user._id)
    return null
  },
)

/** Per-user collections removed with the account (v1 PER_USER_CONTENT_TABLES + the rest). */
const USER_OWNED = ['savedReadings', 'personalContent', 'astroCharts', 'compatibilityAnalyses', 'purchases', 'subscriptions', 'authTokens', 'sessions', 'pushDevices'] as const

export const deleteUser = adminAction('users.delete', z.object({ userId: zObjectId }), async ({ userId }, ctx) => {
  ctx.audit(`user:${userId}`)
  const err = selfActionError(ctx.user._id.toHexString(), userId, 'delete')
  if (err) throw new AdminError(err)
  const user = await findUser(userId)
  const db = await getDb()
  if (user.roles.includes('admin') && (await db.collection<User>('users').countDocuments({ roles: 'admin', isBlocked: { $ne: true } })) <= 1) {
    throw new AdminError('last_admin')
  }

  // v1: cancel the active Stripe subscription first (best effort). Admin grants and app-store
  // rows are not in Stripe (store subscriptions are cancelled by the subscriber in the store).
  const sub = await db
    .collection<Subscription>('subscriptions')
    .findOne({ userId: user._id, status: { $in: ['active', 'trialing'] } }, { projection: { stripeSubscriptionId: 1, source: 1 } })
  const stripe = stripeClient()
  if (sub && isStripeSubscription(sub) && stripe) {
    try {
      await stripe.subscriptions.cancel(sub.stripeSubscriptionId)
    } catch (error) {
      console.warn('[admin:users.delete] could not cancel Stripe subscription', String(error))
    }
  }

  // Best effort, never throw: Sign in with Apple tokens revoked, RevenueCat customer deleted.
  await Promise.all([revokeAppleTokens(user._id), deleteRevenueCatCustomer(user._id.toHexString())])
  for (const name of USER_OWNED) await db.collection(name).deleteMany({ userId: user._id })
  await db.collection('readingSessions').updateMany({ userId: user._id }, { $set: { userId: null } })
  await db.collection('adminMfa').deleteOne({ _id: user._id })
  // The partner application stays (commissions, credit notes); only the account link goes.
  await db.collection<Partner>('partners').updateMany({ userId: user._id }, { $set: { userId: null, updatedAt: new Date() } })
  await db.collection<User>('users').deleteOne({ _id: user._id })
  ctx.audit(`user:${userId}`, { email: user.email })
  return null
})

export const cancelSubscription = adminAction('users.cancelSubscription', z.object({ userId: zObjectId }), async ({ userId }, ctx) => {
  ctx.audit(`user:${userId}`)
  const user = await findUser(userId)
  let ok: boolean
  try {
    ok = await cancelUserSubscription(user._id)
  } catch (error) {
    stripeError(error)
  }
  if (!ok) throw new AdminError('no_active_subscription')
  return null
})

export const grantPremium = adminAction('users.grantPremium', z.object({ userId: zObjectId }), async ({ userId }, ctx) => {
  ctx.audit(`user:${userId}`)
  const user = await findUser(userId)
  await grantPremiumCredit(user._id, 'premium')
  return null
})

export const grantSubscription = adminAction(
  'users.grantSubscription',
  z.object({ userId: zObjectId, tier: z.enum(['monthly', 'yearly']) }),
  async ({ userId, tier }, ctx) => {
    ctx.audit(`user:${userId}`)
    const user = await findUser(userId)
    try {
      await grantManualSubscription(user._id, tier)
    } catch (error) {
      stripeError(error)
    }
    return { tier }
  },
)

export const revokeManualGrant = adminAction(
  'users.revokeManualGrant',
  z.object({ userId: zObjectId, subscriptionId: zObjectId }),
  async ({ userId, subscriptionId }, ctx) => {
    ctx.audit(`user:${userId}`, { subscriptionId })
    const sub = await (await getDb())
      .collection<Subscription>('subscriptions')
      .findOne({ _id: new ObjectId(subscriptionId), userId: new ObjectId(userId) }, { projection: { _id: 1 } })
    if (!sub) throw new AdminError('not_found')
    if (!(await revokeManualSubscription(sub._id))) throw new AdminError('not_manual_grant')
    return null
  },
)

export const syncUserWithStripe = adminAction('users.syncStripe', z.object({ userId: zObjectId }), async ({ userId }, ctx) => {
  ctx.audit(`user:${userId}`)
  try {
    const status = await syncSubscriptionFromStripe(new ObjectId(userId))
    if (!status) throw new AdminError('not_found')
    return { hasSubscription: status.hasSubscription, subscriptionTier: status.subscriptionTier, subscriptionStatus: status.subscriptionStatus }
  } catch (error) {
    if (error instanceof AdminError) throw error
    stripeError(error)
  }
})

/** v1 convert-trial-subscriptions, run by the admin (dry run = nothing written). */
export const runStripeSync = adminAction('users.stripeSync', z.object({ dryRun: z.boolean() }), async ({ dryRun }, ctx) => {
  ctx.audit('subscriptions:*', { dryRun })
  try {
    const result = await reconcileSubscriptions({ dryRun })
    return {
      dryRun: result.dryRun,
      total: result.total,
      converted: result.converted,
      invoicesRecorded: result.invoicesRecorded,
      revenueRecoveredEur: result.revenueRecoveredEur,
      emailsSent: result.emailsSent,
      errors: result.errors,
    }
  } catch (error) {
    stripeError(error)
  }
})

export interface UserDetails {
  entitlements: { subscription: boolean; subscriptionType: string | null; manualGrant: boolean; singleReadings: number; premium: boolean }
  subscriptions: {
    id: string
    stripeSubscriptionId: string
    tier: string
    subscriptionType: string
    status: string
    manualGrant: boolean
    currentPeriodEnd: string | null
    cancelAtPeriodEnd: boolean
    createdAt: string
  }[]
  payments: { id: string; amount: number; currency: string; status: string; tier: string; usedAt: string | null; createdAt: string; manual: boolean }[]
  unusedCredits: number
  totalSpentCents: number
  readingsCount: number
  lastSignInAt: string | null
  partner: { id: string; status: string; discountCode: string | null } | null
}

/** Read-only detail view: billing summary (payments workstream), readings, partner link. */
export const getUserDetails = adminAction(
  'users.details',
  z.object({ userId: zObjectId }),
  async ({ userId }): Promise<UserDetails> => {
    const user = await findUser(userId)
    const db = await getDb()
    const [summary, readingsCount, lastSession, partner] = await Promise.all([
      getBillingSummary(user._id),
      db.collection('savedReadings').countDocuments({ userId: user._id }),
      db.collection<{ userId: ObjectId; createdAt: Date }>('sessions').findOne({ userId: user._id }, { sort: { createdAt: -1 }, projection: { createdAt: 1 } }),
      db.collection<Partner>('partners').findOne({ $or: [{ userId: user._id }, { email: user.email }] }, { projection: { status: 1, discountCode: 1 } }),
    ])
    return {
      entitlements: summary.entitlements,
      subscriptions: summary.subscriptions.map((s) => ({
        id: s.id,
        stripeSubscriptionId: s.stripeSubscriptionId,
        tier: s.tier,
        subscriptionType: s.subscriptionType,
        status: s.status,
        manualGrant: s.manualGrant,
        currentPeriodEnd: s.currentPeriodEnd,
        cancelAtPeriodEnd: s.cancelAtPeriodEnd,
        createdAt: s.createdAt,
      })),
      payments: summary.payments.map((p) => ({
        id: p.id,
        amount: p.amount,
        currency: p.currency,
        status: p.status,
        tier: p.tier,
        usedAt: p.usedAt,
        createdAt: p.createdAt,
        manual: !p.stripeCheckoutSessionId && p.amount === 0,
      })),
      unusedCredits: summary.unusedCredits.length,
      totalSpentCents: summary.totalSpentCents,
      readingsCount,
      lastSignInAt: lastSession?.createdAt.toISOString() ?? null,
      partner: partner ? { id: partner._id.toHexString(), status: partner.status, discountCode: partner.discountCode } : null,
    }
  },
  { audit: false },
)
