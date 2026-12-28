/**
 * Server components shared by the moon-calendar year page and the "next full moon" page: the
 * full-moon and new-moon tables, the eclipse list, the year navigation and the print styles.
 * Plain HTML (no client JS) except the print button.
 */
import Link from 'next/link'
import { Glyph, cardClass, chipActiveClass, chipClass, labelCapsClass } from '@/features/astro/lumen'
import { intlLocale } from '@/features/astro/shared'
import { isCalendarYear } from '@/routes/calendar'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { cn } from '@/ui/cn'
import { h3Class } from '@/ui/page'
import { zoneDayKey, zoneParts, type SignKey } from './astro'
import { monthName } from './copy'
import { zoneOffsetHours, type FullMoon, type LunarEclipse, type LunarEclipseKind, type NewMoon, type SolarEclipse } from './moonYear'
import { moonYearCopy } from './moonYearCopy'
import { MoonDisc, SIGN_SYMBOL, formatDay, formatTime } from './ui'
import { zoneOf } from './zone'

type SignName = (sign: SignKey) => string

/** "MEZ" / "MESZ" (CET / CEST, or TSİ on the Turkish pages) for an instant. */
export function zoneLabel(iso: string, locale: Locale): string {
  const z = moonYearCopy(locale).zone
  return zoneOffsetHours(new Date(iso), zoneOf(locale)) === 2 ? z.summer : z.winter
}

/** "13:17 Uhr MEZ" style: local time plus the zone. */
export function timeWithZone(iso: string, locale: Locale): string {
  return `${formatTime(iso, locale)}${moonYearCopy(locale).oClock} ${zoneLabel(iso, locale)}`
}

/** Local calendar date of an instant, e.g. "Fr., 22. Januar". */
export function localDate(iso: string, locale: Locale, options: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'long' }): string {
  return formatDay(zoneDayKey(new Date(iso), zoneOf(locale)), locale, options)
}

export const formatKm = (km: number, locale: Locale) => `${new Intl.NumberFormat(intlLocale(locale)).format(km)} ${moonYearCopy(locale).km}`

const monthOf = (iso: string, locale: Locale) => {
  const p = zoneParts(new Date(iso), zoneOf(locale))
  return { year: p.year, month: p.month }
}

const tableWrap = 'glass overflow-x-auto rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-2 print:overflow-visible'
const thClass = cn(labelCapsClass, 'px-4 py-3 first:pl-5 sm:first:pl-6')
const linkClass = 'font-semibold text-ink underline decoration-line underline-offset-4 hover:decoration-accent'

/**
 * Full moons as a table. The date links to its month page (when that month is in the calendar
 * range), so every row leads to the day-by-day view.
 */
export function FullMoonTable({
  locale,
  rows,
  signName,
  caption,
  captionId,
  withYear = false,
  lunarEclipses = [],
}: {
  locale: Locale
  rows: (FullMoon & { lunarEclipse?: LunarEclipseKind | null })[]
  signName: SignName
  caption: string
  captionId: string
  withYear?: boolean
  lunarEclipses?: LunarEclipse[]
}) {
  const c = moonYearCopy(locale)
  const dateOptions: Intl.DateTimeFormatOptions = withYear
    ? { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }
    : { weekday: 'short', day: 'numeric', month: 'long' }
  return (
    <div role="region" aria-labelledby={captionId} tabIndex={0} className={tableWrap}>
      <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
        <caption id={captionId} className="px-5 pb-2 pt-5 text-left text-ink-muted sm:px-6">
          {caption}
        </caption>
        <thead>
          <tr className="border-b border-line">
            {[c.th.date, c.th.time, c.th.sign, c.th.distance, c.th.notes].map((label) => (
              <th key={label} scope="col" className={thClass}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((f) => {
            const m = monthOf(f.time, locale)
            const eclipse = f.lunarEclipse ?? lunarEclipses.find((e) => Math.abs(new Date(e.peak).getTime() - new Date(f.time).getTime()) < 86_400_000)?.kind
            const notes = [f.supermoon ? c.supermoon : null, f.blueMoon ? c.blueMoon : null, eclipse ? c.lunarEclipse[eclipse] : null].filter(Boolean)
            const date = localDate(f.time, locale, dateOptions)
            return (
              <tr key={f.time} className={cn('border-b border-line last:border-b-0', notes.length > 0 && 'bg-accent-soft')}>
                <th scope="row" className="whitespace-nowrap px-4 py-2.5 pl-5 font-normal sm:pl-6">
                  <time dateTime={zoneDayKey(new Date(f.time), zoneOf(locale))}>
                    {isCalendarYear(m.year) ? (
                      <Link href={href(locale, { key: 'moonCalendarMonth', year: m.year, month: m.month })} className={linkClass}>
                        {date}
                      </Link>
                    ) : (
                      <span className="font-semibold text-ink">{date}</span>
                    )}
                  </time>
                </th>
                <td className="whitespace-nowrap px-4 py-2.5 tabular-nums text-ink">
                  <time dateTime={f.time}>{timeWithZone(f.time, locale)}</time>
                </td>
                <td className="whitespace-nowrap px-4 py-2.5 text-ink">
                  <Glyph symbol={SIGN_SYMBOL[f.sign]} className="mr-1.5 text-accent" />
                  {signName(f.sign)}
                </td>
                <td className="whitespace-nowrap px-4 py-2.5 tabular-nums text-ink-muted">{formatKm(f.distanceKm, locale)}</td>
                <td className="px-4 py-2.5 text-ink">{notes.join(' · ')}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

/** New moons of a year; a solar eclipse on that new moon is named in the last column. */
export function NewMoonTable({
  locale,
  rows,
  signName,
  caption,
  captionId,
  solarEclipses,
}: {
  locale: Locale
  rows: NewMoon[]
  signName: SignName
  caption: string
  captionId: string
  solarEclipses: SolarEclipse[]
}) {
  const c = moonYearCopy(locale)
  return (
    <div role="region" aria-labelledby={captionId} tabIndex={0} className={tableWrap}>
      <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
        <caption id={captionId} className="px-5 pb-2 pt-5 text-left text-ink-muted sm:px-6">
          {caption}
        </caption>
        <thead>
          <tr className="border-b border-line">
            {[c.th.date, c.th.time, c.th.sign, c.th.notes].map((label) => (
              <th key={label} scope="col" className={thClass}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((n) => {
            const m = monthOf(n.time, locale)
            const eclipse = solarEclipses.find((e) => Math.abs(new Date(e.peak).getTime() - new Date(n.time).getTime()) < 86_400_000)
            return (
              <tr key={n.time} className={cn('border-b border-line last:border-b-0', eclipse && 'bg-accent-soft')}>
                <th scope="row" className="whitespace-nowrap px-4 py-2.5 pl-5 font-normal sm:pl-6">
                  <time dateTime={zoneDayKey(new Date(n.time), zoneOf(locale))}>
                    <Link href={href(locale, { key: 'moonCalendarMonth', year: m.year, month: m.month })} className={linkClass}>
                      {localDate(n.time, locale)}
                    </Link>
                  </time>
                </th>
                <td className="whitespace-nowrap px-4 py-2.5 tabular-nums text-ink">
                  <time dateTime={n.time}>{timeWithZone(n.time, locale)}</time>
                </td>
                <td className="whitespace-nowrap px-4 py-2.5 text-ink">
                  <Glyph symbol={SIGN_SYMBOL[n.sign]} className="mr-1.5 text-accent" />
                  {signName(n.sign)}
                </td>
                <td className="px-4 py-2.5 text-ink">{eclipse ? c.solarEclipse[eclipse.kind] : null}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

/** Lunar and solar eclipses of a year, each with its visibility from the page's reference place. */
export function EclipseList({ locale, lunar, solar }: { locale: Locale; lunar: LunarEclipse[]; solar: SolarEclipse[] }) {
  const c = moonYearCopy(locale).year
  const k = moonYearCopy(locale)
  const when = (iso: string) => `${localDate(iso, locale, { weekday: 'long', day: 'numeric', month: 'long' })}, ${timeWithZone(iso, locale)}`
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <section aria-labelledby="lunar-eclipses" className={cn(cardClass, 'p-5 sm:p-7 print:break-inside-avoid')}>
        <h3 id="lunar-eclipses" className={cn(h3Class, 'flex items-center gap-3')}>
          <MoonDisc elongation={180} className="size-9" />
          {c.lunarTitle}
        </h3>
        <ul className="mt-4 flex flex-col gap-3">
          {lunar.map((e) => (
            <li key={e.peak} className="rounded-2xl bg-surface-sunken p-4 text-sm ring-1 ring-line">
              <p className="font-semibold text-ink">{k.lunarEclipse[e.kind]}</p>
              <p className="mt-1 text-ink">
                {c.peak}: <time dateTime={e.peak}>{when(e.peak)}</time>
              </p>
              <p className="text-ink-muted">
                {c.duration}: <time dateTime={e.start}>{formatTime(e.start, locale)}</time>–<time dateTime={e.end}>{formatTime(e.end, locale)}</time>
                {k.oClock} {zoneLabel(e.start, locale)}
              </p>
              <p className="mt-2 text-ink">{c.lunarVisibility[e.visibility]}</p>
              {e.kind === 'penumbral' && e.visibility !== 'none' ? <p className="mt-1 text-ink-muted">{c.penumbralNote}</p> : null}
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="solar-eclipses" className={cn(cardClass, 'p-5 sm:p-7 print:break-inside-avoid')}>
        <h3 id="solar-eclipses" className={cn(h3Class, 'flex items-center gap-3')}>
          <MoonDisc elongation={0} className="size-9" />
          {c.solarTitle}
        </h3>
        <ul className="mt-4 flex flex-col gap-3">
          {solar.map((e) => (
            <li key={e.peak} className="rounded-2xl bg-surface-sunken p-4 text-sm ring-1 ring-line">
              <p className="font-semibold text-ink">{k.solarEclipse[e.kind]}</p>
              <p className="mt-1 text-ink">
                {c.worldwidePeak}: <time dateTime={e.peak}>{when(e.peak)}</time>
              </p>
              <p className="mt-2 text-ink">
                {e.local
                  ? (e.local.visibility === 'visible' ? c.solarSeen : c.solarPartly)(e.local.obscurationPercent, formatTime(e.local.peak, locale))
                  : c.solarNone}
              </p>
            </li>
          ))}
        </ul>
        {solar.some((e) => e.local) ? <p className="mt-4 text-sm leading-relaxed text-ink-muted">{c.solarSafety}</p> : null}
      </section>
    </div>
  )
}

/** Year pages as chips, the current one marked (links only inside the calendar range). */
export function MoonYearLinks({ locale, years, current, label }: { locale: Locale; years: number[]; current?: number; label: string }) {
  const c = moonYearCopy(locale)
  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap gap-2">
        {years.filter(isCalendarYear).map((y) => (
          <li key={y}>
            <Link
              href={href(locale, { key: 'moonCalendarYear', year: y })}
              aria-current={y === current ? 'page' : undefined}
              className={cn(chipClass, y === current && chipActiveClass)}
            >
              {c.yearLabel(y)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/** "22. Januar" for running text. */
export const dayAndMonth = (iso: string, locale: Locale) => localDate(iso, locale, { day: 'numeric', month: 'long' })

/** Month name of a full moon's local date (for "two full moons in May"). */
export const localMonthName = (iso: string, locale: Locale) => monthName(locale, zoneParts(new Date(iso), zoneOf(locale)).month)

/**
 * Print stylesheet of the calendar pages: light paper colours, no site chrome or decoration,
 * tables unclipped. Rendered by the page itself, so it applies to these pages only.
 */
export function PrintStyles() {
  const css = `@media print {
  :root, [data-theme], .bg-ink-950, .bg-ink-900, .bg-stone-950, .bg-stone-900 {
    color-scheme: light !important;
    --surface: #fff !important; --surface-raised: #fff !important; --surface-sunken: #fff !important;
    --ink: #111 !important; --ink-muted: #444 !important; --line: #bbb !important;
    --accent: #6b4a12 !important; --accent-soft: #f3ead8 !important; --link: #111 !important;
    --glass: #fff !important; --glass-strong: #fff !important; --sh-card: none !important;
  }
  html, body { background: #fff !important; }
  .site-header, body footer, .aurora, .stars, [data-print-hide], [role='dialog'][aria-labelledby='consent-title'] { display: none !important; }
  .reveal, .scene-in, .scene-art, .scene-rule, .home-reveal { animation: none !important; opacity: 1 !important; transform: none !important; }
  header:not(.site-header) { min-height: 0 !important; padding-top: 0 !important; padding-bottom: 1rem !important; }
  .glass, .aura-ring { backdrop-filter: none !important; box-shadow: none !important; }
  table { page-break-inside: auto; }
  tr { break-inside: avoid; }
  a { text-decoration: none !important; }
}`
  return <style>{css}</style>
}
