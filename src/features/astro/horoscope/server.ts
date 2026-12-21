import 'server-only'
import { cacheLife, cacheTag } from 'next/cache'
import {
  cardFor,
  dayKey,
  mondayOf,
  moonAspect,
  moonPhase,
  moonSign,
  moonSignsOfWeek,
  variantFor,
  type MoonAspect,
  type MoonPhase,
  type ZodiacKey,
} from '@core/lib/astroDay'
import { getCardLinkIndex, loadCards } from '@/features/cards/server'
import type { Locale } from '@/routes/locales'
import type { LifeArea, WesternSign } from '@/routes/astro'
import { DAILY_CACHE_LIFE, DAY_TAG, zurichNoon } from '../shared'

/**
 * The only clock read of the horoscope pages: today's Zurich day and the Monday of its
 * week, as YYYY-MM-DD. Tagged with DAY_TAG, which the day-rollover job expires at Zurich
 * midnight, so every page that reads it is rendered anew for the new day; the short cacheLife
 * is the fallback if that job does not run. Everything else is a pure function of these keys.
 */
export async function astroToday(): Promise<{ day: string; monday: string; sunday: string; year: number }> {
  'use cache'
  cacheLife(DAILY_CACHE_LIFE)
  cacheTag(DAY_TAG)
  const today = zurichNoon()
  const monday = mondayOf(today)
  const sunday = new Date(monday.getTime() + 6 * 86400000)
  return { day: dayKey(today), monday: dayKey(monday), sunday: dayKey(sunday), year: today.getUTCFullYear() }
}

/** "2026-11-29" → noon UTC of that day (astroDay convention). */
export const noonOf = (key: string) => new Date(`${key}T12:00:00Z`)

/** Format a day key in the page language; UTC so the server's zone never shifts the day. */
export function formatDay(key: string, intl: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(intl, { ...options, timeZone: 'UTC' }).format(noonOf(key))
}

const pickVariant = (field: string | readonly string[] | undefined, index: number) => {
  const list = Array.isArray(field) ? field : field ? [field as string] : []
  return list.length ? list[index % list.length] : ''
}

export interface AstroDayData {
  period: 'day' | 'week'
  ref: string
  moonSign: ZodiacKey
  moonPhase: MoonPhase
  moonAspect: MoonAspect
  week: { sign: ZodiacKey; from: string; to: string; phase: MoonPhase }[]
  card: { id: number; name: string; text: string; advice: string; lexiconHref: string | null } | null
}

/**
 * v1 AstroDayPanel data: the Moon's sign, phase and aspect to the sign, and a tarot card
 * drawn for the sign and period (life areas read the card's text for that area).
 * Deterministic for (locale, sign, period key, area), so it is cached for long.
 */
export async function astroDayData(
  locale: Locale,
  sign: WesternSign,
  period: 'day' | 'week',
  refKey: string,
  area?: LifeArea,
): Promise<AstroDayData> {
  'use cache'
  cacheLife('days')
  const ref = noonOf(refKey)
  const periodKey = `${period}:${dayKey(ref)}`
  const [cards, links] = await Promise.all([loadCards(locale), getCardLinkIndex(locale)])
  const cardId = cardFor(sign, periodKey, area)
  const card = cards.card(cardId)
  const v = variantFor(6, sign, periodKey, area)
  const areaField =
    area === 'love'
      ? card.loveContext
      : area === 'career' || area === 'finance'
        ? card.careerContext
        : area === 'health'
          ? card.spiritualContext
          : card.upright
  return {
    period,
    ref: refKey,
    moonSign: moonSign(ref),
    moonPhase: moonPhase(ref),
    moonAspect: moonAspect(sign, ref),
    week:
      period === 'week'
        ? moonSignsOfWeek(ref).map((run) => ({ sign: run.sign, from: dayKey(run.from), to: dayKey(run.to), phase: moonPhase(run.from) }))
        : [],
    card: card.name
      ? {
          id: cardId,
          name: card.name,
          text: pickVariant(areaField, v),
          advice: pickVariant(card.advice, v + 1),
          lexiconHref: links.lexicon.get(cardId)?.href ?? null,
        }
      : null,
  }
}

// ---- v1 HoroscopeSchema keywords / sections (verbatim) -----------------------

const BASE_KEYWORDS: Record<Locale, string[]> = {
  de: ['Horoskop', 'Sternzeichen', 'Astrologie', 'kostenlos'],
  en: ['horoscope', 'zodiac sign', 'astrology', 'free'],
  es: ['horóscopo', 'signo zodiacal', 'astrología', 'gratis'],
  fr: ['horoscope', 'signe du zodiaque', 'astrologie', 'gratuit'],
  it: ['oroscopo', 'segno zodiacale', 'astrologia', 'gratis'],
  tr: ['burç yorumu', 'burç', 'astroloji', 'ücretsiz'],
}

const TYPE_KEYWORDS: Record<'overview' | 'weekly' | 'lifeArea', Record<Locale, string[]>> = {
  weekly: {
    de: ['Wochenhoroskop', 'diese Woche'],
    en: ['weekly horoscope', 'this week'],
    es: ['horóscopo semanal', 'esta semana'],
    fr: ['horoscope de la semaine', 'horoscope hebdomadaire'],
    it: ['oroscopo settimanale', 'questa settimana'],
    tr: ['haftalık burç yorumu', 'bu hafta'],
  },
  lifeArea: {
    de: ['Tageshoroskop', 'Lebensbereich'],
    en: ['daily horoscope', 'life area'],
    es: ['horóscopo diario', 'área de vida'],
    fr: ['horoscope du jour', 'domaine de vie'],
    it: ['oroscopo del giorno', 'area della vita'],
    tr: ['günlük burç yorumu', 'yaşam alanı'],
  },
  overview: {
    de: ['Horoskop-Übersicht', 'alle Sternzeichen'],
    en: ['horoscope overview', 'all zodiac signs'],
    es: ['resumen del horóscopo', 'todos los signos'],
    fr: ['horoscope de tous les signes', 'signes astrologiques'],
    it: ['panoramica oroscopo', 'tutti i segni'],
    tr: ['burç özeti', 'tüm burçlar'],
  },
}

const LIFE_AREA_KEYWORDS: Record<LifeArea, Record<Locale, string>> = {
  love: { de: 'Liebeshoroskop', en: 'love horoscope', es: 'horóscopo del amor', fr: 'horoscope amour', it: 'oroscopo amore', tr: 'aşk burç yorumu' },
  career: { de: 'Berufshoroskop', en: 'career horoscope', es: 'horóscopo laboral', fr: 'horoscope carrière', it: 'oroscopo lavoro', tr: 'kariyer burç yorumu' },
  finance: { de: 'Finanzhoroskop', en: 'finance horoscope', es: 'horóscopo financiero', fr: 'horoscope finances', it: 'oroscopo finanze', tr: 'finans burç yorumu' },
  health: { de: 'Gesundheitshoroskop', en: 'health horoscope', es: 'horóscopo de salud', fr: 'horoscope santé', it: 'oroscopo salute', tr: 'sağlık burç yorumu' },
}

/** Daily pages had no v1 HoroscopeSchema; their keywords reuse the daily wording above. */
const DAILY_KEYWORDS: Record<Locale, string[]> = {
  de: ['Tageshoroskop', 'Horoskop heute'],
  en: ['daily horoscope', 'horoscope today'],
  es: ['horóscopo diario', 'horóscopo hoy'],
  fr: ['horoscope du jour', "horoscope aujourd'hui"],
  it: ['oroscopo del giorno', 'oroscopo oggi'],
  tr: ['günlük burç yorumu', 'bugün'],
}

export function horoscopeKeywords(locale: Locale, type: 'overview' | 'weekly' | 'lifeArea' | 'daily', signName?: string, area?: LifeArea) {
  const keywords = [...BASE_KEYWORDS[locale], ...(type === 'daily' ? DAILY_KEYWORDS[locale] : TYPE_KEYWORDS[type][locale])]
  if (signName) keywords.push(signName)
  if (area) keywords.push(LIFE_AREA_KEYWORDS[area][locale])
  return keywords.join(', ')
}

/** v1 getArticleSection: weekly → "Wochenhoroskop", life area → the area's section name. */
export const WEEKLY_SECTION: Record<Locale, string> = {
  de: 'Wochenhoroskop',
  en: 'Weekly Horoscope',
  es: 'Horóscopo Semanal',
  fr: 'Horoscope de la semaine',
  it: 'Oroscopo settimanale',
  tr: 'Haftalık Burç Yorumu',
}

export const LIFE_AREA_SECTION: Record<LifeArea, Record<Locale, string>> = {
  love: { de: 'Liebeshoroskop', en: 'Love Horoscope', es: 'Horóscopo del Amor', fr: 'Horoscope amour', it: "Oroscopo dell'amore", tr: 'Aşk Burç Yorumu' },
  career: { de: 'Berufshoroskop', en: 'Career Horoscope', es: 'Horóscopo Laboral', fr: 'Horoscope carrière', it: 'Oroscopo del lavoro', tr: 'Kariyer Burç Yorumu' },
  finance: { de: 'Finanzhoroskop', en: 'Finance Horoscope', es: 'Horóscopo Financiero', fr: 'Horoscope finances', it: 'Oroscopo delle finanze', tr: 'Finans Burç Yorumu' },
  health: { de: 'Gesundheitshoroskop', en: 'Health Horoscope', es: 'Horóscopo de Salud', fr: 'Horoscope santé', it: 'Oroscopo della salute', tr: 'Sağlık Burç Yorumu' },
}
