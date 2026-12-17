/**
 * Compatibility for the app, from the website's own rules (no AI anywhere):
 *
 *   GET  /api/app/v1/compat/<lang>   the 12 × 12 sun-sign table (zodiacCompatibility), the moon
 *                                    layer (compat/logic getMoonCompatibilityDetail), the Chinese
 *                                    table (chineseZodiacCompatibility, ordered pairs: its
 *                                    variance depends on the order), the premium tip keys and
 *                                    every text of the comparison tools.
 *   POST /api/app/v1/compat/analysis the East-West quiz result for two birth dates (signsForBirth
 *                                    → western, moon, Chinese, combinedScore), exactly what
 *                                    EastWestQuiz.client.tsx computes, plus the body it saves.
 *
 * Pure (no server-only imports).
 */
import { createHash } from 'node:crypto'
import { z } from 'zod'
import { CHINESE_ZODIAC_SIGNS } from '@core/data/chineseZodiacSigns'
import { getChineseCompatibilityDetail } from '@core/data/chineseZodiacCompatibility'
import { getCompatibilityDetail } from '@core/data/zodiacCompatibility'
import { ZODIAC_SIGNS } from '@core/data/zodiacSigns'
import { combinedScore, getMoonCompatibilityDetail, getMoonDynamicsKey, signsForBirth, tipKeyFor } from '@/features/astro/compat/logic'
import { RATING_MIN, ratingFor, type CompatRating } from '@/features/astro/compat/matrix'
import type { SaveCompatibilityAnalysisInput } from '@/features/astro/compat/api'
import { parseIsoDate as strictDate } from '@/features/reading/logic'
import { LOCALES, type Locale } from '@/routes/locales'
import { appMessages } from './translate'

export const APP_COMPAT_SCHEMA = 1

/** Text prefixes of the website's comparison tools and the East-West quiz. */
export const COMPAT_TEXT_PREFIXES = [
  'zodiac.compatibility.',
  'moonCompatibility.',
  'combinedCompatibility.',
  'eastWest.',
  'zodiacComparison.',
  'zodiacQuiz.',
  'chineseComparison.',
  'chineseQuiz.',
  'chineseZodiac.compatibility.',
] as const

export interface AppCompat {
  version: string
  schema: number
  lang: Locale
  /** Sign keys and names in table order. */
  western: { key: string; name: string; element: string }[]
  chinese: { key: string; name: string; element: string }[]
  /** Rating bands of the table (overall ≥ 80 veryGood, ≥ 65 good, else challenging). */
  ratingMin: { veryGood: number; good: number }
  /** Sun signs, 144 ordered pairs (symmetric). `tip`: the premium relationship tip's text key, where one exists. */
  sun: {
    a: string
    b: string
    scores: { overall: number; love: number; communication: number; trust: number; values: number }
    dynamics: string
    rating: CompatRating
    tip: string | null
  }[]
  /** Moon signs (moon layer), 144 ordered pairs. */
  moon: { a: string; b: string; scores: { overall: number; emotional: number; intuition: number; comfort: number }; dynamics: string; dynamicsKey: string }[]
  /** Chinese animals, 144 ordered pairs: look up with the first person as `a` (the website's order). */
  chineseTable: { a: string; b: string; scores: { overall: number; love: number; friendship: number; business: number; communication: number }; dynamics: string; trineGroup: boolean }[]
  /** Every text of the tools, by the website's key (first variant). */
  texts: Record<string, string>
  /** Sign, animal and element names. */
  names: Record<string, string>
}

export async function buildAppCompat(lang: Locale): Promise<AppCompat> {
  const [texts, names] = await Promise.all([
    appMessages(lang, COMPAT_TEXT_PREFIXES),
    appMessages(lang, [...ZODIAC_SIGNS.map((s) => `zodiac.${s.key}`), ...CHINESE_ZODIAC_SIGNS.map((s) => `chineseZodiac.${s.key}`), 'element.', 'chineseElement.', 'quality.', 'ruler.']),
  ])
  const nameOf = (key: string) => names[key] ?? ''
  const westernKeys = ZODIAC_SIGNS.map((s) => s.key)
  const chineseKeys = CHINESE_ZODIAC_SIGNS.map((s) => s.key)
  const pairs = (keys: string[]) => keys.flatMap((a) => keys.map((b) => [a, b] as const))
  const sun = pairs(westernKeys).map(([a, b]) => {
    const d = getCompatibilityDetail(a, b)!
    const tip = tipKeyFor(a, b)
    return { a, b, scores: { ...d.scores }, dynamics: d.dynamics, rating: ratingFor(d.scores.overall), tip: texts[tip] ? tip : null }
  })
  const moon = pairs(westernKeys).map(([a, b]) => {
    const d = getMoonCompatibilityDetail(a, b)!
    return { a, b, scores: { ...d.scores }, dynamics: d.dynamics, dynamicsKey: getMoonDynamicsKey(d.dynamics) }
  })
  const chineseTable = pairs(chineseKeys).map(([a, b]) => {
    const d = getChineseCompatibilityDetail(a, b)!
    return { a, b, scores: { ...d.scores }, dynamics: d.dynamics, trineGroup: d.trineGroup }
  })
  const body = {
    schema: APP_COMPAT_SCHEMA,
    lang,
    western: ZODIAC_SIGNS.map((s) => ({ key: s.key, name: nameOf(`zodiac.${s.key}`), element: s.element })),
    chinese: CHINESE_ZODIAC_SIGNS.map((s) => ({ key: s.key, name: nameOf(`chineseZodiac.${s.key}`), element: s.element })),
    ratingMin: { ...RATING_MIN },
    sun,
    moon,
    chineseTable,
    texts,
    names,
  }
  return { version: createHash('sha256').update(JSON.stringify(body)).digest('hex').slice(0, 16), ...body }
}

// ---------------------------------------------------------------------------
// East-West analysis
// ---------------------------------------------------------------------------

const Person = z.object({
  name: z.string().trim().max(80).nullish(),
  birthDate: z.string().refine((v) => strictDate(v) !== null, 'invalid_date'),
  birthTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
    .nullish(),
})

export const CompatAnalysisBody = z.object({ lang: z.enum(LOCALES), person1: Person, person2: Person })
export type CompatAnalysisInput = z.infer<typeof CompatAnalysisBody>

export interface CompatAnalysisPerson {
  name: string | null
  birthDate: string
  birthTime: string | null
  sun: { sign: string; name: string }
  /** null when the Moon cannot be computed; `exact` needs a birth time; `nearBoundary` → maybe `boundarySign`. */
  moon: { sign: string; name: string; exact: boolean; nearBoundary: boolean; boundarySign: string | null } | null
  chinese: { sign: string; name: string }
}

export interface CompatAnalysis {
  lang: Locale
  person1: CompatAnalysisPerson
  person2: CompatAnalysisPerson
  western: { scores: Record<string, number>; dynamics: string; dynamicsLabel: string }
  moon: { scores: Record<string, number>; dynamics: string; dynamicsLabel: string } | null
  chinese: { scores: Record<string, number>; dynamics: string; dynamicsLabel: string; trineGroup: boolean }
  /** 40 % sun, 30 % moon, 30 % Chinese (sun 60 % without a moon). */
  combinedScore: number
  premium: boolean
  /** The quiz's premium block (title, synthesis, strength, challenge); null without premium. */
  insights: { title: string; synthesis: string; strengthsTitle: string; strength: string; challengesTitle: string; challenge: string } | null
  locked: 'insights'[]
  /** Ready for POST /api/compatibility-analyses (signed-in members). */
  save: SaveCompatibilityAnalysisInput
}

/** The East-West quiz result for two people, as EastWestQuiz computes it. Null when a date is invalid. */
export async function buildCompatAnalysis(input: CompatAnalysisInput, premium: boolean): Promise<CompatAnalysis | null> {
  const texts = await appMessages(input.lang, [...COMPAT_TEXT_PREFIXES, 'zodiac.', 'chineseZodiac.'])
  const t = (key: string) => texts[key] ?? ''
  const people = [input.person1, input.person2].map((p) => ({ p, s: signsForBirth(p.birthDate, p.birthTime ?? '') }))
  if (people.some(({ s }) => !s || !s.sunSign)) return null
  const person = ({ p, s }: (typeof people)[number]): CompatAnalysisPerson => ({
    name: p.name || null,
    birthDate: p.birthDate,
    birthTime: p.birthTime || null,
    sun: { sign: s!.sunSign, name: t(`zodiac.${s!.sunSign}`) },
    moon: s!.moonSign
      ? { sign: s!.moonSign, name: t(`zodiac.${s!.moonSign}`), exact: s!.moonIsExact, nearBoundary: s!.moonIsNearBoundary, boundarySign: s!.moonBoundarySign ?? null }
      : null,
    chinese: { sign: s!.chineseSign, name: t(`chineseZodiac.${s!.chineseSign}`) },
  })
  const [p1, p2] = people.map(person)
  const western = getCompatibilityDetail(p1.sun.sign, p2.sun.sign)
  const moon = p1.moon && p2.moon ? getCompatibilityDetail(p1.moon.sign, p2.moon.sign) : null
  const chinese = getChineseCompatibilityDetail(p1.chinese.sign, p2.chinese.sign)
  if (!western || !chinese) return null
  const combined = combinedScore(western, moon, chinese)
  return {
    lang: input.lang,
    person1: p1,
    person2: p2,
    western: { scores: { ...western.scores }, dynamics: western.dynamics, dynamicsLabel: t(`zodiac.compatibility.dynamics.${western.dynamics}`) },
    moon: moon ? { scores: { ...moon.scores }, dynamics: moon.dynamics, dynamicsLabel: t(`zodiac.compatibility.dynamics.${moon.dynamics}`) } : null,
    chinese: {
      scores: { ...chinese.scores },
      dynamics: chinese.dynamics,
      dynamicsLabel: t(`chineseZodiac.compatibility.dynamics.${chinese.dynamics}`),
      trineGroup: chinese.trineGroup,
    },
    combinedScore: combined,
    premium,
    insights: premium
      ? {
          title: t('combinedCompatibility.premiumInsights'),
          synthesis: t('combinedCompatibility.synthesis'),
          strengthsTitle: t('combinedCompatibility.strengths'),
          strength: t(`combinedCompatibility.strength.${western.dynamics}`),
          challengesTitle: t('combinedCompatibility.challenges'),
          challenge: t(`combinedCompatibility.challenge.${chinese.dynamics}`),
        }
      : null,
    locked: premium ? [] : ['insights'],
    save: {
      person1: { name: p1.name, birthDate: p1.birthDate, birthTime: p1.birthTime, sunSign: p1.sun.sign, moonSign: p1.moon?.sign ?? null, chineseSign: p1.chinese.sign },
      person2: { name: p2.name, birthDate: p2.birthDate, birthTime: p2.birthTime, sunSign: p2.sun.sign, moonSign: p2.moon?.sign ?? null, chineseSign: p2.chinese.sign },
      westernScore: western.scores.overall,
      moonScore: moon?.scores.overall ?? null,
      chineseScore: chinese.scores.overall,
      combinedScore: combined,
      analysisData: { westernDynamics: western.dynamics, chineseDynamics: chinese.dynamics, moonDynamics: moon?.dynamics ?? null },
    },
  }
}
