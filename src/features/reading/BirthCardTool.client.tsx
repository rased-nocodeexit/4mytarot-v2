'use client'

/**
 * Birth-card calculator: date of birth → personality card and soul card, with the sum shown.
 * The method, the table of all constellations, the 22 texts and the FAQ are server-rendered
 * around it (app/[lang]/(site)/tarot-birth-card).
 */
import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight, Calculator, ChevronDown, RefreshCcw, Sparkles } from 'lucide-react'
import { BIRTH_YEAR_MIN, birthCards, daysInMonth, type BirthCards } from '@core/utils/birthCard'
import { cn } from '@/ui/cn'
import { buttonClass } from '@/ui/primitives'
import { TarotCardImage } from '@/ui/TarotCardImage'
import { styles } from './motion'
import { Deck, field, overline } from './ui'

const DAYS = Array.from({ length: 31 }, (_, i) => i + 1)
const select = cn(field, 'cursor-pointer appearance-none pr-10 font-semibold')

export interface BirthCardToolCopy {
  form: { day: string; month: string; year: string; submit: string }
  result: {
    overline: string
    personality: string
    soul: string
    both: string
    middle: string
    calc: string
    again: string
    lexicon: string
    yearCard: string
    reading: string
  }
}

/** "6 + 5 + 1969 = 1980", "1 + 9 + 8 + 0 = 18", "1 + 8 = 9": every line of the sum. */
function sumLines(day: number, month: number, year: number, cards: BirthCards): string[] {
  const lines = [`${day} + ${month} + ${year} = ${cards.total}`]
  for (let i = 1; i < cards.steps.length; i++) lines.push(`${String(cards.steps[i - 1]).split('').join(' + ')} = ${cards.steps[i]}`)
  return lines
}

export function BirthCardTool({
  maxYear,
  names,
  texts,
  lexicon,
  monthNames,
  links,
  copy,
}: {
  /** Latest birth year offered (the current year). */
  maxYear: number
  /** Names, birth-card texts and lexicon URLs of the 22 Major Arcana (index = card id). */
  names: string[]
  texts: string[]
  lexicon: (string | null)[]
  monthNames: string[]
  links: { yearCard: string; reading: string }
  copy: BirthCardToolCopy
}) {
  const [day, setDay] = useState(1)
  const [month, setMonth] = useState(1)
  const [year, setYear] = useState(1990)
  const [cards, setCards] = useState<BirthCards | null>(null)
  const monthDays = daysInMonth(month, year)
  const safeDay = Math.min(day, monthDays)

  if (cards) {
    const shown: { id: number; role: string }[] =
      cards.personality === cards.soul
        ? [{ id: cards.personality, role: copy.result.both }]
        : [
            { id: cards.personality, role: copy.result.personality },
            ...(cards.middle !== null ? [{ id: cards.middle, role: copy.result.middle }] : []),
            { id: cards.soul, role: copy.result.soul },
          ]
    return (
      <div className={cn(styles.stepIn, 'mx-auto max-w-4xl')} aria-live="polite">
        <p className={cn(overline, 'text-center')}>{copy.result.overline}</p>
        <div className="mx-auto mt-4 flex max-w-2xl items-start gap-3.5 rounded-3xl bg-accent-soft/70 p-4 text-ink ring-1 ring-accent/10 sm:p-5">
          <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-raised text-accent shadow-[var(--shadow-card)]">
            <Calculator className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink-muted">{copy.result.calc}</p>
            <ol className="mt-1.5 flex flex-wrap gap-x-2 gap-y-1 font-semibold tabular-nums">
              {sumLines(safeDay, month, year, cards).map((line, i) => (
                <li key={line} className="whitespace-nowrap">
                  {i > 0 ? (
                    <span aria-hidden className="mr-2 text-ink-muted">
                      →
                    </span>
                  ) : null}
                  {line}
                </li>
              ))}
            </ol>
          </div>
        </div>

        <ul className="mt-8 space-y-4">
          {shown.map(({ id, role }) => (
            <li
              key={id}
              className="grid items-start gap-5 rounded-3xl bg-surface-raised p-5 shadow-[var(--shadow-card)] ring-1 ring-line sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-7 sm:p-7"
            >
              <div className={cn(styles.scaleIn, 'relative mx-auto w-32 sm:w-40')}>
                <span aria-hidden className="absolute -inset-8 -z-10 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.3),transparent)] blur-2xl" />
                <TarotCardImage cardId={id} alt={names[id]} sizes="160px" />
              </div>
              <div className="min-w-0 text-center sm:text-left">
                <p className={cn(overline, 'text-accent')}>{role}</p>
                <h2 className="mt-2 hyphens-auto text-[2rem] font-[450] leading-[1.06] tracking-[-0.02em] text-ink sm:text-[2.5rem]">{names[id]}</h2>
                <p className="mt-4 text-left leading-relaxed text-ink">{texts[id]}</p>
                {lexicon[id] ? (
                  <Link href={lexicon[id]!} className={buttonClass('secondary', 'md', 'group mt-5 h-auto min-h-11 py-2.5 text-center leading-snug')}>
                    {copy.result.lexicon.replace(/\{card\}/g, names[id])}
                    <ArrowRight className="size-4 shrink-0 transition group-hover:translate-x-0.5" aria-hidden />
                  </Link>
                ) : null}
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <Link href={links.reading} className={buttonClass('primary', 'md', 'group')}>
            {copy.result.reading}
            <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
          </Link>
          <Link href={links.yearCard} className={buttonClass('secondary', 'md', 'group')}>
            {copy.result.yearCard}
            <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
          </Link>
          <button type="button" onClick={() => setCards(null)} className={buttonClass('ghost', 'md', 'whitespace-nowrap')}>
            <RefreshCcw className="size-4" aria-hidden />
            {copy.result.again}
          </button>
        </div>
      </div>
    )
  }

  const label = 'px-1 text-xs font-bold uppercase tracking-[0.14em] text-ink-muted'
  const years = Array.from({ length: maxYear - BIRTH_YEAR_MIN + 1 }, (_, i) => maxYear - i)
  return (
    <form
      className="mx-auto grid max-w-3xl items-center gap-10 py-2 md:grid-cols-[auto_minmax(0,1fr)] md:gap-14"
      onSubmit={(e) => {
        e.preventDefault()
        setCards(birthCards(safeDay, month, year))
      }}
    >
      <Deck className="w-28 sm:w-44" />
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
