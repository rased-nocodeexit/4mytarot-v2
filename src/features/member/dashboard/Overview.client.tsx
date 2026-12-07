'use client'

/**
 * Client part of the dashboard overview (v1 UserDashboard): the shared "new content"
 * state (badge + mark all read + onViewed of the weekly impulse / monthly message cards),
 * the "today" hero tile of the bento and the personal cards, grouped into feature tabs
 * (daily / weekly / monthly / year / astro / statistics) instead of one endless scroll.
 * Every card stays mounted (inactive panels are only `hidden`), so all data loads exactly
 * as before and every widget is one click away; the sidebar jumps to a tab via #hash.
 */
import {
  ArrowRight,
  BarChart3,
  CalendarDays,
  CalendarRange,
  CheckCheck,
  ChevronLeft,
  ExternalLink,
  Loader2,
  Lock,
  Orbit,
  RefreshCw,
  RotateCw,
  Sparkles,
  Sun,
} from 'lucide-react'
import Link from 'next/link'
import { createContext, useContext, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { openCustomerPortal } from '@/features/pricing/api'
import { useI18n } from '@/i18n/client'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { Button } from '@/ui/primitives'
import { TarotCardImage } from '@/ui/TarotCardImage'
import { useNewContentIndicator } from '../client'
import { announceSection, useHash } from '../shell/hash.client'
import { errorText as errorTextClass } from '../ui'
import { AnnualReadingCard } from './AnnualReadingCard.client'
import { AstroChartCard } from './AstroChartCard.client'
import { CardStatistics } from './CardStatistics.client'
import { DailyHoroscopeCard } from './DailyHoroscopeCard.client'
import { DailyTarotAstroCard, ElementHarmonyBadge } from './DailyTarotAstroCard.client'
import { useCardNames, usePersonal } from './data.client'
import { DecisionMirrorPromoCard } from './DecisionMirrorPromoCard.client'
import { isGateError } from './ui.client'
import { useGate } from './gate'
import { MonthlyMessageArchive } from './MonthlyMessageArchive.client'
import { MonthlyMessageCard } from './MonthlyMessageCard.client'
import { MonthlyOutlookCard } from './MonthlyOutlookCard.client'
import { MorningImpulseCard } from './MorningImpulseCard.client'
import { PersonalSummaryCard } from './PersonalSummaryCard.client'
import type { DailyTarotAstroFusionData, MorningImpulseData } from './rows'
import { WeeklyEnergyCard } from './WeeklyEnergyCard.client'
import { WeeklyImpulseArchive } from './WeeklyImpulseArchive.client'
import { WeeklyImpulseCard } from './WeeklyImpulseCard.client'

type NewContent = ReturnType<typeof useNewContentIndicator>
const Ctx = createContext<NewContent | null>(null)

export function NewContentProvider({ children }: { children: ReactNode }) {
  const state = useNewContentIndicator()
  return <Ctx.Provider value={state}>{children}</Ctx.Provider>
}

const useNew = () => useContext(Ctx)

/** v1: "Mark all as read" in the hero, only while something is new. */
export function MarkAllReadButton() {
  const { t } = useI18n()
  const state = useNew()
  if (!state?.hasAnyNew) return null
  return (
    <Button variant="secondary" size="sm" onClick={state.markAllAsSeen} className="h-11 w-fit shrink-0">
      <span aria-hidden className="relative flex size-2">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-highlight opacity-60 motion-reduce:animate-none" />
        <span className="relative inline-flex size-2 rounded-full bg-highlight" />
      </span>
      <CheckCheck className="size-4" aria-hidden />
      {t('dashboard.markAllRead')}
    </Button>
  )
}

// ---- Today hero tile ----------------------------------------------------------------------

export interface WeekDay {
  key: string
  label: string
  day: number
  today: boolean
}

/**
 * Ink hero tile of the bento: today's card of the tarot × astro fusion, its harmony and
 * energy, the focus word of the morning impulse and this week's strip. Reads the same
 * shared resources (same keys and options) as the daily cards, so it adds no request.
 */
export function TodayHero({ locale, week, children }: { locale: Locale; week: WeekDay[]; children?: ReactNode }) {
  const { t } = useI18n()
  const gate = useGate(locale)
  const signs = gate.user?.signs
  const hasAstroProfile = !!(signs?.sun || signs?.moon)
  const fusion = usePersonal<DailyTarotAstroFusionData>('daily-tarot-astro-fusion', locale, {
    enabled: gate.premium && hasAstroProfile,
    onDemand: true,
  })
  const morning = usePersonal<MorningImpulseData>('morning-impulse', locale, { enabled: gate.premium })
  const cardName = useCardNames(locale)
  const card = fusion.content
  const focusWord = morning.content?.focus_word

  const jump = (label: string) => (
    <a
      href="#daily"
      className="group/jump inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-ink-950 no-underline shadow-[0_10px_30px_-10px_hsl(42_80%_61%/0.9)] transition hover:-translate-y-px motion-reduce:hover:translate-y-0"
    >
      {label}
      <ArrowRight className="size-4 transition group-hover/jump:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
    </a>
  )

  let body: ReactNode
  if (gate.loading || (gate.premium && hasAstroProfile && fusion.isLoading)) {
    body = (
      <div aria-busy="true" className="grid gap-6 sm:grid-cols-[8.5rem_1fr] sm:items-center">
        <span className="sr-only" role="status">
          {t('common.loading')}
        </span>
        <div className="mx-auto aspect-[2/3] w-28 animate-pulse rounded-2xl bg-white/10 motion-reduce:animate-none sm:w-full" />
        <div className="space-y-3">
          <div className="h-3 w-24 animate-pulse rounded-full bg-white/10 motion-reduce:animate-none" />
          <div className="h-8 w-48 animate-pulse rounded-full bg-white/10 motion-reduce:animate-none" />
          <div className="h-3 w-full max-w-sm animate-pulse rounded-full bg-white/10 motion-reduce:animate-none" />
        </div>
      </div>
    )
  } else if (card) {
    const name = cardName(card.card_id)
    body = (
      <div className="grid gap-6 sm:grid-cols-[8.5rem_1fr] sm:items-center sm:gap-8">
        <a href="#daily" aria-label={`${t('dailyFusion.cardOfTheDay')}: ${name}`} className="group/card relative mx-auto block w-32 sm:w-full">
          <span aria-hidden className="absolute -inset-6 -z-10 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_62%/0.6),transparent)] blur-xl" />
          <span className="block -rotate-3 transition duration-500 group-hover/card:-translate-y-1 group-hover/card:rotate-0 motion-reduce:transition-none motion-reduce:group-hover/card:transform-none">
            <TarotCardImage
              cardId={card.card_id}
              reversed={card.card_reversed}
              alt=""
              sizes="140px"
              className="rounded-2xl shadow-[0_30px_60px_-24px_rgb(0_0_0/0.8),0_0_0_1px_hsl(42_90%_60%/0.35)]"
            />
          </span>
          {card.card_reversed ? (
            <span aria-hidden className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-white/90 text-ink-950 shadow">
              <RotateCw className="size-3.5" />
            </span>
          ) : null}
        </a>
        <div className="min-w-0">
          <p className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-uv-200">{t('dailyFusion.cardOfTheDay')}</p>
          <p className="mt-2 font-serif text-[2rem] font-[450] leading-[1.05] tracking-[-0.01em] text-white sm:text-[2.4rem]">
            {name}
            {card.card_reversed ? <span className="ml-2 align-middle font-sans text-sm font-semibold text-white/60">({t('tarot.reversed')})</span> : null}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <ElementHarmonyBadge harmonyType={card.element_harmony} percentage={card.energy_score} />
            {focusWord ? (
              <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.07] px-3 py-1 text-xs font-semibold text-white/75 ring-1 ring-white/10">
                {t('morningImpulse.focusWord')}
                <span className="lumen-gradient-text font-serif text-base italic">{focusWord}</span>
              </span>
            ) : null}
          </div>
          {card.advice ? <p className="mt-4 line-clamp-3 max-w-xl font-serif text-lg italic leading-relaxed text-white/85">{card.advice}</p> : null}
          <div className="mt-5">{jump(t('dailyFusion.title'))}</div>
        </div>
      </div>
    )
  } else {
    // Locked (free), no astro profile yet, or today's energy not generated yet.
    const locked = !gate.premium || isGateError(fusion.error)
    body = (
      <div className="grid gap-6 sm:grid-cols-[8.5rem_1fr] sm:items-center sm:gap-8">
        <div aria-hidden className="relative mx-auto h-44 w-32 sm:h-48 sm:w-full">
          <span className="absolute inset-0 -z-10 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_62%/0.55),transparent)] blur-xl" />
          <span className="absolute left-0 top-3 w-[62%] -rotate-12">
            <TarotCardImage cardId={null} alt="" sizes="90px" className="rounded-xl opacity-80 ring-1 ring-white/15" />
          </span>
          <span className="absolute right-0 top-0 w-[66%] rotate-6">
            <TarotCardImage cardId={null} alt="" sizes="90px" className="rounded-xl shadow-[0_24px_50px_-20px_rgb(0_0_0/0.8)] ring-1 ring-white/20" />
          </span>
          <span className="absolute left-1/2 top-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-2xl bg-white/15 text-white ring-1 ring-white/25 backdrop-blur">
            {locked ? <Lock className="size-5" /> : hasAstroProfile ? <Sparkles className="size-5" /> : <Sun className="size-5" />}
          </span>
        </div>
        <div className="min-w-0">
          <p className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-uv-200">{t('dailyFusion.cardOfTheDay')}</p>
          <p className="mt-2 font-serif text-[1.7rem] font-[450] leading-[1.1] text-white sm:text-[2rem]">
            {locked ? t('dailyFusion.title') : hasAstroProfile ? t('dailyFusion.readyTitle') : t('dailyFusion.title')}
          </p>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-white/70">
            {locked ? t('dailyFusion.premiumRequired') : hasAstroProfile ? t('dailyFusion.readyDescription') : t('dailyFusion.astroProfileRequired')}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {locked ? (
              <Link
                href={gate.pricesHref}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-ink-950 no-underline shadow-[0_10px_30px_-10px_hsl(42_80%_61%/0.9)] transition hover:-translate-y-px"
              >
                {t('dashboard.upgradeNow')}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            ) : hasAstroProfile ? (
              <button
                type="button"
                onClick={() => void fusion.generate()}
                disabled={fusion.isGenerating}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-ink-950 shadow-[0_10px_30px_-10px_hsl(42_80%_61%/0.9)] transition hover:-translate-y-px disabled:opacity-70"
              >
                {fusion.isGenerating ? (
                  <RefreshCw className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />
                ) : (
                  <Sparkles className="size-4" aria-hidden />
                )}
                {fusion.isGenerating ? t('common.generating') : t('dailyFusion.generate')}
              </button>
            ) : (
              <Link
                href={gate.astroProfileHref}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-ink-950 no-underline transition hover:-translate-y-px"
              >
                <Sun className="size-4" aria-hidden />
                {t('astroProfile.title')}
              </Link>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <section
      data-theme="dark"
      aria-label={t('dailyFusion.cardOfTheDay')}
      className="relative isolate flex h-full flex-col overflow-hidden rounded-3xl bg-ink-950 p-6 text-white ring-1 ring-white/10 sm:p-8"
    >
      <div
        aria-hidden
        className="absolute -right-24 -top-32 -z-10 h-96 w-[36rem] rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.55),transparent)] blur-2xl"
      />
      <div
        aria-hidden
        className="absolute -bottom-40 -left-24 -z-10 h-80 w-96 rounded-full bg-[radial-gradient(closest-side,hsl(14_100%_62%/0.22),transparent)] blur-2xl"
      />
      <div aria-hidden className="lumen-dots absolute inset-0 -z-10 opacity-30" />
      <svg
        aria-hidden
        viewBox="0 0 240 240"
        className="pointer-events-none absolute -right-20 top-1/2 -z-10 hidden size-[24rem] -translate-y-1/2 text-white sm:block"
      >
        <circle cx="120" cy="120" r="56" fill="none" stroke="currentColor" strokeOpacity="0.1" />
        <circle cx="120" cy="120" r="84" fill="none" stroke="currentColor" strokeOpacity="0.08" strokeDasharray="2 5" />
        <circle cx="120" cy="120" r="112" fill="none" stroke="currentColor" strokeOpacity="0.06" />
        <circle cx="176" cy="120" r="3.5" fill="var(--color-sun-300)" />
        <circle cx="60" cy="61" r="2.5" fill="var(--color-ember-300)" />
      </svg>
      <div className="flex flex-1 items-center">
        <div className="w-full">{body}</div>
      </div>
      {/* Week strip (Co-Star / CHANI style): this week's days, today highlighted. */}
      <div className="mt-7 flex flex-col gap-4 border-t border-white/10 pt-5 2xl:flex-row 2xl:items-center 2xl:justify-between">
        {children ? <div className="flex min-w-0 flex-wrap gap-2">{children}</div> : null}
        <ol aria-hidden className="flex justify-between gap-1 sm:justify-start sm:gap-1.5">
          {week.map((d) => (
            <li
              key={d.key}
              className={cn(
                'grid h-14 w-10 shrink-0 place-items-center content-center gap-0.5 rounded-full text-white/60 sm:w-11',
                d.today ? 'bg-white text-ink-950 shadow-[0_10px_30px_-10px_hsl(42_80%_61%/0.8)]' : 'ring-1 ring-white/10',
              )}
            >
              <span className="text-[10px] font-bold uppercase tracking-wider">{d.label}</span>
              <span className={cn('font-serif text-lg leading-none tabular-nums', d.today ? 'text-ink-950' : 'text-white')}>{d.day}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

// ---- Feature tabs -------------------------------------------------------------------------

const FEATURE_TABS = ['daily', 'weekly', 'monthly', 'year', 'astro', 'stats'] as const
export type FeatureTab = (typeof FEATURE_TABS)[number]
const TAB_ICONS: Record<FeatureTab, typeof Sun> = {
  daily: Sun,
  weekly: CalendarRange,
  monthly: CalendarDays,
  year: Sparkles,
  astro: Orbit,
  stats: BarChart3,
}

/**
 * The personal cards, grouped into feature tabs (WAI-ARIA tabs, automatic activation,
 * arrow keys). The active tab follows the #hash, so the sidebar links and reloads land on
 * the right group.
 */
/**
 * The parts of the dashboard that belong to the overview only (bento, stats, journal). They
 * are hidden while one feature section (#daily … #stats) is open, so the sidebar switches the
 * content next to it instead of scrolling down the overview.
 */
export function OverviewOnly({ children }: { children: ReactNode }) {
  const hash = useHash()
  return (
    <div hidden={(FEATURE_TABS as readonly string[]).includes(hash)} className="space-y-6 sm:space-y-8">
      {children}
    </div>
  )
}

/**
 * Phone / tablet home of the dashboard: the six personal features as app tiles. A tile opens
 * its section as its own screen (the same #section the sidebar uses on desktop).
 */
export function SectionShortcuts({ title, labels }: { title: string; labels: Record<FeatureTab, string> }) {
  return (
    <nav aria-label={title} className="lg:hidden">
      <p className="mb-3 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-ink-muted">{title}</p>
      <ul className="grid grid-cols-3 gap-2.5">
        {FEATURE_TABS.map((id) => {
          const Icon = TAB_ICONS[id]
          return (
            <li key={id}>
              <a
                href={`#${id}`}
                className="flex h-full min-h-[5.75rem] flex-col items-center justify-center gap-2 rounded-3xl bg-surface-raised px-2 py-3 text-center text-[0.78rem] font-semibold leading-tight text-ink no-underline shadow-[var(--shadow-card)] ring-1 ring-line transition active:scale-[0.97] motion-reduce:transition-none"
              >
                <span className="grid size-10 place-items-center rounded-2xl bg-accent-soft text-accent ring-1 ring-accent/15">
                  <Icon className="size-5" strokeWidth={1.7} aria-hidden />
                </span>
                <span className="line-clamp-2 hyphens-auto">{labels[id]}</span>
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export function OverviewTabs({
  locale,
  title,
  labels,
  backLabel,
}: {
  locale: Locale
  title: string
  labels: Record<FeatureTab, string>
  /** Label of the phone "back to the overview" button of an open section. */
  backLabel: string
}) {
  const state = useNew()
  const hash = useHash()
  const ids = Object.keys(labels) as FeatureTab[]
  const focused = (ids as string[]).includes(hash)
  const active: FeatureTab = focused ? (hash as FeatureTab) : 'daily'
  const section = useRef<HTMLElement>(null)
  const tabs = useRef<Partial<Record<FeatureTab, HTMLButtonElement | null>>>({})
  const fromTabs = useRef(false)
  const seen = useRef('')

  // A section chosen in the sidebar (or a link with #section) is shown on its own: the
  // overview above is hidden (OverviewOnly), so the view starts at the top of the page.
  // Switching between the tabs of an open section keeps the scroll position.
  useEffect(() => {
    if (hash === seen.current) return
    const wasSection = seen.current in labels
    seen.current = hash
    const viaTabs = fromTabs.current
    fromTabs.current = false
    if (!(hash in labels) || (viaTabs && wasSection)) return
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [hash, labels])

  const select = (id: FeatureTab, focus = false) => {
    fromTabs.current = true
    announceSection(id)
    if (focus) tabs.current[id]?.focus()
  }
  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const i = ids.indexOf(active)
    const next =
      e.key === 'ArrowRight'
        ? ids[(i + 1) % ids.length]
        : e.key === 'ArrowLeft'
          ? ids[(i - 1 + ids.length) % ids.length]
          : e.key === 'Home'
            ? ids[0]
            : e.key === 'End'
              ? ids[ids.length - 1]
              : null
    if (!next) return
    e.preventDefault()
    select(next, true)
  }

  const pair = 'grid grid-cols-1 items-start gap-5 xl:grid-cols-2'
  const panels: Record<FeatureTab, ReactNode> = {
    daily: (
      <>
        <DailyTarotAstroCard locale={locale} />
        <div className={pair}>
          <MorningImpulseCard locale={locale} />
          <DailyHoroscopeCard locale={locale} />
        </div>
      </>
    ),
    weekly: (
      <>
        <div className={pair}>
          <WeeklyImpulseCard locale={locale} onViewed={state?.markWeeklyAsSeen} />
          <WeeklyEnergyCard locale={locale} />
        </div>
        <WeeklyImpulseArchive locale={locale} />
      </>
    ),
    monthly: (
      <>
        <div className={pair}>
          <MonthlyMessageCard locale={locale} onViewed={state?.markMonthlyAsSeen} />
          <MonthlyOutlookCard locale={locale} />
        </div>
        <MonthlyMessageArchive locale={locale} />
      </>
    ),
    year: <AnnualReadingCard locale={locale} />,
    astro: (
      <div className={pair}>
        <AstroChartCard locale={locale} />
        <DecisionMirrorPromoCard locale={locale} />
      </div>
    ),
    stats: (
      <>
        <PersonalSummaryCard locale={locale} />
        <CardStatistics locale={locale} />
      </>
    ),
  }

  return (
    // Phones: the features open from the tiles (SectionShortcuts) as their own screen, so the
    // group is not repeated under the overview there.
    <section ref={section} aria-labelledby="astrology-section" className={cn('scroll-mt-24 space-y-5', !focused && 'max-lg:hidden')}>
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          {focused ? (
            <button
              type="button"
              onClick={() => {
                announceSection('')
                window.scrollTo({ top: 0, behavior: 'auto' })
              }}
              className="-ml-1 mb-4 flex h-10 items-center gap-1 rounded-full bg-surface-raised pl-2 pr-4 text-sm font-semibold text-ink shadow-[var(--shadow-card)] ring-1 ring-line lg:hidden"
            >
              <ChevronLeft className="size-4" aria-hidden />
              {backLabel}
            </button>
          ) : null}
          <p className="mb-2 inline-flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-accent before:size-1.5 before:rounded-full before:bg-highlight">
            {labels[active]}
          </p>
          <h2 id="astrology-section" className="text-[1.9rem] font-[450] leading-[1.08] tracking-[-0.02em] text-ink sm:text-[2.3rem]">
            {title}
          </h2>
        </div>
      </div>
      {/* Lumen segmented control; scrolls sideways on narrow screens. */}
      <div className="sticky top-[5.25rem] z-20 -mx-1 overflow-x-auto px-1 py-1 [scrollbar-width:none] lg:top-[5.75rem] [&::-webkit-scrollbar]:hidden">
        <div
          role="tablist"
          aria-label={title}
          className="inline-flex min-w-full gap-1 rounded-full bg-surface-sunken/90 p-1 ring-1 ring-line backdrop-blur-xl sm:min-w-0"
        >
          {ids.map((id) => {
            const Icon = TAB_ICONS[id]
            const selected = id === active
            return (
              <button
                key={id}
                ref={(el) => {
                  tabs.current[id] = el
                }}
                type="button"
                role="tab"
                id={`tab-${id}`}
                aria-controls={id}
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => select(id)}
                onKeyDown={onKey}
                className={cn(
                  'flex h-11 flex-1 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-sm font-semibold text-ink-muted transition hover:text-ink sm:flex-none',
                  selected && 'bg-surface-raised text-ink shadow-[var(--shadow-card)] ring-1 ring-line',
                )}
              >
                <Icon className={cn('size-4', selected && 'text-accent')} aria-hidden />
                {labels[id]}
              </button>
            )
          })}
        </div>
      </div>
      {ids.map((id) => (
        <div key={id} id={id} role="tabpanel" aria-labelledby={`tab-${id}`} hidden={id !== active} className="scroll-mt-40 space-y-5">
          {panels[id]}
        </div>
      ))}
    </section>
  )
}

/** Stripe customer portal (POST /api/billing/portal), opened in a new tab like v1. */
export function ManageSubscriptionButton({
  locale,
  label,
  errorText,
  tone = 'default',
  icon,
}: {
  locale: Locale
  label: string
  errorText: string
  tone?: 'default' | 'warning'
  icon?: ReactNode
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const open = async () => {
    setBusy(true)
    setError(false)
    // Open the tab synchronously (popup blockers), then point it at the portal.
    const tab = window.open('', '_blank')
    const url = await openCustomerPortal(locale)
    setBusy(false)
    if (url) {
      if (tab) {
        tab.opener = null
        tab.location.href = url
      } else window.location.assign(url)
    } else {
      tab?.close()
      setError(true)
    }
  }
  return (
    <div className="space-y-2">
      <Button variant={tone === 'warning' ? 'ink' : 'secondary'} onClick={() => void open()} disabled={busy} className="w-fit shrink-0">
        {busy ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> : icon}
        {label}
        <ExternalLink className="size-4" aria-hidden />
      </Button>
      <p role="status" aria-live="polite" className={cn('text-sm font-medium', errorTextClass, !error && 'sr-only')}>
        {error ? errorText : ''}
      </p>
    </div>
  )
}
