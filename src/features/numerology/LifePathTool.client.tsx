'use client'

/**
 * Life path number calculator (all six languages): date of birth → life path number, with every step of the working and
 * a jump link to the number's section. Same form and result pattern as the birth-card tool;
 * the twelve texts, the method and the FAQ are server-rendered around it
 * (app/[lang]/(site)/life-path-number-calculator). Calculation: src/core/utils/lifePath.ts.
 */
import Link from 'next/link'
import { useState } from 'react'
import { ArrowDown, ArrowRight, Calculator, ChevronDown, RefreshCcw, Sparkles } from 'lucide-react'
import { LIFE_PATH_YEAR_MIN, daysInMonth, digitSumLine, lifePath, rootNumber, type LifePath, type LifePathPart } from '@core/utils/lifePath'
import { styles } from '@/features/reading/motion'
import { field, keywordChip, overline } from '@/features/reading/ui'
import { cn } from '@/ui/cn'
import { buttonClass } from '@/ui/primitives'
import { fillLifePath, lifePathAnchor, type LifePathContent, type LifePathCopy } from './content'

const DAYS = Array.from({ length: 31 }, (_, i) => i + 1)
const select = cn(field, 'cursor-pointer appearance-none pr-10 font-semibold')
export type LifePathToolCopy = Pick<LifePathCopy, 'form' | 'result'> & Pick<LifePathContent, 'numberName' | 'colon' | 'anchor'>
/** Theme and keywords of a number, for the result (the full texts stay in the HTML). */
export type LifePathSummary = { name: string; keywords: readonly string[] }

/** "1996 → 1 + 9 + 9 + 6 = 25 → 2 + 5 = 7": the digit sums of one part, after its value. */
function reductions(steps: number[]): string[] {
  return steps.slice(1).map((to, i) => digitSumLine(steps[i], to))
}

function WorkingRow({ label, start, steps, master, masterLabel }: { label: string; start: string; steps: number[]; master: boolean; masterLabel: string }) {
  return (
    <li className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-3 py-2.5 sm:grid-cols-[5.5rem_minmax(0,1fr)]">
      <span className="pt-px text-xs font-bold uppercase tracking-[0.14em] text-ink-muted">{label}</span>
      <span className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1 font-semibold tabular-nums text-ink">
        <span className="whitespace-nowrap">{start}</span>
        {reductions(steps).map((line) => (
          <span key={line} className="whitespace-nowrap">
            <span aria-hidden className="mr-2 text-ink-muted">
              →
            </span>
            {line}
          </span>
        ))}
        {master ? <span className={cn(keywordChip, 'self-center')}>{masterLabel}</span> : null}
      </span>
    </li>
  )
}

const partRow = (label: string, part: LifePathPart) => ({
  label,
  start: String(part.value),
  steps: part.steps,
  master: part.reduced > 9,
})

export function LifePathTool({
  maxYear,
  monthNames,
  summaries,
  birthCardHref,
  copy,
}: {
  /** Latest birth year offered (the current year). */
  maxYear: number
  monthNames: string[]
  /** By life path number (1-9, 11, 22, 33). */
  summaries: Record<number, LifePathSummary>
  birthCardHref: string
  copy: LifePathToolCopy
}) {
  const [day, setDay] = useState(1)
  const [month, setMonth] = useState(1)
  const [year, setYear] = useState(1990)
  const [result, setResult] = useState<LifePath | null>(null)
  const monthDays = daysInMonth(month, year)
  const safeDay = Math.min(day, monthDays)

  if (result) {
    const { number, master } = result
    const text = summaries[number]
    const root = rootNumber(number)
    const rows = [
      partRow(copy.result.day, result.day),
      partRow(copy.result.month, result.month),
      partRow(copy.result.year, result.year),
      {
        label: copy.result.sum,
        start: `${result.day.reduced} + ${result.month.reduced} + ${result.year.reduced} = ${result.sum}`,
        steps: result.sumSteps,
        master,
      },
    ]
    return (
      <div className={cn(styles.stepIn, 'mx-auto max-w-3xl')} aria-live="polite">
        <div className="grid items-center gap-6 text-center sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-9 sm:text-left">
          <div className={cn(styles.scaleIn, 'relative mx-auto grid size-36 place-items-center sm:size-44')}>
            <span aria-hidden className="absolute -inset-8 -z-10 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.35),transparent)] blur-2xl" />
            <span
              aria-hidden
              className="absolute inset-0 rounded-full bg-surface-raised shadow-[var(--shadow-card)] ring-1 ring-accent/30"
            />
            <span className="relative font-serif text-[4.5rem] leading-none tabular-nums text-accent sm:text-[5.5rem]">{number}</span>
          </div>
          <div className="min-w-0">
            <p className={overline}>{copy.result.overline}</p>
            <h2 className="mt-2 hyphens-auto text-[2.1rem] font-[450] leading-[1.06] tracking-[-0.02em] text-ink sm:text-[2.6rem]">
              {fillLifePath(copy.numberName, { n: number })}
              {copy.colon}
              {text.name}
            </h2>
            {master ? <p className="mt-2 font-semibold text-accent">{fillLifePath(copy.result.master, { root })}</p> : null}
            <ul className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
              {text.keywords.map((k) => (
                <li key={k} className={keywordChip}>
                  {k}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 rounded-3xl bg-accent-soft/70 p-4 text-ink ring-1 ring-accent/10 sm:p-6">
          <p className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.14em] text-ink-muted">
            <Calculator className="size-4 text-accent" aria-hidden />
            {copy.result.calc}
          </p>
          <ol className="mt-2 divide-y divide-line">
            {rows.map((row) => (
              <WorkingRow key={row.label} {...row} masterLabel={copy.result.masterKept} />
            ))}
          </ol>
        </div>

        <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-start">
          <a href={`#${lifePathAnchor(copy, number)}`} className={buttonClass('primary', 'md', 'group')}>
            {fillLifePath(copy.result.readMore, { n: number })}
            <ArrowDown className="size-4 transition group-hover:translate-y-0.5" aria-hidden />
          </a>
          {master ? (
            <a href={`#${lifePathAnchor(copy, root)}`} className={buttonClass('secondary', 'md', 'group')}>
              {fillLifePath(copy.result.readRoot, { root })}
              <ArrowDown className="size-4 transition group-hover:translate-y-0.5" aria-hidden />
            </a>
          ) : null}
          <button type="button" onClick={() => setResult(null)} className={buttonClass('ghost', 'md', 'whitespace-nowrap')}>
            <RefreshCcw className="size-4" aria-hidden />
            {copy.result.again}
          </button>
        </div>
        <p className="mt-5 text-center sm:text-left">
          <Link href={birthCardHref} className="group inline-flex items-center gap-1.5 font-semibold text-link underline decoration-accent/40 underline-offset-2 hover:decoration-accent">
            {copy.result.birthCard}
            <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </p>
      </div>
    )
  }

  const label = 'px-1 text-xs font-bold uppercase tracking-[0.14em] text-ink-muted'
  const years = Array.from({ length: maxYear - LIFE_PATH_YEAR_MIN + 1 }, (_, i) => maxYear - i)
  return (
    <form
      className="mx-auto grid max-w-3xl items-center gap-10 py-2 md:grid-cols-[auto_minmax(0,1fr)] md:gap-14"
      onSubmit={(e) => {
        e.preventDefault()
        setResult(lifePath(safeDay, month, year))
      }}
    >
      {/* The numbers the calculator can give, as a medallion in place of the tools' card deck. */}
      <div aria-hidden className="relative mx-auto grid size-32 place-items-center sm:size-44">
        <span className="absolute -inset-10 -z-10 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.32),transparent)] blur-2xl" />
        <span className="absolute inset-0 rounded-full bg-surface-raised shadow-[var(--shadow-card)] ring-1 ring-accent/30" />
        <span className="absolute inset-3 rounded-full border border-dashed border-accent/25" />
        <span className={cn(styles.float, 'relative text-center font-serif leading-none text-accent')}>
          <span className="block text-[3.2rem] sm:text-[4.2rem]">1–9</span>
          <span className="mt-1 block text-sm tracking-[0.2em] text-ink-muted sm:text-base">11 · 22 · 33</span>
        </span>
      </div>
      <div className="flex flex-col items-center gap-6 md:items-start">
        <div className="grid w-full grid-cols-[0.8fr_1.4fr] gap-3 rounded-3xl bg-surface-sunken p-3 ring-1 ring-line sm:grid-cols-[0.8fr_1.4fr_1.1fr]">
          <label className="flex flex-col gap-1.5 text-left">
            <span className={label}>{copy.form.day}</span>
            <span className="relative block">
              <select className={select} value={safeDay} onChange={(e) => setDay(Number(e.target.value))}>
                {DAYS.filter((d) => d <= monthDays).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <ChevronDown aria-hidden className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
            </span>
          </label>
          <label className="flex flex-col gap-1.5 text-left">
            <span className={label}>{copy.form.month}</span>
            <span className="relative block">
              <select className={select} value={month} onChange={(e) => setMonth(Number(e.target.value))}>
                {monthNames.map((m, i) => (
                  <option key={m} value={i + 1}>
                    {m}
                  </option>
                ))}
              </select>
              <ChevronDown aria-hidden className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
            </span>
          </label>
          <label className="col-span-2 flex flex-col gap-1.5 text-left sm:col-span-1">
            <span className={label}>{copy.form.year}</span>
            <span className="relative block">
              <select className={select} value={year} onChange={(e) => setYear(Number(e.target.value))}>
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
              <ChevronDown aria-hidden className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
            </span>
          </label>
        </div>
        <button type="submit" className={buttonClass('primary', 'lg', 'w-full sm:w-auto')}>
          <Sparkles className="size-5" aria-hidden />
          {copy.form.submit}
        </button>
      </div>
    </form>
  )
}
