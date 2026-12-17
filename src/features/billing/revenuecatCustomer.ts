/**
 * Account deletion: removes the account's customer at RevenueCat (REST API v1,
 * `DELETE /v1/subscribers/{app_user_id}`), so the purchase history kept there under our user
 * id goes as well. The app user id is the account's hex id (the app calls
 * Purchases.logIn(user.id)). Needs REVENUECAT_SECRET_API_KEY (a v1 secret key, `sk_…`);
 * unset = skipped. Best effort: never throws, never blocks the deletion. A store subscription
 * keeps renewing in the store regardless (the user cancels it there; DELETE /api/me says so).
 */
type Fetch = typeof fetch

export type RevenueCatDeletion = 'deleted' | 'not_found' | 'skipped' | 'failed'

export async function deleteRevenueCatCustomer(
  appUserId: string,
  fetchImpl: Fetch = fetch,
  secret: string | undefined = process.env.REVENUECAT_SECRET_API_KEY?.trim(),
): Promise<RevenueCatDeletion> {
  if (!secret) return 'skipped'
  try {
    const res = await fetchImpl(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(appUserId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${secret}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(10_000),
    })
    if (res.ok) return 'deleted'
    // A customer RevenueCat never saw (account never bought in the app).
    if (res.status === 404) return 'not_found'
    console.error(`[delete-account] RevenueCat customer deletion answered ${res.status} (continuing)`)
    return 'failed'
  } catch (error) {
    console.error('[delete-account] RevenueCat customer deletion failed (continuing)', error instanceof Error ? error.message : error)
    return 'failed'
  }
}
