'use client'

/** v1 components/dashboard/AstroChartCard: preview of the AI birth-chart analysis (premium). */
import { useId } from 'react'
import { ArrowRight, Briefcase, CircleDot, Download, Heart, Loader2, Lock, RefreshCw, Sparkles, Sun, User, Zap } from 'lucide-react'
import { ShareButton } from '@/features/share/ShareButton.client'
import { useI18n } from '@/i18n/client'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { Button, ButtonLink } from '@/ui/primitives'
import { IconTile, StatusPill, TONE_TEXT, TONE_WELL, errorText } from '../ui'
import { useAstroChart } from './data.client'
import { useGate } from './gate'
import {
  Callout,
  Disclosure,
  EmptyBlock,
  LoadingPanel,
  LockedTeaser,
  Panel,
  PanelHeader,
  PremiumBadge,
  SignChip,
  usePdfExport,
  useErrorText,
} from './ui.client'
import { AstroChartWheel } from './visualizations/AstroChartWheel.client'

export function AstroChartCard({ locale }: { locale: Locale }) {
  const { t } = useI18n()
  const gate = useGate(locale)
  const { analysis, isLoading, isGenerating, generateError, generateAnalysis, hasRequiredSigns, currentSigns } = useAstroChart(locale)
  const errorTextFor = useErrorText()
  const pdf = usePdfExport()
  const headingId = useId()
  const header = <PanelHeader id={headingId} icon={<Sparkles />} title={t('astroChart.title')} subtitle={t('astroChart.subtitle')} />

  if (gate.loading || (gate.premium && isLoading)) return <LoadingPanel lines={2} boxes={3} />

  if (!gate.premium) {
    return (
      <Panel labelledBy={headingId}>
        <PanelHeader id={headingId} icon={<Sparkles />} title={t('astroChart.title')} badges={<PremiumBadge />} subtitle={t('astroChart.subtitle')} />
        <div className="relative mb-5">
          <div className="grid grid-cols-3 gap-2 text-center opacity-60 blur-[2px] sm:gap-3" aria-hidden>
            {[
              {
                icon: User,
                label: t('astroChart.tabInsights'),
                tone: 'accent' as const,
              },
              {
                icon: Heart,
                label: t('astroChart.tabRelationships'),
                tone: 'ember' as const,
              },
              {
                icon: Briefcase,
                label: t('astroChart.tabCareer'),
                tone: 'sun' as const,
              },
            ].map(({ icon: Icon, label, tone }) => (
              <div key={label} className="flex flex-col items-center gap-2 rounded-2xl bg-surface-sunken px-2 py-4 ring-1 ring-line">
                <IconTile tone={tone} size="sm">
                  <Icon />
                </IconTile>
                <span className="text-xs font-semibold text-ink-muted">{label}</span>
              </div>
            ))}
          </div>
          <div aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center">
            <span className="grid size-12 place-items-center rounded-2xl bg-surface-raised text-accent shadow-[var(--shadow-float)] ring-1 ring-line">
              <Lock className="size-5" />
            </span>
          </div>
        </div>
        <LockedTeaser prompt={t('astroChart.unlockDescription')} cta={t('astroChart.unlockNow')} href={gate.pricesHref} />
      </Panel>
    )
  }

  if (!hasRequiredSigns) {
    return (
      <Panel labelledBy={headingId}>
        {header}
        <EmptyBlock
          tone="sun"
          icon={<Sun />}
          title={t('astroChart.noSignsPrompt')}
          action={
            <ButtonLink href={gate.astroProfileHref} variant="secondary" size="sm" className="h-11">
              <Sun className="size-4" aria-hidden />
              {t('astroProfile.title')}
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          }
        />
      </Panel>
    )
  }

  const errorNode = generateError ? (
    <p role="alert" className={cn('text-sm font-medium', errorText)}>
      {generateError === 'AI_ERROR' || generateError.startsWith('AI_') ? t('astroChart.errorAiUnavailable') : errorTextFor(generateError)}
    </p>
  ) : null

  if (!analysis) {
    return (
      <Panel labelledBy={headingId}>
        {header}
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <SignChip kind="sun" sign={currentSigns.sunSign} size="md" />
            <SignChip kind="moon" sign={currentSigns.moonSign} size="md" />
            {currentSigns.risingSign ? <SignChip kind="rising" sign={currentSigns.risingSign} size="md" /> : null}
          </div>
          <EmptyBlock
            icon={<Zap />}
            title={t('astroChart.generatePrompt')}
            action={
              <Button onClick={() => void generateAnalysis()} disabled={isGenerating}>
                {isGenerating ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> : <Zap className="size-4" aria-hidden />}
                {t('astroChart.generateAnalysis')}
              </Button>
            }
          />
          {errorNode}
        </div>
      </Panel>
    )
  }

  const exportPdf = () =>
    pdf.run(
      async () => {
        const { generateAstroChartPdf } = await import('@core/utils/astroChartPdfGenerator')
        await generateAstroChartPdf({
          analysis,
          sunSign: currentSigns.sunSign,
          moonSign: currentSigns.moonSign,
          risingSign: currentSigns.risingSign,
          language: locale,
          t: (k) => t(k),
        })
      },
      t('astroChart.pdfSuccess'),
      t('common.error'),
    )

  const iconButton = 'size-11 px-0'
  return (
    <Panel labelledBy={headingId}>
      <PanelHeader
        id={headingId}
        icon={<Sparkles />}
        title={t('astroChart.title')}
        badges={analysis.cached ? <StatusPill status="neutral">{t('astroChart.cached')}</StatusPill> : null}
        subtitle={t('astroChart.subtitle')}
        aside={
          <>
            <SignChip kind="sun" sign={currentSigns.sunSign} />
            <SignChip kind="moon" sign={currentSigns.moonSign} />
          </>
        }
      />
      <div className="space-y-5">
        <Callout>
          <p className="line-clamp-3 max-w-prose font-serif text-lg leading-relaxed text-ink">{analysis.personalityAnalysis}</p>
        </Callout>
        <dl className="grid grid-cols-3 gap-2 sm:gap-3">
          {[
            {
              label: t('astroChart.tabStrengths'),
              value: analysis.strengths?.length || 0,
              tone: 'success' as const,
            },
            {
              label: t('astroChart.shadows'),
              value: analysis.weaknesses?.length || 0,
              tone: 'sun' as const,
            },
            {
              label: t('astroChart.complete'),
              value: '✓',
              tone: 'accent' as const,
            },
          ].map((s) => (
            <div key={s.label} className={cn('flex flex-col-reverse justify-end gap-1.5 rounded-2xl px-2 py-4 text-center ring-1', TONE_WELL[s.tone])}>
              <dt className="text-xs font-semibold text-ink-muted">{s.label}</dt>
              <dd className={cn('font-serif text-3xl leading-none tabular-nums', TONE_TEXT[s.tone])}>{s.value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap items-center gap-2">
          <ButtonLink href={gate.astroProfileHref} variant="ink" size="sm" className="h-11 flex-1">
            {t('astroChart.viewFull')}
            <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
          <Button
            variant="secondary"
            size="sm"
            className={iconButton}
            onClick={() => void exportPdf()}
            disabled={pdf.busy}
            aria-label={t('astroChart.downloadPdf')}
            title={t('astroChart.downloadPdf')}
          >
            {pdf.busy ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> : <Download className="size-4" aria-hidden />}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            className={iconButton}
            onClick={() => void generateAnalysis()}
            disabled={isGenerating}
            aria-label={t('astroChart.regenerate')}
            title={t('astroChart.regenerate')}
          >
            {isGenerating ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> : <RefreshCw className="size-4" aria-hidden />}
          </Button>
          {currentSigns.sunSign && currentSigns.moonSign ? (
            <ShareButton
              iconOnly
              title={t('astroChart.sharedTitle')}
              labels={{ share: t('astroChart.share'), copied: t('astroChart.linkCopied'), error: t('astroChart.shareError'), revoke: t('astroChart.shareRevoke'), revoked: t('astroChart.shareRevoked') }}
              request={{ kind: 'astroChart', sunSign: currentSigns.sunSign, moonSign: currentSigns.moonSign, risingSign: currentSigns.risingSign ?? null, lang: locale }}
            />
          ) : null}
        </div>
        {pdf.statusNode}
        {errorNode}
        {currentSigns.sunSign && currentSigns.moonSign ? (
          <Disclosure icon={<CircleDot aria-hidden />} label={t('astroChart.showChartWheel')}>
            <AstroChartWheel locale={locale} sunSign={currentSigns.sunSign} moonSign={currentSigns.moonSign} risingSign={currentSigns.risingSign} size={400} />
          </Disclosure>
        ) : null}
      </div>
    </Panel>
  )
}
