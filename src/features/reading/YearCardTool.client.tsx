'use client'

/**
 * Year-card calculator (v1 pages/YearCard.tsx). The result shows the card, the calculation path,
 * the theme, the card's reflection questions and a practical example; the method, the 22 themes
 * and the FAQ are server-rendered.
 */
import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight, Calculator, ChevronDown, Lightbulb, RefreshCcw, Sparkles } from 'lucide-react'
import { yearCard, yearCardPath } from '@core/utils/yearCard'
import { cn } from '@/ui/cn'
import { buttonClass } from '@/ui/primitives'
import { TarotCardImage } from '@/ui/TarotCardImage'
import { styles } from './motion'
import { Deck, field, overline } from './ui'

const DAYS = Array.from({ length: 31 }, (_, i) => i + 1)
const select = cn(field, 'cursor-pointer appearance-none pr-10 font-semibold')
const fill = (text: string, vars: { year: number; card?: string }) => text.replace(/\{year\}/g, String(vars.year)).replace(/\{card\}/g, vars.card ?? '')

export function YearCardTool({
  defaultYear,
  names,
  themes,
  lexicon,
  monthNames,
  reflection,
  copy,
}: {
  defaultYear: number
  /** Names, themes and lexicon URLs of the 22 Major Arcana (index = card id). */
  names: string[]
  themes: string[]
  lexicon: (string | null)[]
  monthNames: string[]
  /** Result headings and, per card id 0–21, its questions and example (@core/data/yearCardReflection). */
  reflection: { labels: { path: string; questions: string; example: string }; cards: { questions: string[]; example: string }[] }
  copy: { form: { day: string; month: string; year: string; submit: string }; result: string; again: string; readMore: string }
}) {
  const [day, setDay] = useState(1)
  const [month, setMonth] = useState(1)
  const [year, setYear] = useState(defaultYear)
  const [cardId, setCardId] = useState<number | null>(null)
  const daysInMonth = new Date(Date.UTC(2000, month, 0)).getUTCDate()

  if (cardId !== null) {
    const name = names[cardId]
    const readMore = fill(copy.readMore, { year: defaultYear, card: name })
    const { questions = [], example = '' } = reflection.cards[cardId] ?? {}
    return (
      <div
        className={cn(styles.stepIn, 'mx-auto grid max-w-3xl items-center gap-8 text-center md:grid-cols-[auto_minmax(0,1fr)] md:items-start md:gap-12 md:text-left')}
        aria-live="polite"
      >
        <div className={cn(styles.scaleIn, 'relative mx-auto w-44 sm:w-52 md:sticky md:top-28')}>
          <span aria-hidden className="absolute -inset-10 -z-10 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.3),transparent)] blur-2xl" />
          <TarotCardImage cardId={cardId} alt={name} sizes="208px" />
        </div>
        <div className="min-w-0">
          <p className={overline}>{fill(copy.result, { year })}</p>
          <h2 className="mt-3 hyphens-auto text-[2.4rem] font-[450] leading-[1.04] tracking-[-0.02em] text-ink sm:text-5xl">{name}</h2>
          <div className="mt-4 flex gap-3 rounded-2xl bg-accent-soft/60 px-4 py-3 text-left ring-1 ring-accent/10">
            <Calculator aria-hidden className="mt-0.5 size-4 shrink-0 text-accent" />
            <p className="min-w-0 text-sm leading-relaxed text-ink">
              <span className="block text-xs font-bold uppercase tracking-[0.14em] text-ink-muted">{reflection.labels.path}</span>
              <span className="font-semibold tabular-nums">{yearCardPath(Math.min(day, daysInMonth), month, year, name)}</span>
            </p>
          </div>
          <p className="relative mt-5 rounded-3xl bg-surface-sunken p-5 text-left font-serif text-xl leading-snug text-ink ring-1 ring-line">
            {themes[cardId]}
          </p>
          {questions.length ? (
            <div className="mt-6 text-left">
              <h3 className="font-serif text-xl font-[450] leading-tight text-ink">{reflection.labels.questions}</h3>
              <ol className="mt-3 space-y-2.5">
                {questions.map((q, i) => (
                  <li key={q} className="flex gap-3 leading-relaxed text-ink-muted">
                    <span aria-hidden className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-accent-soft text-xs font-bold text-accent">
                      {i + 1}
                    </span>
                    {q}
                  </li>
                ))}
              </ol>
            </div>
          ) : null}
          {example ? (
            <div className="mt-6 flex gap-4 rounded-3xl bg-surface-raised p-5 text-left shadow-[var(--shadow-card)] ring-1 ring-line">
              <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
                <Lightbulb className="size-5" />
              </span>
              <div className="min-w-0">
                <h3 className="font-serif text-xl font-[450] leading-tight text-ink">{reflection.labels.example}</h3>
                <p className="mt-2 leading-relaxed text-ink-muted">{example}</p>
              </div>
            </div>
          ) : null}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3 md:justify-start">
            {lexicon[cardId] ? (
              <Link href={lexicon[cardId]!} className={buttonClass('secondary', 'md', 'group h-auto min-h-11 py-2.5 text-center leading-snug')}>
                {readMore}
                <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
              </Link>
            ) : (
              <span className="text-ink-muted">{readMore}</span>
            )}
            <button type="button" onClick={() => setCardId(null)} className={buttonClass('ghost', 'md', 'shrink-0 whitespace-nowrap')}>
              <RefreshCcw className="size-4" aria-hidden />
              {copy.again}
            </button>
          </div>
        </div>
      </div>
    )
  }

  const label = 'px-1 text-xs font-bold uppercase tracking-[0.14em] text-ink-muted'
  return (
    <form
      className="mx-auto grid max-w-3xl items-center gap-10 py-2 md:grid-cols-[auto_minmax(0,1fr)] md:gap-14"
      onSubmit={(e) => {
        e.preventDefault()
        setCardId(yearCard(Math.min(day, daysInMonth), month, year))
      }}
    >
      <div className="hidden md:block">
        <Deck className="w-44" />
      </div>
      <div className="flex flex-col items-center gap-6 md:items-start">
        <div className="grid w-full grid-cols-[0.8fr_1.4fr] gap-3 rounded-3xl bg-surface-sunken p-3 ring-1 ring-line sm:grid-cols-[0.8fr_1.4fr_1fr]">
          <label className="flex flex-col gap-1.5 text-left">
            <span className={label}>{copy.form.day}</span>
            <span className="relative block">
              <select className={select} value={Math.min(day, daysInMonth)} onChange={(e) => setDay(Number(e.target.value))}>
                {DAYS.filter((d) => d <= daysInMonth).map((d) => (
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
                {[defaultYear - 1, defaultYear, defaultYear + 1].map((y) => (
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
