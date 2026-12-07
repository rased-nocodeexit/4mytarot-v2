'use client'

/**
 * v1 PremiumCompatibilityAnalysis (western) and ChinesePremiumCompatibility (Chinese):
 * every partner sign ranked by overall score. Everyone sees the top three (in the server
 * HTML too); premium members see six, can show all eleven and expand each partner for the
 * four sub-scores, the relationship tip or the trine bonus. Static data, no API call.
 *
 * All strings and links arrive resolved from the server page.
 */
import Link from 'next/link'
import { useId, useState, type ReactNode } from 'react'
import { Briefcase, ChevronDown, Crown, Gem, Heart, Lock, MessageCircle, Shield, Sparkles, Users } from 'lucide-react'
import { useAccount } from '@/features/session/client'
import { buttonClass } from '@/ui/primitives'
import { cn } from '@/ui/cn'
import { panelClass } from '@/ui/page'
import { GLYPH_CLASS, Meter, ScoreGauge, textGlyph } from '../lumen'
import { scoreTone, type Tint } from './tints'

const ICONS = { love: Heart, communication: MessageCircle, trust: Shield, values: Gem, friendship: Users, business: Briefcase }
export type ScoreIcon = keyof typeof ICONS

export interface CompatibilityEntry {
  key: string
  name: string
  symbol: string
  href: string
  /** Translated dynamics label ("Harmonische Verbindung"). */
  dynamics: string
  /** Chinese only: same trine (✦ marker + bonus note). */
  trine?: boolean
  overall: number
  /** Lumen element tint of the partner. */
  tint: Tint
  /** Chinese animals are emoji, zodiac signs line glyphs. */
  emoji?: boolean
  scores: { icon: ScoreIcon; label: string; score: number }[]
  /** Western only: the v1 relationship tip for this pair, when one exists. */
  tip?: string
}

export interface CompatibilityLabels {
  title: string
  description: string
  showLess: string
  /** "Alle {count} anzeigen" */
  showAll: string
  unlock: string
  features: string[]
  unlockCta: string
  premiumHref: string
  relationshipTip: string
  trineBonus?: string
}

export function CompatibilityAnalysis({
  entries,
  labels,
}: {
  entries: CompatibilityEntry[]
  labels: CompatibilityLabels
  /** Kept for callers; the Lumen score palette has one low tone. */
  lowTone?: 'orange' | 'rose'
}) {
  const { status, entitlements } = useAccount()
  const isPremium = status === 'authenticated' && entitlements.premium
  const [expanded, setExpanded] = useState<string | null>(null)
  const [showAll, setShowAll] = useState(false)
  const baseId = useId()

  const shown = isPremium ? (showAll ? entries : entries.slice(0, 6)) : entries.slice(0, 3)

  return (
    <section aria-labelledby={`${baseId}-title`} className={cn(panelClass, 'relative isolate overflow-hidden p-5 sm:p-8 lg:p-10')}>
      <div aria-hidden className="lumen-aurora pointer-events-none absolute inset-x-0 -top-32 -z-10 h-64 opacity-45 blur-3xl" />
      <div className="flex items-start gap-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(135deg,var(--color-uv-500),var(--color-uv-700))] text-white shadow-[var(--shadow-glow)]">
          <Crown className="size-5" aria-hidden />
        </span>
        <div className="min-w-0">
          <h2 id={`${baseId}-title`} className="hyphens-auto break-words text-[1.4rem] font-[450] leading-[1.1] tracking-[-0.015em] text-ink min-[420px]:text-[1.7rem] sm:text-[2rem]">
            {labels.title}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-ink-muted">{labels.description}</p>
        </div>
      </div>

      <ol className="mt-8 space-y-2.5">
        {shown.map((entry, index) => {
          const open = isPremium && expanded === entry.key
          const tone = scoreTone(entry.overall)
          const panelId = `${baseId}-${entry.key}`
          return (
            <li
              key={entry.key}
              className={cn('rounded-3xl bg-surface-sunken/60 p-3 ring-1 ring-line transition hover:bg-surface-sunken sm:p-4', open && 'bg-surface-raised shadow-[var(--shadow-card)] ring-accent/40 hover:bg-surface-raised')}
            >
              <div className="flex items-center gap-3 sm:gap-4">
                <span aria-hidden className="hidden w-7 text-center font-serif text-2xl text-ink-muted/70 tabular-nums sm:block">
                  {index + 1}
                </span>
                <Link
                  href={entry.href}
                  aria-hidden
                  tabIndex={-1}
                  className={cn('grid size-12 shrink-0 place-items-center rounded-full no-underline shadow-[var(--shadow-card)] ring-1 ring-ink/[0.06] transition hover:scale-105 motion-reduce:transform-none dark:ring-white/10', entry.tint.orb)}
                >
                  <span className={entry.emoji ? 'text-2xl leading-none' : cn(GLYPH_CLASS, 'text-2xl', entry.tint.text)}>{entry.emoji ? entry.symbol : textGlyph(entry.symbol)}</span>
                </Link>
                <div className="min-w-0 flex-1">
                  <Link href={entry.href} className="font-serif text-lg text-ink no-underline hover:text-accent sm:text-xl">
                    {entry.name}
                  </Link>
                  <p className="truncate text-xs font-medium text-ink-muted sm:text-sm">
                    {entry.dynamics}
                    {entry.trine ? (
                      <span className="ml-1 text-highlight" aria-hidden>
                        ✦
                      </span>
                    ) : null}
                  </p>
                </div>
                <ScoreGauge score={entry.overall} stroke={tone.stroke} textTone={tone.text} size="sm" className="size-16" />
                {isPremium ? (
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    aria-label={entry.name}
                    onClick={() => setExpanded(open ? null : entry.key)}
                    className="grid size-11 shrink-0 place-items-center rounded-full bg-surface-raised text-ink ring-1 ring-line transition hover:ring-accent/40"
                  >
                    <ChevronDown className={cn('size-5 transition', open && 'rotate-180')} aria-hidden />
                  </button>
                ) : (
                  <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-accent-soft text-accent ring-1 ring-accent/15">
                    <Lock className="size-4" />
                  </span>
                )}
              </div>

              {open ? (
                <div id={panelId} className="mt-4 space-y-4 border-t border-line px-1 pt-5 sm:pl-[5.5rem]">
                  <div className="grid gap-4 sm:grid-cols-2">
                    {entry.scores.map((s) => {
                      const Icon = ICONS[s.icon]
                      const st = scoreTone(s.score)
                      return <Meter key={s.icon} size="sm" icon={<Icon aria-hidden />} label={s.label} value={s.score} bar={st.bar} valueTone={st.text} />
                    })}
                  </div>
                  {entry.tip ? (
                    <div className="rounded-2xl bg-accent-soft p-4 ring-1 ring-accent/15">
                      <p className="flex items-center gap-2 text-sm font-bold text-accent">
                        <Sparkles className="size-4" aria-hidden />
                        {labels.relationshipTip}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-ink">{entry.tip}</p>
                    </div>
                  ) : null}
                  {entry.trine && labels.trineBonus ? (
                    <p className="flex items-center gap-2 rounded-2xl bg-accent-soft p-3 text-sm font-semibold text-accent ring-1 ring-accent/15">
                      <Sparkles className="size-4" aria-hidden />
                      {labels.trineBonus}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </li>
          )
        })}
      </ol>

      {isPremium && entries.length > 6 ? (
        <button type="button" onClick={() => setShowAll(!showAll)} className={buttonClass('secondary', 'md', 'mt-5 w-full')}>
          {showAll ? labels.showLess : labels.showAll.replace('{count}', String(entries.length))}
        </button>
      ) : null}

      {!isPremium ? (
        <div className="relative mt-2.5">
          <div aria-hidden className="space-y-2.5 opacity-60 blur-[2px]">
            {[0, 1].map((i) => (
              <div key={i} className="flex items-center gap-4 rounded-3xl bg-surface-sunken/60 p-4 ring-1 ring-line">
                <span className="size-12 rounded-full bg-surface-sunken ring-1 ring-line" />
                <span className="h-3 flex-1 rounded-full bg-surface-sunken" />
                <span className="size-12 rounded-full ring-[6px] ring-surface-sunken" />
              </div>
            ))}
          </div>
          <div className="relative -mt-16 overflow-hidden rounded-3xl bg-ink-950 p-6 text-white shadow-[var(--shadow-float)] ring-1 ring-white/10 dark:bg-ink-900 sm:p-8">
            <div aria-hidden className="pointer-events-none absolute -right-20 -top-24 size-80 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.55),transparent)] blur-2xl" />
            <div aria-hidden className="lumen-aurora pointer-events-none absolute inset-0 opacity-20 blur-2xl" />
            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-start gap-4">
                <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white/10 text-uv-200 ring-1 ring-white/15">
                  <Lock className="size-5" />
                </span>
                <div>
                  <p className="font-serif text-[1.45rem] leading-tight text-white">{labels.unlock}</p>
                  <ul className="mt-4 space-y-2 text-sm text-white/80">
                    {labels.features.map((f) => (
                      <li key={f} className="flex items-center gap-2.5">
                        <Sparkles className="size-3.5 shrink-0 text-uv-200" aria-hidden />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <Link
                href={labels.premiumHref}
                className={buttonClass('primary', 'lg', 'shrink-0 dark:bg-[linear-gradient(135deg,var(--color-uv-500),var(--color-uv-700))] dark:text-white')}
              >
                {labels.unlockCta}
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  )
}

/** Renders its children only while the visitor has no premium access (v1 premium teasers). */
export function HideForPremium({ children }: { children: ReactNode }) {
  const { status, entitlements } = useAccount()
  if (status === 'authenticated' && entitlements.premium) return null
  return <>{children}</>
}
