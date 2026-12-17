import { z } from 'zod'
import { getDb } from '@/db/client'
import type { Subscription } from '@/db/schemas/commerce'
import { refreshLapsedSubscription } from '@/features/billing/refresh'
import { STORE_SOURCES } from '@/features/billing/sources'
import { deleteAccountData } from '@/features/member/account'
import { errorResponse, requireUser } from '@/server/auth/guards'
import { verifyPassword } from '@/server/auth/password'
import { destroySession, getSessionUser } from '@/server/auth/session'
import { publicUser } from '@/server/auth/users'
import { getEntitlements } from '@/server/entitlements'
import { assertSameOrigin, noStore, readJson } from '@/server/http'
import { rateLimit } from '@/server/rateLimit'

const DeleteBody = z.object({ password: z.string().max(200).optional() })

const NONE = { subscription: false, subscriptionType: null, singleReadings: 0, premiumReadings: 0, premium: false }

/** AccountState for src/features/session/client.ts. */
export async function GET() {
  const session = await getSessionUser()
  if (!session) return Response.json({ status: 'anonymous', user: null, entitlements: NONE }, { headers: noStore })
  let e = await getEntitlements(session.user._id)
  // Mirror says the paid period is over: ask Stripe before taking premium away (v1 parity).
  if (!e.subscription && (await refreshLapsedSubscription(session.user))) e = await getEntitlements(session.user._id)
  return Response.json(
    {
      status: 'authenticated',
      user: publicUser(session.user),
      entitlements: { subscription: e.subscription, subscriptionType: e.subscriptionType, singleReadings: e.singleReadings, premiumReadings: e.premiumReadings, premium: e.premium },
    },
    { headers: noStore },
  )
}

/**
 * DELETE { password? } → { ok: true, storeSubscription }. Account deletion (v1 delete-account): password
 * confirmation (not for accounts without a password), Stripe cancellation, all personal data removed, session cookie
 * (or the app's bearer session) ended. `storeSubscription` ('app_store' | 'play_store' | null) names a still-running
 * in-app subscription: only the subscriber can cancel it in the store, so the app points there.
 */
export async function DELETE(request: Request) {
  try {
    assertSameOrigin(request)
    const user = await requireUser()
    const { password } = DeleteBody.parse(await readJson(request))
    if (!(await rateLimit(`delete-account:${user._id.toHexString()}`, 5, 900))) {
      return Response.json({ error: 'rate_limited' }, { status: 429, headers: noStore })
    }
    // Accounts without a password (Google/Apple, passwordless v1) confirm in the dialog only;
    // everyone else confirms with the password (v1 delete-account).
    const valid = !user.passwordHash
      ? true
      : Boolean(password) && user.passwordAlgo
        ? await verifyPassword(password!, user.passwordHash, user.passwordAlgo)
        : false
    if (!valid) return Response.json({ error: 'invalid_password' }, { status: 400, headers: noStore })
    const store = await (await getDb())
      .collection<Subscription>('subscriptions')
      .findOne({ userId: user._id, status: { $in: ['active', 'trialing'] }, cancelAtPeriodEnd: false, source: { $in: [...STORE_SOURCES] } }, { projection: { source: 1 } })
    await deleteAccountData(user)
    await destroySession()
    return Response.json({ ok: true, storeSubscription: store?.source ?? null }, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
