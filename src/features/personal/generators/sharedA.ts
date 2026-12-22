/** Helpers shared by the batch-A generators (v1 generate-* edge functions). Pure module. */
import { AiError } from './types'

/** v1 LANGUAGE_NAMES (target language named in the prompt). */
export const LANGUAGE_NAMES: Record<string, string> = {
  de: 'Deutsch',
  en: 'English',
  es: 'Español',
  fr: 'Français',
  it: 'Italiano',
  tr: 'Türkçe',
}

/** v1 German sign names (ZODIAC_NAMES of the daily/morning/weekly-energy functions). */
export const ZODIAC_NAMES_DE: Record<string, string> = {
  aries: 'Widder',
  taurus: 'Stier',
  gemini: 'Zwillinge',
  cancer: 'Krebs',
  leo: 'Löwe',
  virgo: 'Jungfrau',
  libra: 'Waage',
  scorpio: 'Skorpion',
  sagittarius: 'Schütze',
  capricorn: 'Steinbock',
  aquarius: 'Wassermann',
  pisces: 'Fische',
}

export const SIGN_ELEMENTS: Record<string, string> = {
  aries: 'fire',
  taurus: 'earth',
  gemini: 'air',
  cancer: 'water',
  leo: 'fire',
  virgo: 'earth',
  libra: 'air',
  scorpio: 'water',
  sagittarius: 'fire',
  capricorn: 'earth',
  aquarius: 'air',
  pisces: 'water',
}

/**
 * v1 rethrew AI_RATE_LIMIT / AI_PAYMENT_REQUIRED and fell back to its canned text on every
 * other failure. A missing key used to mean "fallback" too; v2 fails clearly instead
 * (AI_UNAVAILABLE), so that one propagates as well.
 */
export function isFatalAiError(error: unknown): boolean {
  return error instanceof AiError && (error.code === 'AI_RATE_LIMIT' || error.code === 'AI_PAYMENT_REQUIRED' || error.code === 'AI_UNAVAILABLE')
}

/**
 * Used-up credit or spending limit. Providers that are not Gemini answer this with 403 or 429
 * instead of 402 (e.g. "Your team … has either used all available credits or reached its monthly
 * spending limit"). It must count as AI_PAYMENT_REQUIRED: that error stops the horoscope job at
 * once, where a plain AI_ERROR let every text spend its attempts in a few minutes (21 Dec 2026).
 */
export function isCreditExhausted(answer: { status: number; detail: string | null }): boolean {
  if (answer.status !== 403 && answer.status !== 429) return false
  return /credit|spending limit|billing|insufficient (balance|funds|quota)|exceeded your (current )?quota/i.test(answer.detail ?? '')
}

/** "for a person with Sun in X and Moon in Y" (v1 personalization string). */
export function personalization(sunName: string | null, moonName: string | null): string {
  if (sunName && moonName) return `for a person with Sun in ${sunName} and Moon in ${moonName}`
  if (sunName) return `for a person with Sun in ${sunName}`
  if (moonName) return `for a person with Moon in ${moonName}`
  return ''
}
