/**
 * Pure logic of the comparison tools (v1 ZodiacComparison, MoonSignCompatibility,
 * ChinesePartnerQuiz, EastWestCompatibilityQuiz), kept out of the components so it can
 * be tested. No React, no clock except where a caller passes the year.
 */
import { CHINESE_ZODIAC_SIGNS, getChineseZodiacByYear, getYearElement } from '@core/data/chineseZodiacSigns'
import type { ChineseCompatibilityDetail } from '@core/data/chineseZodiacCompatibility'
import { getCompatibilityDetail, type CompatibilityDetail } from '@core/data/zodiacCompatibility'
import { ZODIAC_SIGNS } from '@core/data/zodiacSigns'
import { calculateMoonSign, type ZodiacSignKey } from '@core/utils/moonCalculator'
import { getZodiacSignFromDate } from '@core/utils/zodiacCalculator'
import { tintOf } from '../zodiac/tints'

export const WESTERN_KEYS = ZODIAC_SIGNS.map((s) => s.key)
export const CHINESE_KEYS = CHINESE_ZODIAC_SIGNS.map((s) => s.key)

export const isWesternKey = (v: string | null | undefined): v is string => !!v && WESTERN_KEYS.includes(v)
export const isChineseKey = (v: string | null | undefined): v is string => !!v && CHINESE_KEYS.includes(v)

/** "1990-03-21" → local calendar date (v1 used new Date(iso), which is UTC midnight and
 * gave the previous day — and the previous sign — west of Greenwich). */
export function parseIsoDate(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!m) return null
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  return Number.isNaN(d.getTime()) ? null : d
}

export interface MoonInfo {
  name: string
  moonSign: ZodiacSignKey | null
  moonIsExact: boolean
  moonIsNearBoundary: boolean
}

/** Sun sign, Moon sign (with precision flags) and Chinese animal for a birth date/time. */
export function signsForBirth(birthDate: string, birthTime: string) {
  const date = parseIsoDate(birthDate)
  if (!date) return null
  const moon = calculateMoonSign(birthDate, birthTime || null)
  return {
    sunSign: getZodiacSignFromDate(date),
    moonSign: moon?.sign ?? null,
    moonIsExact: moon?.isExact ?? false,
    moonIsNearBoundary: moon?.isNearBoundary ?? false,
    moonBoundarySign: moon?.boundaryInfo?.adjacentSign,
    chineseSign: getChineseZodiacByYear(date.getFullYear()).key,
  }
}

/** v1 ChinesePartnerQuiz.calculateSign: 1900 … current year, else null. */
export function chineseSignForYear(birthYear: string, currentYear: number): { sign: string; element: string } | null {
  const year = parseInt(birthYear, 10)
  if (Number.isNaN(year) || year < 1900 || year > currentYear) return null
  return { sign: getChineseZodiacByYear(year).key, element: getYearElement(year) }
}

/** v1 MoonSignCompatibility.getMoonCompatibilityDetail: the sun-sign table with an emotional weighting. */
export function getMoonCompatibilityDetail(moon1: string, moon2: string) {
  const base = getCompatibilityDetail(moon1, moon2)
  if (!base) return null
  const emotionalBonus = base.dynamics === 'harmonious' ? 10 : base.dynamics === 'creative_tension' ? 5 : 0
  return {
    scores: {
      overall: Math.min(100, base.scores.overall + emotionalBonus),
      emotional: Math.min(100, Math.round((base.scores.love * 1.2 + base.scores.trust * 0.8) / 2) + emotionalBonus),
      intuition: Math.min(100, Math.round((base.scores.values + base.scores.communication) / 2) + 5),
      comfort: Math.min(100, Math.round((base.scores.trust * 1.1 + base.scores.values * 0.9) / 2)),
    },
    dynamics: base.dynamics,
  }
}

export function getMoonDynamicsKey(dynamics: string): string {
  switch (dynamics) {
    case 'harmonious':
      return 'moonCompatibility.dynamics.harmonious'
    case 'creative_tension':
      return 'moonCompatibility.dynamics.creativeTension'
    case 'challenging':
      return 'moonCompatibility.dynamics.challenging'
    case 'transformative':
      return 'moonCompatibility.dynamics.transformative'
    default:
      return 'moonCompatibility.dynamics.neutral'
  }
}

/** v1 EastWest weighting: 40 % Sun, 30 % Moon (if known), 30 % Chinese; Sun 60 % without Moon. */
export function combinedScore(
  western: CompatibilityDetail | null,
  moon: CompatibilityDetail | null,
  chinese: ChineseCompatibilityDetail | null,
): number {
  if (!western || !chinese) return 0
  const sunWeight = moon ? 0.4 : 0.6
  const moonWeight = moon ? 0.3 : 0
  return Math.round(western.scores.overall * sunWeight + (moon?.scores.overall ?? 0) * moonWeight + chinese.scores.overall * 0.3)
}

/** Translation key of the premium relationship tip for a pair (order-independent). */
export const tipKeyFor = (a: string, b: string) => `zodiac.compatibility.tips.${[a, b].sort().join('_')}`

/** Element accent text in the Lumen element palette (zodiac/tints.ts), AA in both themes. */
export const elementText = (element: string) => tintOf(element).text
export const chineseElementText = (element: string) => tintOf(element, true).text

/** v1 <title> rule: over 65 characters, drop the "| 4mytarot" brand suffix first. */
export function v1Title(title: string): string {
  return title.length > 65 ? title.replace(/\s*[|–-]\s*4mytarot(\.com)?\s*$/i, '') : title
}
