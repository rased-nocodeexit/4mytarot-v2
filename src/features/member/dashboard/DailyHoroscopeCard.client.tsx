'use client'

/** v1 components/dashboard/DailyHoroscopeCard: personal daily horoscope (premium). */
import { useEffect, useId } from 'react'
import { AlertCircle, Calendar, Lightbulb, Sun, Target } from 'lucide-react'
import { useI18n } from '@/i18n/client'
import type { Locale } from '@/routes/locales'
import { Button } from '@/ui/primitives'
import { useDailyHoroscope } from './data.client'
import { useGate } from './gate'
import { INTL_LOCALE } from './logic'
import {
  Callout,
  EmptyBlock,
  ErrorBlock,
  isGateError,
  ExportButton,
  InfoBox,
  LoadingPanel,
  NewBadge,
  Overline,
  Panel,
  PanelHeader,
  PremiumBadge,
  LockedTeaser,
  SignChips,
  usePdfExport,
} from './ui.client'

export function DailyHoroscopeCard({ locale, onViewed }: { locale: Locale; onViewed?: () => void }) {
  const { t } = useI18n()
  const gate = useGate(locale)
  const { horoscope, isLoading, error, isNew, refetch } = useDailyHoroscope(locale, gate.premium)
  const pdf = usePdfExport()
  const headingId = useId()

  useEffect(() => {
    if (horoscope && gate.premium && onViewed) onViewed()
  }, [horoscope, gate.premium, onViewed])

  if ((!gate.loading && !gate.premium) || isGateError(error)) {
    return (
      <Panel tone="sun" labelledBy={headingId}>
        <PanelHeader
          id={headingId}
          tone="sun"
          icon={<Sun />}
          title={t('dailyHoroscope.title')}
          badges={<PremiumBadge label="Premium" />}
          subtitle={t('dailyHoroscope.subtitle')}
        />
        <LockedTeaser prompt={t('dailyHoroscope.subscribePrompt')} cta={t('dailyHoroscope.unlockNow')} href={gate.pricesHref} />
      </Panel>
    )
  }
  if (isLoading || gate.loading) return <LoadingPanel lines={3} boxes={2} />
  if (error) {
    return (
      <Panel tone="sun" glow={false} labelledBy={headingId}>
        <PanelHeader id={headingId} tone="sun" icon={<Sun />} title={t('dailyHoroscope.title')} />
        <ErrorBlock error={error} onRetry={() => void refetch()} />
      </Panel>
    )
  }
  if (!horoscope) {
    return (
      <Panel tone="sun" labelledBy={headingId}>
        <EmptyBlock
          tone="sun"
          icon={<Sun />}
          title={<span id={headingId}>{t('dailyHoroscope.title')}</span>}
          description={t('dailyHoroscope.subtitle')}
          action={
            <Button size="sm" onClick={() => void refetch()}>
              <Sun className="size-4" aria-hidden />
              {t('dailyHoroscope.generate')}
            </Button>
          }
        />
      </Panel>
    )
  }

  const today = new Date().toLocaleDateString(INTL_LOCALE[locale], {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
  const exportPdf = () =>
    pdf.run(
      async () => {
        const { generateDailyHoroscopePdf } = await import('@core/utils/dailyHoroscopePdfGenerator')
        await generateDailyHoroscopePdf({
          horoscope,
          language: locale,
          t: (k) => t(k),
        })
      },
      `${t('dailyHoroscope.exportSuccess')} – ${t('dailyHoroscope.exportSuccessDesc')}`,
      `${t('common.error')}: ${t('dailyHoroscope.exportError')}`,
    )

  return (
    <Panel tone="sun" labelledBy={headingId}>
      <PanelHeader
        id={headingId}
        tone="sun"
        icon={<Sun />}
        title={t('dailyHoroscope.title')}
        badges={isNew ? <NewBadge label={t('dailyHoroscope.new')} /> : null}
        subtitle={
          <>
            <Calendar className="size-3.5" aria-hidden />
            {today}
          </>
        }
        aside={<SignChips sun={horoscope.sun_sign} moon={horoscope.moon_sign} />}
      />
      <div className="space-y-5">
        <div>
          <Overline tone="sun" icon={<Lightbulb aria-hidden />}>
            {t('dailyHoroscope.themeLabel')}
          </Overline>
          <p className="max-w-prose font-serif text-lg leading-snug text-ink @xl:text-xl">{horoscope.theme}</p>
        </div>
        <div className="grid gap-4 @xl:grid-cols-2">
          {horoscope.opportunities ? (
            <InfoBox tone="success" icon={<Target aria-hidden />} title={t('dailyHoroscope.opportunities')}>
              <p className="text-sm leading-relaxed text-ink-muted">{horoscope.opportunities}</p>
            </InfoBox>
          ) : null}
          {horoscope.challenges ? (
            <InfoBox tone="ember" icon={<AlertCircle aria-hidden />} title={t('dailyHoroscope.challenges')}>
              <p className="text-sm leading-relaxed text-ink-muted">{horoscope.challenges}</p>
            </InfoBox>
          ) : null}
        </div>
        {horoscope.advice ? (
          <Callout title={t('dailyHoroscope.advice')}>
            <p className="max-w-prose font-serif text-lg italic leading-relaxed text-ink">{horoscope.advice}</p>
          </Callout>
        ) : null}
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-5">
          {pdf.statusNode}
          <ExportButton onClick={() => void exportPdf()} busy={pdf.busy} label={t('dailyHoroscope.exportPdf')} />
        </div>
      </div>
    </Panel>
  )
}
