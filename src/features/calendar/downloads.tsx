/**
 * Links to a year's downloads (app/feeds/moon/[file]/route.ts): the printable PDF and the iCal
 * file. Plain links to generated files, no client JS.
 */
import { CalendarPlus, FileDown } from 'lucide-react'
import { isCalendarYear } from '@/routes/calendar'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { buttonClass } from '@/ui/primitives'
import { MOON_DOWNLOAD_COPY } from './downloadCopy'

export type MoonFileType = 'pdf' | 'ics'

/** "/feeds/moon/de-2027.pdf": lives beside the RSS feed, outside the localised page routes. */
export const moonFilePath = (locale: Locale, year: number, type: MoonFileType) => `/feeds/moon/${locale}-${year}.${type}`

/** The two download buttons; `named` adds the year, for pages that are not about one year. */
export function MoonDownloads({ locale, year, named = false, className }: { locale: Locale; year: number; named?: boolean; className?: string }) {
  if (!isCalendarYear(year)) return null
  const c = MOON_DOWNLOAD_COPY[locale]
  return (
    <div data-print-hide className={cn('flex flex-wrap gap-3', className)}>
      <a href={moonFilePath(locale, year, 'pdf')} download rel="nofollow" type="application/pdf" className={buttonClass('primary', 'md')}>
        <FileDown className="size-4" aria-hidden />
        {named ? c.pdfOf(year) : c.pdf}
      </a>
      <a href={moonFilePath(locale, year, 'ics')} rel="nofollow" type="text/calendar" className={buttonClass('secondary', 'md')}>
        <CalendarPlus className="size-4" aria-hidden />
        {named ? c.icalOf(year) : c.ical}
      </a>
    </div>
  )
}
