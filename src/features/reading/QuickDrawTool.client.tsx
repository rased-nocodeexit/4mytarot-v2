'use client'

/**
 * Instant three-card draw (past, present, future) at the top of the "tarot online" landing page:
 * nine face-down cards, each pick turns over in its place, then the short meanings, the lexicon
 * links and the way into the personal reading. No topic, no question, no account; the one-time
 * age check comes with the first card, as in the other draws (AgeGate).
 *
 * Light on purpose: the page holds no card names or texts. The server draws the three cards and
 * sends only their texts with the first pick (drawQuickCards).
 */
import Link from 'next/link'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { ArrowRight, RefreshCcw, Sparkles } from 'lucide-react'
import { useI18n } from '@/i18n/client'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { buttonClass } from '@/ui/primitives'
import { CardBack } from '@/ui/TarotCardImage'
import { AgeGateProvider, useAgeGate } from './AgeGate.client'
import { gtm, loadQuickDraw } from './client-utils'
import { FlipCard } from './FlipCard'
import { LAYOUTS, positionLabelKey } from './logic'
import { styles } from './motion'
import type { QuickDrawCopy } from './quickDrawCopy'
import type { QuickCard } from './server'
import { Spinner, alertClass, keywordChip, overline } from './ui'

const POSITIONS = LAYOUTS.basic.positions
const COUNT = POSITIONS.length
/** Cards in the fan. Nine keep a tappable strip of about 30 px each on a 390 px phone. */
const FAN = Array.from({ length: 9 }, (_, i) => i)
const MID = (FAN.length - 1) / 2

const fill = (text: string, vars: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m))

interface Props {
  locale: Locale
  copy: QuickDrawCopy
  readingHref: string
}

export function QuickDrawTool(props: Props) {
  return (
    <AgeGateProvider>
      <QuickDraw {...props} />
    </AgeGateProvider>
  )
}

function QuickDraw({ locale, copy, readingHref }: Props) {
  const { t } = useI18n()
  const gate = useAgeGate()
  /** Fan indices in the order they were picked. */
  const [picked, setPicked] = useState<number[]>([])
  const [cards, setCards] = useState<QuickCard[] | null>(null)
  const [failed, setFailed] = useState(false)
  /** The fan's one tab stop (arrow keys move it). */
  const [active, setActive] = useState(MID)
  /** Counts the rounds, so a late answer of an old round is ignored. */
  const round = useRef(0)
  const loading = useRef(false)
  const fan = useRef<(HTMLButtonElement | null)[]>([])
  const title = useRef<HTMLHeadingElement>(null)

  /**
   * All three are drawn: the fan closes and the meanings open, in the same moment as the last tap
   * (the last card turns over in its final place). Later it would count as a layout shift.
   */
  const open = picked.length === COUNT && cards !== null
  const label = (i: number) => t(positionLabelKey(POSITIONS[i]))

  // The picked button is gone once the meanings open, so the focus moves to their heading.
  useEffect(() => {
    if (open) title.current?.focus()
  }, [open])

  const load = () => {
    if (loading.current) return
    const current = round.current
    loading.current = true
    setFailed(false)
    loadQuickDraw(locale)
      .then((drawn) => {
        if (round.current === current) setCards(drawn)
      })
      .catch(() => {
        if (round.current === current) setFailed(true)
      })
      .finally(() => {
        if (round.current === current) loading.current = false
      })
  }

  const draw = async (choice: number[]) => {
    if (picked.length >= COUNT) return
    // Loaded while the age check is open (nothing is shown before it), so the cards are there at once.
    if (!cards) load()
    if (!(await gate.request())) return
    if (!picked.length) gtm.readingStarted('online_draw')
    const next = [...picked, ...choice.filter((i) => !picked.includes(i))].slice(0, COUNT)
    setPicked(next)
    // Counted here, not in an effect: effects run again when the visitor comes back to the page.
    if (next.length === COUNT) gtm.readingCompleted('online_draw', COUNT, false)
    // Keyboard: the next free card takes the focus of the one that just left the fan.
    const left = FAN.filter((i) => !next.includes(i))
    const last = choice[choice.length - 1]
    const neighbour = left.reduce((best, i) => (Math.abs(i - last) < Math.abs(best - last) ? i : best), left[0])
    setActive(neighbour)
    if (next.length < COUNT) fan.current[neighbour]?.focus({ preventScroll: true })
  }

  const drawRest = () => {
    const free = FAN.filter((i) => !picked.includes(i)).sort(() => Math.random() - 0.5)
    void draw(free.slice(0, COUNT - picked.length))
  }

  const reset = () => {
    round.current += 1
    loading.current = false
    setPicked([])
    setCards(null)
    setFailed(false)
    setActive(MID)
    requestAnimationFrame(() => fan.current[MID]?.focus())
  }

  const onKeyDown = (e: KeyboardEvent) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!step) return
    e.preventDefault()
    const free = FAN.filter((i) => !picked.includes(i))
    const next = free[(free.indexOf(active) + step + free.length) % free.length]
    setActive(next)
    fan.current[next]?.focus()
  }

  const last = cards && picked.length ? cards[picked.length - 1] : null

  return (
    <div>
      {open ? (
        <h2 ref={title} tabIndex={-1} className="mb-6 scroll-mt-28 text-center text-[1.9rem] leading-tight text-ink outline-none sm:mb-8 sm:text-[2.4rem]">
          {copy.resultTitle}
        </h2>
      ) : (
        <div className="text-center">
          <p className="font-serif text-[1.2rem] leading-snug text-ink sm:text-[1.5rem]">{fill(copy.pick, { position: label(Math.min(picked.length, COUNT - 1)) })}</p>
          <div role="toolbar" aria-label={copy.label} onKeyDown={onKeyDown} className="mx-auto mt-4 flex h-[8.75rem] w-fit items-start justify-center pl-[2.125rem] sm:mt-6 sm:h-[13rem] sm:pl-9">
            {FAN.map((i) => {
              const gone = picked.includes(i)
              return (
                <button
                  key={i}
                  ref={(el) => {
                    fan.current[i] = el
                  }}
                  type="button"
                  tabIndex={i === active ? 0 : -1}
                  disabled={gone || picked.length >= COUNT}
                  onClick={() => void draw([i])}
                  aria-label={fill(copy.faceDown, { n: i + 1, total: FAN.length })}
                  className="group relative -ml-[2.125rem] w-16 shrink-0 origin-bottom rounded-xl focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none sm:-ml-9 sm:w-[6.25rem]"
                  style={{ transform: `translateY(${(i - MID) ** 2 * 1.6}px) rotate(${(i - MID) * 3.5}deg)` }}
                >
                  <CardBack
                    className={cn(
                      'transition duration-300 ease-out group-hover:-translate-y-2.5 group-focus-visible:-translate-y-2.5 motion-reduce:transform-none',
                      gone && '-translate-y-6 opacity-0',
                    )}
                  />
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Below lg the open cards stay side by side (li = contents) with the three texts under them. */}
      <ol className={cn('mx-auto grid grid-cols-3 gap-3', open ? 'max-w-5xl lg:gap-4' : 'max-w-[21rem] sm:max-w-md sm:gap-5')}>
        {POSITIONS.map((position, i) => (
          <Place
            key={position}
            index={i}
            label={label(i)}
            card={i < picked.length ? (cards?.[i] ?? null) : null}
            taken={i < picked.length}
            open={open}
            copy={copy}
            reversedLabel={t('legung.result.reversed')}
            backLabel={t('legung.cardBack')}
          />
        ))}
      </ol>

      <p className="sr-only" aria-live="polite">
        {!open && last ? `${label(picked.length - 1)}: ${last.name}${last.reversed ? ` (${t('legung.result.reversed')})` : ''}` : ''}
      </p>

      {failed && picked.length ? (
        <div className="mt-5 flex flex-col items-center gap-3">
          <p role="alert" className={alertClass}>
            {t('common.error')}
          </p>
          <button type="button" onClick={load} className={buttonClass('primary', 'md')}>
            {t('common.retry')}
          </button>
        </div>
      ) : null}

      {open ? (
        <div className={cn(styles.stepIn, 'mx-auto mt-8 flex max-w-2xl flex-col items-center gap-5 text-center')}>
          <p className="leading-relaxed text-ink-muted">{copy.readingText}</p>
          <div className="flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
            <Link href={readingHref} className={buttonClass('primary', 'lg', 'group')}>
              {copy.reading}
              <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
            </Link>
            <button type="button" onClick={reset} className={buttonClass('secondary', 'lg')}>
              <RefreshCcw className="size-4" aria-hidden />
              {copy.again}
            </button>
          </div>
        </div>
      ) : (
        <p className="mt-5 text-center">
          <button type="button" onClick={drawRest} disabled={picked.length >= COUNT} className={buttonClass('secondary', 'md')}>
            {picked.length && !cards && !failed ? <Spinner /> : <Sparkles className="size-4 text-accent" aria-hidden />}
            {copy.auto}
          </button>
        </p>
      )}
    </div>
  )
}

/** One position: an empty place, the card turning over in it and, once all three lie open, its meaning. */
function Place({
  index,
  label,
  card,
  taken,
  open,
  copy,
  reversedLabel,
  backLabel,
}: {
  index: number
  label: string
  card: QuickCard | null
  taken: boolean
  open: boolean
  copy: QuickDrawCopy
  reversedLabel: string
  backLabel: string
}) {
  // Face down for a moment, so the turn is visible also when the text is already there.
  const [turned, setTurned] = useState<QuickCard | null>(null)
  const faceUp = card !== null && turned === card
  useEffect(() => {
    if (!card) return
    const id = window.setTimeout(() => setTurned(card), 80 + index * 120)
    return () => window.clearTimeout(id)
  }, [card, index])

  const name = card ? (
    <>
      {card.name}
      {card.reversed ? <span className="font-sans text-[0.8em] font-medium text-ink-muted"> ({reversedLabel})</span> : null}
    </>
  ) : null

  return (
    <li
      className={cn(
        'min-w-0',
        open ? 'contents lg:flex lg:flex-col lg:gap-6 lg:rounded-3xl lg:bg-surface-raised lg:p-6 lg:shadow-[var(--shadow-card)] lg:ring-1 lg:ring-line' : 'text-center',
      )}
    >
      <div className={cn('w-full', open && 'order-1 mx-auto max-w-40 lg:order-none')}>
        {taken ? (
          <FlipCard cardId={card?.id ?? null} revealed={faceUp} reversed={card?.reversed} frontAlt={card?.name ?? ''} backAlt={faceUp ? '' : backLabel} sizes="160px" />
        ) : (
          <span aria-hidden className="relative grid aspect-[2/3] w-full place-items-center rounded-2xl bg-surface-raised/60 font-serif text-2xl text-ink-muted ring-1 ring-inset ring-line">
            <span className="absolute inset-1.5 rounded-xl border border-dashed border-ink/20" />
            {index + 1}
          </span>
        )}
      </div>
      {open && card ? (
        <div className={cn(
            styles.stepIn,
            'order-2 col-span-3 min-w-0 rounded-3xl bg-surface-raised p-5 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-6',
            'lg:order-none lg:flex lg:w-full lg:flex-1 lg:flex-col lg:rounded-none lg:bg-transparent lg:p-0 lg:shadow-none lg:ring-0',
          )} style={{ animationDelay: `${0.35 + index * 0.15}s` }}>
          <p className={cn(overline, 'text-accent')}>{label}</p>
          <h3 className="mt-1.5 hyphens-auto text-[1.5rem] leading-tight text-ink sm:text-[1.7rem]">{name}</h3>
          <ul className="mt-2.5 flex flex-wrap gap-1.5">
            {card.keywords.map((k) => (
              <li key={k} className={keywordChip}>
                {k}
              </li>
            ))}
          </ul>
          <p className="mt-3 leading-relaxed text-ink lg:flex-1">{card.meaning}</p>
          {card.href ? (
            <p className="mt-3">
              <Link href={card.href} className="inline-flex min-h-11 items-center font-semibold text-link underline decoration-accent/40 underline-offset-4 hover:decoration-accent">
                {fill(copy.meaning, { card: card.name })}
              </Link>
            </p>
          ) : null}
        </div>
      ) : (
        <p className="mt-2 text-[0.8rem] font-semibold leading-tight text-ink-muted sm:text-sm">
          {label}
          {/* Two lines kept free for the name, so nothing moves when it appears. */}
          <span className="mt-0.5 block min-h-[2.5em] hyphens-auto font-serif text-[0.95rem] font-normal text-ink">{faceUp ? name : null}</span>
        </p>
      )}
    </li>
  )
}
