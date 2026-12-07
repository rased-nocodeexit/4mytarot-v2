'use client'

/**
 * Rauhnächte (v1 pages/Rauhnaechte.tsx, German only): one card per night, all nights from
 * one deck, kept in this browser for the season under the v1 storage key.
 */
import Link from 'next/link'
import { useMemo } from 'react'
import { ArrowRight, Moon, RotateCcw, Sparkles } from 'lucide-react'
import { drawNightCard, nightLabel } from '@core/utils/rauhnaechte'
import { buttonClass } from '@/ui/primitives'
import { TarotCardImage } from '@/ui/TarotCardImage'
import { cn } from '@/ui/cn'
import { AgeGateProvider, useAgeGate } from './AgeGate.client'
import { useStoredValue, writeStorage } from './client-utils'
import { DECK_SIZE } from './logic'
import { styles } from './motion'

/** v1 copy: the month each night stands for and its question. */
export const RAUHNACHT_MONTHS: { month: string; question: string }[] = [
  { month: 'Januar', question: 'Was möchte ich im neuen Jahr beginnen?' },
  { month: 'Februar', question: 'Was braucht in meinem Alltag mehr Geduld?' },
  { month: 'März', question: 'Wo möchte ich mutiger sein?' },
  { month: 'April', question: 'Was darf wachsen, wenn ich es in Ruhe lasse?' },
  { month: 'Mai', question: 'Wen oder was möchte ich näher an mich heranlassen?' },
  { month: 'Juni', question: 'Was gibt mir gerade die meiste Energie?' },
  { month: 'Juli', question: 'Worauf freue ich mich wirklich?' },
  { month: 'August', question: 'Was mache ich gut, ohne es zu bemerken?' },
  { month: 'September', question: 'Was möchte ich ordnen oder abschließen?' },
  { month: 'Oktober', question: 'Was möchte ich ernten, was liegen lassen?' },
  { month: 'November', question: 'Wovon möchte ich mich verabschieden?' },
  { month: 'Dezember', question: 'Wofür bin ich am Ende des Jahres dankbar?' },
]

type Drawn = Record<number, number>

function parseDrawn(raw: string | null): Drawn {
  try {
    const parsed: unknown = JSON.parse(raw ?? '{}')
    return parsed && typeof parsed === 'object' ? (parsed as Drawn) : {}
  } catch {
    return {}
  }
}

export function RauhnaechteTool(props: { season: number; names: string[]; lexicon: (string | null)[] }) {
  return (
    <AgeGateProvider>
      <Nights {...props} />
    </AgeGateProvider>
  )
}

function Nights({ season, names, lexicon }: { season: number; names: string[]; lexicon: (string | null)[] }) {
  const gate = useAgeGate()
  const storageKey = `rauhnaechte-${season}`
  const stored = useStoredValue(storageKey)
  const drawn = useMemo(() => parseDrawn(stored), [stored])

  const draw = async (night: number) => {
    // Same rule as the daily card: no card without the age check.
    if (!(await gate.request())) return
    const card = drawNightCard(Object.values(drawn))
    if (card === null) return
    writeStorage(storageKey, JSON.stringify({ ...drawn, [night]: card }))
  }

  return (
    <>
      <ol className="grid gap-3 sm:gap-4 md:grid-cols-2 xl:grid-cols-3">
        {RAUHNACHT_MONTHS.map(({ month, question }, night) => {
          const card = drawn[night]
          const hasCard = Number.isInteger(card) && card >= 0 && card < DECK_SIZE
          const name = hasCard ? names[card] : ''
          const path = hasCard ? lexicon[card] : null
          return (
            <li
              key={month}
              className={cn(
                'group relative flex gap-4 overflow-hidden rounded-3xl p-4 ring-1 transition duration-200 sm:p-5',
                hasCard
                  ? 'bg-surface-raised shadow-[var(--shadow-card)] ring-line'
                  : 'bg-surface-sunken/60 ring-line hover:bg-surface-raised hover:shadow-[var(--shadow-card)] hover:ring-accent/30',
              )}
            >
              <div className="flex min-w-0 flex-1 flex-col">
                <p className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-accent-soft px-2.5 py-1 text-xs font-bold text-accent">
                  <Moon className="size-3" aria-hidden />
                  Steht für den {month}
                </p>
                <h2 className="mb-1.5 hyphens-auto font-serif text-[1.2rem] font-[450] leading-tight tracking-[-0.01em] text-ink">
                  {night + 1}. Nacht: {nightLabel(night)}
                </h2>
                <p className="mb-4 text-sm leading-relaxed text-ink-muted">{question}</p>
                <div className="mt-auto">
                  {hasCard ? (
                    path ? (
                      <Link
                        href={path}
                        className="group/link inline-flex min-h-11 items-center gap-1.5 font-serif text-lg text-ink no-underline transition hover:text-accent"
                      >
                        {name}
                        <ArrowRight className="size-4 transition group-hover/link:translate-x-0.5" aria-hidden />
                      </Link>
                    ) : (
                      <span className="inline-flex min-h-11 items-center font-serif text-lg text-ink">{name}</span>
                    )
                  ) : (
                    <button type="button" onClick={() => void draw(night)} className={buttonClass('secondary', 'md')}>
                      <Sparkles className="size-4 text-accent" aria-hidden />
                      Karte ziehen
                    </button>
                  )}
                </div>
              </div>
              <div className="w-20 shrink-0 self-start sm:w-24">
                {hasCard ? (
                  <div className={styles.scaleIn}>
                    <TarotCardImage cardId={card} alt={name} sizes="96px" className="rounded-xl" />
                  </div>
                ) : (
                  <span
                    aria-hidden
                    className="relative grid aspect-[2/3] w-full place-items-center overflow-hidden rounded-xl bg-surface-raised font-serif text-3xl text-ink-muted/70 shadow-[inset_0_0_0_1px_var(--color-line)] transition group-hover:text-accent"
                  >
                    <span className="absolute inset-1.5 rounded-lg border border-dashed border-ink/15" />
                    {night + 1}
                  </span>
                )}
              </div>
            </li>
          )
        })}
      </ol>
      {Object.keys(drawn).length > 0 ? (
        <p className="mt-8 text-center">
          <button type="button" onClick={() => writeStorage(storageKey, null)} className={buttonClass('ghost', 'md')}>
            <RotateCcw className="size-4" aria-hidden />
            Alle Karten zurücklegen
          </button>
        </p>
      ) : null}
    </>
  )
}
