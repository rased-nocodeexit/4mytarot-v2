/**
 * Written issues of the monthly horoscope (/de/horoskope/monat/…, /en/horoscopes/monthly/… and
 * the other languages of src/routes/monthly.ts), one file per language and month in this folder
 * ("de-2027-01.ts", "en-2027-01.ts"), keyed by "YYYY-MM". The URLs carry no month: each page
 * shows the issue of the current Zurich month, or, while that month has no issue, the newest
 * earlier one; before the first issue's month (the first issue goes live in late December), the
 * first issue. See monthlyIssueKey().
 *
 * New month: write it in all six languages (the pages are linked to each other by hreflang, so
 * no language should lag behind). Copy the previous files, rewrite every text against that
 * month's computed sky (src/features/astro/monthly/sky.ts) and add one line per language to
 * ISSUES below. The non-German issues are written natively for their market from the same sky
 * and the same key days as the German one, not translated word for word. The tests in
 * src/features/astro/monthly/content.test.ts check sections, lengths, dates, wording and
 * distinctness for every issue listed here.
 */
import type { Language } from '../../i18n/types'
import type { ZodiacKey } from '../../lib/astroDay'
import { DE_2027_01 } from './de-2027-01'
import { DE_2027_02 } from './de-2027-02'
import { EN_2027_01 } from './en-2027-01'
import { EN_2027_02 } from './en-2027-02'
import { ES_2027_01 } from './es-2027-01'
import { ES_2027_02 } from './es-2027-02'
import { FR_2027_01 } from './fr-2027-01'
import { FR_2027_02 } from './fr-2027-02'
import { IT_2027_01 } from './it-2027-01'
import { IT_2027_02 } from './it-2027-02'
import { TR_2027_01 } from './tr-2027-01'
import { TR_2027_02 } from './tr-2027-02'

export interface MonthlyKeyDay {
  /** Zurich day "YYYY-MM-DD" of a computed event of the month (checked by the tests). */
  date: string
  /** What happens in the sky, e.g. "Neumond im Steinbock". */
  title: string
  /** What it can mean for this sign. */
  text: string
}

export interface MonthlySignText {
  /** Meta description, about 140–155 characters. */
  description: string
  /** One sentence for the sign's card on the hub. */
  teaser: string
  overview: string[]
  love: string[]
  career: string[]
  /** Mood and energy; never health advice. */
  wellbeing: string[]
  keyDays: MonthlyKeyDay[]
}

export interface MonthlyIssue {
  /** "YYYY-MM" */
  key: string
  year: number
  month: number
  /** When the issue went online, and its last editorial change (Article JSON-LD, sitemap lastmod). */
  published: Date
  modified: Date
  /** Hub: intro under the h1 and the reading of the month as a whole. */
  hubIntro: string
  hubOverview: string[]
  signs: Record<ZodiacKey, MonthlySignText>
}

const ISSUES: Partial<Record<Language, Record<string, MonthlyIssue>>> = {
  de: { '2027-01': DE_2027_01, '2027-02': DE_2027_02 },
  en: { '2027-01': EN_2027_01, '2027-02': EN_2027_02 },
  es: { '2027-01': ES_2027_01, '2027-02': ES_2027_02 },
  it: { '2027-01': IT_2027_01, '2027-02': IT_2027_02 },
  fr: { '2027-01': FR_2027_01, '2027-02': FR_2027_02 },
  tr: { '2027-01': TR_2027_01, '2027-02': TR_2027_02 },
}

export const monthKey = (year: number, month: number) => `${year}-${String(month).padStart(2, '0')}`

/** Every issue key of a language, oldest first. */
export function monthlyIssueKeys(locale: Language): string[] {
  return Object.keys(ISSUES[locale] ?? {}).sort()
}

export function monthlyIssue(locale: Language, key: string): MonthlyIssue | null {
  return ISSUES[locale]?.[key] ?? null
}

/**
 * The issue to show in a given month: that month's own issue; else the newest earlier issue (a
 * month whose texts are not written yet keeps the last one); else, before the first issue's
 * month, the first issue (it goes live a few days early on purpose). Null without issues.
 */
export function monthlyIssueKey(keys: readonly string[], current: string): string | null {
  const sorted = [...keys].sort()
  if (!sorted.length) return null
  if (sorted.includes(current)) return current
  const earlier = sorted.filter((k) => k < current)
  return earlier.length ? earlier[earlier.length - 1] : sorted[0]
}

/** Year and month of an instant in Swiss time (the horoscope month flips at midnight Zurich). */
export function zurichMonth(date: Date): { year: number; month: number } {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Zurich', year: 'numeric', month: '2-digit' }).formatToParts(date)
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value)
  return { year: get('year'), month: get('month') }
}

/** The issue shown at instant `now` (injectable for tests), or null in a language without issues. */
export function monthlyIssueAt(locale: Language, now: Date): MonthlyIssue | null {
  const { year, month } = zurichMonth(now)
  const key = monthlyIssueKey(monthlyIssueKeys(locale), monthKey(year, month))
  return key ? monthlyIssue(locale, key) : null
}

/**
 * When the visible content of the (year-free) monthly pages last changed, for sitemap lastmod and
 * Article dateModified: the issue's last edit, but never before the day it replaced the previous
 * issue, the 1st of its month (an issue written in December for February goes live on 1
 * February, not on the day it was written). The first issue is shown from the day it went
 * online (monthlyIssueKey), so its own date counts. A month without an issue keeps the date of
 * the issue still shown.
 */
export function monthlyIssueShownModified(locale: Language, issue: MonthlyIssue): Date {
  if (issue.key === monthlyIssueKeys(locale)[0]) return issue.modified
  const firstDay = new Date(Date.UTC(issue.year, issue.month - 1, 1))
  return issue.modified > firstDay ? issue.modified : firstDay
}
