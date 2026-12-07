/**
 * Saved readings, reading-session statistics, astro chart analyses and East-West
 * compatibility analyses — in the shapes the reading tool, the dashboard and the
 * compatibility quiz write (topic/subtopic of a saved reading are the translated labels,
 * a reading session stores the topic id; compatibility scores come from the real tables).
 */
import { getChineseCompatibilityDetail } from '../../src/core/data/chineseZodiacCompatibility'
import { getCompatibilityDetail } from '../../src/core/data/zodiacCompatibility'
import { de } from '../../src/core/i18n/translations/de'
import { en } from '../../src/core/i18n/translations/en'
import { es } from '../../src/core/i18n/translations/es'
import { fr } from '../../src/core/i18n/translations/fr'
import { it } from '../../src/core/i18n/translations/it'
import { tr } from '../../src/core/i18n/translations/tr'
import {
  astroChartSchema,
  compatibilityAnalysisSchema,
  readingSessionSchema,
  savedReadingSchema,
  type AstroChart,
  type CompatibilityAnalysis,
  type ReadingSession,
  type SavedReading,
} from '../../src/db/schemas/readings'
import type { User } from '../../src/db/schemas/users'
import { combinedScore, signsForBirth } from '../../src/features/astro/compat/logic'
import { userSigns } from '../../src/features/personal/signs'
import { LAYOUTS, REVERSED_CHANCE, TOPICS, drawCardIds, subtopicKey, topicKey, type LayoutType, type TopicId } from '../../src/features/reading/logic'
import type { WesternSign } from '../../src/routes/astro'
import type { Locale } from '../../src/routes/locales'
import { ASTRO_CHARTS } from './texts/astroCharts'
import { note, user, type SeedContext } from './context'
import { DAY, ago, demoId, insertValidated } from './lib'

const TABLES: Record<Locale, Record<string, unknown>> = { de, en, es, fr, it, tr }

/** The label the reading tool saves (t(topicKey) / t(subtopicKey)), first variant of arrays. */
export function label(lang: Locale, key: string): string {
  const value = TABLES[lang][key] ?? TABLES.de[key]
  if (Array.isArray(value)) return String(value[0])
  if (typeof value !== 'string') throw new Error(`[seed] missing translation ${key}`)
  return value
}

/** Questions people actually type, per topic (de + en; other languages save none). */
const QUESTIONS: Partial<Record<Locale, Partial<Record<TopicId, string[]>>>> = {
  de: {
    love: [
      'Wie entwickelt sich meine Beziehung zu Jonas in den nächsten Wochen?',
      'Was braucht unsere Beziehung gerade am meisten?',
      'Ist es klug, ihm noch eine Chance zu geben?',
      'Warum ziehe ich immer wieder dieselbe Art von Partner an?',
    ],
    career: [
      'Soll ich das Angebot aus München annehmen?',
      'Wie finde ich nach der Elternzeit wieder in meinen Job?',
      'Was hält mich davon ab, mich selbstständig zu machen?',
    ],
    decision: ['Umzug nach Hamburg oder lieber in Köln bleiben?', 'Welche Entscheidung dient mir langfristig am meisten?'],
    personal: ['Was blockiert mich gerade, wirklich loszulegen?', 'Welche Stärke übersehe ich bei mir selbst?'],
    family: ['Wie kann ich den Streit mit meiner Schwester beilegen?', 'Wo sollte ich in meiner Familie klarere Grenzen ziehen?'],
    spiritual: ['Was will mir die aktuelle Phase meines Lebens zeigen?', 'Wie kann ich meiner Intuition mehr vertrauen?'],
    general: ['Worauf sollte ich diese Woche besonders achten?', 'Welche Energie begleitet mich durch den Dezember?'],
  },
  en: {
    love: ['Where is my relationship with Daniel heading?', 'Should I reach out to my ex again?', 'What is blocking me from opening up to someone new?'],
    career: ['Is now the right time to ask for a promotion?', 'Should I accept the job offer in Leeds?', 'How can I find more meaning in my work?'],
    decision: ['Should I move abroad next year?', 'Which of the two flats should I choose?'],
    personal: ['What do I need to let go of to grow?', 'Which strength should I trust more?'],
    family: ['How can I support my brother without losing myself?'],
    spiritual: ['What is my intuition trying to tell me right now?'],
    general: ['What should I focus on this week?', 'What energy surrounds me this month?'],
  },
}

interface ReadingPlan {
  topic: TopicId
  layout: LayoutType
  daysAgo: number
}

const readings: SavedReading[] = []
const sessions: ReadingSession[] = []

function saveReading(ctx: SeedContext, u: User, plan: ReadingPlan, index: number) {
  const { rng, now } = ctx
  const lang = u.preferredLanguage
  const topic = TOPICS.find((t) => t.id === plan.topic)!
  const subtopic = rng.pick(topic.subtopics)
  const layout = LAYOUTS[plan.layout]
  const at = ago(now, plan.daysAgo, rng.int(0, 12), rng.int(0, 59))
  const signs = userSigns(u)
  const questions = QUESTIONS[lang]?.[plan.topic]
  const cards = drawCardIds(layout.cardCount, rng.next).map((cardId, i) => ({
    cardId,
    reversed: rng.next() < REVERSED_CHANCE,
    position: layout.positions[i],
  }))
  readings.push({
    _id: demoId(`reading:${u.email}:${index}`, at),
    userId: u._id,
    topic: label(lang, topicKey(plan.topic)),
    subtopic: label(lang, subtopicKey(plan.topic, subtopic)),
    question: questions && rng.chance(0.75) ? rng.pick(questions) : null,
    layout: plan.layout,
    cards,
    sunSign: signs.sun,
    moonSign: signs.moon,
    createdAt: new Date(at.getTime() + 3 * 60_000),
  })
  sessions.push({
    _id: demoId(`session:${u.email}:saved:${index}`, at),
    userId: u._id,
    topic: plan.topic,
    subtopic: label(lang, subtopicKey(plan.topic, subtopic)),
    layout: plan.layout,
    cardCount: layout.cardCount,
    isPremium: layout.isPremium,
    createdAt: at,
  })
}

const FREE_FLOW_TOPICS = ['love', 'career', 'decision', 'growth', 'family', 'spiritual'] as const

/** Usage statistics without a saved reading (signed-in or anonymous). */
function session(ctx: SeedContext, key: string, u: User | null, at: Date, premiumAllowed: boolean) {
  const { rng } = ctx
  if (rng.chance(0.28)) {
    sessions.push({ _id: demoId(`session:${key}`, at), userId: u?._id ?? null, topic: rng.pick(FREE_FLOW_TOPICS), subtopic: null, layout: 'single', cardCount: 1, isPremium: false, createdAt: at })
    return
  }
  const layoutId: LayoutType = premiumAllowed && rng.chance(0.45) ? rng.pick(['loveCross', 'celticCross', 'decisionMirror'] as const) : 'basic'
  const layout = LAYOUTS[layoutId]
  const topic = layoutId === 'loveCross' ? TOPICS[0] : layoutId === 'decisionMirror' ? TOPICS[2] : rng.pick(TOPICS)
  const lang = u?.preferredLanguage ?? rng.pick(['de', 'de', 'de', 'en', 'es', 'it', 'fr', 'tr'] as const)
  sessions.push({
    _id: demoId(`session:${key}`, at),
    userId: u?._id ?? null,
    topic: topic.id,
    subtopic: rng.chance(0.8) ? label(lang, subtopicKey(topic.id, rng.pick(topic.subtopics))) : null,
    layout: layoutId,
    cardCount: layout.cardCount,
    isPremium: layout.isPremium,
    createdAt: at,
  })
}

const PREMIUM_PLAN: ReadingPlan[] = [
  { topic: 'love', layout: 'loveCross', daysAgo: 1 },
  { topic: 'general', layout: 'basic', daysAgo: 3 },
  { topic: 'decision', layout: 'decisionMirror', daysAgo: 6 },
  { topic: 'love', layout: 'basic', daysAgo: 9 },
  { topic: 'career', layout: 'celticCross', daysAgo: 14 },
  { topic: 'spiritual', layout: 'basic', daysAgo: 20 },
  { topic: 'love', layout: 'loveCross', daysAgo: 27 },
  { topic: 'family', layout: 'basic', daysAgo: 35 },
  { topic: 'personal', layout: 'celticCross', daysAgo: 44 },
  { topic: 'career', layout: 'decisionMirror', daysAgo: 58 },
  { topic: 'love', layout: 'basic', daysAgo: 73 },
  { topic: 'general', layout: 'basic', daysAgo: 96 },
  { topic: 'decision', layout: 'celticCross', daysAgo: 121 },
  { topic: 'love', layout: 'loveCross', daysAgo: 150 },
]

export function buildReadings(ctx: SeedContext) {
  const { rng, now } = ctx
  const plans: Record<string, ReadingPlan[]> = {
    premium: PREMIUM_PLAN,
    free: [
      { topic: 'love', layout: 'basic', daysAgo: 2 },
      { topic: 'career', layout: 'basic', daysAgo: 11 },
      { topic: 'general', layout: 'basic', daysAgo: 30 },
    ],
    credits: [
      { topic: 'love', layout: 'loveCross', daysAgo: 31 },
      { topic: 'career', layout: 'celticCross', daysAgo: 94 },
      { topic: 'general', layout: 'basic', daysAgo: 8 },
    ],
    trial: [
      { topic: 'decision', layout: 'decisionMirror', daysAgo: 1 },
      { topic: 'love', layout: 'basic', daysAgo: 2 },
    ],
    admin: [
      { topic: 'spiritual', layout: 'celticCross', daysAgo: 12 },
      { topic: 'general', layout: 'basic', daysAgo: 40 },
    ],
    partner: [{ topic: 'love', layout: 'basic', daysAgo: 18 }],
    blocked: [{ topic: 'love', layout: 'basic', daysAgo: 65 }],
  }
  for (const [key, list] of Object.entries(plans)) list.forEach((plan, i) => saveReading(ctx, user(ctx, key), plan, i))

  // Ordinary and referred users: 0–4 saved basic readings each, inside their account age.
  for (const [key, u] of ctx.users) {
    if (!/^(extra|ref)\d+$/.test(key) || !u.emailVerified) continue
    const age = Math.max(1, Math.floor((now.getTime() - u.createdAt.getTime()) / DAY))
    const count = rng.int(0, 4)
    for (let i = 0; i < count; i++) {
      saveReading(ctx, u, { topic: rng.pick(TOPICS).id, layout: rng.chance(0.2) && key.startsWith('ref') ? 'loveCross' : 'basic', daysAgo: rng.int(0, age - 1) }, i)
    }
  }

  // Unsaved sessions: signed-in users and anonymous visitors over six months, a few today.
  const signedIn = [...ctx.users.entries()].filter(([, u]) => u.emailVerified && !u.isBlocked)
  for (let i = 0; i < 140; i++) {
    const [key, u] = rng.pick(signedIn)
    const age = Math.max(1, Math.floor((now.getTime() - u.createdAt.getTime()) / DAY))
    const premium = ['premium', 'admin', 'trial', 'credits'].includes(key) || key.startsWith('ref')
    session(ctx, `u${i}`, u, ago(now, rng.int(0, age - 1), rng.int(0, 20), rng.int(0, 59)), premium)
  }
  for (let i = 0; i < 260; i++) {
    // Skewed towards recent weeks (traffic grew after the relaunch).
    const days = Math.floor(Math.pow(rng.next(), 1.6) * 180)
    session(ctx, `anon${i}`, null, ago(now, days, rng.int(0, 22), rng.int(0, 59)), false)
  }
  for (let i = 0; i < 9; i++) session(ctx, `today${i}`, i % 3 === 0 ? user(ctx, 'premium') : null, ago(now, 0, i % 6, i * 5), i % 3 === 0)

  note(ctx, 'premium', `${PREMIUM_PLAN.length} saved readings (all layouts)`)
  note(ctx, 'free', `${plans.free.length} saved 3-card readings`)
}

// ---- Astro charts ---------------------------------------------------------------------

function chart(ctx: SeedContext, key: string, lang: Locale, daysAgo: number): AstroChart {
  const u = user(ctx, key)
  const signs = u.signOverrides
  if (!signs.sun || !signs.moon) throw new Error(`[seed] ${key} has no profile signs for an astro chart`)
  const text = ASTRO_CHARTS[`${signs.sun}:${signs.moon}:${signs.rising ?? ''}:${lang}`]
  if (!text) throw new Error(`[seed] no astro chart text for ${signs.sun}/${signs.moon}/${signs.rising} (${lang})`)
  const at = ago(ctx.now, daysAgo, 2)
  return {
    _id: demoId(`astro:${key}:${lang}`, at),
    userId: u._id,
    shareId: ctx.rng.alnum(16),
    lang,
    sunSign: signs.sun,
    moonSign: signs.moon,
    risingSign: signs.rising,
    ...text,
    model: 'gemini-2.5-flash',
    createdAt: at,
    updatedAt: at,
  }
}

// ---- Compatibility analyses -----------------------------------------------------------

interface PersonInput {
  name: string | null
  birthDate: string
  birthTime: string | null
}

function compatibility(ctx: SeedContext, key: string, index: number, p1: PersonInput, p2: PersonInput, daysAgo: number): CompatibilityAnalysis {
  const person = (p: PersonInput) => {
    const s = signsForBirth(p.birthDate, p.birthTime ?? '')
    if (!s) throw new Error(`[seed] bad birth date ${p.birthDate}`)
    return { name: p.name, birthDate: p.birthDate, birthTime: p.birthTime, sunSign: s.sunSign as WesternSign, moonSign: (s.moonSign ?? null) as WesternSign | null, chineseSign: s.chineseSign }
  }
  const a = person(p1)
  const b = person(p2)
  const western = getCompatibilityDetail(a.sunSign, b.sunSign)!
  const moon = a.moonSign && b.moonSign ? getCompatibilityDetail(a.moonSign, b.moonSign) : null
  const chinese = getChineseCompatibilityDetail(a.chineseSign, b.chineseSign)!
  const at = ago(ctx.now, daysAgo, 5)
  return {
    _id: demoId(`compat:${key}:${index}`, at),
    userId: user(ctx, key)._id,
    shareId: ctx.rng.alnum(16),
    person1: a,
    person2: b,
    scores: { western: western.scores.overall, moon: moon?.scores.overall ?? null, chinese: chinese.scores.overall, combined: combinedScore(western, moon, chinese) },
    analysis: { westernDynamics: western.dynamics, chineseDynamics: chinese.dynamics, moonDynamics: moon?.dynamics ?? null },
    createdAt: at,
  }
}

export async function insertReadings(ctx: SeedContext) {
  const charts = [chart(ctx, 'premium', 'de', 120), chart(ctx, 'credits', 'en', 30)]
  const lena = { name: 'Lena', birthDate: '1991-04-12', birthTime: '14:35' }
  const compat = [
    compatibility(ctx, 'premium', 0, lena, { name: 'Jonas', birthDate: '1989-10-05', birthTime: '07:30' }, 4),
    compatibility(ctx, 'premium', 1, lena, { name: 'Birgit (Mama)', birthDate: '1962-01-22', birthTime: null }, 37),
    compatibility(ctx, 'premium', 2, lena, { name: 'Sarah', birthDate: '1992-08-15', birthTime: '23:05' }, 88),
    compatibility(ctx, 'free', 0, { name: 'Max', birthDate: '1999-02-19', birthTime: null }, { name: 'Lea', birthDate: '2000-05-03', birthTime: null }, 9),
    compatibility(ctx, 'credits', 0, { name: 'James', birthDate: '1988-07-28', birthTime: '06:50' }, { name: 'Emma', birthDate: '1990-03-14', birthTime: '18:20' }, 29),
  ]
  await insertValidated(ctx.db, 'savedReadings', savedReadingSchema, readings)
  await insertValidated(ctx.db, 'readingSessions', readingSessionSchema, sessions)
  await insertValidated(ctx.db, 'astroCharts', astroChartSchema, charts)
  await insertValidated(ctx.db, 'compatibilityAnalyses', compatibilityAnalysisSchema, compat)
  note(ctx, 'premium', 'astro chart (de: Widder / Fische-Mond / Waage-AC), 3 compatibility analyses')
  note(ctx, 'credits', 'astro chart (en: Leo / Capricorn moon), 1 compatibility analysis, 3 saved readings')
}
