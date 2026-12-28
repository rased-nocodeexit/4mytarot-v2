'use client'

/** "What is my zodiac sign?": date of birth → sun sign, with a note when the Sun changed sign that day. */
import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight, ChevronDown } from 'lucide-react'
import { ZODIAC_SIGNS } from '@core/data/zodiacSigns'
import type { ZodiacKey } from '@core/lib/astroDay'
import { LIFE_PATH_YEAR_MIN, daysInMonth } from '@core/utils/lifePath'
import type { CalendarZone } from '@/features/calendar/zone'
import { field } from '@/features/reading/ui'
import { cn } from '@/ui/cn'
import { buttonClass } from '@/ui/primitives'
import type { SignFinderCopy } from './signFinderCopy'
import { sunSignOn, type SunSign } from './sunSign'
import { WESTERN_TINTS } from './tints'

const select = cn(field, 'cursor-pointer appearance-none pr-10 font-semibold')
const labelClass = 'px-1 text-xs font-bold uppercase tracking-[0.14em] text-ink-muted'

function Select({ label, value, onChange, options, className }: { label: string; value: number; onChange: (v: number) => void; options: { value: number; label: string }[]; className?: string }) {
  return (
    <label className={cn('flex min-w-0 flex-col gap-1.5 text-left', className)}>
      <span className={labelClass}>{label}</span>
      <span className="relative block">
        <select className={select} value={value} onChange={(e) => onChange(Number(e.target.value))}>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown aria-hidden className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
      </span>
    </label>
  )
}

export function SignFinder({
  copy,
  zone,
  maxYear,
  monthNames,
  names,
  hrefs,
}: {
  copy: Pick<SignFinderCopy, 'day' | 'month' | 'year' | 'submit' | 'result' | 'change' | 'read'>
  zone: CalendarZone
  maxYear: number
  monthNames: string[]
  names: Record<string, string>
  hrefs: Record<string, string>
}) {
  const [day, setDay] = useState(1)
  const [month, setMonth] = useState(1)
  const [year, setYear] = useState(1990)
  const [result, setResult] = useState<SunSign | null>(null)
  const monthDays = daysInMonth(month, year)
  const safeDay = Math.min(day, monthDays)
  // A changed date clears the old answer, so the two never disagree on screen.
  const pick = (set: (v: number) => void) => (v: number) => {
    set(v)
    setResult(null)
  }
  const found: ZodiacKey[] = result ? [result.sign, ...(result.change ? [result.change.sign] : [])] : []

  return (
    <div className="max-w-3xl">
      <form
        className="grid grid-cols-[0.8fr_1.4fr] items-end gap-3 rounded-3xl bg-surface-sunken p-3 ring-1 ring-line sm:grid-cols-[0.7fr_1.2fr_0.9fr_auto]"
        onSubmit={(e) => {
          e.preventDefault()
          setResult(sunSignOn(year, month, safeDay, zone))
        }}
      >
        <Select label={copy.day} value={safeDay} onChange={pick(setDay)} options={Array.from({ length: monthDays }, (_, i) => ({ value: i + 1, label: String(i + 1) }))} />
        <Select label={copy.month} value={month} onChange={pick(setMonth)} options={monthNames.map((m, i) => ({ value: i + 1, label: m }))} />
        <Select
          label={copy.year}
          value={year}
          onChange={pick(setYear)}
          options={Array.from({ length: maxYear - LIFE_PATH_YEAR_MIN + 1 }, (_, i) => ({ value: maxYear - i, label: String(maxYear - i) }))}
          className="col-span-2 sm:col-span-1"
        />
        <button type="submit" className={buttonClass('primary', 'lg', 'col-span-2 sm:col-span-1')}>
          {copy.submit}
        </button>
      </form>

      <div aria-live="polite">
        {result ? (
          <div className="mt-4 rounded-3xl bg-surface-raised p-5 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-6">
            <p className={labelClass}>{copy.result}</p>
            <ul className="mt-3 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-8">
              {found.map((key) => {
                const sign = ZODIAC_SIGNS.find((s) => s.key === key)!
                return (
                  <li key={key} className="flex items-center gap-4">
                    <span aria-hidden className={cn('grid size-14 shrink-0 place-items-center rounded-full text-3xl leading-none', WESTERN_TINTS[sign.element].orb)}>
                      {sign.symbol}
                      {'︎'}
                    </span>
                    <span>
                      <span className="block font-serif text-[1.7rem] leading-tight text-ink">{names[key]}</span>
                      <Link href={hrefs[key]} className="mt-1 inline-flex min-h-6 items-center gap-1.5 font-semibold text-accent underline-offset-4 hover:underline">
                        {copy.read.replace('{sign}', names[key])}
                        <ArrowRight aria-hidden className="size-4" />
                      </Link>
                    </span>
                  </li>
                )
              })}
            </ul>
            {result.change ? (
              <p className="mt-4 leading-relaxed text-ink-muted">
                {copy.change.replace('{hour}', String(result.change.hour)).replace('{from}', names[result.sign]).replace('{to}', names[result.change.sign])}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  )
}
