/**
 * Demo accounts for the app's store screenshots: `npm run seed:store`.
 *
 * One premium account per language (store.<lang>@4mytarot.test, DEMO_PASSWORD) whose journal
 * reads like a real person's in that language: saved readings with questions, translated
 * topic labels, moods and notes, a daily-card streak and today's card. The cards are chosen
 * by hand (recognisable, friendly Rider-Waite-Smith images; none of the cards the screenshot
 * rules in docs/app/store/screenshots.md keep out of the store pictures).
 *
 * Adds to the main demo data (`npm run seed`) without touching it: a run first removes only
 * the store accounts and what belongs to them. They use the demo ObjectId marker and the
 * 4mytarot.test domain, so `npm run seed` / `--reset-demo` remove them too (run this again
 * afterwards). Local databases only, like the main seed.
 */
import { MongoClient, type Db, type ObjectId } from 'mongodb'
import { subscriptionSchema, type Subscription } from '../../src/db/schemas/commerce'
import { dailyCardDrawSchema, type DailyCardDraw } from '../../src/db/schemas/journal'
import { savedReadingSchema, type ReadingMood, type SavedReading } from '../../src/db/schemas/readings'
import { userSchema, type User } from '../../src/db/schemas/users'
import { dayKey } from '../../src/features/personal/period'
import { LAYOUTS, subtopicKey, topicKey, type LayoutType, type TopicId } from '../../src/features/reading/logic'
import type { Locale } from '../../src/routes/locales'
import { hashPassword } from '../../src/server/auth/password'
import { buildUser, type AccountSpec } from './accounts'
import { PRODUCTS } from './commerce'
import { DAY, DEMO_DOMAIN, DEMO_PASSWORD, ago, demoId, insertValidated, isLocalMongoUri, loadEnvFiles } from './lib'
import { label } from './readings'

const FORCE = process.argv.includes('--force')
const LANGS: Locale[] = ['en', 'de', 'es', 'fr', 'it', 'tr']

export const storeEmail = (lang: Locale) => `store.${lang}@${DEMO_DOMAIN}`

/** Card ids (content order: 0–21 majors, then wands, cups, swords, pentacles). */
const C = {
  magician: 1,
  highPriestess: 2,
  empress: 3,
  chariot: 7,
  strength: 8,
  hermit: 9,
  wheel: 10,
  temperance: 14,
  aceWands: 22,
  twoWands: 23,
  threeWands: 24,
  fourWands: 25,
  aceCups: 36,
  twoCups: 37,
  threeCups: 38,
  sixCups: 41,
  nineCups: 44,
  tenCups: 45,
  knightCups: 47,
  queenCups: 48,
  acePentacles: 64,
  threePentacles: 66,
  ninePentacles: 72,
  tenPentacles: 73,
  queenPentacles: 76,
} as const

/** Today's card on the Today tab (screenshot 1). */
export const STORE_DAILY_CARD = C.empress

interface Plan {
  topic: TopicId
  subtopic: string
  layout: LayoutType
  daysAgo: number
  cards: number[]
  mood?: ReadingMood
  /** Index into the language's notes. */
  note?: number
}

/**
 * Eight readings over six weeks. Recurring cards (journal): The Empress (2 readings + today's
 * card) and the Queen of Cups 3×, Ace, Three and Six of Cups 2× each.
 */
const PLANS: Plan[] = [
  { topic: 'love', subtopic: 'existing', layout: 'loveCross', daysAgo: 1, cards: [C.queenCups, C.knightCups, C.twoCups, C.strength, C.tenCups], mood: 'hopeful', note: 0 },
  { topic: 'career', subtopic: 'development', layout: 'basic', daysAgo: 3, cards: [C.threePentacles, C.acePentacles, C.threeWands], mood: 'curious' },
  { topic: 'personal', subtopic: 'strengths', layout: 'basic', daysAgo: 6, cards: [C.highPriestess, C.empress, C.wheel], mood: 'calm', note: 1 },
  { topic: 'decision', subtopic: 'important', layout: 'decisionMirror', daysAgo: 10, cards: [C.twoWands, C.sixCups, C.chariot], mood: 'unsure' },
  { topic: 'spiritual', subtopic: 'peace', layout: 'celticCross', daysAgo: 15, cards: [C.hermit, C.temperance, C.queenCups, C.aceCups, C.nineCups], mood: 'calm' },
  { topic: 'family', subtopic: 'reconciliation', layout: 'basic', daysAgo: 21, cards: [C.threeCups, C.sixCups, C.tenPentacles], mood: 'hopeful', note: 2 },
  { topic: 'general', subtopic: 'orientation', layout: 'basic', daysAgo: 29, cards: [C.magician, C.aceWands, C.empress] },
  { topic: 'love', subtopic: 'selfLove', layout: 'basic', daysAgo: 38, cards: [C.aceCups, C.queenCups, C.threeCups], mood: 'hopeful' },
]

/** Daily cards of the streak before today (newest first). */
const STREAK = [C.aceCups, C.fourWands, C.ninePentacles, C.temperance, C.queenPentacles, C.sixCups, C.strength, C.threeCups, C.magician, C.aceWands, C.wheel]

interface LangData {
  name: string
  place: string
  /** One question per plan, same order. */
  questions: string[]
  notes: string[]
}

const NBSP = ' '

const DATA: Record<Locale, LangData> = {
  en: {
    name: 'Emma Collins',
    place: 'London, United Kingdom',
    questions: [
      'Where is my relationship with Daniel heading this winter?',
      'How can I grow in my new team?',
      'What can I trust more in myself?',
      'Should I start the course in Edinburgh now or wait a year?',
      'What helps me find more calm in everyday life?',
      'How can my sister and I grow closer again?',
      'What should I focus on this month?',
      'What does my heart need right now?',
    ],
    notes: ['Felt reassuring. Talk to Daniel about the trip in spring.', 'The High Priestess again – listen to my gut.', 'Call her on Sunday, no pressure.'],
  },
  de: {
    name: 'Clara Winter',
    place: 'Hamburg, Deutschland',
    questions: [
      'Wohin entwickelt sich meine Beziehung mit Jonas in diesem Winter?',
      'Wie kann ich im neuen Team wachsen?',
      'Worauf darf ich bei mir selbst mehr vertrauen?',
      'Soll ich die Weiterbildung jetzt beginnen oder ein Jahr warten?',
      'Was hilft mir, im Alltag mehr Ruhe zu finden?',
      'Wie finden meine Schwester und ich wieder zueinander?',
      'Worauf sollte ich mich diesen Monat konzentrieren?',
      'Was braucht mein Herz gerade?',
    ],
    notes: ['Hat sich gut angefühlt. Mit Jonas über die Reise im Frühling reden.', 'Wieder die Hohepriesterin – auf mein Bauchgefühl hören.', 'Am Sonntag anrufen, ganz ohne Druck.'],
  },
  es: {
    name: 'Lucía Romero',
    place: 'Madrid, España',
    questions: [
      '¿Hacia dónde va mi relación con Pablo este invierno?',
      '¿Cómo puedo crecer en mi nuevo equipo?',
      '¿En qué puedo confiar más de mí misma?',
      '¿Empiezo el curso en Valencia ahora o espero un año?',
      '¿Qué me ayuda a encontrar más calma en el día a día?',
      '¿Cómo podemos mi hermana y yo volver a acercarnos?',
      '¿En qué debería centrarme este mes?',
      '¿Qué necesita mi corazón ahora mismo?',
    ],
    notes: ['Me dio tranquilidad. Hablar con Pablo del viaje en primavera.', 'Otra vez la Sacerdotisa: escuchar a mi intuición.', 'Llamarla el domingo, sin presión.'],
  },
  fr: {
    name: 'Chloé Martin',
    place: 'Lyon, France',
    questions: [
      `Où va ma relation avec Julien cet hiver${NBSP}?`,
      `Comment puis-je m’épanouir dans ma nouvelle équipe${NBSP}?`,
      `À quoi puis-je faire davantage confiance en moi${NBSP}?`,
      `Dois-je commencer la formation à Bordeaux maintenant ou attendre un an${NBSP}?`,
      `Qu’est-ce qui m’aide à trouver plus de calme au quotidien${NBSP}?`,
      `Comment ma sœur et moi pouvons-nous nous rapprocher${NBSP}?`,
      `Sur quoi devrais-je me concentrer ce mois-ci${NBSP}?`,
      `De quoi mon cœur a-t-il besoin en ce moment${NBSP}?`,
    ],
    notes: [`Rassurant. Parler à Julien du voyage au printemps.`, `Encore la Papesse${NBSP}: écouter mon intuition.`, `L’appeler dimanche, sans pression.`],
  },
  it: {
    name: 'Giulia Conti',
    place: 'Milano, Italia',
    questions: [
      'Dove sta andando la mia relazione con Marco quest’inverno?',
      'Come posso crescere nel mio nuovo team?',
      'Di cosa posso fidarmi di più in me stessa?',
      'Inizio il corso a Bologna adesso o aspetto un anno?',
      'Cosa mi aiuta a trovare più calma nella vita di tutti i giorni?',
      'Come possiamo io e mia sorella riavvicinarci?',
      'Su cosa dovrei concentrarmi questo mese?',
      'Di cosa ha bisogno il mio cuore adesso?',
    ],
    notes: ['Mi ha rassicurata. Parlare con Marco del viaggio in primavera.', 'Di nuovo la Papessa: ascoltare il mio intuito.', 'Chiamarla domenica, senza pressioni.'],
  },
  tr: {
    name: 'Elif Aydın',
    place: 'İstanbul, Türkiye',
    questions: [
      'Bu kış Can ile ilişkim nereye gidiyor?',
      'Yeni ekibimde nasıl gelişebilirim?',
      'Kendimde neye daha çok güvenebilirim?',
      'Kursa şimdi mi başlamalıyım, yoksa bir yıl mı beklemeliyim?',
      'Günlük hayatta daha fazla huzur bulmama ne yardımcı olur?',
      'Kız kardeşimle nasıl yeniden yakınlaşabiliriz?',
      'Bu ay neye odaklanmalıyım?',
      'Kalbimin şu anda neye ihtiyacı var?',
    ],
    notes: ['İçimi rahatlattı. Bahardaki geziyi Can ile konuş.', 'Yine Baş Rahibe: sezgilerimi dinle.', 'Pazar günü onu ara, baskı yapmadan.'],
  },
}

/** The same birth data as the screenshot run's app settings: Aries sun, Pisces moon, Libra rising. */
const BIRTH = { date: '1991-04-12', time: '14:35' }

function spec(lang: Locale): AccountSpec {
  return {
    key: `store-${lang}`,
    email: storeEmail(lang),
    displayName: DATA[lang].name,
    lang,
    roles: ['user'],
    createdDaysAgo: 120,
    birth: { ...BIRTH, place: DATA[lang].place },
    rising: 'libra',
    role: 'user (store screenshots)',
  }
}

/** Removes the store accounts and everything that belongs to them (nothing else). */
async function removeStoreAccounts(db: Db): Promise<number> {
  const ids = (await db.collection('users').find({ email: { $in: LANGS.map(storeEmail) } }, { projection: { _id: 1 } }).toArray()).map((u) => u._id as ObjectId)
  if (!ids.length) return 0
  const byUser = { userId: { $in: ids } }
  for (const name of ['subscriptions', 'purchases', 'savedReadings', 'readingSessions', 'dailyCardDraws', 'personalContent', 'astroCharts', 'compatibilityAnalyses', 'readingInterpretations', 'readingUnlocks', 'sessions', 'authTokens']) {
    await db.collection(name).deleteMany(byUser)
  }
  // Throttles keyed by these accounts' ids or e-mails ("login:<email>").
  await db.collection<{ _id: string }>('rateLimits').deleteMany({ _id: new RegExp(`${ids.map((id) => id.toHexString()).join('|')}|store\\.[a-z]{2}@`) })
  await db.collection('users').deleteMany({ _id: { $in: ids } })
  return ids.length
}

async function seedStore(db: Db, now: Date) {
  const hashes = await Promise.all(LANGS.map(() => hashPassword(DEMO_PASSWORD)))
  const users: User[] = []
  const subscriptions: Subscription[] = []
  const readings: SavedReading[] = []
  const draws: DailyCardDraw[] = []

  LANGS.forEach((lang, li) => {
    const s = spec(lang)
    const createdAt = ago(now, s.createdDaysAgo, 3)
    const user = buildUser(s, createdAt, hashes[li], () => '')
    users.push(user)

    // Yearly subscription granted by hand (premium spreads open, as in the store's Premium tier).
    const since = ago(now, 90)
    subscriptions.push({
      _id: demoId(`subscription:store:${lang}`, since),
      userId: user._id,
      stripeSubscriptionId: `manual_grant_store_${lang}`,
      stripeCustomerId: 'manual_grant',
      stripePriceId: 'manual_grant_yearly',
      stripeProductId: PRODUCTS.yearly.productId,
      subscriptionType: 'yearly',
      status: 'active',
      currentPeriodStart: since,
      currentPeriodEnd: new Date(since.getTime() + 365 * DAY),
      cancelAtPeriodEnd: true,
      createdAt: since,
      updatedAt: since,
    })

    const data = DATA[lang]
    PLANS.forEach((plan, i) => {
      const layout = LAYOUTS[plan.layout]
      if (plan.cards.length !== layout.cardCount) throw new Error(`[seed:store] ${plan.layout} needs ${layout.cardCount} cards`)
      const at = ago(now, plan.daysAgo, 2 + (i % 5), 10 + i * 4)
      const withNote = plan.note !== undefined
      readings.push({
        _id: demoId(`reading:store:${lang}:${i}`, at),
        userId: user._id,
        topic: label(lang, topicKey(plan.topic)),
        subtopic: label(lang, subtopicKey(plan.topic, plan.subtopic)),
        question: data.questions[i],
        layout: plan.layout,
        cards: plan.cards.map((cardId, k) => ({ cardId, reversed: false, position: layout.positions[k] })),
        sunSign: 'aries',
        moonSign: 'pisces',
        createdAt: at,
        ...(plan.mood || withNote
          ? { note: withNote ? data.notes[plan.note!] : null, reflection: null, mood: plan.mood ?? null, noteUpdatedAt: new Date(at.getTime() + 20 * 60_000) }
          : {}),
      })
    })

    // A streak: today's card plus the eleven days before.
    const cards = [STORE_DAILY_CARD, ...STREAK]
    cards.forEach((cardId, d) => {
      const at = ago(now, d, d === 0 ? 0 : 1)
      draws.push({ _id: demoId(`daily:store:${lang}:${d}`, at), userId: user._id, day: dayKey(ago(now, d)), cardId, reversed: false, createdAt: at })
    })
  })

  await insertValidated(db, 'users', userSchema, users)
  await insertValidated(db, 'subscriptions', subscriptionSchema, subscriptions)
  await insertValidated(db, 'savedReadings', savedReadingSchema, readings)
  await insertValidated(db, 'dailyCardDraws', dailyCardDrawSchema, draws)
  return { users: users.length, readings: readings.length, draws: draws.length }
}

async function main() {
  loadEnvFiles()
  const uri = process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017'
  const dbName = process.env.MONGODB_DB ?? '4mytarot'
  if (!isLocalMongoUri(uri) && !FORCE) {
    throw new Error(`Refusing to seed: MONGODB_URI does not point at localhost/127.0.0.1 (${uri.replace(/\/\/[^@]*@/, '//***@')}).`)
  }
  if (process.env.SITE_ENV === 'production' && !FORCE) throw new Error('Refusing to seed: SITE_ENV=production')
  const client = await new MongoClient(uri, { serverSelectionTimeoutMS: 5000 }).connect()
  try {
    const db = client.db(dbName)
    const removed = await removeStoreAccounts(db)
    const counts = await seedStore(db, new Date())
    console.log(`Store screenshot accounts in ${db.databaseName}: removed ${removed}, created ${counts.users} (${counts.readings} readings, ${counts.draws} daily cards)`)
    for (const lang of LANGS) console.log(`  ${storeEmail(lang).padEnd(28)} ${DATA[lang].name}`)
    console.log(`Password: ${DEMO_PASSWORD}`)
  } finally {
    await client.close()
  }
}

main().catch((error) => {
  console.error(error instanceof Error && error.message.startsWith('Refusing') ? error.message : error)
  process.exit(1)
})
