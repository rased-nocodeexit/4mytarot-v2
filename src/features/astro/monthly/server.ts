import 'server-only'
import { cacheLife } from 'next/cache'
import { monthlyIssueAt, zurichMonth, type MonthlyIssue } from '@core/data/monthlyHoroscope'
import { calendarNow } from '@/features/calendar/server'
import type { Locale } from '@/routes/locales'
import { monthSky, type MonthSky } from './sky'

/** A month's sky never changes: computed once, then cached for as long as Next allows. */
export async function getMonthSky(year: number, month: number): Promise<MonthSky> {
  'use cache'
  cacheLife('max')
  return monthSky(year, month)
}

/**
 * The issue shown now and the current Zurich month. The clock is read only through
 * calendarNow() (short cacheLife), so the pages switch to a new issue at the turn of the month
 * without a rebuild.
 */
export async function currentMonthlyIssue(locale: Locale): Promise<{ issue: MonthlyIssue; current: { year: number; month: number } } | null> {
  const now = await calendarNow()
  const date = new Date(now.iso)
  const issue = monthlyIssueAt(locale, date)
  return issue ? { issue, current: zurichMonth(date) } : null
}
