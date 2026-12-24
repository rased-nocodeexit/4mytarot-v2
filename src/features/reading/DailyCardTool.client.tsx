'use client'

/**
 * Daily card (v1 pages/Tageskarte.tsx): draw → tap to turn over → message of the day
 * and advice. The age gate opens with the first draw (as in the other draws), so the page
 * itself stays readable on arrival.
 */
import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight, Lightbulb, RefreshCcw, RotateCcw, Sparkles, Sun } from 'lucide-react'
import type { TarotCardTranslationResolved } from '@core/data/tarotTranslations'
import { DailyStreakBadge, useDailyJournal } from '@/features/journal/DailyStreak.client'
import { useI18n } from '@/i18n/client'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { buttonClass } from '@/ui/primitives'
import { AgeGateProvider, useAgeGate } from './AgeGate.client'
import { loadCardTexts, useHydrated } from './client-utils'
import { FlipCard } from './FlipCard'
import { DECK_SIZE, REVERSED_CHANCE, resolveCardVariants } from './logic'
import { styles } from './motion'
import { Deck, Spinner, alertClass, keywordChip, overline } from './ui'

export function DailyCardTool({ locale, readingHref }: { locale: Locale; readingHref: string }) {
  return (
    <AgeGateProvider>
      <DailyCard locale={locale} readingHref={readingHref} />
    </AgeGateProvider>
  )
}

/**
 * Time-of-day greeting (the page header's overline). The hour is the visitor's, so the text
 * appears after hydration; a non-breaking space keeps the line height until then.
 */
export function DailyGreeting() {
  const { t } = useI18n()
  const hydrated = useHydrated()
  const hour = hydrated ? new Date().getHours() : null
  const key = hour === null ? null : hour < 12 ? 'dailyCard.greetingMorning' : hour < 18 ? 'dailyCard.greetingAfternoon' : 'dailyCard.greetingEvening'
  return <span className={cn('inline-block min-w-16 transition-opacity duration-300', key ? 'opacity-100' : 'opacity-0')}>{key ? t(key) : ' '}</span>
}

function DailyCard({ locale, readingHref }: { locale: Locale; readingHref: string }) {
  const { t } = useI18n()
  const gate = useAgeGate()
  const [card, setCard] = useState<{ id: number; reversed: boolean; text: TarotCardTranslationResolved } | null>(null)
  const [revealed, setRevealed] = useState(false)
  const [drawing, setDrawing] = useState(false)
  const [failed, setFailed] = useState(false)
  // Reading journal: signed-in members log the day's card (streak); a no-op for visitors.
  const journal = useDailyJournal()

  const draw = async () => {
    // Enforced here too: a visitor who closed the gate still cannot draw (v1).
    if (!(await gate.request())) return
    setDrawing(true)
    setFailed(false)
    setRevealed(false)
    const id = Math.floor(Math.random() * DECK_SIZE)
    const reversed = Math.random() < REVERSED_CHANCE
    try {
      const [[text]] = await Promise.all([loadCardTexts(locale, [id]), new Promise((r) => setTimeout(r, 1000))])
      setCard({ id, reversed, text: resolveCardVariants(text.text) })
      journal.record(id, reversed)
    } catch {
      setFailed(true)
    } finally {
      setDrawing(false)
    }
  }

  const reset = () => {
    setCard(null)
    setRevealed(false)
  }

  if (!card) {
    return (
      <div
        className={cn(styles.stepIn, 'mx-auto grid max-w-3xl items-center gap-10 py-2 text-center md:grid-cols-[auto_minmax(0,1fr)] md:gap-16 md:text-left')}
      >
        <Deck busy={drawing} className="w-36 sm:w-48" />
        <div>
          <p className="mx-auto max-w-sm font-serif text-[1.45rem] leading-snug text-ink sm:text-[1.7rem] md:mx-0">{t('dailyCard.drawPrompt')}</p>
          {failed ? (
            <p role="alert" className={cn(alertClass, 'mt-5 justify-center md:justify-start')}>
              {t('common.error')}
            </p>
          ) : null}
          <button
            type="button"
            onClick={() => void draw()}
            disabled={drawing}
            aria-busy={drawing}
            className={buttonClass('primary', 'lg', 'mt-8 w-full sm:w-auto')}
          >
            {drawing ? <Spinner className="size-5" /> : <Sparkles className="size-5" aria-hidden />}
            {drawing ? t('dailyCard.drawing') : failed ? t('common.retry') : t('dailyCard.drawButton')}
          </button>
        </div>
      </div>
    )
  }

  const name = card.text.name
  return (
    <div className={cn(styles.stepIn, 'mx-auto max-w-4xl')} aria-live="polite">
      {!revealed ? (
        <p className="mx-auto mb-8 flex w-fit items-center gap-2 rounded-full bg-accent-soft px-4 py-2 text-center text-sm font-semibold text-accent">
          <Sparkles className="size-4 shrink-0" aria-hidden />
          {t('dailyCard.clickToReveal')}
        </p>
      ) : null}
      <div className={cn('flex flex-col items-center gap-10', revealed && 'md:flex-row md:items-start md:gap-14')}>
        <div className="relative w-52 shrink-0 sm:w-60">
          <span aria-hidden className="absolute -inset-12 -z-10 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.32),transparent)] blur-2xl" />
          <FlipCard
            cardId={card.id}
            revealed={revealed}
            reversed={card.reversed}
            frontAlt={name}
            backAlt={t('legung.cardBack')}
            onClick={revealed ? undefined : () => setRevealed(true)}
            ariaLabel={t('dailyCard.clickToReveal')}
            sizes="240px"
            className={revealed ? undefined : 'rounded-2xl ring-4 ring-accent/20'}
          />
          {revealed && card.reversed ? (
            <p className="mx-auto mt-4 flex w-fit items-center gap-1.5 rounded-full bg-ink px-3 py-1 text-xs font-bold text-surface">
              <RotateCcw className="size-3" aria-hidden />
              {t('legung.result.reversed')}
            </p>
          ) : null}
        </div>
        {revealed ? (
          <div className={cn(styles.stepIn, 'min-w-0 flex-1 text-center md:text-left')}>
            <h2 className="hyphens-auto text-[2.4rem] font-[450] leading-[1.04] tracking-[-0.02em] text-ink sm:text-5xl">
              {name}
              {card.reversed ? (
                <span className="ml-2 align-middle font-sans text-base font-semibold tracking-normal text-ink-muted">({t('legung.result.reversed')})</span>
              ) : null}
            </h2>
            <ul className="mt-4 flex flex-wrap justify-center gap-1.5 md:justify-start">
              {card.text.keywords.map((k) => (
                <li key={k} className={keywordChip}>
                  {k}
                </li>
              ))}
            </ul>
            <DailyStreakBadge locale={locale} result={journal.result} className="mt-4" />
            <div className="relative mt-7 overflow-hidden rounded-3xl bg-surface-sunken p-5 text-left ring-1 ring-line sm:p-6">
              <span
                aria-hidden
                className="absolute inset-y-5 left-0 w-1 rounded-r-full bg-[linear-gradient(180deg,var(--color-uv-500),var(--color-ember-400))]"
              />
              <h3 className={cn(overline, 'mb-2.5 flex items-center gap-2 text-accent')}>
                <Sun className="size-4" aria-hidden />
                {t('dailyCard.todayMessage')}
              </h3>
              <p className="font-serif text-xl leading-snug text-ink sm:text-[1.35rem]">{card.reversed ? card.text.reversed : card.text.upright}</p>
            </div>
            <div className="mt-3 flex gap-3.5 rounded-3xl bg-accent-soft/60 p-5 text-left ring-1 ring-accent/10">
              <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-raised text-accent shadow-[var(--shadow-card)]">
                <Lightbulb className="size-4" />
              </span>
              <div>
                <h3 className="mb-1 text-sm font-bold text-ink">{t('dailyCard.dailyAdvice')}</h3>
                <p className="text-sm leading-relaxed text-ink-muted">{card.text.advice}</p>
              </div>
            </div>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row md:justify-start">
              <Link href={readingHref} className={buttonClass('primary', 'lg', 'group')}>
                {t('dailyCard.fullReading')}
                <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
              </Link>
              <button type="button" onClick={reset} className={buttonClass('secondary', 'lg')}>
                <RefreshCcw className="size-4" aria-hidden />
                {t('dailyCard.drawAnother')}
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
