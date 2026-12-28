/** The sign finder and the "zodiac signs by month" table of the zodiac overview (server side). */
import Link from 'next/link'
import { ZODIAC_ORDER, type ZodiacKey } from '@core/lib/astroDay'
import { bodyLongitude, daysInMonth, signOf, zoneDayKey, zoneMidnight } from '@/features/calendar/astro'
import { monthName } from '@/features/calendar/copy'
import { formatDay, formatTime } from '@/features/calendar/ui'
import { zoneOf, type CalendarZone } from '@/features/calendar/zone'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { PageSection } from '@/ui/page'
import { cardClass, labelCapsClass } from '../lumen'
import { SignFinder } from './SignFinder.client'
import { SIGN_FINDER_COPY } from './signFinderCopy'

export interface SunChange {
  month: number
  from: ZodiacKey
  to: ZodiacKey
  /** ISO instant of the ingress. */
  time: string
}

/** The Sun's twelve sign changes of a year, one per calendar month of the zone, to the second. */
export function sunChanges(year: number, zone: CalendarZone): SunChange[] {
  const at = (t: number) => signOf(bodyLongitude('sun', new Date(t)))
  return Array.from({ length: 12 }, (_, i) => {
    const month = i + 1
    let lo = zoneMidnight(year, month, 1, zone).getTime()
    let hi = zoneMidnight(year, month, daysInMonth(year, month), zone).getTime()
    const from = at(lo)
    while (hi - lo > 1000) {
      const mid = (lo + hi) / 2
      if (at(mid) === from) lo = mid
      else hi = mid
    }
    return { month, from, to: ZODIAC_ORDER[(ZODIAC_ORDER.indexOf(from) + 1) % 12], time: new Date(hi).toISOString() }
  })
}

export function SignFinderSection({ locale, names, hrefs, maxYear }: { locale: Locale; names: Record<string, string>; hrefs: Record<string, string>; maxYear: number }) {
  const c = SIGN_FINDER_COPY[locale]
  return (
    <PageSection id="sign-finder" title={c.title} intro={<p>{c.intro}</p>}>
      <SignFinder
        copy={{ day: c.day, month: c.month, year: c.year, submit: c.submit, result: c.result, change: c.change, read: c.read }}
        zone={zoneOf(locale)}
        maxYear={maxYear}
        monthNames={Array.from({ length: 12 }, (_, i) => monthName(locale, i + 1))}
        names={names}
        hrefs={hrefs}
      />
    </PageSection>
  )
}

export function SignMonthsSection({ locale, names, hrefs, year }: { locale: Locale; names: Record<string, string>; hrefs: Record<string, string>; year: number }) {
  const c = SIGN_FINDER_COPY[locale]
  const zone = zoneOf(locale)
  const fill = (s: string) => s.replace('{year}', String(year))
  const cell = 'px-3 py-2.5 align-top sm:px-4'
  const sign = (key: ZodiacKey) => (
    <Link href={hrefs[key]} className="font-semibold text-ink underline-offset-4 hover:underline">
      {names[key]}
    </Link>
  )
  return (
    <PageSection id="signs-by-month" title={fill(c.tableTitle)} intro={<p>{fill(c.tableIntro)}</p>}>
      <div className={cn(cardClass, 'max-w-3xl overflow-hidden')}>
        <table className="w-full border-collapse text-left text-[0.95rem]">
          <caption className="sr-only">{fill(c.tableTitle)}</caption>
          <thead className="bg-surface-sunken">
            <tr className={labelCapsClass}>
              <th scope="col" className={cell}>
                {c.colMonth}
              </th>
              <th scope="col" className={cn(cell, 'hidden sm:table-cell')}>
                {c.colStart}
              </th>
              <th scope="col" className={cell}>
                {c.colChange}
              </th>
              <th scope="col" className={cell}>
                {c.colThen}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {sunChanges(year, zone).map((r) => (
              <tr key={r.month}>
                <th scope="row" className={cn(cell, 'font-normal text-ink')}>
                  {monthName(locale, r.month)}
                  <span className="block text-sm sm:hidden">{sign(r.from)}</span>
                </th>
                <td className={cn(cell, 'hidden sm:table-cell')}>{sign(r.from)}</td>
                <td className={cn(cell, 'tabular-nums')}>
                  <time dateTime={r.time}>
                    {formatDay(zoneDayKey(new Date(r.time), zone), locale, { day: 'numeric', month: 'short' })}
                    <span className="text-ink-muted">, {formatTime(r.time, locale)}</span>
                  </time>
                </td>
                <td className={cell}>{sign(r.to)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 max-w-3xl text-sm leading-relaxed text-ink-muted">{c.tableNote}</p>
    </PageSection>
  )
}
