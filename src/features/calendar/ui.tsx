/**
 * Server components of the moon and retrograde calendars. No client JS: tables, links and
 * the phase discs are plain HTML/SVG. Colours only through the semantic tokens, so both
 * themes work (docs/DESIGN.md).
 */
import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { ZODIAC_SIGNS } from '@core/data/zodiacSigns'
import { Glyph, cardClass, chipActiveClass, chipClass, labelCapsClass } from '@/features/astro/lumen'
import { intlLocale } from '@/features/astro/shared'
import { calendarYears, isCalendarYear } from '@/routes/calendar'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { cn } from '@/ui/cn'
import { h3Class } from '@/ui/page'
import { LinkGrid } from '@/ui/primitives'
import {
  PLANETS,
  shiftMonth,
  zoneDayKey,
  zoneMidnight,
  type MoonDay,
  type MoonMonth,
  type PlanetKey,
  type RetroPeriod,
  type SignKey,
  type Station,
} from './astro'
import { calendarCopy, monthName } from './copy'
import { zoneOf } from './zone'

type SignName = (sign: SignKey) => string

export const SIGN_SYMBOL = Object.fromEntries(ZODIAC_SIGNS.map((s) => [s.key, s.symbol])) as Record<SignKey, string>
export const PLANET_SYMBOL: Record<PlanetKey, string> = {
  mercury: '☿',
  venus: '♀',
  mars: '♂',
  jupiter: '♃',
  saturn: '♄',
  uranus: '♅',
  neptune: '♆',
  pluto: '♇',
}

// ---------------------------------------------------------------------------
// Formatting (the page's zone and language, ./zone.ts)
// ---------------------------------------------------------------------------

export function formatTime(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(intlLocale(locale), { timeZone: zoneOf(locale), hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(iso))
}

export function formatDateTime(iso: string, locale: Locale, withYear = true): string {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    timeZone: zoneOf(locale),
    day: 'numeric',
    month: 'short',
    ...(withYear ? { year: 'numeric' } : {}),
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(iso))
}

/** A "YYYY-MM-DD" day key; noon UTC + UTC formatting so no zone can shift the day. */
export function formatDay(key: string, locale: Locale, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(intlLocale(locale), { ...options, timeZone: 'UTC' }).format(new Date(`${key}T12:00:00Z`))
}

const percent = (value: number, locale: Locale) => new Intl.NumberFormat(intlLocale(locale), { style: 'percent' }).format(value / 100)

const position = (s: Station, signName: SignName) => `${s.degree}°${String(s.minute).padStart(2, '0')}′ ${signName(s.sign)}`

// ---------------------------------------------------------------------------
// Moon disc
// ---------------------------------------------------------------------------

/**
 * The Moon as seen from the northern hemisphere for a Moon–Sun elongation (0 new, 180 full):
 * the lit limb is a half circle, the terminator a half ellipse whose width follows cos(e).
 */
export function MoonDisc({ elongation, className }: { elongation: number; className?: string }) {
  const e = ((elongation % 360) + 360) % 360
  const r = 20
  const rx = Math.abs(Math.cos((e * Math.PI) / 180)) * r
  const waxing = e < 180
  const crescent = e < 90 || e > 270
  // Waxing: lit on the right. Top → bottom along the limb, back along the terminator.
  const limbSweep = waxing ? 1 : 0
  const termSweep = waxing ? (crescent ? 0 : 1) : crescent ? 1 : 0
  const d = `M24 4 A${r} ${r} 0 0 ${limbSweep} 24 44 A${rx.toFixed(2)} ${r} 0 0 ${termSweep} 24 4 Z`
  return (
    <svg viewBox="0 0 48 48" aria-hidden className={cn('shrink-0 text-accent', className)}>
      <circle cx="24" cy="24" r={r} fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
      {e > 3 && e < 357 ? <path d={d} fill="currentColor" /> : null}
    </svg>
  )
}

// ---------------------------------------------------------------------------
// Moon month
// ---------------------------------------------------------------------------

/** The four main phases of a month as tiles: disc, name in sign, exact time, journaling question. */
export function MainPhases({ locale, data, signName }: { locale: Locale; data: MoonMonth; signName: SignName }) {
  const c = calendarCopy(locale).moon
  const elongation = { newMoon: 0, firstQuarter: 90, fullMoon: 180, lastQuarter: 270 }
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {data.quarters.map((q) => {
        const sign = q.sign
        return (
          <li key={q.time} className={cn(cardClass, 'flex flex-col gap-3 p-5')}>
            <div className="flex items-center gap-3">
              <MoonDisc elongation={elongation[q.phase]} className="size-11" />
              <div className="min-w-0">
                <h3 className="font-serif text-[1.3rem] leading-tight text-ink">{c.phaseInSign(c.phases[q.phase].name, signName(sign))}</h3>
                <p className="text-sm text-ink-muted">
                  <time dateTime={q.time}>{formatDateTime(q.time, locale)}</time>
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-ink-muted">
              <span className="font-semibold text-ink">{c.question}:</span> {c.phases[q.phase].question} {c.signs[sign].question}
            </p>
          </li>
        )
      })}
    </ul>
  )
}

/**
 * Sign change and void-of-course start of a day, in time order in the DOM (a void period can
 * begin after the day's ingress, and screen readers read the source order).
 */
function DayNotes({ locale, day, signName }: { locale: Locale; day: MoonDay; signName: SignName }) {
  const c = calendarCopy(locale).moon
  const notes: { time: string; node: ReactNode }[] = []
  if (day.voidStart) {
    notes.push({
      time: day.voidStart,
      node: (
        <>
          {c.voidFrom}{' '}
          <time dateTime={day.voidStart} className="tabular-nums text-ink">
            {formatTime(day.voidStart, locale)}
          </time>
          {day.voidEnd && zoneDayKey(new Date(day.voidEnd), zoneOf(locale)) !== day.date ? (
            <>
              {' – '}
              <time dateTime={day.voidEnd} className="tabular-nums text-ink">
                {formatDateTime(day.voidEnd, locale, false)}
              </time>
            </>
          ) : null}
        </>
      ),
    })
  }
  if (day.ingress) {
    notes.push({
      time: day.ingress.time,
      node: (
        <>
          {c.enters} <Glyph symbol={SIGN_SYMBOL[day.ingress.sign]} className="text-accent" /> {signName(day.ingress.sign)}{' '}
          <time dateTime={day.ingress.time} className="tabular-nums text-ink">
            {formatTime(day.ingress.time, locale)}
          </time>
        </>
      ),
    })
  }
  return notes
    .sort((a, b) => a.time.localeCompare(b.time))
    .map((n) => (
      <span key={n.time} className="block">
        {n.node}
      </span>
    ))
}

/** Day-by-day table: an accessible <table> with a caption, inside a focusable scroll region. */
export function MoonTable({ locale, data, signName, captionId }: { locale: Locale; data: MoonMonth; signName: SignName; captionId: string }) {
  const c = calendarCopy(locale).moon
  const name = monthName(locale, data.month)
  return (
    <div
      role="region"
      aria-labelledby={captionId}
      tabIndex={0}
      className="glass overflow-x-auto rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      <table className="w-full min-w-[38rem] border-collapse text-left text-sm">
        <caption id={captionId} className="px-5 pb-2 pt-5 text-left text-ink-muted sm:px-6">
          {c.tableCaption(name, data.year)}
        </caption>
        <thead>
          <tr className="border-b border-line">
            {[c.th.day, c.th.phase, c.th.sign, c.th.notes].map((label) => (
              <th key={label} scope="col" className={cn(labelCapsClass, 'px-4 py-3 first:pl-5 sm:first:pl-6')}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.days.map((d) => (
            <tr key={d.date} className={cn('border-b border-line last:border-b-0', d.quarter && 'bg-accent-soft')}>
              <th scope="row" className="whitespace-nowrap px-4 py-2.5 pl-5 font-normal sm:pl-6">
                <time dateTime={d.date} className="text-ink">
                  <span className="text-ink-muted">{formatDay(d.date, locale, { weekday: 'short' })}</span>{' '}
                  <span className="font-semibold tabular-nums">{formatDay(d.date, locale, { day: 'numeric', month: 'short' })}</span>
                </time>
              </th>
              <td className="px-4 py-2.5">
                <span className="flex items-center gap-2.5">
                  <MoonDisc elongation={d.elongation} className="size-6" />
                  <span>
                    <span className={cn('text-ink', d.quarter && 'font-semibold')}>{c.phases[d.phase].name}</span>
                    {d.quarter ? (
                      <>
                        {' · '}
                        <time dateTime={d.quarter.time} className="font-semibold tabular-nums text-ink">
                          {formatTime(d.quarter.time, locale)}
                        </time>
                      </>
                    ) : null}
                    <span className="block text-xs tabular-nums text-ink-muted">
                      {percent(d.illumination, locale)} {c.illumination}
                    </span>
                  </span>
                </span>
              </td>
              <td className="whitespace-nowrap px-4 py-2.5 text-ink">
                <Glyph symbol={SIGN_SYMBOL[d.sign]} className="mr-1.5 text-accent" />
                {signName(d.sign)}
              </td>
              <td className="px-4 py-2.5 text-ink-muted">
                <DayNotes locale={locale} day={d} signName={signName} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const navLinkClass = cn(chipClass, 'gap-1.5')

/** Previous / next month and the twelve months of the year, as real links. */
export function MonthNav({ locale, year, month }: { locale: Locale; year: number; month: number }) {
  const c = calendarCopy(locale).moon
  const prev = shiftMonth(year, month, -1)
  const next = shiftMonth(year, month, 1)
  const link = (y: number, m: number) => href(locale, { key: 'moonCalendarMonth', year: y, month: m })
  return (
    <nav aria-label={c.monthsOfYear(year)} className="flex flex-col gap-5">
      <div className="flex flex-wrap justify-between gap-3">
        {isCalendarYear(prev.year) ? (
          <Link href={link(prev.year, prev.month)} className={navLinkClass} rel="prev">
            <ArrowLeft className="size-4" aria-hidden />
            <span className="sr-only">{c.prevMonth}: </span>
            {monthName(locale, prev.month)} {prev.year}
          </Link>
        ) : (
          <span />
        )}
        {isCalendarYear(next.year) ? (
          <Link href={link(next.year, next.month)} className={navLinkClass} rel="next">
            <span className="sr-only">{c.nextMonth}: </span>
            {monthName(locale, next.month)} {next.year}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        ) : null}
      </div>
      <div>
        <p className="mb-3">
          <Link href={href(locale, { key: 'moonCalendarYear', year })} className={cn(labelCapsClass, 'inline-flex items-center gap-1.5 hover:text-ink')}>
            {c.monthsOfYear(year)}
            <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </p>
        <ul className="flex flex-wrap gap-2">
          {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
            <li key={m}>
              <Link
                href={link(year, m)}
                aria-current={m === month ? 'page' : undefined}
                className={cn(chipClass, 'capitalize', m === month && chipActiveClass)}
              >
                {monthName(locale, m)}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}

/** The twelve months starting at (year, month), skipping any outside the calendar range. */
export function MonthLinks({ locale, year, month, count = 12 }: { locale: Locale; year: number; month: number; count?: number }) {
  const items = Array.from({ length: count }, (_, i) => shiftMonth(year, month, i)).filter((m) => isCalendarYear(m.year))
  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
      {items.map((m) => (
        <li key={`${m.year}-${m.month}`} className="flex">
          <Link href={href(locale, { key: 'moonCalendarMonth', year: m.year, month: m.month })} className={cn(chipClass, 'w-full justify-between capitalize')}>
            <span>{monthName(locale, m.month)}</span>
            <span className="tabular-nums text-ink-muted">{m.year}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

// ---------------------------------------------------------------------------
// Retrogrades
// ---------------------------------------------------------------------------

/**
 * One track per planet over the year with its retrograde stretches. Decorative (aria-hidden):
 * the same dates are in the lists below it.
 */
export function RetroTimeline({ locale, year, periods }: { locale: Locale; year: number; periods: Record<PlanetKey, RetroPeriod[]> }) {
  const c = calendarCopy(locale)
  const start = zoneMidnight(year, 1, 1, zoneOf(locale)).getTime()
  const end = zoneMidnight(year + 1, 1, 1, zoneOf(locale)).getTime()
  const pct = (iso: string) => Math.min(100, Math.max(0, ((new Date(iso).getTime() - start) / (end - start)) * 100))
  return (
    <div aria-hidden className={cn(cardClass, 'p-5 sm:p-7')}>
      <div className="mb-3 grid grid-cols-[5.5rem_1fr] gap-3 sm:grid-cols-[7rem_1fr]">
        <span />
        <div className="grid grid-cols-12 text-center text-[0.65rem] uppercase tracking-wider text-ink-muted">
          {c.months.map((m) => (
            <span key={m}>{m.slice(0, 1)}</span>
          ))}
        </div>
      </div>
      <ul className="flex flex-col gap-2.5">
        {PLANETS.map((planet) => (
          <li key={planet} className="grid grid-cols-[5.5rem_1fr] items-center gap-3 sm:grid-cols-[7rem_1fr]">
            <span className="flex items-center gap-2 truncate text-sm text-ink">
              <Glyph symbol={PLANET_SYMBOL[planet]} className="text-accent" />
              {c.retro.planets[planet].name}
            </span>
            <span className="relative h-3 rounded-full bg-surface-sunken ring-1 ring-line">
              {periods[planet].map((p) => {
                const left = pct(p.start.time)
                const width = Math.max(pct(p.end.time) - left, 0.6)
                return <span key={p.start.time} className="absolute inset-y-0 rounded-full bg-accent" style={{ left: `${left}%`, width: `${width}%` }} />
              })}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Per planet: its note and each retrograde period with both stations (date, time, degree, sign). */
export function RetroPlanetList({
  locale,
  year,
  periods,
  signName,
}: {
  locale: Locale
  year: number
  periods: Record<PlanetKey, RetroPeriod[]>
  signName: SignName
}) {
  const c = calendarCopy(locale).retro
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {PLANETS.map((planet) => (
        <li key={planet} className={cn(cardClass, 'p-5 sm:p-7')}>
          <article>
            <h3 className={cn(h3Class, 'flex items-center gap-3')}>
              <span className="grid size-10 place-items-center rounded-full bg-accent-soft text-accent ring-1 ring-line">
                <Glyph symbol={PLANET_SYMBOL[planet]} className="text-xl" />
              </span>
              {c.planets[planet].name}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">{c.planets[planet].note}</p>
            {periods[planet].length ? (
              <ol className="mt-4 flex flex-col gap-3">
                {periods[planet].map((p) => (
                  <li key={p.start.time} className="rounded-2xl bg-surface-sunken p-4 text-sm ring-1 ring-line">
                    <p className="text-ink">
                      <span className="font-semibold">{c.stationRetrograde}</span> <time dateTime={p.start.time}>{formatDateTime(p.start.time, locale)}</time>
                      <span className="block text-ink-muted">{position(p.start, signName)}</span>
                    </p>
                    <p className="mt-2 text-ink">
                      <span className="font-semibold">{c.stationDirect}</span> <time dateTime={p.end.time}>{formatDateTime(p.end.time, locale)}</time>
                      <span className="block text-ink-muted">{position(p.end, signName)}</span>
                    </p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-4 rounded-2xl bg-surface-sunken p-4 text-sm text-ink-muted ring-1 ring-line">{c.none(year)}</p>
            )}
          </article>
        </li>
      ))}
    </ul>
  )
}

/** Compact table of a year's periods (hub page). */
export function RetroTable({
  locale,
  year,
  periods,
  signName,
  captionId,
}: {
  locale: Locale
  year: number
  periods: Record<PlanetKey, RetroPeriod[]>
  signName: SignName
  captionId: string
}) {
  const c = calendarCopy(locale).retro
  const rows = PLANETS.flatMap((planet) => periods[planet])
  return (
    <div
      role="region"
      aria-labelledby={captionId}
      tabIndex={0}
      className="glass overflow-x-auto rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
        <caption id={captionId} className="px-5 pb-2 pt-5 text-left text-ink-muted sm:px-6">
          {c.tableCaption(year)}
        </caption>
        <thead>
          <tr className="border-b border-line">
            {[c.th.planet, c.th.retrograde, c.th.direct].map((label) => (
              <th key={label} scope="col" className={cn(labelCapsClass, 'px-4 py-3 first:pl-5 sm:first:pl-6')}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr key={`${p.planet}-${p.start.time}`} className="border-b border-line last:border-b-0">
              <th scope="row" className="whitespace-nowrap px-4 py-2.5 pl-5 text-left font-semibold text-ink sm:pl-6">
                <Glyph symbol={PLANET_SYMBOL[p.planet]} className="mr-2 text-accent" />
                {c.planets[p.planet].name}
              </th>
              {[p.start, p.end].map((s) => (
                <td key={s.time} className="px-4 py-2.5 text-ink">
                  <time dateTime={s.time}>{formatDateTime(s.time, locale)}</time>
                  <span className="block text-xs text-ink-muted">{position(s, signName)}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Every calendar year as a link (the current page's year marked). */
export function YearLinks({ locale, current, label }: { locale: Locale; current?: number; label: string }) {
  const years = calendarYears()
  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap gap-2">
        {years.map((y) => (
          <li key={y}>
            <Link
              href={href(locale, { key: 'retrogradesYear', year: y })}
              aria-current={y === current ? 'page' : undefined}
              className={cn(chipClass, 'tabular-nums', y === current && chipActiveClass)}
            >
              {y}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/** Related pages, all real links. */
export function RelatedLinks({ locale, exclude }: { locale: Locale; exclude: 'moonCalendar' | 'retrogradePlanets' }) {
  const c = calendarCopy(locale).related
  const items = [
    { href: href(locale, { key: 'moonSigns' }), text: c.moonSigns },
    { href: href(locale, { key: 'horoscopesOverview' }), text: c.horoscopes },
    { href: href(locale, { key: 'reading' }), text: c.reading },
    ...(exclude === 'moonCalendar'
      ? [{ href: href(locale, { key: 'retrogradePlanets' }), text: c.retrogrades }]
      : [{ href: href(locale, { key: 'moonCalendar' }), text: c.moonCalendar }]),
  ]
  return <LinkGrid className="lg:grid-cols-4" items={items.map((i) => ({ href: i.href, title: i.text[0], description: i.text[1] }))} />
}
