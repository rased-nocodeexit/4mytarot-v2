'use client'

/**
 * v1 ChineseHoroscopeOverview year calculator: a birth year 1900–2100 (button or Enter)
 * → the animal, the year's element, the animal's yin/yang and a link to its profile.
 * Pure arithmetic from @core/data/chineseZodiacSigns; all labels come from the server.
 */
import Link from 'next/link'
import { useId, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { getChineseZodiacByYear, getYearElement, type ChineseElement } from '@core/data/chineseZodiacSigns'
import { buttonClass } from '@/ui/primitives'
import { cn } from '@/ui/cn'
import { CHINESE_TINTS } from './tints'

export interface CalculatorLabels {
  placeholder: string
  calculate: string
  viewProfile: string
  /** animal key → name / profile URL */
  names: Record<string, string>
  hrefs: Record<string, string>
  elements: Record<ChineseElement, string>
  yinYang: Record<'yin' | 'yang', string>
}

export function ChineseYearCalculator({ labels }: { labels: CalculatorLabels }) {
  const id = useId()
  const [birthYear, setBirthYear] = useState('')
  const [result, setResult] = useState<{ key: string; emoji: string; yinYang: 'yin' | 'yang'; element: ChineseElement } | null>(null)

  const calculate = () => {
    const year = parseInt(birthYear)
    if (year >= 1900 && year <= 2100) {
      const sign = getChineseZodiacByYear(year)
      setResult({ key: sign.key, emoji: sign.emoji, yinYang: sign.yinYang, element: getYearElement(year) })
    }
  }

  const tint = result ? CHINESE_TINTS[result.element] : null

  return (
    <div>
      <form
        className="flex flex-col gap-2 rounded-3xl bg-surface-sunken p-2 shadow-[inset_0_1px_2px_hsl(42_80%_9%/0.06)] ring-1 ring-line sm:flex-row sm:rounded-full"
        onSubmit={(e) => {
          e.preventDefault()
          calculate()
        }}
      >
        <label htmlFor={`${id}-year`} className="sr-only">
          {labels.placeholder}
        </label>
        <input
          id={`${id}-year`}
          type="number"
          inputMode="numeric"
          min={1900}
          max={2100}
          value={birthYear}
          onChange={(e) => setBirthYear(e.target.value)}
          placeholder={labels.placeholder}
          className="h-13 min-w-0 flex-1 rounded-full bg-surface-raised px-5 text-center font-serif text-2xl tabular-nums text-ink shadow-[var(--shadow-card)] ring-1 ring-line [appearance:textfield] placeholder:font-sans placeholder:text-base placeholder:text-ink-muted/80 focus:outline-none focus:ring-2 focus:ring-accent/50 sm:text-left [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        <button type="submit" className={buttonClass('primary', 'lg', 'px-7')}>
          {labels.calculate}
        </button>
      </form>

      <div aria-live="polite">
        {result && tint ? (
          <div className={cn('relative isolate mt-5 flex animate-fade-up flex-col gap-4 overflow-hidden rounded-3xl p-5 shadow-[var(--shadow-card)] ring-1 motion-reduce:animate-none sm:flex-row sm:items-center sm:p-6', tint.panel)}>
            <span aria-hidden className={cn('absolute -right-16 -top-16 -z-10 size-56 rounded-full opacity-70 blur-2xl dark:opacity-40', tint.orb)} />
            <span aria-hidden className={cn('grid size-20 shrink-0 place-items-center rounded-full text-5xl leading-none shadow-[var(--shadow-float)] ring-4 ring-surface-raised/70', tint.orb)}>
              {result.emoji}
            </span>
            <div className="flex-1">
              <p className="font-serif text-[2rem] leading-tight text-ink">{labels.names[result.key]}</p>
              <p className="mt-2 flex flex-wrap gap-2 text-xs">
                <span className={cn('rounded-full px-3 py-1 font-bold', tint.solid)}>{labels.elements[result.element]}</span>
                <span className="rounded-full bg-surface-raised px-3 py-1 font-semibold text-ink-muted ring-1 ring-line">{labels.yinYang[result.yinYang]}</span>
              </p>
            </div>
            <Link href={labels.hrefs[result.key]} className={buttonClass('ink', 'md')}>
              {labels.viewProfile}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  )
}
