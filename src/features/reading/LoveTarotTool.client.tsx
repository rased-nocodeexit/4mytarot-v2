'use client'

/**
 * Love draw (one card or three: you, the connection, a next step). No reading engine of its
 * own: the cards come from drawCardIds, the texts are the deck's existing love meanings
 * (loveContext, fetched like the daily card's), and the age gate is the one every draw uses.
 * Cards are always upright, so the love text is the one shown.
 */
import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight, Heart, MessageCircleQuestion, RefreshCcw, Sparkles } from 'lucide-react'
import { CARD_LINK_LABELS } from '@core/utils/cardLinks'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { buttonClass } from '@/ui/primitives'
import { TarotCardImage } from '@/ui/TarotCardImage'
import { AgeGateProvider, useAgeGate } from './AgeGate.client'
import { loadCardTexts } from './client-utils'
import { drawCardIds, resolveCardVariants } from './logic'
import { styles } from './motion'
import { Deck, Spinner, alertClass, keywordChip, overline } from './ui'

export interface LoveTarotToolCopy {
  prompt: string
  one: string
  three: string
  drawing: string
  again: string
  single: string
  positions: [string, string, string]
  reflect: string
  questions: [string, string, string]
  singleQuestion: string
  reading: string
  error: string
}

interface Props {
  locale: Locale
  /** Per card id: the love article where it is indexable (German), else the lexicon entry. */
  links: ({ href: string; article: boolean } | null)[]
  readingHref: string
  copy: LoveTarotToolCopy
}

interface Drawn {
  id: number
  name: string
  keywords: string[]
  love: string
}

export function LoveTarotTool(props: Props) {
  return (
    <AgeGateProvider>
      <LoveDraw {...props} />
    </AgeGateProvider>
  )
}

function LoveDraw({ locale, links, readingHref, copy }: Props) {
  const gate = useAgeGate()
  const [cards, setCards] = useState<Drawn[] | null>(null)
  const [drawing, setDrawing] = useState<1 | 3 | null>(null)
  const [failed, setFailed] = useState(false)
  const L = CARD_LINK_LABELS[locale]

  const draw = async (count: 1 | 3) => {
    if (!(await gate.request())) return
    setDrawing(count)
    setFailed(false)
    const ids = drawCardIds(count)
    try {
      const [texts] = await Promise.all([loadCardTexts(locale, ids), new Promise((r) => setTimeout(r, 800))])
      setCards(
        texts.map((entry) => {
          const text = resolveCardVariants(entry.text)
          return { id: entry.id, name: text.name, keywords: text.keywords, love: text.loveContext }
        }),
      )
    } catch {
      setFailed(true)
    } finally {
      setDrawing(null)
    }
  }

  if (!cards) {
    const busy = drawing !== null
    return (
      <div className={cn(styles.stepIn, 'mx-auto grid max-w-3xl items-center gap-10 py-2 text-center md:grid-cols-[auto_minmax(0,1fr)] md:gap-16 md:text-left')}>
        <Deck busy={busy} className="w-32 sm:w-44" />
        <div>
          <p className="mx-auto max-w-md font-serif text-[1.45rem] leading-snug text-ink sm:text-[1.7rem] md:mx-0">{copy.prompt}</p>
          {failed ? (
            <p role="alert" className={cn(alertClass, 'mt-5 justify-center md:justify-start')}>
              {copy.error}
            </p>
          ) : null}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center md:justify-start">
            <button type="button" onClick={() => void draw(1)} disabled={busy} aria-busy={drawing === 1} className={buttonClass('primary', 'lg')}>
              {drawing === 1 ? <Spinner className="size-5" /> : <Heart className="size-5" aria-hidden />}
              {drawing === 1 ? copy.drawing : copy.one}
            </button>
            <button type="button" onClick={() => void draw(3)} disabled={busy} aria-busy={drawing === 3} className={buttonClass('secondary', 'lg')}>
              {drawing === 3 ? <Spinner className="size-5" /> : <Sparkles className="size-5" aria-hidden />}
              {drawing === 3 ? copy.drawing : copy.three}
            </button>
          </div>
        </div>
      </div>
    )
  }

  const single = cards.length === 1
  return (
    <div className={cn(styles.stepIn, 'mx-auto', single ? 'max-w-3xl' : 'max-w-5xl')} aria-live="polite">
      <ul className={cn('grid gap-4', !single && 'lg:grid-cols-3')}>
        {cards.map((card, i) => {
          const link = links[card.id]
          return (
            <li
              key={card.id}
              className={cn(
                'rounded-3xl bg-surface-raised p-5 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-6',
                single ? 'grid items-start gap-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-8' : 'flex flex-col',
              )}
            >
              <div className={cn(styles.scaleIn, 'relative mx-auto shrink-0', single ? 'w-40 sm:w-48' : 'w-32 sm:w-36')}>
                <span aria-hidden className="absolute -inset-8 -z-10 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.3),transparent)] blur-2xl" />
                <TarotCardImage cardId={card.id} alt={card.name} sizes="192px" />
              </div>
              <div className={cn('flex min-w-0 flex-1 flex-col', !single && 'mt-5')}>
                <p className={cn(overline, 'text-accent', single ? 'text-center sm:text-left' : 'text-center')}>{single ? copy.single : copy.positions[i]}</p>
                <h2
                  className={cn(
                    'mt-2 hyphens-auto font-[450] leading-[1.08] tracking-[-0.02em] text-ink',
                    single ? 'text-center text-[2.1rem] sm:text-left sm:text-[2.6rem]' : 'text-center text-[1.6rem] sm:text-[1.8rem]',
                  )}
                >
                  {card.name}
                </h2>
                <ul className={cn('mt-3 flex flex-wrap gap-1.5', single ? 'justify-center sm:justify-start' : 'justify-center')}>
                  {card.keywords.slice(0, 4).map((k) => (
                    <li key={k} className={keywordChip}>
                      {k}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 leading-relaxed text-ink">{card.love}</p>
                <div className="mt-4 flex gap-3 rounded-2xl bg-accent-soft/60 p-4 ring-1 ring-accent/10">
                  <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-xl bg-surface-raised text-accent shadow-[var(--shadow-card)]">
                    <MessageCircleQuestion className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-ink-muted">{copy.reflect}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink">{single ? copy.singleQuestion : copy.questions[i]}</p>
                  </div>
                </div>
                {link ? (
                  <Link
                    href={link.href}
                    className="group mt-4 inline-flex min-h-11 items-center gap-2 self-start text-sm font-semibold text-link no-underline transition hover:text-accent"
                  >
                    <span>{link.article ? L.inContext(card.name, 'love') : L.lexiconEntry(card.name)}</span>
                    <ArrowRight className="size-4 shrink-0 transition group-hover:translate-x-0.5" aria-hidden />
                  </Link>
                ) : null}
              </div>
            </li>
          )
        })}
      </ul>
      <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
        <Link href={readingHref} className={buttonClass('primary', 'md', 'group h-auto min-h-11 py-2.5 text-center leading-snug')}>
          {copy.reading}
          <ArrowRight className="size-4 shrink-0 transition group-hover:translate-x-0.5" aria-hidden />
        </Link>
        <button type="button" onClick={() => setCards(null)} className={buttonClass('ghost', 'md', 'whitespace-nowrap')}>
          <RefreshCcw className="size-4" aria-hidden />
          {copy.again}
        </button>
      </div>
    </div>
  )
}
