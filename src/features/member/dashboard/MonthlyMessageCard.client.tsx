'use client'

/** v1 components/dashboard/MonthlyMessageCard: focus + challenge card of the month (premium). */
import { useEffect, useId, useMemo } from 'react'
import { Briefcase, CalendarDays, Heart, Lightbulb, Sparkles, Star, Target } from 'lucide-react'
import { calculateSuitDistribution, getSuitEnergyImpulse, type SuitEnergyType } from '@core/utils/cardEnergyAnalysis'
import { useI18n } from '@/i18n/client'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { Button } from '@/ui/primitives'
import { TarotCardImage } from '@/ui/TarotCardImage'
import { useCardNames, usePersonal } from './data.client'
import { useGate } from './gate'
import { monthDisplay, pickVariant, twoCardEnergy } from './logic'
import type { MonthlyMessageData } from './rows'
import {
  AccentRule,
  EmptyBlock,
  ErrorBlock,
  ExportButton,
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
import { EnergyBoxes } from './WeeklyImpulseCard.client'

const THEMES = {
  general: { icon: Sparkles, cls: 'text-accent' },
  love: { icon: Heart, cls: 'text-[hsl(11_75%_38%)] dark:text-ember-300' },
  career: { icon: Briefcase, cls: 'text-[hsl(30_80%_30%)] dark:text-sun-300' },
  spirituality: { icon: Star, cls: 'text-uv-700 dark:text-uv-200' },
} as const

export function MonthlyMessageCard({ locale, onViewed }: { locale: Locale; onViewed?: () => void }) {
  const { t, raw } = useI18n()
  const gate = useGate(locale)
  const {
    content: message,
    isLoading,
    error,
    isNew,
    refetch,
  } = usePersonal<MonthlyMessageData>('monthly-message', locale, {
    enabled: gate.premium,
  })
  const cardName = useCardNames(locale)
  const pdf = usePdfExport()
  const headingId = useId()

  const energy = useMemo(() => {
    if (!message) return null
    const cards = [
      { id: message.focus_card_id, reversed: message.focus_card_reversed },
      {
        id: message.challenge_card_id,
        reversed: message.challenge_card_reversed,
      },
    ]
    const cardEnergyType = twoCardEnergy(cards)
    const cardEnergyImpulseText = pickVariant(raw(`legung.result.closingImpulse.${cardEnergyType}`), message.focus_card_id + message.challenge_card_id)
    const analysis = cards.map((c) => ({ id: c.id, isReversed: c.reversed }))
    const suit = getSuitEnergyImpulse(analysis, (s: SuitEnergyType) => {
      const texts = raw(`legung.result.closingImpulse.suitEnergy.${s}`)
      return Array.isArray(texts) ? (texts as string[]) : [String(texts ?? '')]
    })
    return {
      cardEnergyType,
      cardEnergyImpulseText,
      suit,
      distribution: calculateSuitDistribution(analysis),
    }
  }, [message, raw])

  useEffect(() => {
    if (message && gate.premium && onViewed) onViewed()
  }, [message, gate.premium, onViewed])

  const crest = <CalendarDays />
  if ((!gate.loading && !gate.premium) || isGateError(error)) {
    return (
      <Panel tone="ember" labelledBy={headingId}>
        <PanelHeader
          id={headingId}
          tone="ember"
          icon={crest}
          title={t('monthlyMessage.title')}
          badges={<PremiumBadge />}
          subtitle={t('monthlyMessage.subtitle')}
        />
        <LockedTeaser
          prompt={t('monthlyMessage.subscribePrompt')}
          cta={t('monthlyMessage.unlockNow')}
          href={gate.pricesHref}
          preview={
            <div className="space-y-3">
              <div className="flex justify-center gap-4">
                <div className="h-28 w-[4.5rem] rounded-xl bg-[linear-gradient(160deg,var(--color-uv-400),var(--color-uv-700))]" />
                <div className="h-28 w-[4.5rem] rounded-xl bg-[linear-gradient(160deg,var(--color-ember-300),var(--color-uv-600))]" />
              </div>
              <div className="mx-auto h-2.5 w-3/4 rounded-full bg-ink/15" />
              <div className="mx-auto h-2.5 w-2/3 rounded-full bg-ink/10" />
              <div className="mx-auto h-2.5 w-1/2 rounded-full bg-ink/10" />
            </div>
          }
        />
      </Panel>
    )
  }
  if (isLoading || gate.loading) return <LoadingPanel lines={3} boxes={2} />
  if (error) {
    return (
      <Panel tone="ember" glow={false} labelledBy={headingId}>
        <PanelHeader id={headingId} tone="ember" icon={crest} title={t('monthlyMessage.title')} />
        <ErrorBlock error={error} onRetry={() => void refetch()} />
      </Panel>
    )
  }
  if (!message || !energy) {
    return (
      <Panel tone="ember" labelledBy={headingId}>
        <PanelHeader id={headingId} tone="ember" icon={crest} title={t('monthlyMessage.title')} subtitle={t('monthlyMessage.subtitle')} />
        <EmptyBlock
          icon={<Sparkles />}
          title={t('monthlyMessage.title')}
          action={
            <Button size="sm" onClick={() => void refetch()}>
              <Star className="size-4" aria-hidden />
              {t('monthlyMessage.generate')}
            </Button>
          }
        />
      </Panel>
    )
  }

  const focusName = cardName(message.focus_card_id)
  const challengeName = cardName(message.challenge_card_id)
  const theme = message.theme && message.theme in THEMES ? (message.theme as keyof typeof THEMES) : 'general'
  const ThemeIcon = THEMES[theme].icon
  const exportPdf = () =>
    pdf.run(
      async () => {
        const { generateMonthlyMessagePdf } = await import('@core/utils/monthlyMessagePdfGenerator')
        await generateMonthlyMessagePdf({
          message: {
            focus_card_id: message.focus_card_id,
            focus_card_reversed: message.focus_card_reversed,
            challenge_card_id: message.challenge_card_id,
            challenge_card_reversed: message.challenge_card_reversed,
            month_start: message.month_start,
            message: message.message,
            focus_advice: message.focus_advice,
            challenge_advice: message.challenge_advice,
            theme: message.theme,
            sun_sign: message.sun_sign,
            moon_sign: message.moon_sign,
          },
          focusCardName: focusName,
          challengeCardName: challengeName,
          language: locale,
          cardEnergyType: energy.cardEnergyType,
          cardEnergyImpulseText: energy.cardEnergyImpulseText,
          suitEnergyType: energy.suit?.suitEnergyType,
          suitEnergyImpulseText: energy.suit?.suitEnergyImpulseText,
          suitDistribution: energy.distribution,
          t: (k) => t(k),
        })
      },
      `${t('monthlyMessage.pdfExported')} – ${t('monthlyMessage.pdfExportedDescription')}`,
      `${t('common.error')}: ${t('monthlyMessage.pdfExportError')}`,
    )

  const cardTile = (id: number, reversed: boolean, name: string, label: string, focus: boolean) => (
    <figure className="flex flex-col items-center">
      <div className="w-24 sm:w-28">
        <TarotCardImage cardId={id} reversed={reversed} alt={name} sizes="112px" />
      </div>
      <figcaption className="mt-3 text-center">
        <span
          className={cn(
            'mb-0.5 block text-[0.7rem] font-bold uppercase tracking-[0.16em]',
            focus ? 'text-accent' : 'text-[hsl(11_75%_38%)] dark:text-ember-300',
          )}
        >
          {label}
        </span>
        <span className="font-serif text-base text-ink">
          {name}
          {reversed ? <span className="block font-sans text-xs font-semibold text-ink-muted">({t('tarot.reversed')})</span> : null}
        </span>
      </figcaption>
    </figure>
  )

  return (
    <Panel tone="ember" labelledBy={headingId}>
      <PanelHeader
        id={headingId}
        tone="ember"
        icon={crest}
        title={t('monthlyMessage.title')}
        badges={isNew ? <NewBadge label={t('monthlyMessage.new')} /> : null}
        subtitle={<span className="capitalize tabular-nums">{monthDisplay(message.month_start, locale)}</span>}
        aside={
          <>
            <span
              className={cn(
                'inline-flex h-7 items-center gap-1.5 rounded-full bg-surface-sunken px-2.5 text-xs font-semibold ring-1 ring-line',
                THEMES[theme].cls,
              )}
            >
              <ThemeIcon className="size-3" aria-hidden />
              {t(`monthlyMessage.theme.${theme}`)}
            </span>
            <SignChips sun={message.sun_sign} moon={message.moon_sign} />
          </>
        }
      />
      <div className="space-y-7">
        <div className="relative isolate flex justify-center gap-6 overflow-hidden rounded-3xl bg-surface-sunken px-4 py-6 ring-1 ring-line sm:gap-10">
          <div aria-hidden className="lumen-aurora pointer-events-none absolute inset-0 -z-10 opacity-40 blur-xl" />
          {cardTile(message.focus_card_id, message.focus_card_reversed, focusName, t('monthlyMessage.focusCard'), true)}
          {cardTile(message.challenge_card_id, message.challenge_card_reversed, challengeName, t('monthlyMessage.challengeCard'), false)}
        </div>
        <div className="space-y-3">
          <div className="space-y-2">
            <h4 className="flex items-center gap-2 font-serif text-xl text-ink">
              <Sparkles className="size-4" aria-hidden />
              {t('monthlyMessage.yourMessage')}
            </h4>
            <AccentRule />
          </div>
          <p className="max-w-prose text-[0.95rem] leading-relaxed text-ink">{message.message}</p>
        </div>
        <div className="grid gap-4 @xl:grid-cols-2">
          {message.focus_advice ? (
            <InfoBox tone="accent" icon={<Target aria-hidden />} title={t('monthlyMessage.focusAdvice')}>
              <p className="text-sm leading-relaxed text-ink-muted">{message.focus_advice}</p>
            </InfoBox>
          ) : null}
          {message.challenge_advice ? (
            <InfoBox tone="ember" icon={<Lightbulb aria-hidden />} title={t('monthlyMessage.challengeAdvice')}>
              <p className="text-sm leading-relaxed text-ink-muted">{message.challenge_advice}</p>
            </InfoBox>
          ) : null}
        </div>
        <EnergyBoxes energy={energy.cardEnergyType} energyText={energy.cardEnergyImpulseText} suitText={energy.suit?.suitEnergyImpulseText} />
        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-5">
          <ExportButton onClick={() => void exportPdf()} busy={pdf.busy} label={t('monthlyMessage.exportPdf')} />
          {pdf.statusNode}
        </div>
      </div>
    </Panel>
  )
}
