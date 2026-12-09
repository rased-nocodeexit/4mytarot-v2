/**
 * Server UI of the monthly horoscope: the computed sky of the month, the written key days of a
 * sign, the issue note and the link card other pages use to point at a sign's monthly page.
 */
import Link from 'next/link'
import { ArrowRight, CalendarDays, Info } from 'lucide-react'
import type { MonthlyKeyDay } from '@core/data/monthlyHoroscope'
import type { WesternSign } from '@/routes/astro'
import type { Locale } from '@/routes/locales'
import { hrefOrNull } from '@/routes/registry'
import { cn } from '@/ui/cn'
import { cardClass } from '../lumen'
import { monthlyCopy } from './copy'
import type { SkyRow } from './rows'

const rowClass = (strong: boolean) =>
  cn('grid gap-1 rounded-3xl p-4 ring-1 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-x-6 sm:p-5', strong ? 'bg-accent-soft ring-accent/25' : 'bg-surface-raised ring-line')

/** The month's computed events as an ordered list of cards (a table would overflow on phones). */
export function SkyList({ rows, background, backgroundTitle, label }: { rows: SkyRow[]; background: { what: string; when: string | null }[]; backgroundTitle: string; label: string }) {
  return (
    <div className="grid gap-6">
      <ol aria-label={label} className="grid gap-2.5 sm:gap-3">
        {rows.map((row) => (
          <li key={`${row.time}-${row.what}`} className={rowClass(row.strong)}>
            <p className="text-sm font-semibold text-accent sm:pt-0.5">
              <time dateTime={row.time}>{row.when}</time>
            </p>
            <p className="min-w-0 font-semibold text-ink">{row.what}</p>
          </li>
        ))}
      </ol>
      {background.length ? (
        <div>
          <h3 className="font-sans text-base font-bold text-ink">{backgroundTitle}</h3>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {background.map((b) => (
              <li key={b.what} className="rounded-2xl bg-surface-sunken/70 px-4 py-3 ring-1 ring-line">
                <span className="font-semibold text-ink">{b.what}</span>
                {b.when ? <span className="block text-sm text-ink-muted">{b.when}</span> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}

/** The written key days of one sign; the date is computed, the text is the reading. */
export function KeyDayList({ days, label, intl }: { days: MonthlyKeyDay[]; label: string; intl: string }) {
  const fmt = new Intl.DateTimeFormat(intl, { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'long' })
  return (
    <ol aria-label={label} className="grid gap-2.5 sm:gap-3">
      {days.map((d) => (
        <li key={`${d.date}-${d.title}`} className={rowClass(false)}>
          <p className="text-sm font-semibold text-accent sm:pt-0.5">
            <time dateTime={d.date}>{fmt.format(new Date(`${d.date}T12:00:00Z`))}</time>
          </p>
          <div className="min-w-0">
            <p className="font-semibold text-ink">{d.title}</p>
            <p className="mt-0.5 text-[0.98rem] leading-relaxed text-ink-muted">{d.text}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}

/** "Vorab online" / "folgt in Kürze" when the issue shown is not the current month's. */
export function IssueNote({ text }: { text: string }) {
  return (
    <p className="mt-4 inline-flex max-w-2xl items-start gap-2 rounded-2xl bg-surface-sunken/70 px-4 py-3 text-sm leading-relaxed text-ink-muted ring-1 ring-line">
      <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-accent" />
      {text}
    </p>
  )
}

/**
 * Link to a sign's monthly horoscope, for the sign profile. Month-free wording, so the linking
 * page needs no clock. Renders nothing in languages without monthly pages.
 */
export function MonthlyHoroscopeLink({ locale, sign, signName, className }: { locale: Locale; sign: WesternSign; signName: string; className?: string }) {
  const copy = monthlyCopy(locale)
  const url = hrefOrNull(locale, { key: 'monthlyHoroscopeSign', sign })
  if (!copy || !url) return null
  return (
    <Link
      href={url}
      className={cn(
        cardClass,
        'group flex items-center gap-4 p-4 no-underline transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-float)] hover:ring-accent/40 motion-reduce:transform-none sm:p-5',
        className,
      )}
    >
      <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent ring-1 ring-accent/20">
        <CalendarDays className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-serif text-[1.2rem] leading-snug text-ink sm:text-[1.3rem]">{copy.linkLabel(signName)}</span>
        <span className="mt-0.5 block text-sm leading-relaxed text-ink-muted">{copy.linkTeaser}</span>
      </span>
      <ArrowRight aria-hidden className="size-4 shrink-0 text-ink-muted transition group-hover:translate-x-0.5 group-hover:text-ink motion-reduce:transform-none" />
    </Link>
  )
}
