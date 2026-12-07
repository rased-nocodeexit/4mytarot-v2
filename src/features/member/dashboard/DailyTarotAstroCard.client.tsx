'use client'

/**
 * v1 components/dashboard/DailyTarotAstroCard: today's card fused with the astro profile
 * (premium). Like v1 it reads the stored fusion on mount and generates on the button.
 * Lumen: the daily "feature" card of the dashboard (ultraviolet wash + aurora corner).
 */
import { useId, useState } from 'react'
import { ChevronRight, CircleDot, Flame, Lightbulb, Moon, RefreshCw, RotateCw, Sparkles, Sun, Zap } from 'lucide-react'
import { getMoonPhaseEmoji, type MoonPhase } from '@core/utils/moonPhases'
import type { HarmonyType } from '@core/utils/elementHarmony'
import { useI18n } from '@/i18n/client'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { Button, ButtonLink } from '@/ui/primitives'
import { TarotCardImage } from '@/ui/TarotCardImage'
import { STATUS_PILL, StatusPill, type Status } from '../ui'
import { useCardNames, usePersonal } from './data.client'
import { useGate } from './gate'
import type { DailyTarotAstroFusionData } from './rows'
import {
  Callout,
  EmptyBlock,
  ErrorBlock,
  ExportButton,
  InfoBox,
  LoadingPanel,
  LockedTeaser,
  Overline,
  Panel,
  PanelHeader,
  PremiumBadge,
  SignChip,
  isGateError,
  usePdfExport,
  useStatus,
} from './ui.client'

const HARMONY: Record<HarmonyType, { icon: typeof Sparkles; status: Status }> = {
  identical: { icon: Sparkles, status: 'info' },
  supportive: { icon: Zap, status: 'success' },
  neutral: { icon: CircleDot, status: 'neutral' },
  challenging: { icon: Flame, status: 'warning' },
}

/** v1 components/tarot/ElementHarmonyBadge (tooltip → title + visible description). */
export function ElementHarmonyBadge({ harmonyType, percentage }: { harmonyType: HarmonyType; percentage?: number }) {
  const { t } = useI18n()
  const cfg = HARMONY[harmonyType] ?? HARMONY.neutral
  const Icon = cfg.icon
  return (
    <span
      className={cn('inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1', STATUS_PILL[cfg.status])}
      title={t(`dailyFusion.harmonyDescription.${harmonyType}`)}
    >
      <Icon className="mr-1.5 size-3.5" aria-hidden />
      {t(`dailyFusion.harmony.${harmonyType}`)}
      {percentage !== undefined ? <span className="ml-1.5 tabular-nums opacity-80">({percentage}%)</span> : null}
    </span>
  )
}

export function DailyTarotAstroCard({ locale }: { locale: Locale }) {
  const { t } = useI18n()
  const gate = useGate(locale)
  const signs = gate.user?.signs
  const hasAstroProfile = !!(signs?.sun || signs?.moon)
  const {
    content: fusion,
    isLoading,
    error,
    generate,
    isGenerating,
  } = usePersonal<DailyTarotAstroFusionData>('daily-tarot-astro-fusion', locale, {
    enabled: gate.premium && hasAstroProfile,
    onDemand: true,
  })
  const cardName = useCardNames(locale)
  const [flipped, setFlipped] = useState(false)
  const pdf = usePdfExport()
  const status = useStatus()
  const headingId = useId()

  const header = <PanelHeader solid id={headingId} icon={<Sparkles />} title={t('dailyFusion.title')} subtitle={t('dailyFusion.subtitle')} />

  if (gate.loading) return <LoadingPanel lines={4} boxes={1} />
  if (!gate.premium || isGateError(error)) {
    return (
      <Panel feature labelledBy={headingId}>
        <PanelHeader
          solid
          id={headingId}
          icon={<Sparkles />}
          title={t('dailyFusion.title')}
          badges={<PremiumBadge label="Premium" />}
          subtitle={t('dailyFusion.subtitle')}
        />
        <LockedTeaser
          prompt={t('dailyFusion.premiumRequired')}
          cta={
            <>
              {t('dashboard.upgradeNow')}
              <ChevronRight className="size-4" aria-hidden />
            </>
          }
          href={gate.pricesHref}
        />
      </Panel>
    )
  }
  if (!hasAstroProfile) {
    return (
      <Panel feature labelledBy={headingId}>
        {header}
        <EmptyBlock
          tone="sun"
          icon={<Sun />}
          title={t('dailyFusion.astroProfileRequired')}
          action={
            <ButtonLink href={gate.astroProfileHref} variant="secondary" size="sm" className="h-11">
              <Sun className="size-4" aria-hidden />
              {t('astroProfile.title')}
              <ChevronRight className="size-4" aria-hidden />
            </ButtonLink>
          }
        />
      </Panel>
    )
  }
  if (isLoading) return <LoadingPanel lines={4} boxes={1} />

  const onGenerate = async () => {
    const ok = await generate()
    if (ok) status.show(`${t('dailyFusion.generated')} – ${t('dailyFusion.generatedDescription')}`)
  }

  if (!fusion) {
    return (
      <Panel feature labelledBy={headingId}>
        {header}
        {error && !isGenerating ? (
          <div className="mb-4">
            <ErrorBlock error={error} />
          </div>
        ) : null}
        <EmptyBlock
          icon={<Sparkles />}
          title={t('dailyFusion.readyTitle')}
          description={t('dailyFusion.readyDescription')}
          action={
            <Button onClick={() => void onGenerate()} disabled={isGenerating}>
              {isGenerating ? (
                <>
                  <RefreshCw className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />
                  {t('common.generating')}
                </>
              ) : (
                <>
                  <Sparkles className="size-4" aria-hidden />
                  {t('dailyFusion.generate')}
                </>
              )}
            </Button>
          }
        />
        <div className="mt-3">{status.node}</div>
      </Panel>
    )
  }

  const name = cardName(fusion.card_id)
  const exportPdf = () =>
    pdf.run(
      async () => {
        const { generateDailyFusionPdf } = await import('@core/utils/dailyFusionPdfGenerator')
        await generateDailyFusionPdf({
          fusion: {
            card_id: fusion.card_id,
            card_reversed: fusion.card_reversed,
            date: fusion.date,
            fusion_narrative: fusion.fusion_narrative,
            advice: fusion.advice,
            element_harmony: fusion.element_harmony,
            energy_score: fusion.energy_score,
            moon_phase: fusion.moon_phase,
            is_new_moon: fusion.is_new_moon || false,
            sun_sign: fusion.sun_sign,
            moon_sign: fusion.moon_sign,
          },
          cardName: name,
          language: locale,
          t: (k) => t(k),
        })
      },
      `${t('dailyFusion.pdfExported')} – ${t('dailyFusion.pdfExportedDescription')}`,
      `${t('common.error')}: ${t('dailyFusion.pdfExportError')}`,
    )

  return (
    <Panel feature labelledBy={headingId}>
      <PanelHeader
        solid
        id={headingId}
        icon={<Sparkles />}
        title={t('dailyFusion.title')}
        badges={
          fusion.is_new_moon ? (
            <StatusPill status="info">
              {getMoonPhaseEmoji((fusion.moon_phase || 'new_moon') as MoonPhase)} {t('lunarRitual.newMoon')}
            </StatusPill>
          ) : null
        }
        subtitle={t('dailyFusion.subtitle')}
        aside={
          <>
            {signs?.sun ? <SignChip kind="sun" sign={signs.sun} /> : null}
            {signs?.moon ? <SignChip kind="moon" sign={signs.moon} /> : null}
          </>
        }
      />
      <div className="grid gap-7 @2xl:grid-cols-[minmax(0,11rem)_1fr] @2xl:gap-9">
        <div className="flex flex-col items-center gap-3">
          {/* v1 flipped the card on click (front ↔ back); same here with a CSS transition. */}
          <div className="relative">
            <div aria-hidden className="absolute -inset-6 -z-10 rounded-full bg-uv-400/30 blur-2xl dark:bg-uv-500/25" />
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              aria-pressed={flipped}
              aria-label={name}
              className="relative block w-36 rounded-2xl transition duration-300 hover:-translate-y-1 hover:rotate-[-1.5deg] active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:transform-none"
            >
              <TarotCardImage
                cardId={flipped ? null : fusion.card_id}
                reversed={fusion.card_reversed && !flipped}
                alt={flipped ? '' : `${name} – ${t('alt.tarotCardSuffix')}`}
                sizes="144px"
              />
              {fusion.card_reversed && !flipped ? (
                <span
                  aria-hidden
                  className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-surface-raised/90 text-ink shadow-[var(--shadow-card)]"
                >
                  <RotateCw className="size-3.5" />
                </span>
              ) : null}
            </button>
          </div>
          <div className="text-center">
            <p className="font-serif text-xl text-ink">{name}</p>
            {fusion.card_reversed ? <p className="text-xs font-semibold text-ink-muted">({t('tarot.reversed')})</p> : null}
          </div>
          <ElementHarmonyBadge harmonyType={fusion.element_harmony} percentage={fusion.energy_score} />
        </div>
        <div className="min-w-0 space-y-5">
          <div>
            <Overline icon={<Sparkles aria-hidden />}>{t('dailyFusion.fusionNarrative')}</Overline>
            <p className="max-w-prose text-[0.95rem] leading-relaxed text-ink">{fusion.fusion_narrative}</p>
          </div>
          {fusion.advice ? (
            <Callout icon={<Lightbulb aria-hidden />} title={t('dailyFusion.todayAdvice')} className="bg-surface-raised/80">
              <p className="max-w-prose font-serif text-lg italic leading-relaxed text-ink">{fusion.advice}</p>
            </Callout>
          ) : null}
          {fusion.is_new_moon ? (
            <InfoBox tone="accent" icon={<Moon aria-hidden />} title={t('lunarRitual.newMoonIntention')}>
              <p className="max-w-prose text-sm leading-relaxed text-ink-muted">{t('lunarRitual.newMoonMessage')}</p>
            </InfoBox>
          ) : null}
          <div className="flex flex-wrap items-center gap-3 border-t border-line pt-5">
            <ExportButton onClick={() => void exportPdf()} busy={pdf.busy} label={t('dailyFusion.exportPdf')} />
            {pdf.statusNode}
            {status.node}
          </div>
        </div>
      </div>
    </Panel>
  )
}
