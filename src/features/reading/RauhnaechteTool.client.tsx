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
import { useI18n } from '@/i18n/client'
import { confirmDialog } from '@/ui/dialog'
import { AgeGateProvider, useAgeGate } from './AgeGate.client'
import { useStoredValue, writeStorage } from './client-utils'
import { DECK_SIZE } from './logic'
import { RAUHNACHT_MONTHS, RAUHNACHT_TOOL_COPY } from './rauhnaechteGuide'
import { styles } from './motion'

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
                  {RAUHNACHT_TOOL_COPY.standsFor.replace('{month}', month)}
                </p>
                <h2 className="mb-1.5 hyphens-auto font-serif text-[1.2rem] font-[450] leading-tight tracking-[-0.01em] text-ink">
                  {RAUHNACHT_TOOL_COPY.night.replace('{n}', String(night + 1)).replace('{date}', nightLabel(night))}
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
                      {RAUHNACHT_TOOL_COPY.draw}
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
          <button type="button" onClick={() => void resetAll()} className={buttonClass('ghost', 'md')}>
            <RotateCcw className="size-4" aria-hidden />
            {RAUHNACHT_TOOL_COPY.reset}
          </button>
        </p>
      ) : null}
    </>
  )
}
