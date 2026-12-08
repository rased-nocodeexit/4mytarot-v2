/**
 * Server UI of the yearly horoscopes: the key-period list, the year overview, the method note
 * and the link card other horoscope pages use to point at a sign's year page.
 */
import Link from 'next/link'
import { ArrowRight, CalendarRange } from 'lucide-react'
import type { WesternSign } from '@/routes/astro'
import type { Locale } from '@/routes/locales'
import { hrefOrNull } from '@/routes/registry'
import { latestYearlyHoroscopeYear } from '@/routes/yearly'
import { cn } from '@/ui/cn'
import { cardClass } from '../lumen'
import { yearlyCopy } from './copy'
import type { PeriodRow } from './rows'

/** Key periods as an ordered list of cards (a table would overflow on phones). */
export function PeriodList({ rows, label }: { rows: PeriodRow[]; label: string }) {
  return (
    <ol aria-label={label} className="grid gap-2.5 sm:gap-3">
      {rows.map((row, i) => (
        <li
          key={`${row.start ?? 'year'}-${i}`}
          className={cn(
            'grid gap-1 rounded-3xl p-4 ring-1 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-x-6 sm:p-5',
            row.strong ? 'bg-accent-soft ring-accent/25' : 'bg-surface-raised ring-line',
          )}
        >
          <p className="text-sm font-semibold text-accent sm:pt-0.5">{row.start ? <time dateTime={row.start.slice(0, 10)}>{row.when}</time> : row.when}</p>
          <div className="min-w-0">
            <p className="font-semibold text-ink">{row.what}</p>
            <p className="mt-0.5 text-sm leading-relaxed text-ink-muted">{row.forYou}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}

/** The hub's computed facts of the year as a definition list. */
export function SkyFacts({ facts }: { facts: { label: string; text: string }[] }) {
  return (
    <dl className={cn(cardClass, 'divide-y divide-line px-5 sm:px-7')}>
      {facts.map((f) => (
        <div key={f.label} className="grid gap-1 py-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6">
          <dt className="font-semibold text-ink">{f.label}</dt>
          <dd className="text-[0.98rem] leading-relaxed text-ink-muted">{f.text}</dd>
        </div>
      ))}
    </dl>
  )
}

export function MethodNote({ paragraphs }: { paragraphs: string[] }) {
  return (
    <div className="max-w-3xl space-y-4 text-[1.05rem] leading-relaxed text-ink-muted">
      {paragraphs.map((p) => (
        <p key={p}>{p}</p>
      ))}
    </div>
  )
}

/**
 * Link to the newest yearly horoscope of a sign, for the sign profile and the daily and weekly
 * pages. Renders nothing in languages without yearly pages.
 */
export function YearlyHoroscopeLink({ locale, sign, signName, className }: { locale: Locale; sign: WesternSign; signName: string; className?: string }) {
  const year = latestYearlyHoroscopeYear(locale)
  const copy = yearlyCopy(locale)
  const url = year ? hrefOrNull(locale, { key: 'yearlyHoroscopeSign', year, sign }) : null
  if (!year || !copy || !url) return null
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
        <CalendarRange className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-serif text-[1.2rem] leading-snug text-ink sm:text-[1.3rem]">{copy.linkLabel(year, signName)}</span>
        <span className="mt-0.5 block text-sm leading-relaxed text-ink-muted">{copy.linkTeaser(year)}</span>
      </span>
      <ArrowRight aria-hidden className="size-4 shrink-0 text-ink-muted transition group-hover:translate-x-0.5 group-hover:text-ink motion-reduce:transform-none" />
    </Link>
  )
}
