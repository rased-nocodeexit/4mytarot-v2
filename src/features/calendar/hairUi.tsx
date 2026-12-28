/**
 * Hair-cutting days on the moon calendar: one month in three rows, a year as a compact table and
 * the next favourable days on the hub. Server components; dates from ./hairDays.ts.
 */
import { Fragment } from 'react'
import Link from 'next/link'
import { Info } from 'lucide-react'
import { Glyph, cardClass, labelCapsClass } from '@/features/astro/lumen'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { cn } from '@/ui/cn'
import type { MoonMonth, SignKey } from './astro'
import { monthName } from './copy'
import { HAIR_COPY } from './hairCopy'
import { dayRuns, hairDays, type HairDay } from './hairDays'
import { SIGN_SYMBOL, formatDay } from './ui'
import { zoneOf } from './zone'

type SignName = (sign: SignKey) => string

export function HairNote({ locale }: { locale: Locale }) {
  return (
    <p className="mt-4 flex max-w-3xl gap-3 text-sm leading-relaxed text-ink-muted">
      <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-accent" />
      <span>{HAIR_COPY[locale].note}</span>
    </p>
  )
}

function DayChip({ day, locale, signName }: { day: HairDay; locale: Locale; signName: SignName }) {
  return (
    <li className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-surface-raised px-3 text-sm text-ink ring-1 ring-line">
      <time dateTime={day.date} className="whitespace-nowrap font-semibold tabular-nums">
        {formatDay(day.date, locale, { weekday: 'short', day: 'numeric' })}
      </time>
      <Glyph symbol={SIGN_SYMBOL[day.sign]} className="text-accent" />
      <span className="sr-only">{signName(day.sign)}</span>
    </li>
  )
}

/** The favourable days of one month (waxing, waning) and the days avoided. */
export function HairMonth({ locale, data, signName }: { locale: Locale; data: MoonMonth; signName: SignName }) {
  const c = HAIR_COPY[locale]
  const days = hairDays(data.days, zoneOf(locale))
  return (
    <>
      <div className="glass divide-y divide-line rounded-3xl px-5 sm:px-7">
        {(['waxing', 'waning', 'avoid'] as const).map((key) => (
          <div key={key} className="grid gap-3 py-4 sm:grid-cols-[17rem_minmax(0,1fr)] sm:items-center sm:gap-6 sm:py-5">
            <div>
              <h3 className="font-serif text-[1.2rem] leading-tight text-ink">{c[key].title}</h3>
              <p className="mt-1 text-sm leading-snug text-ink-muted">{c[key].hint}</p>
            </div>
            {days[key].length ? (
              <ul className="flex flex-wrap gap-2">
                {days[key].map((d) => (
                  <DayChip key={d.date} day={d} locale={locale} signName={signName} />
                ))}
              </ul>
            ) : (
              <p className="text-sm text-ink-muted">{c.none}</p>
            )}
          </div>
        ))}
      </div>
      <HairNote locale={locale} />
    </>
  )
}

/** "18.–21., 30." in German, "18–21, 30" elsewhere; a run never breaks over two lines. */
function Runs({ days, locale }: { days: readonly HairDay[]; locale: Locale }) {
  const dot = locale === 'de' ? '.' : ''
  return dayRuns(days).map(([from, to], i, all) => (
    <Fragment key={from}>
      <span className="whitespace-nowrap">
        {from === to ? `${from}${dot}` : `${from}${dot}–${to}${dot}`}
        {i < all.length - 1 ? ',' : ''}
      </span>{' '}
    </Fragment>
  ))
}

/** The twelve months of a year; the month names link to the month pages. */
export function HairYearTable({ locale, months }: { locale: Locale; months: readonly MoonMonth[] }) {
  const c = HAIR_COPY[locale]
  const captionId = 'hair-year-caption'
  return (
    <>
      <div className="glass overflow-hidden rounded-3xl">
        <table className="w-full border-collapse text-left text-sm">
          <caption id={captionId} className="px-4 pb-2 pt-5 text-left text-ink-muted sm:px-6">
            {c.yearCaption(months[0].year)}
          </caption>
          <thead>
            <tr className="border-b border-line align-bottom">
              {[c.month, c.good, c.avoid.short].map((label) => (
                <th key={label} scope="col" className={cn(labelCapsClass, 'px-2 py-3 tracking-[0.08em] first:pl-4 last:pr-4 sm:px-4 sm:tracking-[0.18em] sm:first:pl-6')}>
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {months.map((m) => {
              const days = hairDays(m.days, zoneOf(locale))
              return (
                <tr key={m.month} className="border-b border-line last:border-b-0">
                  <th scope="row" className="px-2 py-1 pl-4 font-normal sm:px-4 sm:pl-6">
                    <Link
                      href={href(locale, { key: 'moonCalendarMonth', year: m.year, month: m.month })}
                      className="inline-flex min-h-10 items-center font-semibold capitalize text-ink underline decoration-line underline-offset-4 hover:decoration-accent"
                    >
                      {monthName(locale, m.month)}
                    </Link>
                  </th>
                  <td className="px-2 py-1.5 tabular-nums sm:px-4">
                    {(['waxing', 'waning'] as const).map((key) =>
                      days[key].length ? (
                        <span key={key} className="block sm:mr-5 sm:inline-block">
                          <span className="font-semibold text-ink">
                            <Runs days={days[key]} locale={locale} />
                          </span>
                          <span className="text-ink-muted">{c[key].short}</span>
                        </span>
                      ) : null,
                    )}
                  </td>
                  <td className="px-2 py-1.5 pr-4 tabular-nums text-ink-muted sm:px-4">
                    <Runs days={days.avoid} locale={locale} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <HairNote locale={locale} />
    </>
  )
}

/** Hub: the next favourable days as small cards. */
export function HairNextDays({ locale, days, signName }: { locale: Locale; days: readonly HairDay[]; signName: SignName }) {
  const c = HAIR_COPY[locale]
  return (
    <>
      <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-6">
        {days.map((d) => (
          <li key={d.date} className={cn(cardClass, 'p-4')}>
            <time dateTime={d.date} className="block font-serif text-[1.2rem] leading-tight text-ink">
              {formatDay(d.date, locale, { weekday: 'short', day: 'numeric', month: 'short' })}
            </time>
            <p className="mt-1.5 text-sm leading-snug text-ink-muted">
              <Glyph symbol={SIGN_SYMBOL[d.sign]} className="mr-1 text-accent" />
              {signName(d.sign)}, {d.waxing ? c.waxing.short : c.waning.short}
            </p>
          </li>
        ))}
      </ul>
      <HairNote locale={locale} />
    </>
  )
}
