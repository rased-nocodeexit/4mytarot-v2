import 'server-only'
import { cacheLife } from 'next/cache'
import { monthlyIssueAt, monthlyIssueShownModified, zurichMonth, type MonthlyIssue } from '@core/data/monthlyHoroscope'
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
 * without a rebuild. `modified` is the date the shown content last changed (dateModified, like the
 * sitemap's lastmod): an issue goes live on the 1st of its month, not on the day it was written.
 */
export async function currentMonthlyIssue(
  locale: Locale,
): Promise<{ issue: MonthlyIssue; modified: Date; current: { year: number; month: number } } | null> {
  const now = await calendarNow()
  const date = new Date(now.iso)
  const issue = monthlyIssueAt(locale, date)
  return issue ? { issue, modified: monthlyIssueShownModified(locale, issue), current: zurichMonth(date) } : null
}
