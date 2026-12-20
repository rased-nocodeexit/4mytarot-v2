'use client'

/** One-card yes/no draw (v1 pages/YesNoTarot.tsx); the 78-card table is server-rendered around it. */
import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight, Check, HelpCircle, RefreshCcw, Sparkles, X, type LucideIcon } from 'lucide-react'
import { TAROT_YES_NO, YES_NO_LABELS, type YesNo } from '@core/data/tarotYesNo'
import { CARD_LINK_LABELS } from '@core/utils/cardLinks'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { buttonClass } from '@/ui/primitives'
import { TarotCardImage } from '@/ui/TarotCardImage'
import { DECK_SIZE } from './logic'
import { styles } from './motion'
import { Deck, TONE, TONE_TEXT, overline, type Tone } from './ui'

function randomCard(): number {
  const buf = new Uint32Array(1)
  crypto.getRandomValues(buf)
  return buf[0] % DECK_SIZE
}

const ANSWER_STYLE: Record<YesNo, { tone: Tone; icon: LucideIcon }> = {
  yes: { tone: 'success', icon: Check },
  maybe: { tone: 'warning', icon: HelpCircle },
  no: { tone: 'danger', icon: X },
}
const METER: YesNo[] = ['yes', 'maybe', 'no']
const METER_FILL: Record<YesNo, string> = {
  yes: 'bg-[hsl(152_60%_38%)] dark:bg-[hsl(152_55%_60%)]',
  maybe: 'bg-sun-500',
  no: 'bg-[hsl(4_70%_50%)] dark:bg-[hsl(4_90%_70%)]',
}

export function YesNoTool({
  locale,
  names,
  lexicon,
  reasons,
  copy,
}: {
  locale: Locale
  names: string[]
  lexicon: (string | null)[]
  /** Why each card stands for its answer, in the page language (index = card id, @core/data/yesNoReasons). */
  reasons: readonly string[]
  copy: { questionPlaceholder: string; draw: string; again: string; yourCard: string }
}) {
  const [cardId, setCardId] = useState<number | null>(null)
  const [question, setQuestion] = useState('')
  const yn = YES_NO_LABELS[locale]

  if (cardId !== null) {
    const name = names[cardId]
    const answer = TAROT_YES_NO[cardId]
    const path = lexicon[cardId]
    const { tone, icon: Icon } = ANSWER_STYLE[answer]
    return (
      <div
        className={cn(styles.stepIn, 'mx-auto grid max-w-3xl items-center gap-8 text-center md:grid-cols-[auto_minmax(0,1fr)] md:gap-12 md:text-left')}
        aria-live="polite"
      >
        <div className={cn(styles.scaleIn, 'relative mx-auto w-44 sm:w-52')}>
          <span aria-hidden className="absolute -inset-10 -z-10 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.3),transparent)] blur-2xl" />
          <TarotCardImage cardId={cardId} alt={name} sizes="208px" />
        </div>
        <div className="min-w-0">
          <p className={overline}>{copy.yourCard}</p>
          <p
            className={cn(
              'mt-2 flex items-center justify-center gap-3 font-serif text-6xl font-[450] leading-none sm:text-7xl md:justify-start',
              TONE_TEXT[tone],
            )}
          >
            <span aria-hidden className={cn('grid size-12 place-items-center rounded-2xl', TONE[tone])}>
              <Icon className="size-6" />
            </span>
            {yn[answer]}
          </p>
          <div aria-hidden className="mx-auto mt-5 grid max-w-xs grid-cols-3 gap-1.5 md:mx-0">
            {METER.map((m) => (
              <span key={m} className="flex flex-col gap-1.5">
                <span className={cn('h-1.5 rounded-full', m === answer ? METER_FILL[m] : 'bg-surface-sunken ring-1 ring-line')} />
                <span className={cn('text-[11px] font-bold', m === answer ? TONE_TEXT[ANSWER_STYLE[m].tone] : 'text-ink-muted')}>{yn[m]}</span>
              </span>
            ))}
          </div>
          <h2 className="mt-7 hyphens-auto text-[1.9rem] font-[450] leading-tight tracking-[-0.02em] text-ink sm:text-[2.2rem]">{name}</h2>
          {question ? <p className="mt-2 font-serif text-lg italic leading-snug text-ink-muted">„{question}“</p> : null}
          <p className="mt-3 leading-relaxed text-ink">{reasons[cardId]}</p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3 md:justify-start">
            {path ? (
              <Link href={path} className={buttonClass('secondary', 'md', 'group h-auto min-h-11 py-2.5 text-center leading-snug')}>
                {CARD_LINK_LABELS[locale].lexiconEntry(name)}
                <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
              </Link>
            ) : null}
            <button
              type="button"
              onClick={() => {
                setCardId(null)
                setQuestion('')
              }}
              className={buttonClass('ghost', 'md', 'shrink-0 whitespace-nowrap')}
            >
              <RefreshCcw className="size-4" aria-hidden />
              {copy.again}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <form
      className="mx-auto grid max-w-3xl items-center gap-10 py-2 md:grid-cols-[auto_minmax(0,1fr)] md:gap-14"
      onSubmit={(e) => {
        e.preventDefault()
        setCardId(randomCard())
      }}
    >
      <Deck className="w-28 sm:w-44" />
      <div className="flex flex-col items-center gap-4 md:items-start">
        <div aria-hidden className="flex gap-1.5">
          {METER.map((m) => (
            <span key={m} className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold', TONE[ANSWER_STYLE[m].tone])}>
              {(() => {
                const Icon = ANSWER_STYLE[m].icon
                return <Icon className="size-3.5" />
              })()}
              {yn[m]}
            </span>
          ))}
        </div>
        <label htmlFor="yes-no-question" className="sr-only">
          {copy.questionPlaceholder}
        </label>
        <input
          id="yes-no-question"
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={copy.questionPlaceholder}
          maxLength={160}
          className="h-16 w-full rounded-3xl bg-surface-raised px-5 text-center font-serif text-xl text-ink shadow-[var(--shadow-card)] ring-1 ring-line transition placeholder:text-ink-muted/75 hover:ring-ink/25 focus:outline-none focus:ring-2 focus:ring-accent/50 sm:text-2xl md:text-left"
        />
        <button type="submit" className={buttonClass('primary', 'lg', 'w-full sm:w-auto')}>
          <Sparkles className="size-5" aria-hidden />
          {copy.draw}
        </button>
      </div>
    </form>
  )
}
