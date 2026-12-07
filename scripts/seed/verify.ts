/**
 * Checks the seeded demo data: demo documents per collection, every demo password against
 * the stored hash (the app's verifyPassword), the entitlements the app computes for each
 * role account, and — when a local server answers on --base (default http://localhost:4811)
 * — a real login through POST /api/auth/login/.
 *
 *   npm run seed:verify [-- --base=http://localhost:4811]
 */
import type { ObjectId } from 'mongodb'
import { getClient, getDb } from '../../src/db/connection'
import type { Subscription } from '../../src/db/schemas/commerce'
import type { User } from '../../src/db/schemas/users'
import { verifyPassword } from '../../src/server/auth/password'
import { classifyProduct, getEntitlements } from '../../src/server/entitlements'
import { DEMO_EMAIL_RE, DEMO_PASSWORD, demoIdFilter, isLocalMongoUri, loadEnvFiles } from './lib'

/**
 * Same rule as hasYearlySubscription() in src/features/personal/server.ts (annual reading
 * access). Copied rather than imported: that module pulls in the mailer and the AI client.
 */
async function hasYearlySubscription(userId: ObjectId): Promise<boolean> {
  const subs = await (await getDb())
    .collection<Subscription>('subscriptions')
    .find({ userId, status: 'active', $or: [{ currentPeriodEnd: null }, { currentPeriodEnd: { $gt: new Date() } }] })
    .toArray()
  return subs.some((s) => classifyProduct(s.stripeProductId) === 'yearly' || /yearly|year|annual/i.test(s.stripePriceId ?? '') || s.subscriptionType === 'yearly')
}

const COLLECTIONS = [
  'users',
  'subscriptions',
  'purchases',
  'coupons',
  'couponRedemptions',
  'savedReadings',
  'readingSessions',
  'personalContent',
  'astroCharts',
  'compatibilityAnalyses',
  'blogPosts',
  'partners',
  'partnerReferrals',
  'commissions',
  'commissionStatements',
  'emailLogs',
  'adminAudit',
  'jobRuns',
]

interface Expectation {
  email: string
  premium: boolean
  subscriptionType?: string | null
  premiumReadings?: number
  yearly?: boolean
  login: number
}

const EXPECT: Expectation[] = [
  { email: 'admin@4mytarot.test', premium: true, subscriptionType: 'yearly', yearly: true, login: 200 },
  { email: 'premium@4mytarot.test', premium: true, subscriptionType: 'yearly', yearly: true, login: 200 },
  { email: 'credits@4mytarot.test', premium: true, subscriptionType: null, premiumReadings: 3, yearly: false, login: 200 },
  { email: 'trial@4mytarot.test', premium: true, subscriptionType: 'trial', yearly: false, login: 200 },
  { email: 'free@4mytarot.test', premium: false, subscriptionType: null, login: 200 },
  { email: 'unverified@4mytarot.test', premium: false, login: 403 },
  { email: 'blocked@4mytarot.test', premium: false, login: 403 },
  { email: 'partner@4mytarot.test', premium: false, login: 200 },
]

async function main() {
  loadEnvFiles()
  const base = process.argv.find((a) => a.startsWith('--base='))?.slice(7) ?? 'http://localhost:4811'
  const uri = process.env.MONGODB_URI ?? ''
  if (!isLocalMongoUri(uri)) throw new Error('verify only runs against a local MongoDB')
  const db = await getDb()
  let failures = 0
  const check = (label: string, ok: boolean, detail?: unknown) => {
    if (!ok) failures++
    console.log(`${ok ? '✓' : '✗'} ${label}${!ok && detail !== undefined ? `  → ${JSON.stringify(detail)}` : ''}`)
  }

  console.log('Demo documents per collection:')
  for (const name of COLLECTIONS) {
    const n = await db.collection(name).countDocuments(demoIdFilter())
    const all = await db.collection(name).countDocuments()
    console.log(`  ${name.padEnd(22)} ${String(n).padStart(4)}  (collection total ${all})`)
  }
  for (const name of ['lexiconEntries', 'cardArticles', 'guides', 'pageContents', 'socialLinks', 'adTags', 'languageSettings']) {
    console.log(`  ${name.padEnd(22)} ${String(await db.collection(name).countDocuments()).padStart(4)}  (content import)`)
  }

  const users = await db.collection<User>('users').find({ email: DEMO_EMAIL_RE }).toArray()
  check(`${users.length} demo users found`, users.length >= 41, users.length)
  let passwordsOk = 0
  for (const u of users) if (u.passwordHash && u.passwordAlgo && (await verifyPassword(DEMO_PASSWORD, u.passwordHash, u.passwordAlgo))) passwordsOk++
  check(`demo password verifies for ${passwordsOk}/${users.length} accounts`, passwordsOk === users.length)
  check('admin has no 2FA enrolment', !(await db.collection('adminMfa').findOne({ _id: users.find((u) => u.email === 'admin@4mytarot.test')?._id })))

  for (const e of EXPECT) {
    const u = users.find((x) => x.email === e.email)
    if (!u) {
      check(`${e.email} exists`, false)
      continue
    }
    const ent = await getEntitlements(u._id)
    const yearly = await hasYearlySubscription(u._id)
    const okPremium = ent.premium === e.premium
    const okType = e.subscriptionType === undefined || ent.subscriptionType === e.subscriptionType
    const okCredits = e.premiumReadings === undefined || ent.premiumReadings === e.premiumReadings
    const okYearly = e.yearly === undefined || yearly === e.yearly
    check(`${e.email}: premium=${ent.premium} type=${ent.subscriptionType} credits=${ent.premiumReadings} yearly=${yearly}`, okPremium && okType && okCredits && okYearly, e)
  }

  // Real login through the running app, when there is one.
  let reachable = false
  try {
    const res = await fetch(`${base}/api/health/`, { signal: AbortSignal.timeout(2500) })
    reachable = res.status < 500
  } catch {
    reachable = false
  }
  if (reachable) {
    for (const e of EXPECT) {
      const res = await fetch(`${base}/api/auth/login/`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: base },
        body: JSON.stringify({ email: e.email, password: DEMO_PASSWORD }),
      })
      const body = (await res.json().catch(() => ({}))) as { error?: string }
      check(`POST ${base}/api/auth/login/ ${e.email} → ${res.status}${body.error ? ` ${body.error}` : ''}`, res.status === e.login, { expected: e.login })
    }
  } else {
    console.log(`(no server on ${base} — skipped the HTTP login check)`)
  }

  console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed')
  process.exitCode = failures ? 1 : 0
  await (await getClient()).close()
}

main().catch(async (error) => {
  console.error(error)
  process.exitCode = 1
  await (await getClient()).close().catch(() => undefined)
})
