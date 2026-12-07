/**
 * Pure helpers of the admin user list (port of v1 hooks/useAdminStats useAdminUsers and
 * the KPI roll-up of AdminUsers.tsx). No server-only imports: unit-tested.
 */
/** Product id → tier (classifyProduct from @/server/entitlements; injected to stay pure). */
export type Classify = (productId: string | null | undefined) => string

export type UserSubscriptionType = 'trial' | 'monthly' | 'yearly'

/** v1 subscriptionTier(): manual grants carry a sentinel price id, Stripe rows a product id. */
export function subscriptionTier(
  sub: { stripeProductId?: string | null; stripePriceId?: string | null },
  classify: Classify,
): UserSubscriptionType | null {
  if (sub.stripePriceId === 'manual_grant_monthly') return 'monthly'
  if (sub.stripePriceId === 'manual_grant_yearly') return 'yearly'
  const tier = classify(sub.stripeProductId)
  return tier === 'trial' || tier === 'monthly' || tier === 'yearly' ? tier : null
}

/** v1: a row filed as "trial" is a trial; otherwise the product tier, defaulting to monthly. */
export function userSubscriptionType(
  sub: { subscriptionType?: string | null; stripeProductId?: string | null; stripePriceId?: string | null } | null | undefined,
  classify: Classify,
): UserSubscriptionType | null {
  if (!sub) return null
  if (sub.subscriptionType === 'trial') return 'trial'
  return subscriptionTier(sub, classify) ?? 'monthly'
}

export interface UserRow {
  id: string
  email: string
  displayName: string | null
  preferredLanguage: string
  ageVerified: boolean
  isBlocked: boolean
  emailVerified: boolean
  createdAt: Date
  roles: string[]
  subscriptionType: UserSubscriptionType | null
  /** Integer cents of completed purchases (v1 "Ausgaben", REVENUE_STATUS = completed). */
  totalSpentCents: number
  purchasesCount: number
  readingsCount: number
}

export interface UserStats {
  total: number
  subscribers: number
  blocked: number
  revenueCents: number
}

/** v1 KPI row (derived from the loaded list). */
export function userStats(rows: Pick<UserRow, 'subscriptionType' | 'isBlocked' | 'totalSpentCents'>[]): UserStats {
  return {
    total: rows.length,
    subscribers: rows.filter((r) => Boolean(r.subscriptionType)).length,
    blocked: rows.filter((r) => r.isBlocked).length,
    revenueCents: rows.reduce((sum, r) => sum + (r.totalSpentCents || 0), 0),
  }
}

/** v1 search: e-mail or display name, case-insensitive. */
export function userSearchText(row: Pick<UserRow, 'email' | 'displayName'>): string {
  return `${row.email ?? ''} ${row.displayName ?? ''}`
}

export type ManagedRole = 'admin' | 'partner'

/**
 * New role list after toggling `role`. "user" is the base role every account keeps
 * (users.roles must never be empty).
 */
export function nextRoles(current: readonly string[], role: ManagedRole, enabled: boolean): ('user' | 'admin' | 'partner')[] {
  const set = new Set(current.filter((r): r is 'user' | 'admin' | 'partner' => r === 'user' || r === 'admin' || r === 'partner'))
  if (enabled) set.add(role)
  else set.delete(role)
  set.add('user')
  const order = ['user', 'admin', 'partner'] as const
  return order.filter((r) => set.has(r))
}

/** Guards an admin's own account against lock-out (v2 rule). */
export function selfActionError(actorId: string, targetId: string, action: 'block' | 'delete' | 'removeAdmin'): string | null {
  if (actorId !== targetId) return null
  return action === 'block' ? 'cannot_block_self' : action === 'delete' ? 'cannot_delete_self' : 'cannot_demote_self'
}
