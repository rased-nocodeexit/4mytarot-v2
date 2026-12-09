'use client'

/**
 * v1 components/dashboard/PersonalSummaryCard + hooks/usePersonalSummary: everything the
 * dashboard knows about the user in one place, plus an AI synthesis on demand (premium).
 */
import { useId, useMemo, type ReactNode } from 'react'
import { ChevronDown, HelpCircle, Layers, Lightbulb, Moon, RefreshCw, Sparkles, Star, Sun, TrendingUp } from 'lucide-react'
import { useI18n } from '@/i18n/client'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { Button, ButtonLink } from '@/ui/primitives'
import { IconTile, Notice, StatusPill } from '../ui'
import { useAstroChart, useCardNames, useCardStatistics, useDailyHoroscope, usePersonal } from './data.client'
import { useGate } from './gate'
import { dominantSuit } from './logic'
import type { AnnualReadingData, MonthlyOutlookData, MorningImpulseData, PersonalSummaryRowData, WeeklyEnergyData } from './rows'
import {
  AccentRule,
  Callout,
  EmptyBlock,
  ExportButton,
  LoadingPanel,
  Panel,
  PanelHeader,
  PremiumBadge,
  SignChips,
  Skeleton,
  useErrorText,
  usePdfExport,
} from './ui.client'

/** Suit names per language (verbatim from v1 PersonalSummaryCard). */
const SUIT_NAMES: Record<string, Record<string, string>> = {
  de: {
    major: 'Große Arkana',
    wands: 'Stäbe',
    cups: 'Kelche',
    swords: 'Schwerter',
    pentacles: 'Münzen',
  },
  en: {
    major: 'Major Arcana',
    wands: 'Wands',
    cups: 'Cups',
    swords: 'Swords',
    pentacles: 'Pentacles',
  },
  es: {
    major: 'Arcanos Mayores',
    wands: 'Bastos',
    cups: 'Copas',
    swords: 'Espadas',
    pentacles: 'Oros',
  },
  it: {
    major: 'Arcani Maggiori',
    wands: 'Bastoni',
    cups: 'Coppe',
    swords: 'Spade',
    pentacles: 'Denari',
  },
  fr: {
    major: 'Arcanes majeurs',
    wands: 'Bâtons',
    cups: 'Coupes',
    swords: 'Épées',
    pentacles: 'Pentacles',
  },
  tr: {
    major: 'Büyük Arkana',
    wands: 'Asalar',
    cups: 'Kupalar',
    swords: 'Kılıçlar',
    pentacles: 'Tılsımlar',
  },
}

/** v1 guarded against the model returning the whole JSON object as "narrative". */
export function normalizeSynthesis(row: PersonalSummaryRowData | null | undefined) {
  if (!row) return null
  let narrative = String(row.narrative ?? '')
  let focusPoints: string[] = Array.isArray(row.focusPoints) ? row.focusPoints : Array.isArray(row.focus_points) ? row.focus_points : []
  let reflectionQuestion = String(row.reflectionQuestion ?? row.reflection_question ?? '')
  if (narrative.trimStart().startsWith('{')) {
    try {
      const parsed = JSON.parse(
        narrative
          .replace(/^```(?:json)?\s*/i, '')
          .replace(/\s*```\s*$/, '')
          .trim(),
      ) as PersonalSummaryRowData
      if (parsed.narrative) narrative = String(parsed.narrative)
      if (Array.isArray(parsed.focusPoints)) focusPoints = parsed.focusPoints
      if (parsed.reflectionQuestion) reflectionQuestion = String(parsed.reflectionQuestion)
    } catch {
      // leave as-is
    }
  }
  if (!narrative) return null
  return { narrative, focusPoints, reflectionQuestion }
}

function Section({ open, tone, icon, label, children }: { open?: boolean; tone: 'accent' | 'ember'; icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <details
      open={open}
      className={cn(
        'group overflow-hidden rounded-2xl bg-surface-raised ring-1 ring-line transition open:shadow-[var(--shadow-card)]',
        tone === 'accent' ? 'open:ring-accent/25' : 'open:ring-ember-400/30',
      )}
    >
      <summary
        className={cn(
          'flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 px-4 py-3 font-semibold text-ink transition [&::-webkit-details-marker]:hidden',
          'hover:bg-surface-sunken',
        )}
      >
        <span className="flex items-center gap-2">
          {icon}
          {label}
        </span>
        <ChevronDown className="size-4 transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden />
      </summary>
      <div className="border-t border-line p-4">{children}</div>
    </details>
  )
}

export function PersonalSummaryCard({ locale }: { locale: Locale }) {
  const { t } = useI18n()
  const gate = useGate(locale)
  const premium = gate.premium
  const stats = useCardStatistics(locale, 5)
  const cardName = useCardNames(locale)
  const astro = useAstroChart(locale)
  const morning = usePersonal<MorningImpulseData>('morning-impulse', locale, {
    enabled: premium,
  })
  const weekly = usePersonal<WeeklyEnergyData>('weekly-energy', locale, {
    enabled: premium,
  })
  const monthly = usePersonal<MonthlyOutlookData>('monthly-outlook', locale, {
    enabled: premium,
  })
  const daily = useDailyHoroscope(locale, premium)
  const annual = usePersonal<AnnualReadingData>('annual-reading', locale, {
    enabled: gate.yearly,
    onDemand: true,
  })
  const summary = usePersonal<PersonalSummaryRowData>('personal-summary', locale, { enabled: premium, onDemand: true })
  const errorText = useErrorText()
  const pdf = usePdfExport()
  const headingId = useId()
  const getSuitName = (suit: string) => SUIT_NAMES[locale]?.[suit] || SUIT_NAMES.en[suit] || suit

  const synthesis = useMemo(() => normalizeSynthesis(summary.content), [summary.content])
  const data = useMemo(() => {
    const signs = gate.user?.signs
    return {
      totalReadings: stats.totalReadings,
      recentCards: stats.topCards.slice(0, 3).map((s) => ({
        cardId: s.cardId,
        name: cardName(s.cardId),
        count: s.totalCount,
      })),
      dominantSuit: dominantSuit(stats.suitBreakdown),
      suitBreakdown: stats.suitBreakdown as Record<string, number>,
      sunSign: signs?.sun ?? null,
      moonSign: signs?.moon ?? null,
      risingSign: signs?.rising ?? null,
      personalityAnalysis: astro.analysis?.personalityAnalysis ?? null,
      strengths: astro.analysis?.strengths?.map((s) => s.title) ?? [],
      morningMessage: morning.content?.message ?? null,
      weeklyOverview: weekly.content?.overview ?? null,
      monthlyOverview: monthly.content?.overview ?? null,
      dailyTheme: daily.horoscope?.theme ?? null,
      annualTheme: gate.yearly ? (annual.content?.overall_theme ?? null) : null,
      synthesis,
    }
  }, [gate.user, gate.yearly, stats, cardName, astro.analysis, morning.content, weekly.content, monthly.content, daily.horoscope, annual.content, synthesis])

  if (gate.loading) return <LoadingPanel lines={3} boxes={3} />

  if (!premium) {
    return (
      <Panel labelledBy={headingId}>
        <PanelHeader
          id={headingId}
          icon={<Sparkles />}
          title={t('dashboard.personalSummary.title')}
          badges={<PremiumBadge />}
          subtitle={t('dashboard.personalSummary.subtitle')}
        />
        <div className="relative overflow-hidden rounded-2xl bg-surface-sunken px-6 py-8 ring-1 ring-line">
          <div aria-hidden className="select-none space-y-5 opacity-70 blur-[5px]">
            <div className="flex justify-center gap-4">
              <IconTile tone="accent" size="lg">
                <Layers />
              </IconTile>
              <IconTile tone="sun" size="lg">
                <Sun />
              </IconTile>
              <IconTile tone="ember" size="lg">
                <TrendingUp />
              </IconTile>
            </div>
            <div className="mx-auto h-2.5 w-3/4 rounded-full bg-ink/15" />
            <div className="mx-auto h-2.5 w-2/3 rounded-full bg-ink/10" />
          </div>
        </div>
        <div className="mt-6 space-y-4 text-center">
          <p className="mx-auto max-w-prose text-sm leading-relaxed text-ink-muted">{t('dashboard.personalSummary.upgradeHint')}</p>
          <ButtonLink href={gate.pricesHref} size="sm">
            {t('dashboard.upgradeNow')}
          </ButtonLink>
        </div>
      </Panel>
    )
  }

  const isLoading = stats.isLoading || astro.isLoading || morning.isLoading || weekly.isLoading || monthly.isLoading || daily.isLoading || annual.isLoading
  if (isLoading) return <LoadingPanel lines={3} boxes={3} />

  const hasEnoughData = data.totalReadings > 0 || data.sunSign !== null || data.morningMessage !== null
  if (!hasEnoughData) {
    return (
      <Panel labelledBy={headingId}>
        <PanelHeader id={headingId} icon={<Sparkles />} title={t('dashboard.personalSummary.title')} subtitle={t('dashboard.personalSummary.subtitle')} />
        <EmptyBlock tone="muted" icon={<Layers />} title={t('dashboard.personalSummary.noData')} description={t('dashboard.personalSummary.noDataHint')} />
      </Panel>
    )
  }

  const generateSynthesis = () =>
    summary.generate({
      summaryData: {
        sunSign: data.sunSign,
        moonSign: data.moonSign,
        personalityAnalysis: data.personalityAnalysis,
        strengths: data.strengths,
        recentCards: data.recentCards,
        dominantSuit: data.dominantSuit,
        morningMessage: data.morningMessage,
        weeklyOverview: data.weeklyOverview,
        monthlyOverview: data.monthlyOverview,
        dailyTheme: data.dailyTheme,
        annualTheme: data.annualTheme,
        totalReadings: data.totalReadings,
      },
      // v1 "refresh" produced a new synthesis; ask the server to replace the stored one.
      ...(synthesis ? { regenerate: true } : {}),
    })

  const exportPdf = () =>
    pdf.run(
      async () => {
        const { generatePersonalSummaryPdf } = await import('@core/utils/personalSummaryPdfGenerator')
        await generatePersonalSummaryPdf({
          data,
          language: locale,
          t: (k) => t(k),
          getSuitName,
        })
      },
      t('admin.urlExport.downloadStarted'),
      t('common.error'),
    )

  const busy = summary.isGenerating
  const tile = 'rounded-2xl bg-surface-sunken p-4 ring-1 ring-line sm:p-5'
  const overline = 'mb-2.5 flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-ink-muted'
  return (
    <Panel labelledBy={headingId}>
      <PanelHeader
        id={headingId}
        icon={<Sparkles />}
        title={t('dashboard.personalSummary.title')}
        badges={gate.yearly ? <StatusPill status="info">+ {t('dashboard.yearlyPlan')}</StatusPill> : null}
        subtitle={t('dashboard.personalSummary.subtitle')}
      />
      <div className="space-y-7">
        <div className="grid gap-3 @2xl:grid-cols-3">
          {data.dailyTheme ? (
            <div className={tile}>
              <p className={overline}>
                <Sun className="size-3.5 text-accent" aria-hidden />
                {t('dashboard.personalSummary.todayTheme')}
              </p>
              <p className="line-clamp-2 font-serif text-lg leading-snug text-ink">{data.dailyTheme}</p>
            </div>
          ) : null}
          {data.dominantSuit ? (
            <div className={tile}>
              <p className={overline}>
                <Layers className="size-3.5 text-accent" aria-hidden />
                {t('dashboard.personalSummary.dominantEnergy')}
              </p>
              <p className="font-serif text-lg leading-snug text-ink">{getSuitName(data.dominantSuit)}</p>
              <p className="mt-1 text-xs font-semibold tabular-nums text-ink-muted">
                {data.totalReadings} {t('dashboard.savedReadingsCount')}
              </p>
            </div>
          ) : null}
          {data.sunSign || data.moonSign ? (
            <div className={tile}>
              <p className={overline}>
                <Moon className="size-3.5 text-accent" aria-hidden />
                {t('dashboard.personalSummary.astroProfile')}
              </p>
              <div className="flex flex-wrap gap-2">
                <SignChips sun={data.sunSign} moon={data.moonSign} />
              </div>
            </div>
          ) : null}
        </div>

        <div className="space-y-3">
          {data.recentCards.length ? (
            <Section tone="accent" icon={<Layers className="size-4 text-accent" aria-hidden />} label={t('dashboard.personalSummary.tarotInsights')}>
              <div className="space-y-4">
                <div>
                  <p className={overline}>{t('dashboard.personalSummary.frequentCards')}</p>
                  <ul className="flex flex-wrap gap-2">
                    {data.recentCards.map((c) => (
                      <li key={c.cardId}>
                        <StatusPill status="info" className="py-1 text-sm">
                          {c.name} ({c.count}×)
                        </StatusPill>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className={overline}>{t('dashboard.personalSummary.suitDistribution')}</p>
                  <ul className="flex flex-wrap gap-2">
                    {Object.entries(data.suitBreakdown)
                      .filter(([, n]) => n > 0)
                      .sort((a, b) => b[1] - a[1])
                      .map(([suit, n]) => (
                        <li key={suit}>
                          <StatusPill status="neutral" className="py-1 text-sm tabular-nums">
                            {getSuitName(suit)}: {n}
                          </StatusPill>
                        </li>
                      ))}
                  </ul>
                </div>
              </div>
            </Section>
          ) : null}
          {data.personalityAnalysis ? (
            <Section
              tone="ember"
              icon={<Star className="size-4 text-[hsl(11_75%_38%)] dark:text-ember-300" aria-hidden />}
              label={t('dashboard.personalSummary.astroInsights')}
            >
              <p className="line-clamp-4 max-w-prose text-sm leading-relaxed text-ink-muted">{data.personalityAnalysis}</p>
              {data.strengths.length ? (
                <div className="mt-4">
                  <p className={overline}>{t('astroChart.strengths')}:</p>
                  <ul className="flex flex-wrap gap-2">
                    {data.strengths.slice(0, 3).map((s, i) => (
                      <li key={i}>
                        <StatusPill status="success" className="py-1 text-sm">
                          {s}
                        </StatusPill>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </Section>
          ) : null}
        </div>

        <div className="space-y-5 border-t border-line pt-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-2">
              <h4 className="flex items-center gap-2 font-serif text-xl text-ink">
                <Lightbulb className="size-5 text-accent" aria-hidden />
                {t('dashboard.personalSummary.synthesisTitle')}
              </h4>
              <AccentRule />
            </div>
            <Button variant={synthesis ? 'secondary' : 'primary'} size="sm" className="h-11" onClick={() => void generateSynthesis()} disabled={busy}>
              {busy ? (
                <>
                  <RefreshCw className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />
                  {t('common.loading')}
                </>
              ) : synthesis ? (
                <>
                  <RefreshCw className="size-4" aria-hidden />
                  {t('dashboard.personalSummary.refresh')}
                </>
              ) : (
                <>
                  <Sparkles className="size-4" aria-hidden />
                  {t('dashboard.personalSummary.generate')}
                </>
              )}
            </Button>
          </div>
          {summary.error && !busy ? (
            <Notice status="danger" role="alert">
              {errorText(summary.error)}
            </Notice>
          ) : null}
          {busy && !synthesis ? (
            <div className="space-y-2.5 rounded-2xl bg-surface-sunken p-5 ring-1 ring-line" aria-hidden>
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-11/12" />
              <Skeleton className="h-3.5 w-3/4" />
            </div>
          ) : null}
          {synthesis ? (
            <div className="space-y-5">
              <div className="relative isolate overflow-hidden rounded-2xl bg-[linear-gradient(160deg,var(--accent-soft),var(--surface-raised))] p-5 ring-1 ring-accent/15 sm:p-6">
                <div aria-hidden className="lumen-aurora pointer-events-none absolute -right-20 -top-20 -z-10 h-48 w-72 opacity-50 blur-2xl" />
                <p className="max-w-prose whitespace-pre-wrap text-[0.95rem] leading-relaxed text-ink">{synthesis.narrative}</p>
              </div>
              {synthesis.focusPoints.length ? (
                <div>
                  <p className={overline}>
                    <Star className="size-3.5 text-accent" aria-hidden />
                    {t('dashboard.personalSummary.focusPoints')}
                  </p>
                  <ol className="space-y-2">
                    {synthesis.focusPoints.map((p, i) => (
                      <li key={i} className="flex items-start gap-3 rounded-2xl bg-surface-sunken px-4 py-3 text-sm leading-relaxed text-ink ring-1 ring-line">
                        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent font-sans text-xs font-bold tabular-nums text-accent-ink">
                          {i + 1}.
                        </span>
                        <span className="min-w-0 pt-0.5">{p}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              ) : null}
              {synthesis.reflectionQuestion ? (
                <Callout>
                  <div className="flex items-start gap-2.5">
                    <HelpCircle className="mt-1.5 size-4 shrink-0 text-accent" aria-hidden />
                    <p className="max-w-prose font-serif text-lg italic leading-relaxed text-ink">{synthesis.reflectionQuestion}</p>
                  </div>
                </Callout>
              ) : null}
              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-5">
                {pdf.statusNode}
                <ExportButton
                  onClick={() => void exportPdf()}
                  busy={pdf.busy}
                  label={pdf.busy ? t('common.loading') : t('dashboard.personalSummary.exportPdf')}
                />
              </div>
            </div>
          ) : !busy ? (
            <EmptyBlock icon={<Sparkles />} title={t('dashboard.personalSummary.generateHint')} />
          ) : null}
        </div>
      </div>
    </Panel>
  )
}
