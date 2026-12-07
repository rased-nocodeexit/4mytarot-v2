import 'server-only'
import { randomBytes } from 'node:crypto'
import { ObjectId, type Db } from 'mongodb'
import { getDb } from '@/db/client'
import type { Subscription } from '@/db/schemas/commerce'
import type { PersonalContent } from '@/db/schemas/readings'
import type { User } from '@/db/schemas/users'
import type { LifeArea, WesternSign } from '@/routes/astro'
import type { Locale } from '@/routes/locales'
import { HttpError } from '@/server/auth/guards'
import { classifyProduct, getEntitlements, type EntitlementState } from '@/server/entitlements'
import { sendMail } from '@/server/mailer'
import { rateLimit } from '@/server/rateLimit'
import { annualReadingEmail } from '@/features/jobs/emails'
import { geminiChat } from './ai'
import { generateAstroChart } from './generators/astroChart'
import { GENERATORS } from './generators/index'
import { AiError, type AccessRule, type PersonalContentType } from './generators/types'
import { isoWeekKey, monthKey, PERIOD_KEY_RE } from './period'
import { userSigns } from './signs'
import type { AstroChartAnalysis } from '@core/types/personalContent'

export type { PersonalContent, PersonalContentType }
export { AiError }

/**
 * Personal AI content: one document per user / type / period / language in
 * `personalContent`, generated once and reused (v1: twelve per-type tables, one edge
 * function each). Entitlement checks are the caller's job (route handlers use
 * assertAccess; the e-mail jobs select their recipients themselves).
 */
export const personalCol = async (db?: Db) => (db ?? (await getDb())).collection<PersonalContent>('personalContent')

export function periodKeyFor(type: PersonalContentType, now: Date, opts: { lifeArea?: LifeArea } = {}) {
  return GENERATORS[type].periodKey(now, opts)
}

export async function findPersonalContent(userId: ObjectId, type: PersonalContentType, locale: Locale, periodKey: string) {
  return (await personalCol()).findOne({ userId, type, periodKey, lang: locale })
}

interface GenerateOptions {
  periodKey?: string
  lifeArea?: string
  sign?: string
  /** Validated request extras (personal summary input …). */
  extra?: Record<string, unknown>
  /** Replace an existing document of the period (v1 personal summary "regenerate"). */
  regenerate?: boolean
}

async function generateFor(user: User, type: PersonalContentType, locale: Locale, opts: GenerateOptions): Promise<{ doc: PersonalContent; isNew: boolean }> {
  const generator = GENERATORS[type]
  const now = new Date()
  const lifeArea = opts.lifeArea as LifeArea | undefined
  const periodKey = opts.periodKey ?? generator.periodKey(now, { lifeArea })
  if (!PERIOD_KEY_RE.test(periodKey)) throw new HttpError(400, 'invalid_period')
  const db = await getDb()
  const col = await personalCol(db)
  const filter = { userId: user._id, type, periodKey, lang: locale }
  if (!opts.regenerate) {
    const existing = await col.findOne(filter)
    if (existing) return { doc: existing, isNew: false }
  }
  const result = await generator.generate(
    {
      user,
      signs: userSigns(user),
      locale,
      periodKey,
      now,
      lifeArea,
      sign: opts.sign as WesternSign | undefined,
      extra: opts.extra,
      db,
      userId: user._id,
    },
    geminiChat,
  )
  const stamp = new Date()
  const fields = { sunSign: result.sunSign, moonSign: result.moonSign, data: result.data, model: result.model, updatedAt: stamp }
  const doc = await col.findOneAndUpdate(
    filter,
    opts.regenerate
      ? { $set: { ...fields, seenAt: null }, $setOnInsert: { _id: new ObjectId(), createdAt: stamp } }
      : // Concurrent first requests: the first insert wins, the others read it back.
        { $setOnInsert: { _id: new ObjectId(), ...fields, seenAt: null, createdAt: stamp } },
    { upsert: true, returnDocument: 'after' },
  )
  if (!doc) throw new Error('personal content upsert failed')
  // v1 generate-annual-reading: a newly created annual reading is announced by e-mail when
  // the user has that mail switched on. Only the request that inserted it sends (not a
  // concurrent loser, not a regeneration); a mail failure never fails the generation.
  if (type === 'annualReading' && !opts.regenerate && doc.createdAt.getTime() === stamp.getTime()) {
    await sendAnnualReadingMail(user, locale, periodKey, doc).catch(() => undefined)
  }
  return { doc, isNew: true }
}

async function sendAnnualReadingMail(user: User, locale: Locale, periodKey: string, doc: PersonalContent) {
  if (!user.emailOptIns?.annualReading || !user.email) return
  const data = (doc.data ?? {}) as { overall_theme?: unknown }
  const theme = typeof data.overall_theme === 'string' ? data.overall_theme : ''
  const mail = annualReadingEmail(locale, Number(periodKey.slice(0, 4)), user.displayName, theme)
  await sendMail({ type: 'annual_reading', to: user.email, subject: mail.subject, html: mail.html, userId: user._id })
}

async function loadUser(userId: ObjectId): Promise<User> {
  const user = await (await getDb()).collection<User>('users').findOne({ _id: userId })
  if (!user) throw new HttpError(404, 'user_not_found')
  return user
}

/**
 * The content of `type` for the period (default: the current one) — stored, or generated
 * once and stored. Does not check entitlements. Throws AiError (code AI_UNAVAILABLE when
 * GEMINI_API_KEY is missing, AI_RATE_LIMIT, AI_ERROR …).
 */
export async function generatePersonalContent(
  userId: ObjectId,
  type: PersonalContentType,
  locale: Locale,
  opts?: { periodKey?: string; lifeArea?: string; sign?: string },
): Promise<PersonalContent> {
  return (await generateFor(await loadUser(userId), type, locale, opts ?? {})).doc
}

/** For route handlers: rate-limited generation (only a real generation counts). */
export async function getOrGenerateForUser(
  user: User,
  type: PersonalContentType,
  locale: Locale,
  opts: GenerateOptions & { generate?: boolean } = {},
): Promise<{ doc: PersonalContent | null; isNew: boolean }> {
  const generator = GENERATORS[type]
  const periodKey = opts.periodKey ?? generator.periodKey(new Date(), { lifeArea: opts.lifeArea as LifeArea | undefined })
  if (!opts.regenerate) {
    const existing = await findPersonalContent(user._id, type, locale, periodKey)
    if (existing || opts.generate === false) return { doc: existing, isNew: false }
  }
  await assertGenerationBudget(user._id)
  return generateFor(user, type, locale, { ...opts, periodKey })
}

/** 20 generations per user and hour, 60 per day (each is a paid AI call). */
export async function assertGenerationBudget(userId: ObjectId) {
  const id = userId.toHexString()
  if (!(await rateLimit(`ai-gen:h:${id}`, 20, 3600)) || !(await rateLimit(`ai-gen:d:${id}`, 60, 86400))) {
    throw new HttpError(429, 'RATE_LIMITED')
  }
}

// ---- Access ------------------------------------------------------------------------

const YEARLY_PRODUCTS = new Set(['prod_TuUsYl2WFwoAlf', 'prod_TrJKNWJtubhSTs', 'prod_TpoPkdK4KpGgeB'])

/**
 * v1 generate-annual-reading checkLocalYearlySubscription: an `active` subscription that
 * has not ended whose product is a yearly one or whose price id names a year
 * (trialing did not count). Manual grants count when they are yearly too.
 */
export async function hasYearlySubscription(userId: ObjectId): Promise<boolean> {
  const subs = await (await getDb())
    .collection<Subscription>('subscriptions')
    .find({ userId, status: 'active', $or: [{ currentPeriodEnd: null }, { currentPeriodEnd: { $gt: new Date() } }] })
    .toArray()
  return subs.some(
    (s) =>
      YEARLY_PRODUCTS.has(s.stripeProductId) ||
      classifyProduct(s.stripeProductId) === 'yearly' ||
      /yearly|year|annual/i.test(s.stripePriceId ?? '') ||
      s.subscriptionType === 'yearly',
  )
}

export async function checkAccess(userId: ObjectId, rule: AccessRule, entitlements?: EntitlementState): Promise<boolean> {
  if (rule === 'signedIn') return true
  if (rule === 'yearly') return hasYearlySubscription(userId)
  return (entitlements ?? (await getEntitlements(userId))).premium
}

/** Throws 403 SUBSCRIPTION_REQUIRED / YEARLY_REQUIRED (v1 error codes). */
export async function assertAccess(userId: ObjectId, type: PersonalContentType) {
  const rule = GENERATORS[type].access
  if (!(await checkAccess(userId, rule))) {
    throw new HttpError(403, rule === 'yearly' ? 'YEARLY_REQUIRED' : 'SUBSCRIPTION_REQUIRED')
  }
}

// ---- Rows for the browser (v1 table row shape) ---------------------------------------

export function toRow(doc: PersonalContent) {
  return {
    ...doc.data,
    id: doc._id.toHexString(),
    language: doc.lang,
    created_at: doc.createdAt.toISOString(),
    seen_at: doc.seenAt ? doc.seenAt.toISOString() : null,
  }
}

const ARCHIVE_PAGE: Partial<Record<PersonalContentType, number>> = { weeklyImpulse: 10, monthlyMessage: 6 }

/** Newest first (period keys sort chronologically within a type). */
export async function listArchive(userId: ObjectId, type: 'weeklyImpulse' | 'monthlyMessage', locale: Locale, page: number) {
  const size = ARCHIVE_PAGE[type] ?? 10
  const docs = await (await personalCol())
    .find({ userId, type, lang: locale })
    .sort({ periodKey: -1 })
    .skip(page * size)
    .limit(size + 1)
    .toArray()
  return { items: docs.slice(0, size).map(toRow), hasMore: docs.length > size }
}

// ---- "New content" (v1 useNewContentIndicator) --------------------------------------

const currentKeys = (now: Date) => ({ weeklyImpulse: isoWeekKey(now), monthlyMessage: monthKey(now) })

export async function newContentState(userId: ObjectId) {
  const keys = currentKeys(new Date())
  const col = await personalCol()
  const [weekly, monthly] = await Promise.all([
    col.findOne({ userId, type: 'weeklyImpulse', periodKey: keys.weeklyImpulse, seenAt: null }, { projection: { _id: 1 } }),
    col.findOne({ userId, type: 'monthlyMessage', periodKey: keys.monthlyMessage, seenAt: null }, { projection: { _id: 1 } }),
  ])
  return { hasNewWeeklyImpulse: Boolean(weekly), hasNewMonthlyMessage: Boolean(monthly), hasAnyNew: Boolean(weekly || monthly) }
}

export async function markSeen(userId: ObjectId, types: ('weeklyImpulse' | 'monthlyMessage')[]) {
  const keys = currentKeys(new Date())
  const col = await personalCol()
  await Promise.all(
    types.map((type) => col.updateMany({ userId, type, periodKey: keys[type], seenAt: null }, { $set: { seenAt: new Date() } })),
  )
}

// ---- Astro chart analyses (v1 astro_chart_analyses → astroCharts) ---------------------

/**
 * Stored shape. The shared astroChartSchema types strengths/weaknesses as string[]; v1
 * stored objects ({ title, description[, growth] }), which is what the UI and PDF need.
 */
export interface AstroChartDoc {
  _id: ObjectId
  userId: ObjectId
  shareId: string | null
  lang: Locale
  sunSign: WesternSign
  moonSign: WesternSign
  risingSign: WesternSign | null
  personalityAnalysis: string | null
  relationshipInsights: string | null
  careerGuidance: string | null
  strengths: unknown[]
  weaknesses: unknown[]
  model?: string | null
  createdAt: Date
  updatedAt: Date
}

const astroCol = async () => (await getDb()).collection<AstroChartDoc>('astroCharts')

const obj = (v: unknown) => (v && typeof v === 'object' ? (v as Record<string, unknown>) : null)
const str = (v: unknown) => (typeof v === 'string' ? v : '')

export function astroDocToAnalysis(doc: AstroChartDoc, cached: boolean): AstroChartAnalysis {
  return {
    personalityAnalysis: doc.personalityAnalysis ?? '',
    strengths: doc.strengths.map((s) => (typeof s === 'string' ? { title: s, description: '' } : { title: str(obj(s)?.title), description: str(obj(s)?.description) })),
    weaknesses: doc.weaknesses.map((w) =>
      typeof w === 'string' ? { title: w, description: '', growth: '' } : { title: str(obj(w)?.title), description: str(obj(w)?.description), growth: str(obj(w)?.growth) },
    ),
    careerGuidance: doc.careerGuidance ?? '',
    relationshipInsights: doc.relationshipInsights ?? '',
    cached,
  }
}

interface ChartKey {
  sunSign: WesternSign
  moonSign: WesternSign
  risingSign: WesternSign | null
  lang: Locale
}

export async function findAstroChart(userId: ObjectId, key: ChartKey) {
  return (await astroCol()).findOne({ userId, ...key })
}

/** v1 generate-astro-chart: cached per user + signs + language, else generated and upserted. */
export async function getOrGenerateAstroChart(userId: ObjectId, key: ChartKey): Promise<AstroChartAnalysis> {
  const existing = await findAstroChart(userId, key)
  if (existing) return astroDocToAnalysis(existing, true)
  await assertGenerationBudget(userId)
  const { analysis, model } = await generateAstroChart(
    { sunSign: key.sunSign, moonSign: key.moonSign, risingSign: key.risingSign, locale: key.lang },
    geminiChat,
  )
  const now = new Date()
  const doc = await (await astroCol()).findOneAndUpdate(
    { userId, ...key },
    {
      $set: {
        personalityAnalysis: analysis.personalityAnalysis,
        relationshipInsights: analysis.relationshipInsights,
        careerGuidance: analysis.careerGuidance,
        strengths: analysis.strengths,
        weaknesses: analysis.weaknesses,
        model,
        updatedAt: now,
      },
      $setOnInsert: { _id: new ObjectId(), shareId: newShareId(), createdAt: now },
    },
    { upsert: true, returnDocument: 'after' },
  )
  return doc ? astroDocToAnalysis(doc, false) : { ...analysis, cached: false }
}

/**
 * Public share id: 96 random bits as lowercase hex. Lowercase because public URLs are
 * lowercased by the router (src/routes/registry.ts); see SHARE_ID_RE there.
 */
export const newShareId = () => randomBytes(12).toString('hex')

/** Maps errors of this module to JSON responses (AiError → status + code). */
export function personalErrorResponse(error: unknown, headers: HeadersInit): Response | null {
  if (error instanceof AiError) {
    return Response.json({ error: error.message, code: error.code }, { status: error.status, headers })
  }
  if (error instanceof HttpError && ['RATE_LIMITED', 'SUBSCRIPTION_REQUIRED', 'YEARLY_REQUIRED'].includes(error.message)) {
    return Response.json({ error: error.message, code: error.message }, { status: error.status, headers })
  }
  return null
}
