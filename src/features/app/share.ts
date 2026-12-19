/**
 * Shared analyses for the app's native viewers (GET /api/app/v1/share/{kind}/{shareId}): the
 * same data and texts the public pages show (/<lang>/astro-profil/<id>/ and
 * /<lang>/kompatibilitaet-analyse/<id>/), never more. Birth dates and times stay on the server:
 * the pages do not show them either.
 *
 * Pure module (no server-only imports): the route reads the documents (src/features/share/server.ts),
 * this file builds the answer and is unit-tested.
 */
import type { TranslationValue } from '@core/i18n/translations'
import type { SharedAstroChart, SharedCompatibility } from '@/features/share/server'
import { CHINESE_SIGN_NAMES, WESTERN_SIGN_NAMES, type ChineseSign, type WesternSign } from '@/routes/astro'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { SITE_ORIGIN } from './blocks'

/** URL kinds of the endpoint (`/share/astro/…`, `/share/compatibility/…`). */
export const APP_SHARE_KINDS = ['astro', 'compatibility'] as const
export type AppShareKind = (typeof APP_SHARE_KINDS)[number]
export const isAppShareKind = (value: string): value is AppShareKind => (APP_SHARE_KINDS as readonly string[]).includes(value)

export interface AppSign {
  sign: string
  name: string
}

export interface AppSharedAstro {
  kind: 'astroChart'
  shareId: string
  /** The page's address on the website (the analysis' own language). */
  url: string
  /** Language the analysis was written in (the website shows it under that prefix only). */
  textLang: Locale
  createdAt: string
  sun: AppSign
  moon: AppSign
  rising: AppSign | null
  analysis: {
    personality: string
    strengths: { title: string; description: string }[]
    weaknesses: { title: string; description: string; growth: string }[]
    relationships: string
    career: string
  }
}

export interface AppSharedPerson {
  /** The name the owner typed, else the sun sign's name (as on the page). */
  label: string
  sun: AppSign
  moon: AppSign | null
  chinese: AppSign
}

export interface AppSharedSystem {
  key: 'western' | 'moon' | 'chinese'
  title: string
  score: number
  /** "Widder × Löwe". */
  pair: string
  /** The stored dynamics as their headline and text; free text of older analyses comes as `detail` only. */
  label: string | null
  detail: string | null
}

export interface AppSharedCompatibility {
  kind: 'compatibility'
  shareId: string
  url: string
  createdAt: string
  combined: number
  people: [AppSharedPerson, AppSharedPerson]
  systems: AppSharedSystem[]
}

const westernName = (lang: Locale, sign: string) => WESTERN_SIGN_NAMES[lang][sign as WesternSign] ?? sign
const chineseName = (lang: Locale, sign: string) => CHINESE_SIGN_NAMES[lang][sign as ChineseSign] ?? sign
const western = (lang: Locale, sign: string): AppSign => ({ sign, name: westernName(lang, sign) })

/** The shared astro chart. Sign names in the app's language; the texts stay in their own. */
export function appSharedAstro(shareId: string, shared: SharedAstroChart, lang: Locale): AppSharedAstro {
  const { analysis } = shared
  return {
    kind: 'astroChart',
    shareId,
    url: `${SITE_ORIGIN}${href(shared.lang, { key: 'sharedAstroChart', shareId })}`,
    textLang: shared.lang,
    createdAt: shared.createdAt.toISOString(),
    sun: western(lang, shared.sunSign),
    moon: western(lang, shared.moonSign),
    rising: shared.risingSign ? western(lang, shared.risingSign) : null,
    analysis: {
      personality: analysis.personalityAnalysis,
      strengths: analysis.strengths.map((s) => ({ title: s.title, description: s.description })),
      weaknesses: analysis.weaknesses.map((w) => ({ title: w.title, description: w.description, growth: w.growth })),
      relationships: analysis.relationshipInsights,
      career: analysis.careerGuidance,
    },
  }
}

type Lookup = (key: string) => TranslationValue | undefined
const text = (raw: Lookup, key: string): string | null => {
  const value = raw(key)
  const first = Array.isArray(value) ? value[0] : value
  return typeof first === 'string' && first.trim() ? first : null
}

/**
 * The shared East-West analysis, as the page builds it: the quiz stores each system's dynamics
 * as a key (harmonious, transformative …) shown with the result view's strings; anything else
 * is older free text and shown as it is.
 */
export function appSharedCompatibility(shareId: string, shared: SharedCompatibility, lang: Locale, raw: Lookup): AppSharedCompatibility {
  const t = (key: string) => text(raw, key) ?? ''
  const dynamics = (labelKey: string, detailKey: string | null, value: string | null) => {
    if (!value) return { label: null, detail: null }
    const label = text(raw, `${labelKey}.${value}`)
    if (!label) return { label: null, detail: value }
    return { label, detail: detailKey ? text(raw, `${detailKey}.${value}`) : null }
  }
  const { person1: p1, person2: p2, scores } = shared
  const person = (p: SharedCompatibility['person1']): AppSharedPerson => ({
    label: p.name || westernName(lang, p.sunSign),
    sun: western(lang, p.sunSign),
    moon: p.moonSign ? western(lang, p.moonSign) : null,
    chinese: { sign: p.chineseSign, name: chineseName(lang, p.chineseSign) },
  })
  const systems: AppSharedSystem[] = [
    {
      key: 'western',
      title: t('combinedCompatibility.westernSun'),
      score: scores.western,
      pair: `${westernName(lang, p1.sunSign)} × ${westernName(lang, p2.sunSign)}`,
      ...dynamics('zodiac.compatibility.dynamics', 'combinedCompatibility.strength', shared.dynamics.western),
    },
  ]
  if (scores.moon !== null && p1.moonSign && p2.moonSign) {
    systems.push({
      key: 'moon',
      title: t('combinedCompatibility.moonSigns'),
      score: scores.moon,
      pair: `${westernName(lang, p1.moonSign)} × ${westernName(lang, p2.moonSign)}`,
      ...dynamics('moonCompatibility.dynamics', null, shared.dynamics.moon),
    })
  }
  systems.push({
    key: 'chinese',
    title: t('combinedCompatibility.chineseZodiac'),
    score: scores.chinese,
    pair: `${chineseName(lang, p1.chineseSign)} × ${chineseName(lang, p2.chineseSign)}`,
    ...dynamics('chineseZodiac.compatibility.dynamics', 'combinedCompatibility.challenge', shared.dynamics.chinese),
  })
  return {
    kind: 'compatibility',
    shareId,
    url: `${SITE_ORIGIN}${href(lang, { key: 'sharedCompatibility', shareId })}`,
    createdAt: shared.createdAt.toISOString(),
    combined: scores.combined,
    people: [person(p1), person(p2)],
    systems,
  }
}
