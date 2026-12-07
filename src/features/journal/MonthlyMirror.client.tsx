'use client'

/**
 * Monthly mirror on the dashboard: most frequent card and suit of the month for every member;
 * premium adds the top cards, suit balance, reversed share, topics, all-time view and the
 * previous months (fetched on demand). The server enforces the same split.
 */
import { Coins, Crown, Droplets, Flame, Loader2, ScanEye, Sparkles, Wind } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { api } from '@/features/member/client'
import { errorText, MemberPanel, Notice, PanelTitle } from '@/features/member/ui'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { ButtonLink } from '@/ui/primitives'
import { TarotCardImage } from '@/ui/TarotCardImage'
import { formatMonth, formatPercent, JOURNAL_COPY } from './copy'
import { SUITS, type Suit } from './stats'
import type { MirrorDto, MirrorPeriod } from './types'

const SUIT_ICONS: Record<Suit, ReactNode> = {
  major: <Sparkles className="size-4" aria-hidden />,
  wands: <Flame className="size-4" aria-hidden />,
  cups: <Droplets className="size-4" aria-hidden />,
  swords: <Wind className="size-4" aria-hidden />,
  pentacles: <Coins className="size-4" aria-hidden />,
}
/** Suit identity colours of the dashboard statistics (the suit name is always printed next to them). */
const SUIT_CHIP: Record<Suit, string> = {
  major: 'bg-accent-soft text-accent',
  wands: 'bg-ember-200/45 text-[hsl(11_75%_38%)] dark:bg-ember-500/15 dark:text-ember-300',
  cups: 'bg-uv-100 text-uv-800 dark:bg-uv-300/15 dark:text-uv-200',
  swords: 'bg-surface-sunken text-ink-muted ring-1 ring-line',
  pentacles: 'bg-sun-200/60 text-[hsl(30_80%_30%)] dark:bg-sun-400/15 dark:text-sun-300',
}
const SUIT_BAR: Record<Suit, string> = {
  major: 'bg-uv-600 dark:bg-uv-300',
  wands: 'bg-ember-500 dark:bg-ember-400',
  cups: 'bg-uv-300 dark:bg-uv-500',
  swords: 'bg-ink-400 dark:bg-ink-300',
  pentacles: 'bg-sun-400 dark:bg-sun-300',
}

const blockTitle = 'mb-3 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-ink-muted'

export function MonthlyMirror({ locale, initial, pricesHref }: { locale: Locale; initial: MirrorDto; pricesHref: string }) {
  const c = JOURNAL_COPY[locale].mirror
  const uid = useId()
  const [data, setData] = useState(initial)
  const [view, setView] = useState<'month' | 'all'>('month')
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)

  const openMonth = async (month: string) => {
    setLoading(true)
    setFailed(false)
    try {
      setData(await api<MirrorDto>(`/api/journal/mirror?${new URLSearchParams({ month, lang: locale })}`))
    } catch {
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }

  const { teaser, full } = data
  const period: MirrorPeriod | null = full ? (view === 'all' ? full.allTime : full.month) : null

  return (
    <MemberPanel tone="accent" labelledBy={`${uid}-title`} className="h-full">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <PanelTitle id={`${uid}-title`} icon={ScanEye} description={c.subtitle} className="mb-4 sm:mb-6">
          {c.title}
        </PanelTitle>
        {full ? (
          <div className="mb-5 flex flex-wrap items-center gap-2 sm:mb-0 sm:justify-end">
            <div role="group" aria-label={c.title} className="inline-flex rounded-full bg-surface-sunken p-1 ring-1 ring-line">
              {(['month', 'all'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={view === v}
                  onClick={() => setView(v)}
                  className={cn(
                    'h-11 whitespace-nowrap rounded-full px-4 text-sm font-semibold transition',
                    view === v ? 'bg-surface-raised text-ink shadow-[var(--shadow-card)] ring-1 ring-line' : 'text-ink-muted hover:text-ink',
                  )}
                >
                  {v === 'month' ? c.month : c.allTime}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {data.months.length > 1 && view === 'month' ? (
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <label htmlFor={`${uid}-month`} className="text-sm font-semibold text-ink">
            {c.month}
          </label>
          <select
            id={`${uid}-month`}
            value={data.month}
            disabled={loading}
            onChange={(e) => void openMonth(e.target.value)}
            className="h-11 min-w-0 rounded-xl bg-surface-raised px-3 text-sm text-ink ring-1 ring-line focus:outline-none focus:ring-2 focus:ring-accent/50"
          >
            {data.months.map((m) => (
              <option key={m} value={m}>
                {formatMonth(locale, m)}
              </option>
            ))}
          </select>
          {loading ? <Loader2 className="size-4 animate-spin text-ink-muted motion-reduce:animate-none" aria-label={c.loading} /> : null}
        </div>
      ) : (
        <p className="mb-5 text-sm font-semibold text-ink">{view === 'all' ? c.allTime : formatMonth(locale, data.month)}</p>
      )}
      {failed ? (
        <p role="alert" className={cn('mb-4 text-sm font-medium', errorText)}>
          {c.loadError}
        </p>
      ) : null}

      <div aria-live="polite" aria-busy={loading} className="space-y-6">
        {period ? <FullMirror locale={locale} period={period} /> : <Teaser locale={locale} teaser={teaser} />}
      </div>

      {!full ? (
        <Notice status="info" role="note" className="mt-6 p-4">
          <p className="font-serif text-lg text-ink">{c.premiumTitle}</p>
          <p className="mb-3 mt-1 text-ink-muted">{c.premiumText}</p>
          <ButtonLink href={pricesHref} size="sm" variant="ink" className="h-11">
            <Crown className="size-4" aria-hidden />
            {c.premiumCta}
          </ButtonLink>
        </Notice>
      ) : null}
      <p className="mt-6 text-xs leading-relaxed text-ink-muted">{c.footnote}</p>
    </MemberPanel>
  )
}

function Teaser({ locale, teaser }: { locale: Locale; teaser: MirrorDto['teaser'] }) {
  const c = JOURNAL_COPY[locale].mirror
  if (!teaser.totalCards) return <p className="text-sm leading-relaxed text-ink-muted">{c.empty}</p>
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {teaser.topCard ? (
        <div className="flex items-center gap-4 rounded-2xl bg-surface-sunken/70 p-3 ring-1 ring-line">
          <span className="w-14 shrink-0">
            <TarotCardImage cardId={teaser.topCard.cardId} alt="" sizes="56px" className="rounded-lg shadow-[var(--shadow-card)]" />
          </span>
          <div className="min-w-0">
            <p className={cn(blockTitle, 'mb-1')}>{c.topCard}</p>
            <p className="font-serif text-lg leading-snug text-ink">{teaser.topCard.name}</p>
            <p className="text-sm tabular-nums text-ink-muted">{c.times(teaser.topCard.count)}</p>
          </div>
        </div>
      ) : null}
      {teaser.topSuit ? (
        <div className="flex items-center gap-4 rounded-2xl bg-surface-sunken/70 p-3 ring-1 ring-line">
          <span aria-hidden className={cn('grid size-14 shrink-0 place-items-center rounded-2xl [&_svg]:size-6', SUIT_CHIP[teaser.topSuit.suit])}>
            {SUIT_ICONS[teaser.topSuit.suit]}
          </span>
          <div className="min-w-0">
            <p className={cn(blockTitle, 'mb-1')}>{c.topSuit}</p>
            <p className="font-serif text-lg leading-snug text-ink">{c.suitNames[teaser.topSuit.suit]}</p>
            <p className="text-sm tabular-nums text-ink-muted">{c.times(teaser.topSuit.count)}</p>
          </div>
        </div>
      ) : null}
    </div>
  )
}

function FullMirror({ locale, period }: { locale: Locale; period: MirrorPeriod }) {
  const c = JOURNAL_COPY[locale].mirror
  if (!period.totalCards) return <p className="text-sm leading-relaxed text-ink-muted">{c.empty}</p>
  const maxSuit = Math.max(1, ...SUITS.map((s) => period.suits[s]))
  return (
    <>
      <dl className="grid grid-cols-3 gap-2 sm:gap-3">
        {[
          [String(period.readings), c.readings],
          [String(period.dailyCards), c.dailyCards],
          [formatPercent(locale, period.reversedShare), c.reversed],
        ].map(([value, label]) => (
          <div key={label} className="flex flex-col-reverse justify-end gap-1.5 rounded-2xl bg-surface-sunken px-2 py-4 text-center ring-1 ring-line">
            <dt className="text-xs font-semibold text-ink-muted">{label}</dt>
            <dd className="font-serif text-2xl leading-none tabular-nums text-ink sm:text-3xl">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <h3 className={blockTitle}>{c.topCards}</h3>
          <ol className="space-y-2">
            {period.topCards.map((card, i) => (
              <li key={card.cardId} className="flex items-center gap-3 rounded-2xl bg-surface-raised p-2 pr-3 ring-1 ring-line">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-surface-sunken text-xs font-bold tabular-nums text-ink">{i + 1}</span>
                <span className="w-9 shrink-0">
                  <TarotCardImage cardId={card.cardId} alt="" sizes="36px" className="rounded-md" />
                </span>
                <span className="min-w-0 flex-1 truncate font-semibold text-ink">{card.name}</span>
                <span className="shrink-0 text-sm tabular-nums text-ink-muted">{c.times(card.count)}</span>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <h3 className={blockTitle}>{c.suits}</h3>
          <ul className="space-y-3">
            {SUITS.map((suit) => (
              <li key={suit}>
                <div className="mb-1 flex items-center justify-between gap-2 text-sm">
                  <span className="inline-flex items-center gap-2 font-semibold text-ink">
                    <span aria-hidden className={cn('grid size-7 place-items-center rounded-lg [&_svg]:size-3.5', SUIT_CHIP[suit])}>
                      {SUIT_ICONS[suit]}
                    </span>
                    {c.suitNames[suit]}
                  </span>
                  <span className="tabular-nums text-ink-muted">{period.suits[suit]}</span>
                </div>
                <div aria-hidden className="h-2 overflow-hidden rounded-full bg-surface-sunken ring-1 ring-line">
                  <div className={cn('h-full rounded-full', SUIT_BAR[suit])} style={{ width: `${(period.suits[suit] / maxSuit) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {period.topics.length ? (
        <div>
          <h3 className={blockTitle}>{c.topics}</h3>
          <ul className="flex flex-wrap gap-2">
            {period.topics.map((t) => (
              <li
                key={t.topic}
                className="inline-flex h-9 items-center gap-2 rounded-full bg-surface-raised pl-3.5 pr-1.5 text-sm font-semibold text-ink ring-1 ring-line"
              >
                {t.topic}
                <span className="grid h-6 min-w-6 place-items-center rounded-full bg-surface-sunken px-1.5 text-xs font-bold tabular-nums">{t.count}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </>
  )
}
