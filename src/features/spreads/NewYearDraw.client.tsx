'use client'

/**
 * The New Year spread's draw: twelve month cards at once, then (optional) the motto card, all
 * from one deck so no card repeats. Kept in this browser per year, like the Rauhnächte cards;
 * the age check comes first, as for every draw on the site.
 */
import Link from 'next/link'
import { useMemo } from 'react'
import { RotateCcw, Sparkles } from 'lucide-react'
import { AgeGateProvider, useAgeGate } from '@/features/reading/AgeGate.client'
import { useStoredValue, writeStorage } from '@/features/reading/client-utils'
import { DECK_SIZE, drawCardIds } from '@/features/reading/logic'
import { styles } from '@/features/reading/motion'
import { buttonClass } from '@/ui/primitives'
import { TarotCardImage } from '@/ui/TarotCardImage'
import { useI18n } from '@/i18n/client'
import { confirmDialog } from '@/ui/dialog'

export interface NewYearDrawCopy {
  drawMonths: string
  drawMotto: string
  mottoLabel: string
  optional: string
  reset: string
}

interface Props {
  /** The year the spread is for (one stored draw per year). */
  year: number
  /** The twelve month names, January first. */
  months: string[]
  names: string[]
  lexicon: (string | null)[]
  copy: NewYearDrawCopy
}

interface Drawn {
  months: number[]
  motto: number | null
}

const isCard = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) < DECK_SIZE

function parseDrawn(raw: string | null): Drawn {
  try {
    const parsed = JSON.parse(raw ?? 'null') as Partial<Drawn> | null
    const months = Array.isArray(parsed?.months) && parsed.months.length === 12 && parsed.months.every(isCard) ? parsed.months : []
    return { months, motto: months.length && isCard(parsed?.motto) ? parsed.motto : null }
  } catch {
    return { months: [], motto: null }
  }
}

export function NewYearDraw(props: Props) {
  return (
    <AgeGateProvider>
      <Spread {...props} />
    </AgeGateProvider>
  )
}

function CardName({ id, names, lexicon }: { id: number; names: string[]; lexicon: (string | null)[] }) {
  const path = lexicon[id]
  return path ? (
    <Link href={path} className="font-serif text-ink underline decoration-accent/40 underline-offset-2 transition hover:text-accent">
      {names[id]}
    </Link>
  ) : (
    <span className="font-serif text-ink">{names[id]}</span>
  )
}

function Spread({ year, months, names, lexicon, copy }: Props) {
  const gate = useAgeGate()
  const storageKey = `neujahrslegung-${year}`
  const { t } = useI18n()
  /** Clearing every drawn card cannot be undone (it lives only in this browser): ask first. */
  const resetAll = async () => {
    const ok = await confirmDialog({
      tone: 'danger',
      icon: 'redraw',
      title: t('dialog.reset.title'),
      description: t('dialog.reset.text'),
      confirmLabel: t('dialog.reset.confirm'),
    })
    if (ok) writeStorage(storageKey, null)
  }
  const stored = useStoredValue(storageKey)
  const drawn = useMemo(() => parseDrawn(stored), [stored])
  const hasMonths = drawn.months.length === 12

  const save = (next: Drawn) => writeStorage(storageKey, JSON.stringify(next))

  const drawMonths = async () => {
    if (!(await gate.request())) return
    save({ months: drawCardIds(12), motto: null })
  }

  const drawMotto = async () => {
    if (!hasMonths || !(await gate.request())) return
    const left = Array.from({ length: DECK_SIZE }, (_, id) => id).filter((id) => !drawn.months.includes(id))
    save({ ...drawn, motto: left[Math.floor(Math.random() * left.length)] })
  }

  return (
    <div>
      <ol className="grid grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-4 sm:gap-x-4 lg:grid-cols-6">
        {months.map((month, i) => {
          const card = hasMonths ? drawn.months[i] : null
          return (
            <li key={month} className="flex min-w-0 flex-col items-center text-center">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.12em] text-accent">
                <span className="sr-only">{i + 1}. </span>
                {month}
              </p>
              <div className="w-full max-w-28">
                {card !== null ? (
                  <div className={styles.scaleIn}>
                    <TarotCardImage cardId={card} alt={names[card]} sizes="(min-width: 1024px) 112px, 30vw" className="rounded-xl" />
                  </div>
                ) : (
                  <span
                    aria-hidden
                    className="relative grid aspect-[2/3] w-full place-items-center overflow-hidden rounded-xl bg-surface-raised font-serif text-2xl text-ink-muted/70 shadow-[inset_0_0_0_1px_var(--color-line)]"
                  >
                    <span className="absolute inset-1.5 rounded-lg border border-dashed border-ink/15" />
                    {i + 1}
                  </span>
                )}
              </div>
              {card !== null ? (
                <p className="mt-2 hyphens-auto text-sm leading-snug">
                  <CardName id={card} names={names} lexicon={lexicon} />
                </p>
              ) : null}
            </li>
          )
        })}
      </ol>

      <div className="mt-8 flex flex-col items-center gap-5 border-t border-line pt-8 sm:flex-row sm:items-start sm:justify-center sm:gap-8">
        <div className="w-28 shrink-0">
          {drawn.motto !== null ? (
            <div className={styles.scaleIn}>
              <TarotCardImage cardId={drawn.motto} alt={names[drawn.motto]} sizes="112px" className="rounded-xl" />
            </div>
          ) : (
            <span
              aria-hidden
              className="relative grid aspect-[2/3] w-full place-items-center overflow-hidden rounded-xl border border-dashed border-accent/50 bg-accent-soft/40 font-serif text-2xl text-accent/80"
            >
              13
            </span>
          )}
        </div>
        <div className="flex max-w-sm flex-col items-center gap-3 text-center sm:items-start sm:text-left">
          <p className="font-serif text-xl text-ink">
            {copy.mottoLabel} <span className="text-sm font-normal text-ink-muted">({copy.optional})</span>
          </p>
          {drawn.motto !== null ? (
            <p className="text-lg">
              <CardName id={drawn.motto} names={names} lexicon={lexicon} />
            </p>
          ) : (
            <button type="button" disabled={!hasMonths} onClick={() => void drawMotto()} className={buttonClass('secondary', 'md')}>
              <Sparkles className="size-4 text-accent" aria-hidden />
              {copy.drawMotto}
            </button>
          )}
        </div>
      </div>

      <p className="mt-8 flex flex-wrap justify-center gap-3">
        {hasMonths ? (
          <button type="button" onClick={() => void resetAll()} className={buttonClass('ghost', 'md')}>
            <RotateCcw className="size-4" aria-hidden />
            {copy.reset}
          </button>
        ) : (
          <button type="button" onClick={() => void drawMonths()} className={buttonClass('primary', 'lg')}>
            <Sparkles className="size-4" aria-hidden />
            {copy.drawMonths}
          </button>
        )}
      </p>
    </div>
  )
}
