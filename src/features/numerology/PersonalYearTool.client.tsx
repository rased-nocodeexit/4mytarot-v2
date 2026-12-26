'use client'

/**
 * Personal year calculator inside the life path page: day and month of birth → the number for
 * the page's year, its working and its text. The form stays visible, so another birthday is one
 * change away. The nine texts are also in the server-rendered list below it.
 */
import { useState } from 'react'
import { ChevronDown, Sparkles } from 'lucide-react'
import { daysInMonth } from '@core/utils/lifePath'
import { styles } from '@/features/reading/motion'
import { field, overline } from '@/features/reading/ui'
import { cn } from '@/ui/cn'
import { buttonClass } from '@/ui/primitives'
import { personalYearCalc } from './personalYearCalc'

const LEAP_YEAR = 2000
const label = 'px-1 text-xs font-bold uppercase tracking-[0.14em] text-ink-muted'
const select = cn(field, 'cursor-pointer appearance-none pr-10 font-semibold')

function Select({ name, value, onChange, options }: { name: string; value: number; onChange: (value: number) => void; options: { value: number; text: string }[] }) {
  return (
    <label className="flex flex-col gap-1.5 text-left">
      <span className={label}>{name}</span>
      <span className="relative block">
        <select className={select} value={value} onChange={(e) => onChange(Number(e.target.value))}>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.text}
            </option>
          ))}
        </select>
        <ChevronDown aria-hidden className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
      </span>
    </label>
  )
}

export function PersonalYearTool({
  year,
  monthNames,
  copy,
}: {
  year: number
  monthNames: string[]
  /** `headings` and `texts`: index 0 = personal year 1. */
  copy: { day: string; month: string; submit: string; yours: string; headings: string[]; texts: readonly string[] }
}) {
  const [day, setDay] = useState(1)
  const [month, setMonth] = useState(1)
  const [result, setResult] = useState<{ calc: string; result: number } | null>(null)
  const days = daysInMonth(month, LEAP_YEAR)
  const safeDay = Math.min(day, days)
  // A changed birthday makes the shown number stale.
  const change = (set: (value: number) => void) => (value: number) => {
    set(value)
    setResult(null)
  }

  return (
    <div className="mb-6 rounded-3xl bg-surface-raised p-4 shadow-[var(--shadow-card)] ring-1 ring-line sm:mb-8 sm:p-6">
      <form
        className="grid grid-cols-[0.8fr_1.4fr] items-end gap-3 sm:grid-cols-[8rem_14rem_auto] sm:justify-start"
        onSubmit={(e) => {
          e.preventDefault()
          setResult(personalYearCalc(safeDay, month, year))
        }}
      >
        <Select name={copy.day} value={safeDay} onChange={change(setDay)} options={Array.from({ length: days }, (_, i) => ({ value: i + 1, text: String(i + 1) }))} />
        <Select name={copy.month} value={month} onChange={change(setMonth)} options={monthNames.map((text, i) => ({ value: i + 1, text }))} />
        <button type="submit" className={buttonClass('primary', 'md', 'col-span-2 w-full sm:col-span-1 sm:w-auto')}>
          <Sparkles className="size-5" aria-hidden />
          {copy.submit}
        </button>
      </form>
      <div aria-live="polite">
        {result ? (
          <div className={cn(styles.stepIn, 'mt-5 flex gap-4 border-t border-line pt-5 sm:gap-6')}>
            <span aria-hidden className="grid size-14 shrink-0 place-items-center rounded-full bg-accent-soft font-serif text-[2rem] leading-none text-accent ring-1 ring-accent/30 sm:size-16">
              {result.result}
            </span>
            <div className="min-w-0">
              <p className={overline}>{copy.yours}</p>
              <h3 className="mt-1 font-serif text-[1.4rem] leading-tight text-ink">{copy.headings[result.result - 1]}</h3>
              <p className="mt-2 leading-relaxed text-ink">{copy.texts[result.result - 1]}</p>
              <p className="mt-2 text-sm tabular-nums leading-relaxed text-ink-muted">{result.calc}</p>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
