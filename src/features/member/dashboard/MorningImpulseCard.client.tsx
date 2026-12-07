'use client'

/** v1 components/dashboard/MorningImpulseCard: focus word, message, affirmation (premium). */
import { useEffect, useId } from 'react'
import { Quote, Sunrise } from 'lucide-react'
import { useI18n } from '@/i18n/client'
import type { Locale } from '@/routes/locales'
import { Button } from '@/ui/primitives'
import { usePersonal } from './data.client'
import { useGate } from './gate'
import type { MorningImpulseData } from './rows'
import {
  EmptyBlock,
  ErrorBlock,
  ExportButton,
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

export function MorningImpulseCard({ locale, onViewed }: { locale: Locale; onViewed?: () => void }) {
  const { t } = useI18n()
  const gate = useGate(locale)
  const {
    content: impulse,
    isLoading,
    error,
    isNew,
    refetch,
  } = usePersonal<MorningImpulseData>('morning-impulse', locale, {
    enabled: gate.premium,
  })
  const pdf = usePdfExport()
  const headingId = useId()

  useEffect(() => {
    if (impulse && gate.premium && onViewed) onViewed()
  }, [impulse, gate.premium, onViewed])

  if (isLoading || gate.loading) return <LoadingPanel lines={3} boxes={1} />
  if (!gate.premium || isGateError(error)) {
    return (
      <Panel tone="ember" labelledBy={headingId}>
        <PanelHeader
          id={headingId}
          tone="ember"
          icon={<Sunrise />}
          title={t('morningImpulse.title')}
          badges={<PremiumBadge label="Premium" />}
          subtitle={t('morningImpulse.subtitle')}
        />
        <LockedTeaser prompt={t('morningImpulse.subscribePrompt')} cta={t('morningImpulse.unlockNow')} href={gate.pricesHref} />
      </Panel>
    )
  }
  if (error) {
    return (
      <Panel tone="ember" glow={false} labelledBy={headingId}>
        <PanelHeader id={headingId} tone="ember" icon={<Sunrise />} title={t('morningImpulse.title')} />
        <ErrorBlock error={error} onRetry={() => void refetch()} />
      </Panel>
    )
  }
  if (!impulse) {
    return (
      <Panel tone="ember" labelledBy={headingId}>
        <EmptyBlock
          tone="ember"
          icon={<Sunrise />}
          title={<span id={headingId}>{t('morningImpulse.title')}</span>}
          description={t('morningImpulse.subtitle')}
          action={
            <Button size="sm" onClick={() => void refetch()}>
              <Sunrise className="size-4" aria-hidden />
              {t('morningImpulse.generate')}
            </Button>
          }
        />
      </Panel>
    )
  }

  const exportPdf = () =>
    pdf.run(
      async () => {
        const { generateMorningImpulsePdf } = await import('@core/utils/morningImpulsePdfGenerator')
        await generateMorningImpulsePdf({
          impulse,
          language: locale,
          t: (k) => t(k),
        })
      },
      `${t('morningImpulse.exportSuccess')} – ${t('morningImpulse.exportSuccessDesc')}`,
      `${t('common.error')}: ${t('morningImpulse.exportError')}`,
    )

  return (
    <Panel tone="ember" labelledBy={headingId}>
      <PanelHeader
        id={headingId}
        tone="ember"
        icon={<Sunrise />}
        title={t('morningImpulse.title')}
        badges={isNew ? <NewBadge label={t('morningImpulse.new')} /> : null}
        subtitle={t('morningImpulse.subtitle')}
        aside={<SignChips sun={impulse.sun_sign} moon={impulse.moon_sign} />}
      />
      <div className="space-y-5">
        {impulse.focus_word ? (
          <div className="relative isolate overflow-hidden rounded-3xl bg-surface-sunken px-5 py-7 text-center ring-1 ring-line">
            <div aria-hidden className="lumen-aurora pointer-events-none absolute inset-0 -z-10 opacity-50 blur-xl" />
            <p className="text-[0.7rem] font-bold uppercase tracking-[0.18em] text-ink-muted">{t('morningImpulse.focusWord')}</p>
            <span className="lumen-gradient-text mt-2 inline-block font-serif text-4xl leading-tight sm:text-5xl">{impulse.focus_word}</span>
          </div>
        ) : null}
        <p className="mx-auto max-w-prose text-center text-[0.95rem] leading-relaxed text-ink">{impulse.message}</p>
        {impulse.affirmation ? (
          <figure className="rounded-2xl bg-ember-200/25 px-5 py-5 text-center ring-1 ring-ember-400/25 dark:bg-ember-500/[0.08] dark:ring-ember-400/20">
            <Quote className="mx-auto mb-2 size-5 text-[hsl(11_75%_38%)] dark:text-ember-300" aria-hidden />
            <blockquote className="mx-auto max-w-prose font-serif text-lg italic leading-relaxed text-ink">{impulse.affirmation}</blockquote>
            <figcaption className="mt-2 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-ink-muted">{t('morningImpulse.affirmation')}</figcaption>
          </figure>
        ) : null}
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-5">
          {pdf.statusNode}
          <ExportButton onClick={() => void exportPdf()} busy={pdf.busy} label={t('morningImpulse.exportPdf')} />
        </div>
      </div>
    </Panel>
  )
}
