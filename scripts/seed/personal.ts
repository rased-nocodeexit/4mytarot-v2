/**
 * Personal AI content (personalContent): produced by the app's own generators
 * (src/features/personal/generators) with the demo AI stand-in, so every `data` object is
 * exactly the v1 row shape the dashboard cards, archives and PDFs read. One document per
 * user / type / period / language, as features/personal/server.ts stores them.
 */
import { tarotDeck } from '../../src/core/data/tarotDeck'
import { personalContentSchema, type PersonalContent, type SavedReading } from '../../src/db/schemas/readings'
import type { User } from '../../src/db/schemas/users'
import { GENERATORS } from '../../src/features/personal/generators/index'
import type { PersonalContentType } from '../../src/features/personal/generators/types'
import { weekStart, zurichDay } from '../../src/features/personal/period'
import { userSigns } from '../../src/features/personal/signs'
import { LIFE_AREAS, type LifeArea } from '../../src/routes/astro'
import type { Locale } from '../../src/routes/locales'
import { ASTRO_CHARTS } from './texts/astroCharts'
import { demoAi } from './texts/ai'
import { note, user, type SeedContext } from './context'
import { DAY, HOUR, ago, demoId, insertValidated } from './lib'

interface Job {
  type: PersonalContentType
  /** The generation moment (inside the period it covers). */
  when: Date
  slot: number
  lifeArea?: LifeArea
  extra?: Record<string, unknown>
  /** Opened by the user (drives the "new" badge of weekly impulse / monthly message). */
  seen: boolean
}

const daysBack = (now: Date, k: number, hour = 6) => {
  if (k === 0) return new Date(now.getTime() - 5 * 60_000)
  // Calendar arithmetic on the Zurich day (UTC-midnight dates), so DST changes cannot
  // make two offsets land on the same day.
  const d = new Date(zurichDay(now).getTime() - k * DAY)
  return new Date(d.getTime() + hour * HOUR + 12 * 60_000)
}
const weeksBack = (now: Date, k: number) => {
  const monday = new Date(weekStart(now).getTime() - k * 7 * DAY + 5 * HOUR + 30 * 60_000)
  return monday > now ? new Date(now.getTime() - 5 * 60_000) : monday
}
const monthsBack = (now: Date, k: number) => {
  const today = zurichDay(now)
  const first = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - k, 1, 6, 30))
  return k === 0 ? new Date(Math.min(now.getTime() - 5 * 60_000, first.getTime())) : first
}

async function run(ctx: SeedContext, key: string, lang: Locale, jobs: Job[]): Promise<PersonalContent[]> {
  const u = user(ctx, key)
  const out: PersonalContent[] = []
  for (const job of jobs) {
    const generator = GENERATORS[job.type]
    const periodKey = generator.periodKey(job.when, { lifeArea: job.lifeArea })
    const result = await generator.generate(
      { user: u, signs: userSigns(u), locale: lang, periodKey, now: job.when, lifeArea: job.lifeArea, extra: job.extra, db: ctx.db, userId: u._id },
      demoAi(lang, job.slot),
    )
    out.push({
      _id: demoId(`personal:${key}:${job.type}:${periodKey}:${lang}`, job.when),
      userId: u._id,
      type: job.type,
      periodKey,
      lang,
      sunSign: result.sunSign,
      moonSign: result.moonSign,
      data: result.data,
      seenAt: job.seen ? new Date(Math.min(job.when.getTime() + 2 * HOUR, ctx.now.getTime())) : null,
      model: result.model,
      createdAt: job.when,
      updatedAt: job.when,
    })
  }
  return out
}

/** The aggregate the dashboard sends to the personal-summary generator (summaryInputSchema). */
async function summaryInput(ctx: SeedContext, u: User, docs: PersonalContent[]) {
  const readings = await ctx.db.collection<SavedReading>('savedReadings').find({ userId: u._id }).toArray()
  const counts = new Map<number, number>()
  for (const r of readings) for (const c of r.cards) counts.set(c.cardId, (counts.get(c.cardId) ?? 0) + 1)
  const recentCards = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([cardId, count]) => ({ cardId, name: tarotDeck[cardId].name, count }))
  const suits = new Map<string, number>()
  for (const [id, n] of counts) suits.set(tarotDeck[id].suit, (suits.get(tarotDeck[id].suit) ?? 0) + n)
  const latest = (type: PersonalContentType) => docs.filter((d) => d.type === type).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0]?.data
  const s = u.signOverrides
  const chart = ASTRO_CHARTS[`${s.sun}:${s.moon}:${s.rising ?? ''}:de`]
  const text = (v: unknown) => (typeof v === 'string' ? v : null)
  return {
    summaryData: {
      sunSign: s.sun,
      moonSign: s.moon,
      personalityAnalysis: chart?.personalityAnalysis ?? null,
      strengths: chart?.strengths.map((x) => x.title) ?? [],
      recentCards,
      dominantSuit: [...suits.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null,
      morningMessage: text(latest('morningImpulse')?.message),
      weeklyOverview: text(latest('weeklyEnergy')?.overview),
      monthlyOverview: text(latest('monthlyOutlook')?.overview),
      dailyTheme: text(latest('dailyHoroscope')?.theme),
      annualTheme: text(latest('annualReading')?.overall_theme),
      totalReadings: readings.length,
    },
  }
}

export async function seedPersonalContent(ctx: SeedContext): Promise<void> {
  const { now } = ctx
  const realRandom = Math.random
  // The generators draw cards with Math.random: make that deterministic for the run.
  Math.random = ctx.rng.next
  try {
    const docs: PersonalContent[] = []

    // Premium (de): a full history so every dashboard card and archive has content.
    const premiumJobs: Job[] = []
    for (let k = 0; k < 7; k++) {
      premiumJobs.push({ type: 'dailyHoroscope', when: daysBack(now, k, 6), slot: k, seen: k > 0 })
      premiumJobs.push({ type: 'morningImpulse', when: daysBack(now, k, 5), slot: k, seen: k > 0 })
    }
    for (let k = 0; k < 3; k++) premiumJobs.push({ type: 'dailyTarotAstroFusion', when: daysBack(now, k, 7), slot: k, seen: k > 0 })
    for (const area of LIFE_AREAS) premiumJobs.push({ type: 'lifeAreaHoroscope', when: daysBack(now, 0), slot: 0, lifeArea: area, seen: false })
    for (let k = 0; k < 2; k++) {
      premiumJobs.push({ type: 'weeklyHoroscope', when: weeksBack(now, k), slot: k, seen: k > 0 })
      premiumJobs.push({ type: 'weeklyEnergy', when: weeksBack(now, k), slot: k, seen: k > 0 })
      premiumJobs.push({ type: 'monthlyOutlook', when: monthsBack(now, k), slot: k, seen: k > 0 })
    }
    // Archives: 8 weekly impulses, 5 monthly messages; the current ones are still unread.
    for (let k = 0; k < 8; k++) premiumJobs.push({ type: 'weeklyImpulse', when: weeksBack(now, k), slot: k, seen: k > 0 })
    for (let k = 0; k < 5; k++) premiumJobs.push({ type: 'monthlyMessage', when: monthsBack(now, k), slot: k, seen: k > 0 })
    premiumJobs.push({ type: 'annualReading', when: new Date(Math.min(now.getTime() - HOUR, Date.UTC(now.getUTCFullYear(), 0, 2, 9))), slot: 0, seen: true })
    const premiumDocs = await run(ctx, 'premium', 'de', premiumJobs)
    // The synthesis is built from the other insights (as the dashboard does).
    premiumDocs.push(
      ...(await run(ctx, 'premium', 'de', [{ type: 'personalSummary', when: new Date(now.getTime() - 2 * 60_000), slot: 0, extra: await summaryInput(ctx, user(ctx, 'premium'), premiumDocs), seen: false }])),
    )
    docs.push(...premiumDocs)

    // Trial (en): what a new trial user has opened so far.
    docs.push(
      ...(await run(ctx, 'trial', 'en', [
        { type: 'morningImpulse', when: daysBack(now, 0), slot: 0, seen: false },
        { type: 'morningImpulse', when: daysBack(now, 1, 7), slot: 1, seen: true },
        { type: 'dailyHoroscope', when: daysBack(now, 0), slot: 0, seen: false },
        { type: 'dailyTarotAstroFusion', when: daysBack(now, 0), slot: 0, seen: false },
        { type: 'weeklyHoroscope', when: weeksBack(now, 0), slot: 0, seen: false },
        { type: 'lifeAreaHoroscope', when: daysBack(now, 0), slot: 0, lifeArea: 'love', seen: false },
        { type: 'weeklyImpulse', when: new Date(Math.max(weeksBack(now, 0).getTime(), user(ctx, 'trial').createdAt.getTime() + HOUR)), slot: 0, seen: false },
      ])),
    )

    // Admin (de, manual grant): today's morning impulse and horoscope.
    docs.push(
      ...(await run(ctx, 'admin', 'de', [
        { type: 'morningImpulse', when: daysBack(now, 0), slot: 3, seen: false },
        { type: 'dailyHoroscope', when: daysBack(now, 0), slot: 2, seen: false },
      ])),
    )

    for (const d of docs) if (d.createdAt > now) d.createdAt = d.updatedAt = ago(now, 0, 0, 1)
    await insertValidated(ctx.db, 'personalContent', personalContentSchema, docs)
    const types = new Set(premiumDocs.map((d) => d.type))
    note(ctx, 'premium', `${premiumDocs.length} personal AI texts (${types.size} types: horoscopes, impulses, monthly, annual reading, summary)`)
    note(ctx, 'trial', `${docs.length - premiumDocs.length - 2} personal AI texts (en)`)
  } finally {
    Math.random = realRandom
  }
}
