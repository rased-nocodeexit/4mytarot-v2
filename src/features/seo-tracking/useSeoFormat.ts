'use client'

import { useMemo } from 'react'
import { useI18n } from '@/i18n/client'
import type { Locale } from '@/routes/locales'
import { resultsPage } from './insights'

const utcDay = (iso: string) => new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso)

/** Node and browsers put different thin spaces around the dash of a range (hydration mismatch). */
const plainSpaces = (text: string) => text.replace(/[\u2009\u202f]/g, ' ')

/** Numbers, dates and the texts (adminv2.seoTracking.*) of the page "SEO-Erfolgskontrolle". */
export function useSeoFormat() {
  const { t, locale } = useI18n()
  return useMemo(() => {
    const numberLocale = locale === 'de' ? 'de-CH' : locale
    const tr = (key: string, vars?: Record<string, string | number>) => t(`adminv2.seoTracking.${key}`, vars)
    const dayMonth = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', day: 'numeric', month: 'short' })
    const full = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' })
    const languages = new Intl.DisplayNames([locale], { type: 'language' })
    const num = (n: number) => n.toLocaleString(numberLocale)
    return {
      tr,
      num,
      percent: (share: number, digits = 1) => `${(share * 100).toLocaleString(numberLocale, { maximumFractionDigits: digits })} %`,
      /** Average place as a whole number, "–" when we were not shown. */
      place: (position: number) => (position > 0 ? num(Math.round(position)) : '–'),
      placeWithPage: (position: number) => tr('placeWithPage', { place: num(Math.round(position)), page: num(resultsPage(position)) }),
      dayMonth: (iso: string) => dayMonth.format(utcDay(iso)),
      date: (iso: string | null) => (iso ? full.format(utcDay(iso)) : '–'),
      range: (from: string, to: string) => plainSpaces(dayMonth.formatRange(utcDay(from), utcDay(to))),
      language: (l: Locale) => languages.of(l) ?? l.toUpperCase(),
      path: (url: string) => url.replace(/^https?:\/\/[^/]+/, ''),
    }
  }, [t, locale])
}
