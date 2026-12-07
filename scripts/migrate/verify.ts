/**
 * Checks a migration run (scripts/migrate/accounts.ts) against its v1 source — the
 * "rehearsal" item of docs/FEATURE-PARITY.md ("counts, money sums and 50 random records per
 * collection match"). Read-only on both sides.
 *
 *   SUPABASE_DB_URL=postgres://… MONGODB_URI=… [MONGODB_DB=4mytarot] npx tsx scripts/migrate/verify.ts [--sample=50]
 *
 * 1. Counts: every v1 table against its collection (by legacyId).
 * 2. Money: sums in integer cents (purchases, commissions gross + commission, statement totals,
 *    fixed coupon discounts).
 * 3. Samples: N random v1 rows per table — the document exists, the key fields match and every
 *    reference (user, partner, coupon, referral, statement) points at the document migrated
 *    from the same v1 row.
 * 4. Shape: every migrated document parses with its v2 Zod schema (src/db/schemas), so the
 *    app can read it.
 * Exit code 1 when anything differs; the report lists each difference.
 */
import { MongoClient, type Db, type Document } from 'mongodb'
import pg from 'pg'
import type { ZodType } from 'zod'
import { couponRedemptionSchema, couponSchema, purchaseSchema, subscriptionSchema } from '../../src/db/schemas/commerce'
import { mediaSchema } from '../../src/db/schemas/content'
import { commissionSchema, commissionStatementSchema, partnerReferralSchema, partnerSchema } from '../../src/db/schemas/partners'
import { astroChartSchema, compatibilityAnalysisSchema, personalContentSchema, readingSessionSchema, savedReadingSchema } from '../../src/db/schemas/readings'
import { EMAIL_TYPES, emailLogSchema } from '../../src/db/schemas/system'
import { userSchema } from '../../src/db/schemas/users'
import { isoWeekKey } from '../../src/features/personal/period'

type Row = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

pg.types.setTypeParser(1082, (v: string) => v)

const SAMPLE = Number(process.argv.find((a) => a.startsWith('--sample='))?.split('=')[1] ?? 50)
const cents = (v: unknown) => Math.round(Number(v ?? 0) * 100)
const PERSONAL_TABLES = [
  'daily_horoscopes',
  'weekly_horoscopes',
  'life_area_horoscopes',
  'daily_tarot_astro_fusion',
  'morning_impulses',
  'weekly_energy',
  'weekly_impulses',
  'monthly_messages',
  'monthly_outlook',
  'annual_readings',
]

/** Rows that belong to a migrated user (accounts.ts skips soft-deleted and e-mail-less accounts). */
const LIVE = 'user_id in (select id from auth.users where deleted_at is null and email is not null)'
const LIVE_CUSTOMER = LIVE.replace('user_id', 'customer_user_id')

const problems: string[] = []
const fail = (msg: string) => problems.push(msg)
const eq = (label: string, a: unknown, b: unknown) => {
  if (JSON.stringify(a) !== JSON.stringify(b)) fail(`${label}: v1 ${JSON.stringify(a)} ≠ v2 ${JSON.stringify(b)}`)
}

export interface VerifyResult {
  ok: boolean
  problems: string[]
  summary: Record<string, { v1: number; v2: number }>
}

export async function verify(pgUrl: string, mongoUri: string, mongoDb: string): Promise<VerifyResult> {
  problems.length = 0
  const pgc = new pg.Client({ connectionString: pgUrl })
  await pgc.connect()
  const q = async (sql: string, params: unknown[] = []) => (await pgc.query(sql, params)).rows as Row[]
  const mongo = await new MongoClient(mongoUri).connect()
  const db: Db = mongo.db(mongoDb)
  const summary: VerifyResult['summary'] = {}

  /** legacyId → document, per collection (loaded once). */
  const docs = new Map<string, Map<string, Document>>()
  const byId = new Map<string, Map<string, Document>>()
  const load = async (collection: string) => {
    if (docs.has(collection)) return docs.get(collection)!
    const list = await db
      .collection(collection)
      .find({ legacyId: { $exists: true } })
      .toArray()
    docs.set(collection, new Map(list.map((d) => [String(d.legacyId), d])))
    byId.set(collection, new Map(list.map((d) => [String(d._id), d])))
    return docs.get(collection)!
  }
  /** The v1 id a v2 reference points at (via the referenced document's legacyId). */
  const legacyOf = (collection: string, id: unknown) =>
    id ? (byId.get(collection)?.get(String(id))?.legacyId ?? `<missing ${collection} ${String(id)}>`) : null

  // ---- 1. Counts ------------------------------------------------------------------
  const counts: { label: string; v1: string; params?: unknown[]; collection: string; filter?: Document }[] = [
    { label: 'users', v1: `select count(*)::int n from auth.users where deleted_at is null and email is not null`, collection: 'users' },
    { label: 'subscriptions', v1: `select count(*)::int n from public.subscriptions where ${LIVE}`, collection: 'subscriptions' },
    { label: 'purchases', v1: `select count(*)::int n from public.purchases where ${LIVE}`, collection: 'purchases' },
    { label: 'coupons', v1: 'select count(*)::int n from public.coupons', collection: 'coupons' },
    { label: 'couponRedemptions', v1: 'select count(*)::int n from public.coupon_redemptions', collection: 'couponRedemptions' },
    { label: 'savedReadings', v1: `select count(*)::int n from public.saved_readings where ${LIVE}`, collection: 'savedReadings' },
    { label: 'readingSessions', v1: 'select count(*)::int n from public.reading_sessions', collection: 'readingSessions' },
    ...PERSONAL_TABLES.map((t) => ({
      label: `personalContent:${t}`,
      v1: `select count(*)::int n from public.${t} where ${LIVE}`,
      collection: 'personalContent',
      filter: { legacyId: { $regex: `^${t}:` } },
    })),
    { label: 'astroCharts', v1: `select count(*)::int n from public.astro_chart_analyses where ${LIVE}`, collection: 'astroCharts' },
    { label: 'compatibilityAnalyses', v1: `select count(*)::int n from public.compatibility_analyses where ${LIVE}`, collection: 'compatibilityAnalyses' },
    { label: 'partners', v1: 'select count(*)::int n from public.partners', collection: 'partners' },
    { label: 'partnerReferrals', v1: `select count(*)::int n from public.partner_referrals where ${LIVE_CUSTOMER}`, collection: 'partnerReferrals' },
    { label: 'commissions', v1: 'select count(*)::int n from public.commissions', collection: 'commissions' },
    { label: 'commissionStatements', v1: 'select count(*)::int n from public.commission_statements', collection: 'commissionStatements' },
    { label: 'emailLogs', v1: `select count(*)::int n from public.email_logs where email_type = any($1)`, params: [[...EMAIL_TYPES]], collection: 'emailLogs' },
  ]
  for (const c of counts) {
    const [{ n }] = await q(c.v1, c.params)
    const m = await db.collection(c.collection).countDocuments({ legacyId: { $exists: true }, ...c.filter })
    summary[c.label] = { v1: n, v2: m }
    if (n !== m) fail(`count ${c.label}: v1 ${n} ≠ v2 ${m}`)
  }

  // ---- 2. Money -------------------------------------------------------------------
  const sum = async (collection: string, field: string) =>
    ((
      await db
        .collection(collection)
        .aggregate([{ $match: { legacyId: { $exists: true } } }, { $group: { _id: null, s: { $sum: `$${field}` } } }])
        .toArray()
    )[0]?.s as number) ?? 0
  const [p] = await q(`select coalesce(sum(amount), 0)::bigint s from public.purchases where ${LIVE}`)
  eq('money purchases (cents)', Number(p.s), await sum('purchases', 'price.amount'))
  const commissionRows = await q('select gross_payment_amount, commission_amount from public.commissions')
  eq(
    'money commissions gross (cents)',
    commissionRows.reduce((s, r) => s + cents(r.gross_payment_amount), 0),
    await sum('commissions', 'grossPayment.amount'),
  )
  eq(
    'money commissions commission (cents)',
    commissionRows.reduce((s, r) => s + cents(r.commission_amount), 0),
    await sum('commissions', 'commission.amount'),
  )
  const statementRows = await q('select total_commission from public.commission_statements')
  eq(
    'money statements total (cents)',
    statementRows.reduce((s, r) => s + cents(r.total_commission), 0),
    await sum('commissionStatements', 'total.amount'),
  )
  const couponRows = await q('select discount_amount from public.coupons where discount_amount is not null')
  eq(
    'money coupon fixed discounts (cents)',
    couponRows.reduce((s, r) => s + cents(r.discount_amount), 0),
    await sum('coupons', 'discountAmount.amount'),
  )

  // ---- 3. Samples -------------------------------------------------------------------
  for (const c of ['users', 'partners', 'coupons', 'partnerReferrals', 'commissionStatements']) await load(c)
  const sample = (table: string, where = 'true') => q(`select * from ${table} where ${where} order by random() limit ${SAMPLE}`)
  const doc = async (collection: string, legacyId: string, label: string) => {
    const d = (await load(collection)).get(legacyId)
    if (!d) fail(`${label}: v1 row ${legacyId} has no ${collection} document`)
    return d
  }

  for (const u of await sample('auth.users', 'deleted_at is null and email is not null')) {
    const d = await doc('users', u.id, 'users')
    if (!d) continue
    eq(`users ${u.id} email`, String(u.email).toLowerCase(), d.email)
    eq(`users ${u.id} passwordHash`, u.encrypted_password || null, d.passwordHash)
    eq(
      `users ${u.id} emailVerified`,
      u.email_confirmed_at ? new Date(u.email_confirmed_at).toISOString() : null,
      d.emailVerified ? new Date(d.emailVerified).toISOString() : null,
    )
    const [prof] = await q('select * from public.profiles where id = $1', [u.id])
    if (prof) {
      eq(`users ${u.id} birth.date`, prof.birth_date ?? null, d.birth?.date ?? null)
      eq(`users ${u.id} preferredLanguage`, prof.preferred_language, d.preferredLanguage)
      eq(`users ${u.id} isBlocked`, Boolean(prof.is_blocked), d.isBlocked)
    }
    const roles = (await q(`select role::text r from public.user_roles where user_id = $1`, [u.id])).map((r) => r.r)
    for (const r of roles) if (!d.roles.includes(r)) fail(`users ${u.id}: role ${r} missing`)
  }
  for (const s of await sample('public.subscriptions', LIVE)) {
    const d = await doc('subscriptions', s.id, 'subscriptions')
    if (!d) continue
    eq(`subscriptions ${s.id} user`, s.user_id, legacyOf('users', d.userId))
    eq(`subscriptions ${s.id} stripeSubscriptionId`, s.stripe_subscription_id, d.stripeSubscriptionId)
    eq(`subscriptions ${s.id} status`, s.status, d.status)
  }
  for (const r of await sample('public.purchases', LIVE)) {
    const d = await doc('purchases', r.id, 'purchases')
    if (!d) continue
    eq(`purchases ${r.id} user`, r.user_id, legacyOf('users', d.userId))
    eq(`purchases ${r.id} amount`, Number(r.amount), d.price.amount)
    eq(`purchases ${r.id} currency`, String(r.currency).toLowerCase(), d.price.currency)
  }
  for (const r of await sample('public.coupons')) {
    const d = await doc('coupons', r.id, 'coupons')
    if (!d) continue
    eq(`coupons ${r.id} code`, String(r.code).toUpperCase(), d.code)
    eq(`coupons ${r.id} partner`, r.partner_id ?? null, legacyOf('partners', d.partnerId))
  }
  for (const r of await sample('public.saved_readings', LIVE)) {
    const d = await doc('savedReadings', r.id, 'savedReadings')
    if (!d) continue
    eq(`savedReadings ${r.id} user`, r.user_id, legacyOf('users', d.userId))
    eq(
      `savedReadings ${r.id} cards`,
      (r.cards as Row[]).map((c) => [Number(c.cardId), Boolean(c.isReversed)]),
      (d.cards as Row[]).map((c) => [c.cardId, c.reversed]),
    )
  }
  for (const t of PERSONAL_TABLES) {
    for (const r of await sample(`public.${t}`, LIVE)) {
      const d = await doc('personalContent', `${t}:${r.id}`, `personalContent:${t}`)
      if (!d) continue
      eq(`personalContent ${t} ${r.id} user`, r.user_id, legacyOf('users', d.userId))
      const expected = r.week_start
        ? isoWeekKey(new Date(`${r.week_start}T12:00:00Z`))
        : r.month_start
          ? String(r.month_start).slice(0, 7)
          : r.year
            ? String(r.year)
            : r.life_area
              ? `${r.date}:${r.life_area}`
              : r.date
      eq(`personalContent ${t} ${r.id} periodKey`, expected, d.periodKey)
    }
  }
  for (const r of await sample('public.astro_chart_analyses', LIVE)) {
    const d = await doc('astroCharts', r.id, 'astroCharts')
    if (!d) continue
    eq(`astroCharts ${r.id} user`, r.user_id, legacyOf('users', d.userId))
    eq(`astroCharts ${r.id} shareId`, r.share_id ?? null, d.shareId)
  }
  for (const r of await sample('public.compatibility_analyses', LIVE)) {
    const d = await doc('compatibilityAnalyses', r.id, 'compatibilityAnalyses')
    if (!d) continue
    eq(`compatibilityAnalyses ${r.id} person1.birthDate`, r.person1_birth_date, d.person1.birthDate)
    eq(
      `compatibilityAnalyses ${r.id} scores`,
      [r.western_score, r.moon_score, r.chinese_score, r.combined_score],
      [d.scores.western, d.scores.moon, d.scores.chinese, d.scores.combined],
    )
  }
  for (const r of await sample('public.partner_referrals', LIVE_CUSTOMER)) {
    const d = await doc('partnerReferrals', r.id, 'partnerReferrals')
    if (!d) continue
    eq(`partnerReferrals ${r.id} partner`, r.partner_id, legacyOf('partners', d.partnerId))
    eq(`partnerReferrals ${r.id} customer`, r.customer_user_id, legacyOf('users', d.customerUserId))
  }
  for (const r of await sample('public.commissions')) {
    const d = await doc('commissions', r.id, 'commissions')
    if (!d) continue
    eq(`commissions ${r.id} partner`, r.partner_id, legacyOf('partners', d.partnerId))
    // A referral of an unmigrated customer is skipped; the commission then has no referral.
    const [ref] = r.referral_id ? await q(`select id from public.partner_referrals where id = $1 and ${LIVE_CUSTOMER}`, [r.referral_id]) : []
    eq(`commissions ${r.id} referral`, ref?.id ?? null, legacyOf('partnerReferrals', d.referralId))
    eq(`commissions ${r.id} statement`, r.statement_id ?? null, legacyOf('commissionStatements', d.statementId))
    eq(`commissions ${r.id} commission (cents)`, cents(r.commission_amount), d.commission.amount)
    eq(`commissions ${r.id} status`, r.status === 'cancelled' ? 'reversed' : r.status, d.status)
  }
  const [seq] = await q('select last_value, is_called from public.commission_credit_note_seq')
  const counter = await db.collection<{ _id: string; value: number }>('counters').findOne({ _id: 'creditNote' })
  if ((counter?.value ?? 0) < (seq?.is_called ? Number(seq.last_value) : 0))
    fail(`counters.creditNote ${counter?.value} is below v1's sequence ${seq?.last_value}`)

  // ---- 4. Shape: every migrated document parses with its v2 schema ------------------
  const schemas: [string, ZodType][] = [
    ['users', userSchema],
    ['subscriptions', subscriptionSchema],
    ['purchases', purchaseSchema],
    ['coupons', couponSchema],
    ['couponRedemptions', couponRedemptionSchema],
    ['savedReadings', savedReadingSchema],
    ['readingSessions', readingSessionSchema],
    ['personalContent', personalContentSchema],
    ['astroCharts', astroChartSchema],
    ['compatibilityAnalyses', compatibilityAnalysisSchema],
    ['partners', partnerSchema],
    ['partnerReferrals', partnerReferralSchema],
    ['commissions', commissionSchema],
    ['commissionStatements', commissionStatementSchema],
    ['emailLogs', emailLogSchema],
    ['media', mediaSchema],
  ]
  for (const [collection, schema] of schemas) {
    const issues = new Map<string, { n: number; example: string }>()
    for await (const d of db.collection(collection).find({ legacyId: { $exists: true } })) {
      const r = schema.safeParse(d)
      if (r.success) continue
      for (const issue of r.error.issues) {
        const key = `${issue.path.join('.')}: ${issue.message}`
        const seen = issues.get(key)
        issues.set(key, { n: (seen?.n ?? 0) + 1, example: seen?.example ?? String(d.legacyId) })
      }
    }
    for (const [key, { n, example }] of issues) fail(`schema ${collection} ${key} (${n}×, e.g. ${example})`)
  }

  await pgc.end()
  await mongo.close()
  return { ok: problems.length === 0, problems: [...problems], summary }
}

async function cli() {
  const pgUrl = process.env.SUPABASE_DB_URL
  if (!pgUrl) throw new Error('SUPABASE_DB_URL is not set')
  const result = await verify(pgUrl, process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017', process.env.MONGODB_DB ?? '4mytarot')
  for (const [k, v] of Object.entries(result.summary)) console.log(`${k.padEnd(42)} v1 ${String(v.v1).padStart(7)}  v2 ${String(v.v2).padStart(7)}`)
  if (result.ok) console.log(`\nOK: counts, money sums, ${SAMPLE} samples per table and schemas match`)
  else {
    console.log(`\n${result.problems.length} difference(s):`)
    for (const p of result.problems) console.log(`  - ${p}`)
    process.exitCode = 1
  }
}

if (process.argv[1]?.replace(/\\/g, '/').endsWith('scripts/migrate/verify.ts')) {
  cli().catch((error) => {
    console.error(error)
    process.exit(1)
  })
}
