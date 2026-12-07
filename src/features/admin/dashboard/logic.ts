/**
 * Pure dashboard helpers (port of v1 useAdminStats), unit-tested. Time boundaries use
 * Europe/Zurich like the rest of the site (v1 used the browser's local time).
 */
export const ZONE = 'Europe/Zurich'

const PRODUCT_TIERS: Record<string, 'trial' | 'monthly' | 'yearly'> = {
  prod_TrJI6aNInPah3K: 'trial',
  prod_TuUqGNTYDKHycq: 'trial',
  prod_TuUs7HW5h3N3b0: 'monthly',
  prod_TrJJERdRrfMold: 'monthly',
  prod_TpoPjszSuzhrmq: 'monthly',
  prod_TuUsYl2WFwoAlf: 'yearly',
  prod_TrJKNWJtubhSTs: 'yearly',
  prod_TpoPkdK4KpGgeB: 'yearly',
}

/** v1 subscriptionTier(): manual grants by their sentinel price id, else by product. */
export function subscriptionTier(sub: { stripeProductId?: string | null; stripePriceId?: string | null }) {
  if (sub.stripePriceId === 'manual_grant_monthly') return 'monthly'
  if (sub.stripePriceId === 'manual_grant_yearly') return 'yearly'
  return PRODUCT_TIERS[sub.stripeProductId ?? ''] ?? null
}

function zonedParts(date: Date, zone = ZONE) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value)
  return { y: get('year'), m: get('month'), d: get('day'), h: get('hour'), min: get('minute'), s: get('second') }
}

function offsetMs(date: Date, zone = ZONE) {
  const p = zonedParts(date, zone)
  return Date.UTC(p.y, p.m - 1, p.d, p.h, p.min, p.s) - Math.floor(date.getTime() / 1000) * 1000
}

/** The instant of local midnight on y-m-d in `zone`. */
export function zonedMidnight(y: number, m: number, d: number, zone = ZONE): Date {
  const guess = Date.UTC(y, m - 1, d)
  let t = guess - offsetMs(new Date(guess), zone)
  const second = offsetMs(new Date(t), zone)
  t = guess - second
  return new Date(t)
}

export function periodStarts(now: Date, zone = ZONE) {
  const p = zonedParts(now, zone)
  const back = p.y * 12 + (p.m - 1) - 11
  return {
    today: zonedMidnight(p.y, p.m, p.d, zone),
    month: zonedMidnight(p.y, p.m, 1, zone),
    year: zonedMidnight(p.y, 1, 1, zone),
    /** First day of the month 11 months back (12-month chart window). */
    twelveMonths: zonedMidnight(Math.floor(back / 12), (back % 12) + 1, 1, zone),
  }
}

/** The last 12 months as YYYY-MM keys with short de-CH labels ("Nov. 26"), oldest first. */
export function lastTwelveMonths(now: Date, zone = ZONE): { month: string; label: string }[] {
  const p = zonedParts(now, zone)
  const out: { month: string; label: string }[] = []
  for (let i = 11; i >= 0; i--) {
    const total = p.y * 12 + (p.m - 1) - i
    const y = Math.floor(total / 12)
    const m = (total % 12) + 1
    const label = new Intl.DateTimeFormat('de-CH', { month: 'short', year: '2-digit', timeZone: 'UTC' }).format(
      new Date(Date.UTC(y, m - 1, 15)),
    )
    out.push({ month: `${y}-${String(m).padStart(2, '0')}`, label })
  }
  return out
}

/** Fills the month buckets (cents) into the 12-month series (euros). */
export function revenueSeries(months: { month: string; label: string }[], byMonth: Record<string, number>) {
  return months.map(({ month, label }) => ({ month, label, revenue: (byMonth[month] ?? 0) / 100 }))
}

/** Month-over-month change in percent, undefined when the previous month is 0. */
export function revenueTrend(series: { revenue: number }[]): number | undefined {
  const last = series[series.length - 1]?.revenue ?? 0
  const prev = series[series.length - 2]?.revenue ?? 0
  return prev > 0 ? ((last - prev) / prev) * 100 : undefined
}

export function conversionRate(converted: number, activeTrials: number): { pool: number; rate: number } {
  const pool = converted + activeTrials
  return { pool, rate: pool > 0 ? Math.round((converted / pool) * 100) : 0 }
}

/** Row type of the "recent subscription changes" table (v1 trialHistory). */
export function subscriptionKind(sub: { subscriptionType: string; stripeSubscriptionId: string }): 'trial' | 'manual_grant' | 'regular' {
  if (sub.stripeSubscriptionId.startsWith('manual_grant_')) return 'manual_grant'
  return sub.subscriptionType === 'trial' ? 'trial' : 'regular'
}

export const euro = (value: number) =>
  `€${value.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
