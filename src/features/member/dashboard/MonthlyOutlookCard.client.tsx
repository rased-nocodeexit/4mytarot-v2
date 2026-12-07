'use client'

/** v1 components/dashboard/MonthlyOutlookCard: astro outlook of the month + energy calendar (premium). */
import { useEffect, useId } from 'react'
import { AlertCircle, Calendar, CalendarDays, Grid3X3, Lightbulb, MoonStar, Target } from 'lucide-react'
import { WESTERN_SIGNS } from '@/routes/astro'
import { useI18n } from '@/i18n/client'
import type { Locale } from '@/routes/locales'
import { Button } from '@/ui/primitives'
import { usePersonal } from './data.client'
import { useGate } from './gate'
import { INTL_LOCALE, monthDisplay } from './logic'
import type { MonthlyOutlookData } from './rows'
import {
  Disclosure,
  EmptyBlock,
  ErrorBlock,
  ExportButton,
  AccentRule,
  InfoBox,
  LoadingPanel,
  LockedTeaser,
  NewBadge,
  Panel,
  PanelHeader,
  PremiumBadge,
  SignChips,
  isGateError,
  usePdfExport,
} from './ui.client'
import { MonthlyHeatmap } from './visualizations/MonthlyHeatmap.client'

export function MonthlyOutlookCard({ locale, onViewed }: { locale: Locale; onViewed?: () => void }) {
  const { t } = useI18n()
  const gate = useGate(locale)
  const {
    content: outlook,
    isLoading,
    error,
    isNew,
    refetch,
  } = usePersonal<MonthlyOutlookData>('monthly-outlook', locale, {
    enabled: gate.premium,
  })
  const pdf = usePdfExport()
  const headingId = useId()

  useEffect(() => {
    if (outlook && gate.premium && onViewed) onViewed()
  }, [outlook, gate.premium, onViewed])

  if ((!gate.loading && !gate.premium) || isGateError(error)) {
    return (
      <Panel tone="accent" labelledBy={headingId}>
        <PanelHeader
          id={headingId}
          tone="accent"
          icon={<MoonStar />}
          title={t('monthlyOutlook.title')}
          badges={<PremiumBadge />}
          subtitle={t('monthlyOutlook.subtitle')}
        />
        <LockedTeaser
          prompt={t('monthlyOutlook.subscribePrompt')}
          cta={t('monthlyOutlook.unlockNow')}
          href={gate.pricesHref}
          preview={
            <div className="space-y-3">
              <div className="h-2.5 w-full rounded-full bg-ink/15" />
              <div className="h-2.5 w-11/12 rounded-full bg-ink/10" />
              <div className="h-2.5 w-3/4 rounded-full bg-ink/10" />
              <div className="grid grid-cols-7 gap-1.5 pt-2">
                {Array.from({ length: 21 }, (_, i) => (
                  <div key={i} className="h-5 rounded-md bg-uv-400" style={{ opacity: 0.25 + ((i * 37) % 60) / 100 }} />
                ))}
              </div>
            </div>
          }
        />
      </Panel>
    )
  }
  if (isLoading || gate.loading) return <LoadingPanel lines={3} boxes={2} />
  if (error) {
    return (
      <Panel tone="accent" glow={false} labelledBy={headingId}>
        <PanelHeader id={headingId} tone="accent" icon={<MoonStar />} title={t('monthlyOutlook.title')} />
        <ErrorBlock error={error} onRetry={() => void refetch()} />
      </Panel>
    )
  }
  if (!outlook) {
    return (
      <Panel tone="accent" labelledBy={headingId}>
        <PanelHeader id={headingId} tone="accent" icon={<MoonStar />} title={t('monthlyOutlook.title')} subtitle={t('monthlyOutlook.subtitle')} />
        <EmptyBlock
          tone="accent"
          icon={<MoonStar />}
          title={t('monthlyOutlook.title')}
          action={
            <Button size="sm" onClick={() => void refetch()}>
              <MoonStar className="size-4" aria-hidden />
              {t('monthlyOutlook.generate')}
            </Button>
          }
        />
      </Panel>
    )
  }

  const exportPdf = () =>
    pdf.run(
      async () => {
        const { generateMonthlyOutlookPdf } = await import('@core/utils/monthlyOutlookPdfGenerator')
        await generateMonthlyOutlookPdf({
          outlook: { ...outlook, user_id: '' },
          translations: {
            title: t('monthlyOutlook.title'),
            overview: t('monthlyOutlook.overviewLabel'),
            keyDates: t('monthlyOutlook.keyDates'),
            opportunities: t('monthlyOutlook.opportunities'),
            challenges: t('monthlyOutlook.challenges'),
            advice: t('monthlyOutlook.advice'),
            energyCalendar: t('monthlyOutlook.energyCalendar'),
            lowEnergy: t('monthlyHeatmap.calm'),
            highEnergy: t('monthlyHeatmap.powerful'),
            generatedOn: t('common.generatedOn'),
            sunSign: t('astro.sunSign'),
            moonSign: t('astro.moonSign'),
          },
          zodiacTranslations: Object.fromEntries(WESTERN_SIGNS.map((s) => [s, t(`zodiac.${s}`)])),
          locale: INTL_LOCALE[locale] ?? 'de-DE',
        })
      },
      t('monthlyOutlook.pdfSuccess'),
      t('monthlyOutlook.pdfError'),
    )

  return (
    <Panel tone="accent" labelledBy={headingId}>
      <PanelHeader
        id={headingId}
        tone="accent"
        icon={<MoonStar />}
        title={t('monthlyOutlook.title')}
        badges={isNew ? <NewBadge label={t('monthlyOutlook.new')} /> : null}
        subtitle={
          <span className="flex items-center gap-1.5 capitalize tabular-nums">
            <Calendar className="size-3.5" aria-hidden />
            {monthDisplay(outlook.month_start, locale)}
          </span>
        }
        aside={<SignChips sun={outlook.sun_sign} moon={outlook.moon_sign} />}
      />
      <div className="space-y-6">
        <div className="space-y-3">
          <AccentRule />
          <p className="max-w-prose text-[0.95rem] leading-relaxed text-ink">{outlook.overview}</p>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-3">
          {pdf.statusNode}
          <ExportButton onClick={() => void exportPdf()} busy={pdf.busy} label={t('monthlyOutlook.downloadPdf')} />
        </div>
        {outlook.key_dates?.length ? (
          <InfoBox tone="accent" icon={<CalendarDays aria-hidden />} title={t('monthlyOutlook.keyDates')}>
            <ul className="space-y-2">
              {outlook.key_dates.map((k, i) => (
                <li key={i} className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm text-ink-muted">
                  <span className="inline-flex shrink-0 rounded-full bg-surface-raised px-2 py-0.5 text-xs font-bold tabular-nums text-accent ring-1 ring-accent/15">
                    {k.date}:
                  </span>
                  <span className="min-w-0 leading-relaxed">{k.description}</span>
                </li>
              ))}
            </ul>
          </InfoBox>
        ) : null}
        <div className="grid gap-4 @xl:grid-cols-2">
          {outlook.opportunities ? (
            <InfoBox tone="success" icon={<Target aria-hidden />} title={t('monthlyOutlook.opportunities')}>
              <p className="text-sm leading-relaxed text-ink-muted">{outlook.opportunities}</p>
            </InfoBox>
          ) : null}
          {outlook.challenges ? (
            <InfoBox tone="ember" icon={<AlertCircle aria-hidden />} title={t('monthlyOutlook.challenges')}>
              <p className="text-sm leading-relaxed text-ink-muted">{outlook.challenges}</p>
            </InfoBox>
          ) : null}
        </div>
        {outlook.advice ? (
          <InfoBox tone="accent" icon={<Lightbulb aria-hidden />} title={t('monthlyOutlook.advice')}>
            <p className="max-w-prose font-serif text-base italic leading-relaxed text-ink-muted">{outlook.advice}</p>
          </InfoBox>
        ) : null}
        {outlook.daily_energies?.length ? (
          <Disclosure icon={<Grid3X3 aria-hidden />} label={t('monthlyOutlook.showEnergyCalendar')}>
            <MonthlyHeatmap dailyEnergies={outlook.daily_energies} monthStart={outlook.month_start} />
          </Disclosure>
        ) : null}
      </div>
    </Panel>
  )
}
