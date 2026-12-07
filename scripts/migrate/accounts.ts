/**
 * Cutover migration of everything private from v1 (self-hosted Supabase Postgres) into
 * MongoDB: users (+ bcrypt hashes, so nobody has to reset a password), roles, profiles,
 * subscriptions, purchases, coupons, redemptions, saved readings, reading sessions, the 12
 * personal AI tables, astro charts, compatibility analyses, partners, referrals,
 * commissions, statements, email logs, language settings and storage files.
 *
 *   SUPABASE_DB_URL=postgres://… MONGODB_URI=… npx tsx --conditions=react-server scripts/migrate/accounts.ts [--dry-run]
 *   (storage files additionally need SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY)
 *
 * Idempotent: every document is upserted by legacyId (the v1 UUID), so it can run for a
 * rehearsal and again for the final delta on cutover day. Money becomes integer cents.
 */
import { MongoClient, ObjectId, type AnyBulkWriteOperation, type Db, type Document } from 'mongodb'
import pg from 'pg'
import { ensureIndexes } from '../../src/db/collections'
import { EMAIL_TYPES } from '../../src/db/schemas/system'
import { subscriptionTypeFor } from '../../src/features/billing/catalog'
import { classifyProduct } from '../../src/server/entitlements'
import { isoWeekKey } from '../../src/features/personal/period'
import { WESTERN_SIGN_NAMES } from '../../src/routes/astro'

type Row = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

// Postgres `date` columns (birth dates, horoscope days, week/month starts) stay 'YYYY-MM-DD'
// strings. node-postgres would turn them into local-midnight Date objects, and String(Date)
// is "Mon Dec 01 2026 …", not a calendar day. Found in the rehearsal (./rehearsal).
pg.types.setTypeParser(1082, (v: string) => v)

const DRY = process.argv.includes('--dry-run')
const LOCALES = new Set(['de', 'en', 'es', 'it', 'fr', 'tr'])
const SIGNS = new Set(['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'])

const cents = (v: unknown) => Math.round(Number(v ?? 0) * 100)
const date = (v: unknown) => (v instanceof Date ? v : v ? new Date(String(v)) : null)
/** v2 keys weekly content by ISO week (2026-W48, src/features/personal/period.ts); v1 stored the Monday. */
const weekKey = (weekStart: unknown) => isoWeekKey(new Date(`${String(weekStart).slice(0, 10)}T12:00:00Z`))
/** Translated sign names of all six languages → key ("Widder", "Bélier", "Koç" → aries). */
const SIGN_BY_NAME = new Map(
  Object.values(WESTERN_SIGN_NAMES).flatMap((names) => Object.entries(names).map(([key, name]) => [name.toLowerCase(), key] as const)),
)
/** A v1 sign value → v2 key. v1 mostly stored keys, but some paths kept "zodiac.aries" or a name. */
const sign = (v: unknown) => {
  const s = String(v ?? '')
    .trim()
    .toLowerCase()
    .replace(/^zodiac\./, '')
  return SIGNS.has(s) ? s : (SIGN_BY_NAME.get(s) ?? null)
}
const lang = (v: unknown) => (LOCALES.has(String(v)) ? String(v) : 'de')

/** legacy UUID → ObjectId, stable across runs (looked up from what is already in Mongo). */
class IdMap {
  private maps = new Map<string, Map<string, ObjectId>>()
  async load(db: Db, collection: string) {
    const map = new Map<string, ObjectId>()
    for (const d of await db.collection(collection).find({ legacyId: { $exists: true } }, { projection: { legacyId: 1 } }).toArray()) {
      map.set(String(d.legacyId), d._id as ObjectId)
    }
    this.maps.set(collection, map)
  }
  get(collection: string, legacyId: unknown): ObjectId {
    const map = this.maps.get(collection) ?? new Map<string, ObjectId>()
    this.maps.set(collection, map)
    const key = String(legacyId)
    let id = map.get(key)
    if (!id) {
      id = new ObjectId()
      map.set(key, id)
    }
    return id
  }
  maybe(collection: string, legacyId: unknown): ObjectId | null {
    return legacyId ? this.get(collection, legacyId) : null
  }
}

async function upsertAll(db: Db, collection: string, docs: Document[]) {
  if (DRY || docs.length === 0) return console.log(`${collection}: ${docs.length}${DRY ? ' (dry run)' : ''}`)
  const ops: AnyBulkWriteOperation[] = docs.map((doc) => {
    const { _id, createdAt, ...rest } = doc
    return { updateOne: { filter: { legacyId: doc.legacyId }, update: { $set: rest, $setOnInsert: { _id, createdAt } }, upsert: true } }
  })
  for (let i = 0; i < ops.length; i += 1000) await db.collection(collection).bulkWrite(ops.slice(i, i + 1000), { ordered: false })
  console.log(`${collection}: ${docs.length}`)
}

async function main() {
  const pgUrl = process.env.SUPABASE_DB_URL
  if (!pgUrl) throw new Error('SUPABASE_DB_URL is not set (postgres connection string of the self-hosted Supabase)')
  const pgc = new pg.Client({ connectionString: pgUrl })
  await pgc.connect()
  const q = async (sql: string) => (await pgc.query(sql)).rows as Row[]

  const mongo = await new MongoClient(process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017').connect()
  const db = mongo.db(process.env.MONGODB_DB ?? '4mytarot')
  if (!DRY) await ensureIndexes(db)
  const ids = new IdMap()
  for (const c of ['users', 'coupons', 'partners', 'partnerReferrals', 'commissionStatements']) await ids.load(db, c)

  // ---- Users ----------------------------------------------------------------
  const authUsers = await q(`select id, email, encrypted_password, email_confirmed_at, created_at, updated_at from auth.users where deleted_at is null`)
  // v2 stores e-mails lower-case under a unique index: two v1 accounts that differ only in case
  // must be merged by hand first, or the run would stop half-way.
  const byEmail = new Map<string, string[]>()
  for (const u of authUsers.filter((x) => x.email)) {
    const key = String(u.email).toLowerCase()
    byEmail.set(key, [...(byEmail.get(key) ?? []), String(u.id)])
  }
  const clashes = [...byEmail].filter(([, list]) => list.length > 1)
  if (clashes.length) {
    throw new Error(`e-mail addresses that differ only in case (merge these v1 accounts first):\n${clashes.map(([e, list]) => `  ${e}: ${list.join(', ')}`).join('\n')}`)
  }
  const profiles = new Map((await q('select * from public.profiles')).map((p) => [p.id, p]))
  const roles = new Map<string, string[]>()
  for (const r of await q('select user_id, role::text as role from public.user_roles')) roles.set(r.user_id, [...(roles.get(r.user_id) ?? []), r.role])
  await upsertAll(
    db,
    'users',
    authUsers
      .filter((u) => u.email)
      .map((u) => {
        const p = profiles.get(u.id) ?? {}
        const userRoles = new Set(['user', ...(roles.get(u.id) ?? [])].filter((r) => r === 'user' || r === 'admin' || r === 'partner'))
        return {
          _id: ids.get('users', u.id),
          legacyId: u.id,
          email: String(u.email).toLowerCase(),
          emailVerified: date(u.email_confirmed_at),
          passwordHash: u.encrypted_password || null,
          passwordAlgo: u.encrypted_password ? 'bcrypt' : null,
          roles: [...userRoles],
          isBlocked: Boolean(p.is_blocked),
          displayName: p.display_name ?? null,
          preferredLanguage: lang(p.preferred_language),
          ageVerified: Boolean(p.age_verified),
          birth: { date: p.birth_date ? String(p.birth_date).slice(0, 10) : null, time: p.birth_time ? String(p.birth_time).slice(0, 5) : null, place: p.birth_place ?? null },
          signOverrides: { sun: sign(p.sun_sign_manual), moon: sign(p.moon_sign_manual), rising: sign(p.rising_sign_manual) },
          emailOptIns: {
            weeklyImpulse: Boolean(p.email_weekly_impulse),
            monthlyMessage: Boolean(p.email_monthly_message),
            lunarEvents: Boolean(p.email_lunar_events),
            annualReading: Boolean(p.email_annual_reading),
          },
          weeklyImpulseTheme: p.weekly_impulse_theme ?? null,
          stripeCustomerId: p.stripe_customer_id ?? null,
          createdAt: date(u.created_at) ?? new Date(),
          updatedAt: date(p.updated_at ?? u.updated_at) ?? new Date(),
        }
      }),
  )
  const userId = (id: unknown) => ids.get('users', id)
  // Only users that are migrated own data: rows of a soft-deleted (or e-mail-less) v1 account are
  // skipped, and optional references to one become null (found in the rehearsal: orphans).
  const live = new Set(authUsers.filter((u) => u.email).map((u) => String(u.id)))
  const liveUser = (id: unknown) => (id && live.has(String(id)) ? userId(id) : null)
  const owned = (table: string, rows: Row[], key = 'user_id') => {
    const kept = rows.filter((r) => live.has(String(r[key])))
    if (kept.length < rows.length) console.log(`  ${table}: ${rows.length - kept.length} row(s) of unmigrated users skipped`)
    return kept
  }

  // ---- Commerce -------------------------------------------------------------
  await upsertAll(db, 'subscriptions', owned('subscriptions', await q('select * from public.subscriptions')).map((s) => ({
    _id: new ObjectId(), legacyId: s.id, userId: userId(s.user_id),
    stripeSubscriptionId: s.stripe_subscription_id, stripeCustomerId: s.stripe_customer_id, stripePriceId: s.stripe_price_id, stripeProductId: s.stripe_product_id,
    // v1 wrote 'regular' | 'trial'; v2 keeps trial | monthly | yearly (as its reconciler does).
    subscriptionType: s.subscription_type === 'trial' ? 'trial' : subscriptionTypeFor(s.status, classifyProduct(s.stripe_product_id)), status: s.status, currentPeriodStart: date(s.current_period_start), currentPeriodEnd: date(s.current_period_end),
    cancelAtPeriodEnd: Boolean(s.cancel_at_period_end), createdAt: date(s.created_at), updatedAt: date(s.updated_at),
  })))
  await upsertAll(db, 'purchases', owned('purchases', await q('select * from public.purchases')).map((p) => ({
    _id: new ObjectId(), legacyId: p.id, userId: userId(p.user_id),
    price: { amount: Number(p.amount) || 0, currency: String(p.currency || 'eur').toLowerCase() }, // already cents (Stripe amount_total)
    status: p.status, stripeCheckoutSessionId: p.stripe_checkout_session_id ?? null, stripePaymentIntentId: p.stripe_payment_intent_id ?? null,
    stripePriceId: p.stripe_price_id, stripeProductId: p.stripe_product_id, usedAt: date(p.used_at), createdAt: date(p.created_at), updatedAt: date(p.updated_at ?? p.created_at),
  })))
  await upsertAll(db, 'partners', (await q('select * from public.partners')).map((p) => ({
    _id: ids.get('partners', p.id), legacyId: p.id, userId: liveUser(p.user_id), status: p.status,
    firstName: p.first_name, lastName: p.last_name, company: p.company ?? null, email: String(p.email).toLowerCase(), address: p.address, country: p.country,
    socialMediaLink: p.social_media_link ?? null, iban: p.iban ?? null, paypalEmail: p.paypal_email ?? null, trackingSlug: p.tracking_slug ?? null,
    discountCode: p.discount_code ?? null, couponId: ids.maybe('coupons', p.coupon_id), adminNotes: p.admin_notes ?? null,
    // v1 had no partner language column; partner e-mails fall back to German until the partner sets one.
    preferredLanguage: p.preferred_language ?? null,
    termsAcceptedAt: date(p.terms_accepted_at), taxConfirmationAt: date(p.tax_confirmation_at), approvedAt: date(p.approved_at), rejectedAt: date(p.rejected_at), pausedAt: date(p.paused_at),
    createdAt: date(p.created_at), updatedAt: date(p.updated_at),
  })))
  await upsertAll(db, 'coupons', (await q('select * from public.coupons')).map((c) => ({
    _id: ids.get('coupons', c.id), legacyId: c.id, code: String(c.code).toUpperCase(),
    discountPercent: c.discount_percent ?? null, discountAmount: c.discount_amount != null ? { amount: cents(c.discount_amount), currency: 'eur' } : null,
    maxUses: c.max_uses ?? null, currentUses: c.current_uses ?? 0, validFrom: date(c.valid_from), validUntil: date(c.valid_until), isActive: Boolean(c.is_active),
    partnerId: ids.maybe('partners', c.partner_id), createdBy: liveUser(c.created_by), createdAt: date(c.created_at), updatedAt: date(c.updated_at ?? c.created_at),
  })))
  await upsertAll(db, 'couponRedemptions', (await q('select * from public.coupon_redemptions')).map((r) => ({
    _id: new ObjectId(), legacyId: `${r.coupon_id}:${r.stripe_checkout_session_id}`, couponId: ids.get('coupons', r.coupon_id), userId: null,
    stripeCheckoutSessionId: r.stripe_checkout_session_id, createdAt: date(r.created_at),
  })))

  // ---- Readings ---------------------------------------------------------------
  await upsertAll(db, 'savedReadings', owned('saved_readings', await q('select * from public.saved_readings')).map((r) => ({
    _id: new ObjectId(), legacyId: r.id, userId: userId(r.user_id), topic: r.topic, subtopic: r.subtopic ?? null, question: r.question ?? null,
    layout: 'legacy', cards: (Array.isArray(r.cards) ? r.cards : []).map((c: Row) => ({ cardId: Number(c.cardId), reversed: Boolean(c.isReversed), position: String(c.position ?? '') })),
    sunSign: sign(r.zodiac_sign), moonSign: sign(r.moon_sign), createdAt: date(r.created_at),
  })))
  await upsertAll(db, 'readingSessions', (await q('select * from public.reading_sessions')).map((r) => ({
    _id: new ObjectId(), legacyId: r.id, userId: liveUser(r.user_id), topic: r.topic, subtopic: r.subtopic ?? null, layout: r.layout_type,
    cardCount: r.card_count, isPremium: Boolean(r.is_premium), createdAt: date(r.created_at),
  })))

  // ---- Personal AI content (12 tables → personalContent) ----------------------
  const personal: { table: string; type: string; period: (r: Row) => string }[] = [
    { table: 'daily_horoscopes', type: 'dailyHoroscope', period: (r) => String(r.date).slice(0, 10) },
    { table: 'weekly_horoscopes', type: 'weeklyHoroscope', period: (r) => weekKey(r.week_start) },
    { table: 'life_area_horoscopes', type: 'lifeAreaHoroscope', period: (r) => `${String(r.date).slice(0, 10)}:${r.life_area}` },
    { table: 'daily_tarot_astro_fusion', type: 'dailyTarotAstroFusion', period: (r) => String(r.date).slice(0, 10) },
    { table: 'morning_impulses', type: 'morningImpulse', period: (r) => String(r.date).slice(0, 10) },
    { table: 'weekly_energy', type: 'weeklyEnergy', period: (r) => weekKey(r.week_start) },
    { table: 'weekly_impulses', type: 'weeklyImpulse', period: (r) => weekKey(r.week_start) },
    { table: 'monthly_messages', type: 'monthlyMessage', period: (r) => String(r.month_start).slice(0, 7) },
    { table: 'monthly_outlook', type: 'monthlyOutlook', period: (r) => String(r.month_start).slice(0, 7) },
    { table: 'annual_readings', type: 'annualReading', period: (r) => String(r.year) },
  ]
  const META = new Set(['id', 'user_id', 'created_at', 'updated_at', 'sun_sign', 'moon_sign', 'language'])
  for (const p of personal) {
    const rows = owned(p.table, await q(`select * from public.${p.table}`))
    await upsertAll(db, 'personalContent', rows.map((r) => ({
      _id: new ObjectId(), legacyId: `${p.table}:${r.id}`, userId: userId(r.user_id), type: p.type, periodKey: p.period(r), lang: lang(r.language),
      sunSign: sign(r.sun_sign), moonSign: sign(r.moon_sign), data: Object.fromEntries(Object.entries(r).filter(([k]) => !META.has(k))),
      seenAt: date(r.created_at), model: null, createdAt: date(r.created_at), updatedAt: date(r.updated_at ?? r.created_at),
    })))
  }
  await upsertAll(db, 'astroCharts', owned('astro_chart_analyses', await q('select * from public.astro_chart_analyses')).map((a) => ({
    _id: new ObjectId(), legacyId: a.id, userId: userId(a.user_id), shareId: a.share_id ?? null, lang: lang(a.language),
    sunSign: sign(a.sun_sign) ?? 'aries', moonSign: sign(a.moon_sign) ?? 'aries', risingSign: sign(a.rising_sign),
    personalityAnalysis: a.personality_analysis ?? null, relationshipInsights: a.relationship_insights ?? null, careerGuidance: a.career_guidance ?? null,
    strengths: Array.isArray(a.strengths) ? a.strengths : [], weaknesses: Array.isArray(a.weaknesses) ? a.weaknesses : [],
    createdAt: date(a.created_at), updatedAt: date(a.updated_at),
  })))
  await upsertAll(db, 'compatibilityAnalyses', owned('compatibility_analyses', await q('select * from public.compatibility_analyses')).map((c) => ({
    _id: new ObjectId(), legacyId: c.id, userId: userId(c.user_id), shareId: c.share_id ?? null,
    person1: { name: c.person1_name ?? null, birthDate: String(c.person1_birth_date).slice(0, 10), birthTime: c.person1_birth_time ?? null, sunSign: sign(c.person1_sun_sign) ?? 'aries', moonSign: sign(c.person1_moon_sign), chineseSign: c.person1_chinese_sign },
    person2: { name: c.person2_name ?? null, birthDate: String(c.person2_birth_date).slice(0, 10), birthTime: c.person2_birth_time ?? null, sunSign: sign(c.person2_sun_sign) ?? 'aries', moonSign: sign(c.person2_moon_sign), chineseSign: c.person2_chinese_sign },
    scores: { western: c.western_score, moon: c.moon_score ?? null, chinese: c.chinese_score, combined: c.combined_score },
    analysis: c.analysis_data ?? null, createdAt: date(c.created_at),
  })))

  // ---- Partner programme ------------------------------------------------------
  const referrals = owned('partner_referrals', await q('select * from public.partner_referrals'), 'customer_user_id')
  const migratedReferrals = new Set(referrals.map((r) => String(r.id)))
  await upsertAll(db, 'partnerReferrals', referrals.map((r) => ({
    _id: ids.get('partnerReferrals', r.id), legacyId: r.id, partnerId: ids.get('partners', r.partner_id), customerUserId: userId(r.customer_user_id),
    customerEmail: r.customer_email ?? null, couponId: ids.maybe('coupons', r.coupon_id), discountCode: r.discount_code ?? null, createdAt: date(r.created_at),
  })))
  await upsertAll(db, 'commissionStatements', (await q('select * from public.commission_statements')).map((s) => ({
    _id: ids.get('commissionStatements', s.id), legacyId: s.id, partnerId: ids.get('partners', s.partner_id), period: s.period, creditNoteNumber: s.credit_note_number,
    conversionCount: s.conversion_count, total: { amount: cents(s.total_commission), currency: 'eur' }, status: s.status,
    pdfStorageKey: s.pdf_path ?? null, payoutDate: date(s.payout_date), paymentReference: s.payment_reference ?? null, createdAt: date(s.created_at), updatedAt: date(s.updated_at),
  })))
  await upsertAll(db, 'commissions', (await q('select * from public.commissions')).map((c) => ({
    _id: new ObjectId(), legacyId: c.id, partnerId: ids.get('partners', c.partner_id), referralId: c.referral_id && migratedReferrals.has(String(c.referral_id)) ? ids.get('partnerReferrals', c.referral_id) : null,
    customerUserId: liveUser(c.customer_user_id), customerEmail: c.customer_email ?? null, type: c.type,
    // v1 "cancelled" is "reversed" in the v2 enum.
    status: c.status === 'cancelled' ? 'reversed' : c.status,
    grossPayment: { amount: cents(c.gross_payment_amount), currency: String(c.currency || 'eur').toLowerCase() },
    commission: { amount: cents(c.commission_amount), currency: String(c.currency || 'eur').toLowerCase() },
    paymentDate: date(c.payment_date), releaseDate: date(c.release_date), statementId: ids.maybe('commissionStatements', c.statement_id),
    stripe: { chargeId: c.stripe_charge_id ?? null, invoiceId: c.stripe_invoice_id ?? null, paymentIntentId: c.stripe_payment_intent_id ?? null, reference: c.stripe_reference ?? null },
    createdAt: date(c.created_at), updatedAt: date(c.updated_at),
  })))

  // Credit-note numbers continue v1's sequence (KG-YYYY-NNNNNN): seed the counter with its last value.
  const [seq] = await q('select last_value, is_called from public.commission_credit_note_seq')
  const lastCreditNote = seq?.is_called ? Number(seq.last_value) : 0
  if (!DRY) await db.collection<{ _id: string; value: number }>('counters').updateOne({ _id: 'creditNote' }, { $max: { value: lastCreditNote } }, { upsert: true })
  console.log(`counters.creditNote ≥ ${lastCreditNote}`)

  // ---- Logs and settings ------------------------------------------------------
  const emailRows = await q('select * from public.email_logs')
  const knownEmails = emailRows.filter((e) => (EMAIL_TYPES as readonly string[]).includes(e.email_type))
  if (knownEmails.length < emailRows.length) {
    const unknown = [...new Set(emailRows.filter((e) => !knownEmails.includes(e)).map((e) => e.email_type))]
    console.log(`  email_logs: ${emailRows.length - knownEmails.length} row(s) with a type v2 does not know skipped (${unknown.join(', ')})`)
  }
  await upsertAll(db, 'emailLogs', knownEmails.map((e) => ({
    _id: new ObjectId(), legacyId: e.id, type: e.email_type, recipient: e.recipient_email, userId: liveUser(e.user_id),
    status: e.status === 'sent' ? 'sent' : e.status === 'skipped' ? 'skipped' : 'failed', error: e.error_message ?? null, requestIpHash: null, createdAt: date(e.created_at),
  })))
  if (!DRY) {
    for (const l of await q('select * from public.language_settings')) {
      await db.collection('languageSettings').updateOne({ _id: l.language }, { $set: { isEnabled: Boolean(l.is_enabled), updatedBy: null, updatedAt: date(l.updated_at) ?? new Date() } }, { upsert: true })
    }
  }

  // ---- Storage files (media, email-assets, commission-notes) ----------------
  // Two sources: the Supabase storage API (SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY), or a copy of
  // the self-hosted storage folder (V1_STORAGE_DIR, e.g. volumes/storage) — no credentials needed.
  const supaUrl = process.env.SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  const storageDir = process.env.V1_STORAGE_DIR
  const source = storageDir ? 'folder' : supaUrl && serviceKey ? 'api' : null
  if (source && !DRY) {
    const { putFile } = await import('../../src/server/storage')
    const objects = await q(`select bucket_id, name, metadata from storage.objects where bucket_id in ('media','email-assets','commission-notes')`)
    let copied = 0
    for (const o of objects) {
      let body: Buffer | null = null
      if (source === 'folder') body = await readStoredFile(storageDir!, o.bucket_id, o.name)
      else {
        const res = await fetch(`${supaUrl}/storage/v1/object/${o.bucket_id}/${o.name}`, { headers: { Authorization: `Bearer ${serviceKey}`, apikey: serviceKey! } })
        body = res.ok ? Buffer.from(await res.arrayBuffer()) : null
      }
      if (!body) {
        console.warn(`  missing ${o.bucket_id}/${o.name}`)
        continue
      }
      const meta = typeof o.metadata === 'string' ? JSON.parse(o.metadata) : o.metadata
      await putFile(o.bucket_id, o.name, body, meta?.mimetype ?? 'application/octet-stream')
      copied++
    }
    console.log(`storage objects (${source}): ${copied} of ${objects.length} copied`)
    await upsertAll(db, 'media', (await q('select * from public.media_library')).map((m) => ({
      _id: new ObjectId(), legacyId: m.id, fileName: m.file_name, storageKey: m.file_path, bucket: m.storage_bucket ?? 'media', contentType: m.file_type,
      sizeBytes: m.file_size ?? null, altText: m.alt_text ?? null, uploadedBy: liveUser(m.uploaded_by), createdAt: date(m.created_at),
    })))
  } else {
    console.log('storage: skipped (set V1_STORAGE_DIR, or SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY, to copy files)')
  }

  await pgc.end()
  await mongo.close()
}

/**
 * A file of v1's storage folder. Self-hosted Supabase (file backend) keeps an object at
 * <root>/<tenant>/<bucket>/<name>/<version>; a plain export keeps it at <root>/<bucket>/<name>.
 * Both layouts are accepted; for a versioned object the newest version wins.
 */
async function readStoredFile(root: string, bucket: string, name: string): Promise<Buffer | null> {
  const { readdir, readFile, stat } = await import('node:fs/promises')
  const { join } = await import('node:path')
  for (const base of [join(root, bucket), join(root, 'stub', bucket), join(root, 'stub', 'stub', bucket)]) {
    const path = join(base, ...name.split('/'))
    const info = await stat(path).catch(() => null)
    if (!info) continue
    if (info.isFile()) return readFile(path)
    const versions = await Promise.all((await readdir(path)).map(async (f) => ({ f, s: await stat(join(path, f)) })))
    const newest = versions.filter((v) => v.s.isFile()).sort((x, y) => y.s.mtimeMs - x.s.mtimeMs)[0]
    if (newest) return readFile(join(path, newest.f))
  }
  return null
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
