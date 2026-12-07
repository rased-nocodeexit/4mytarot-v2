'use client'

/** v1 components/dashboard/WeeklyEnergyCard: astro energy of the week, focus card, curve (premium). */
import { useEffect, useId, useState } from 'react'
import { Calendar, CheckCircle, LineChart, Pause, Sparkles, Target, Zap } from 'lucide-react'
import { useI18n } from '@/i18n/client'
import type { Locale } from '@/routes/locales'
import { Button } from '@/ui/primitives'
import { TarotCardImage } from '@/ui/TarotCardImage'
import { useCardNames, usePersonal } from './data.client'
import { useGate } from './gate'
import { weekDisplay } from './logic'
import type { WeeklyEnergyData } from './rows'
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
import { WeeklyEnergyCurve } from './visualizations/WeeklyEnergyCurve.client'

export function WeeklyEnergyCard({ locale, onViewed }: { locale: Locale; onViewed?: () => void }) {
  const { t } = useI18n()
  const gate = useGate(locale)
  const {
    content: energy,
    isLoading,
    error,
    isNew,
    refetch,
  } = usePersonal<WeeklyEnergyData>('weekly-energy', locale, {
    enabled: gate.premium,
  })
  const cardName = useCardNames(locale)
  const [revealed, setRevealed] = useState(false)
  const pdf = usePdfExport()
  const headingId = useId()

  useEffect(() => {
    if (energy && gate.premium && onViewed) onViewed()
  }, [energy, gate.premium, onViewed])

  if ((!gate.loading && !gate.premium) || isGateError(error)) {
    return (
      <Panel tone="sun" labelledBy={headingId}>
        <PanelHeader id={headingId} tone="sun" icon={<Zap />} title={t('weeklyEnergy.title')} badges={<PremiumBadge />} subtitle={t('weeklyEnergy.subtitle')} />
        <LockedTeaser
          prompt={t('weeklyEnergy.subscribePrompt')}
          cta={t('weeklyEnergy.unlockNow')}
          href={gate.pricesHref}
          preview={
            <div className="space-y-2.5">
              {[70, 45, 88, 60, 35, 75, 55].map((w, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="h-2.5 w-8 rounded-full bg-ink/15" />
                  <div className="h-2.5 flex-1 rounded-full bg-ink/10">
                    <div className="h-2.5 rounded-full bg-[linear-gradient(90deg,var(--color-uv-500),var(--color-ember-400))]" style={{ width: `${w}%` }} />
                  </div>
                </div>
              ))}
            </div>
          }
        />
      </Panel>
    )
  }
  if (isLoading || gate.loading) return <LoadingPanel lines={3} boxes={2} />
  if (error) {
    return (
      <Panel tone="sun" glow={false} labelledBy={headingId}>
        <PanelHeader id={headingId} tone="sun" icon={<Zap />} title={t('weeklyEnergy.title')} />
        <ErrorBlock error={error} onRetry={() => void refetch()} />
      </Panel>
    )
  }
  if (!energy) {
    return (
      <Panel tone="sun" labelledBy={headingId}>
        <PanelHeader id={headingId} tone="sun" icon={<Zap />} title={t('weeklyEnergy.title')} subtitle={t('weeklyEnergy.subtitle')} />
        <EmptyBlock
          icon={<Zap />}
          title={t('weeklyEnergy.title')}
          action={
            <Button size="sm" onClick={() => void refetch()}>
              <Zap className="size-4" aria-hidden />
              {t('weeklyEnergy.generate')}
            </Button>
          }
        />
      </Panel>
    )
  }

  const hasFocusCard = energy.focus_card_id !== null && energy.focus_card_id !== undefined
  const focusName = hasFocusCard ? cardName(energy.focus_card_id as number) : undefined
  const exportPdf = () =>
    pdf.run(
      async () => {
        const { generateWeeklyEnergyPdf } = await import('@core/utils/weeklyEnergyPdfGenerator')
        await generateWeeklyEnergyPdf({
          energy: {
            week_start: energy.week_start,
            overview: energy.overview,
            action_days: energy.action_days,
            rest_days: energy.rest_days,
            focus_area: energy.focus_area,
            sun_sign: energy.sun_sign,
            moon_sign: energy.moon_sign,
            daily_scores: energy.daily_scores,
            focus_card_id: energy.focus_card_id,
            focus_card_reversed: energy.focus_card_reversed,
            focus_card_message: energy.focus_card_message,
          },
          focusCardName: focusName,
          language: locale,
          t: (k) => t(k),
        })
      },
      `${t('common.downloadStarted')} – ${t('weeklyEnergy.pdfDownloaded')}`,
      `${t('common.error')}: ${t('common.tryAgain')}`,
    )

  const scores = energy.daily_scores ?? []
  return (
    <Panel tone="sun" labelledBy={headingId}>
      <PanelHeader
        tone="sun"
        id={headingId}
        icon={<Zap />}
        title={t('weeklyEnergy.title')}
        badges={isNew ? <NewBadge label={t('weeklyEnergy.new')} /> : null}
        subtitle={
          <span className="flex items-center gap-1.5 tabular-nums">
            <Calendar className="size-3.5" aria-hidden />
            {weekDisplay(energy.week_start)}
          </span>
        }
        aside={<SignChips sun={energy.sun_sign} moon={energy.moon_sign} />}
      />
      <div className="space-y-6">
        <div className="space-y-3">
          <AccentRule />
          <p className="max-w-prose text-[0.95rem] leading-relaxed text-ink">{energy.overview}</p>
        </div>

        {scores.length ? (
          <ul className="space-y-3 rounded-2xl bg-surface-sunken p-4 ring-1 ring-line sm:p-5">
            {scores.map((d, i) => (
              <li key={i} className="flex items-center gap-3">
                <span className="w-12 shrink-0 truncate text-xs font-semibold text-ink-muted">{d.day}</span>
                <span
                  className="h-2.5 flex-1 overflow-hidden rounded-full bg-ink/[0.07] dark:bg-white/[0.08]"
                  role="meter"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={d.score}
                  aria-label={d.day}
                >
                  <span
                    className="block h-full rounded-full bg-[linear-gradient(90deg,var(--color-uv-500),var(--color-ember-400))]"
                    style={{ width: `${Math.max(0, Math.min(100, d.score))}%` }}
                  />
                </span>
                <span className="w-10 shrink-0 text-right text-xs font-bold tabular-nums text-ink">{d.score}%</span>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="grid gap-4 @xl:grid-cols-2">
          {energy.action_days?.length ? (
            <InfoBox tone="success" icon={<CheckCircle aria-hidden />} title={t('weeklyEnergy.actionDays')}>
              <ul className="space-y-1">
                {energy.action_days.map((d, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm leading-relaxed text-ink-muted">
                    <span aria-hidden className="mt-1.5 size-1 shrink-0 rounded-full bg-[hsl(152_60%_36%)] dark:bg-emerald-300" />
                    <span className="min-w-0">{d}</span>
                  </li>
                ))}
              </ul>
            </InfoBox>
          ) : null}
          {energy.rest_days?.length ? (
            <InfoBox tone="ember" icon={<Pause aria-hidden />} title={t('weeklyEnergy.restDays')}>
              <ul className="space-y-1">
                {energy.rest_days.map((d, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm leading-relaxed text-ink-muted">
                    <span aria-hidden className="mt-1.5 size-1 shrink-0 rounded-full bg-ember-500 dark:bg-ember-300" />
                    <span className="min-w-0">{d}</span>
                  </li>
                ))}
              </ul>
            </InfoBox>
          ) : null}
        </div>

        {energy.focus_area ? (
          <InfoBox tone="accent" icon={<Target aria-hidden />} title={t('weeklyEnergy.focusArea')}>
            <p className="max-w-prose font-serif text-base italic leading-relaxed text-ink-muted">{energy.focus_area}</p>
          </InfoBox>
        ) : null}

        {hasFocusCard ? (
          <Disclosure icon={<Sparkles aria-hidden />} label={t('weeklyEnergy.focusCard')}>
            <div className="flex flex-col items-center gap-4">
              {/* v1 TarotCard: face down until clicked. */}
              <button
                type="button"
                onClick={() => setRevealed(true)}
                aria-label={revealed ? focusName : t('weeklyEnergy.clickToReveal')}
                className="w-32 rounded-2xl transition duration-300 hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:transform-none"
              >
                <TarotCardImage
                  cardId={revealed ? (energy.focus_card_id as number) : null}
                  reversed={revealed && !!energy.focus_card_reversed}
                  alt={revealed ? (focusName ?? '') : ''}
                  sizes="128px"
                />
              </button>
              {revealed ? (
                <div className="space-y-2 text-center">
                  <p className="font-serif text-xl text-ink">
                    {focusName}
                    {energy.focus_card_reversed ? <span className="ml-1 text-xs text-ink-muted">({t('tarot.reversed')})</span> : null}
                  </p>
                  {energy.focus_card_message ? (
                    <p className="mx-auto max-w-prose text-sm italic leading-relaxed text-ink-muted">{energy.focus_card_message}</p>
                  ) : null}
                </div>
              ) : (
                <p className="text-xs font-semibold text-ink-muted">{t('weeklyEnergy.clickToReveal')}</p>
              )}
            </div>
          </Disclosure>
        ) : null}

        {scores.length ? (
          <Disclosure icon={<LineChart aria-hidden />} label={t('weeklyEnergy.showEnergyCurve')}>
            <WeeklyEnergyCurve dailyScores={scores} actionDays={energy.action_days ?? []} restDays={energy.rest_days ?? []} />
          </Disclosure>
        ) : null}

        <div className="space-y-2 border-t border-line pt-5">
          <ExportButton onClick={() => void exportPdf()} busy={pdf.busy} label={t('weeklyEnergy.downloadPdf')} className="w-full" />
          {pdf.statusNode}
        </div>
      </div>
    </Panel>
  )
}
