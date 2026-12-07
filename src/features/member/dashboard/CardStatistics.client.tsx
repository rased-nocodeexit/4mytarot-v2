'use client'

/** v1 components/dashboard/CardStatistics: most drawn cards and suit distribution (premium; teaser otherwise). */
import { useId, type ReactNode } from 'react'
import { BarChart3, Coins, Crown, Droplets, Flame, Lock, Sparkles, TrendingUp, Wind } from 'lucide-react'
import { useI18n } from '@/i18n/client'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { ButtonLink } from '@/ui/primitives'
import { TarotCardImage } from '@/ui/TarotCardImage'
import { useCardNames, useCardStatistics } from './data.client'
import { useGate } from './gate'
import type { CardStatistic, Suit } from './logic'
import { EmptyBlock, LoadingPanel, Panel, PanelHeader } from './ui.client'

const SUIT_ICONS: Record<Suit, ReactNode> = {
  major: <Sparkles className="size-3.5" aria-hidden />,
  wands: <Flame className="size-3.5" aria-hidden />,
  cups: <Droplets className="size-3.5" aria-hidden />,
  swords: <Wind className="size-3.5" aria-hidden />,
  pentacles: <Coins className="size-3.5" aria-hidden />,
}
/** Suit identity colours (Lumen scales; the suit name is always printed next to them). */
const SUIT_CHIP: Record<Suit, string> = {
  major: 'bg-accent-soft text-accent',
  wands: 'bg-ember-200/45 text-[hsl(11_75%_38%)] dark:bg-ember-500/15 dark:text-ember-300',
  cups: 'bg-uv-100 text-uv-800 dark:bg-uv-300/15 dark:text-uv-200',
  swords: 'bg-surface-sunken text-ink-muted',
  pentacles: 'bg-sun-200/60 text-[hsl(30_80%_30%)] dark:bg-sun-400/15 dark:text-sun-300',
}
const SUIT_BAR: Record<Suit, string> = {
  major: 'bg-uv-600 dark:bg-uv-300',
  wands: 'bg-ember-500 dark:bg-ember-400',
  cups: 'bg-uv-300 dark:bg-uv-500',
  swords: 'bg-ink-400 dark:bg-ink-300',
  pentacles: 'bg-sun-400 dark:bg-sun-300',
}
const RANK = ['bg-accent text-accent-ink', 'bg-ink text-surface', 'bg-sun-300 text-ink-950 dark:bg-sun-300']

export function CardStatistics({ locale }: { locale: Locale }) {
  const { t } = useI18n()
  const gate = useGate(locale)
  const stats = useCardStatistics(locale, 5)
  const cardName = useCardNames(locale)
  const headingId = useId()
  const header = (tone: 'accent' | 'muted') => (
    <PanelHeader id={headingId} tone={tone} icon={<BarChart3 />} title={t('dashboard.statistics.title')} subtitle={t('dashboard.statistics.subtitle')} />
  )
  const quick = (
    <dl className="grid grid-cols-3 gap-2 sm:gap-3">
      {[
        [stats.totalCardsDrawn, t('dashboard.statistics.cardsDrawn')],
        [stats.totalReadings, t('dashboard.statistics.readings')],
        [stats.totalImpulses, t('dashboard.statistics.impulses')],
      ].map(([value, label]) => (
        <div key={String(label)} className="flex flex-col-reverse justify-end gap-1.5 rounded-2xl bg-surface-sunken px-2 py-4 text-center ring-1 ring-line">
          <dt className="text-xs font-semibold text-ink-muted">{label}</dt>
          <dd className="font-serif text-3xl leading-none tabular-nums text-ink">{value}</dd>
        </div>
      ))}
    </dl>
  )
  const cardRow = (stat: CardStatistic, index: number, detail: boolean) => {
    const name = cardName(stat.cardId)
    return (
      <li
        key={stat.cardId}
        className="flex items-center gap-3 rounded-2xl bg-surface-raised p-2 pr-3 ring-1 ring-line transition hover:-translate-y-px hover:shadow-[var(--shadow-card)]"
      >
        <span
          className={cn(
            'grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold tabular-nums',
            RANK[index] ?? 'bg-surface-sunken text-ink-muted',
          )}
        >
          #{index + 1}
        </span>
        <span className="w-10 shrink-0">
          <TarotCardImage cardId={stat.cardId} alt={name} sizes="40px" className="rounded-lg shadow-[var(--shadow-card)]" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold text-ink">{name}</span>
          <span className="mt-0.5 flex items-center gap-2">
            <span
              className={cn('inline-flex size-6 items-center justify-center rounded-full', SUIT_CHIP[stat.suit])}
              title={t(`dashboard.statistics.suit.${stat.suit}`)}
            >
              {SUIT_ICONS[stat.suit]}
              <span className="sr-only">{t(`dashboard.statistics.suit.${stat.suit}`)}</span>
            </span>
            {detail ? (
              <span className="truncate text-xs text-ink-muted">
                {stat.readingsCount > 0 ? `${stat.readingsCount} ${t('dashboard.statistics.inReadings')}` : ''}
                {stat.readingsCount > 0 && stat.impulsesCount > 0 ? ' · ' : ''}
                {stat.impulsesCount > 0 ? `${stat.impulsesCount} ${t('dashboard.statistics.inImpulses')}` : ''}
              </span>
            ) : (
              <span className="text-xs text-ink-muted">{stat.totalCount}x</span>
            )}
          </span>
        </span>
        {detail ? (
          <span className="shrink-0 text-right">
            <span className="block font-serif text-2xl leading-none tabular-nums text-ink">{stat.totalCount}x</span>
            {stat.reversedCount > 0 ? (
              <span className="block text-xs text-ink-muted">
                {stat.reversedCount} {t('dashboard.statistics.reversed')}
              </span>
            ) : null}
          </span>
        ) : null}
      </li>
    )
  }

  if (gate.loading) return <LoadingPanel lines={2} boxes={3} />

  if (!gate.premium) {
    const preview = stats.topCards.slice(0, 2)
    return (
      <Panel tone="accent" labelledBy={headingId}>
        {header('accent')}
        <div className="space-y-6">
          {quick}
          {preview.length ? (
            <ul className="space-y-2 opacity-60 blur-[1px]" aria-hidden>
              {preview.map((s, i) => cardRow(s, i, false))}
            </ul>
          ) : null}
          <div className="relative isolate flex flex-col items-center gap-3 overflow-hidden rounded-3xl border border-dashed border-accent/30 bg-accent-soft/40 px-6 py-8 text-center">
            <div aria-hidden className="lumen-dots pointer-events-none absolute inset-0 -z-10 opacity-70" />
            <span className="grid size-12 place-items-center rounded-2xl bg-surface-raised text-accent shadow-[var(--shadow-float)] ring-1 ring-line">
              <Lock className="size-5" aria-hidden />
            </span>
            <p className="max-w-prose text-sm leading-relaxed text-ink-muted">{t('dashboard.statistics.premiumRequired')}</p>
            <ButtonLink href={gate.pricesHref} size="sm">
              <Crown className="size-4" aria-hidden />
              {t('dashboard.statistics.unlockFull')}
            </ButtonLink>
          </div>
        </div>
      </Panel>
    )
  }

  if (stats.isLoading) return <LoadingPanel lines={2} boxes={3} />

  if (stats.totalCardsDrawn === 0) {
    return (
      <Panel tone="muted" glow={false} labelledBy={headingId}>
        {header('muted')}
        <EmptyBlock
          tone="muted"
          icon={<BarChart3 />}
          title={t('dashboard.statistics.noData')}
          action={
            <ButtonLink href={gate.readingHref} variant="secondary" size="sm" className="h-11">
              {t('dashboard.statistics.startReading')}
            </ButtonLink>
          }
        />
      </Panel>
    )
  }

  const suits = (Object.entries(stats.suitBreakdown) as [Suit, number][]).sort(([, a], [, b]) => b - a)
  const maxSuit = Math.max(1, ...suits.map(([, c]) => c))

  return (
    <Panel tone="accent" labelledBy={headingId}>
      {header('accent')}
      <div className="space-y-6">
        {quick}
        <div className="space-y-2">
          <h4 className="flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-ink-muted">
            <TrendingUp className="size-4 text-accent" aria-hidden />
            {t('dashboard.statistics.topCards')}
          </h4>
          <ol className="space-y-2">{stats.topCards.map((s, i) => cardRow(s, i, true))}</ol>
        </div>
        <div className="space-y-2">
          <h4 className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-ink-muted">{t('dashboard.statistics.suitBreakdown')}</h4>
          {/* v1 recharts horizontal bar chart → accessible bar list. */}
          <ul className="space-y-2.5">
            {suits.map(([suit, count]) => (
              <li key={suit} className="grid grid-cols-[6.5rem_1fr_2rem] items-center gap-3 text-xs">
                <span className="flex min-w-0 items-center gap-1.5 font-semibold text-ink">
                  <span aria-hidden className={cn('size-2 shrink-0 rounded-full', SUIT_BAR[suit])} />
                  <span className="truncate">{t(`dashboard.statistics.suit.${suit}`)}</span>
                </span>
                <span className="h-3 overflow-hidden rounded-full bg-ink/[0.06] dark:bg-white/[0.07]" aria-hidden>
                  <span
                    className={cn('block h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none', SUIT_BAR[suit])}
                    style={{ width: `${(count / maxSuit) * 100}%` }}
                  />
                </span>
                <span className="text-right font-bold tabular-nums text-ink">{count}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Panel>
  )
}
