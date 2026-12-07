'use client'

/** v1 components/dashboard/WeeklyImpulseCard: the week's tarot impulse (premium). */
import { useEffect, useId, useMemo } from 'react'
import { Briefcase, Calendar, Heart, Sparkles, Star, Zap } from 'lucide-react'
import { getSuitEnergyImpulse, type SuitEnergyType } from '@core/utils/cardEnergyAnalysis'
import { useI18n } from '@/i18n/client'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { Button } from '@/ui/primitives'
import { TarotCardImage } from '@/ui/TarotCardImage'
import { useCardNames, usePersonal } from './data.client'
import { useGate } from './gate'
import { pickVariant, singleCardEnergy, weekDisplay } from './logic'
import type { WeeklyImpulseData } from './rows'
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

/** Impulse themes: icon + Lumen chip colours (text AA on the chip in both themes). */
export const IMPULSE_THEMES = {
  general: { icon: Sparkles, cls: 'text-accent', bg: 'bg-accent-soft' },
  love: {
    icon: Heart,
    cls: 'text-[hsl(11_75%_38%)] dark:text-ember-300',
    bg: 'bg-ember-200/40 dark:bg-ember-500/15',
  },
  career: {
    icon: Briefcase,
    cls: 'text-[hsl(30_80%_30%)] dark:text-sun-300',
    bg: 'bg-sun-200/55 dark:bg-sun-400/15',
  },
  spirituality: {
    icon: Star,
    cls: 'text-uv-700 dark:text-uv-200',
    bg: 'bg-uv-100 dark:bg-uv-500/20',
  },
} as const
export type ImpulseTheme = keyof typeof IMPULSE_THEMES
export const themeOf = (theme: string | null | undefined): ImpulseTheme => (theme && theme in IMPULSE_THEMES ? (theme as ImpulseTheme) : 'general')

/** Card + suit energy impulses of the legung result (v1 WeeklyImpulseCard useMemos). */
export function useImpulseEnergy(cardId: number | undefined, reversed: boolean | undefined) {
  const { raw } = useI18n()
  return useMemo(() => {
    if (cardId === undefined)
      return {
        cardEnergyType: 'positive' as const,
        cardEnergyImpulseText: '',
        suit: null,
      }
    const cardEnergyType = singleCardEnergy(cardId, !!reversed)
    const cardEnergyImpulseText = pickVariant(raw(`legung.result.closingImpulse.${cardEnergyType}`), cardId)
    const suit = getSuitEnergyImpulse([{ id: cardId, isReversed: !!reversed }], (s: SuitEnergyType) => {
      const texts = raw(`legung.result.closingImpulse.suitEnergy.${s}`)
      return Array.isArray(texts) ? (texts as string[]) : [String(texts ?? '')]
    })
    return { cardEnergyType, cardEnergyImpulseText, suit }
  }, [cardId, reversed, raw])
}

export function WeeklyImpulseCard({ locale, onViewed }: { locale: Locale; onViewed?: () => void }) {
  const { t } = useI18n()
  const gate = useGate(locale)
  const {
    content: impulse,
    isLoading,
    error,
    isNew,
    refetch,
  } = usePersonal<WeeklyImpulseData>('weekly-impulse', locale, {
    enabled: gate.premium,
  })
  const cardName = useCardNames(locale)
  const energy = useImpulseEnergy(impulse?.card_id, impulse?.card_reversed)
  const pdf = usePdfExport()
  const headingId = useId()

  useEffect(() => {
    if (impulse && gate.premium && onViewed) onViewed()
  }, [impulse, gate.premium, onViewed])

  if ((!gate.loading && !gate.premium) || isGateError(error)) {
    return (
      <Panel labelledBy={headingId}>
        <PanelHeader id={headingId} icon={<Sparkles />} title={t('weeklyImpulse.title')} badges={<PremiumBadge />} subtitle={t('weeklyImpulse.subtitle')} />
        <LockedTeaser
          prompt={t('weeklyImpulse.subscribePrompt')}
          cta={t('weeklyImpulse.unlockNow')}
          href={gate.pricesHref}
          preview={
            <div className="flex gap-4">
              <div className="h-28 w-[4.5rem] shrink-0 rounded-xl bg-[linear-gradient(160deg,var(--color-uv-400),var(--color-uv-700))]" />
              <div className="flex-1 space-y-3 pt-2">
                <div className="h-2.5 w-full rounded-full bg-ink/15" />
                <div className="h-2.5 w-11/12 rounded-full bg-ink/10" />
                <div className="h-2.5 w-3/4 rounded-full bg-ink/10" />
                <div className="h-2.5 w-2/3 rounded-full bg-ink/10" />
              </div>
            </div>
          }
        />
      </Panel>
    )
  }
  if (isLoading || gate.loading) return <LoadingPanel lines={3} boxes={1} />
  if (error) {
    return (
      <Panel glow={false} labelledBy={headingId}>
        <PanelHeader id={headingId} icon={<Sparkles />} title={t('weeklyImpulse.title')} />
        <ErrorBlock error={error} onRetry={() => void refetch()} />
      </Panel>
    )
  }
  if (!impulse) {
    return (
      <Panel labelledBy={headingId}>
        <PanelHeader id={headingId} icon={<Sparkles />} title={t('weeklyImpulse.title')} subtitle={t('weeklyImpulse.subtitle')} />
        <EmptyBlock
          icon={<Sparkles />}
          title={t('weeklyImpulse.title')}
          action={
            <Button size="sm" onClick={() => void refetch()}>
              <Star className="size-4" aria-hidden />
              {t('weeklyImpulse.generate')}
            </Button>
          }
        />
      </Panel>
    )
  }

  const name = cardName(impulse.card_id)
  const theme = themeOf(impulse.theme)
  const ThemeIcon = IMPULSE_THEMES[theme].icon
  const exportPdf = () =>
    pdf.run(
      async () => {
        const { generateWeeklyImpulsePdf } = await import('@core/utils/weeklyImpulsePdfGenerator')
        await generateWeeklyImpulsePdf({
          impulse: {
            card_id: impulse.card_id,
            card_reversed: impulse.card_reversed,
            week_start: impulse.week_start,
            message: impulse.message,
            advice: impulse.advice,
            theme: impulse.theme,
            sun_sign: impulse.sun_sign,
            moon_sign: impulse.moon_sign,
          },
          cardName: name,
          language: locale,
          cardEnergyType: energy.cardEnergyType,
          cardEnergyImpulseText: energy.cardEnergyImpulseText,
          suitEnergyType: energy.suit?.suitEnergyType,
          suitEnergyImpulseText: energy.suit?.suitEnergyImpulseText,
          t: (k) => t(k),
        })
      },
      `${t('weeklyImpulse.pdfExported')} – ${t('weeklyImpulse.pdfExportedDescription')}`,
      `${t('common.error')}: ${t('weeklyImpulse.pdfExportError')}`,
    )

  return (
    <Panel labelledBy={headingId}>
      <PanelHeader
        id={headingId}
        icon={<Sparkles />}
        title={t('weeklyImpulse.title')}
        badges={isNew ? <NewBadge label={t('weeklyImpulse.new')} /> : null}
        subtitle={
          <span className="flex items-center gap-1.5 tabular-nums">
            <Calendar className="size-3.5" aria-hidden />
            {weekDisplay(impulse.week_start)}
          </span>
        }
        aside={
          <>
            <span
              className={cn(
                'inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold ring-1 ring-line',
                IMPULSE_THEMES[theme].bg,
                IMPULSE_THEMES[theme].cls,
              )}
            >
              <ThemeIcon className="size-3.5" aria-hidden />
              {t(`weeklyImpulse.theme.${theme}`)}
            </span>
            <SignChips sun={impulse.sun_sign} moon={impulse.moon_sign} />
          </>
        }
      />
      <div className="flex flex-col gap-6 @lg:flex-row @lg:gap-8">
        <div className="flex shrink-0 flex-col items-center">
          <div className="relative w-28">
            <div aria-hidden className="absolute -inset-4 -z-10 rounded-full bg-uv-400/20 blur-2xl dark:bg-uv-500/20" />
            <TarotCardImage cardId={impulse.card_id} reversed={impulse.card_reversed} alt={name} sizes="112px" />
          </div>
          <p className="mt-3 w-32 text-center font-serif text-base leading-snug text-ink">
            {name}
            {impulse.card_reversed ? <span className="block font-sans text-xs font-semibold text-ink-muted">({t('tarot.reversed')})</span> : null}
          </p>
        </div>
        <div className="min-w-0 flex-1 space-y-5">
          <div className="space-y-3">
            <div className="space-y-2">
              <h4 className="font-serif text-xl text-ink">{t('weeklyImpulse.yourMessage')}</h4>
              <AccentRule />
            </div>
            <p className="max-w-prose text-[0.95rem] leading-relaxed text-ink">{impulse.message}</p>
          </div>
          {impulse.advice ? (
            <InfoBox tone="accent" icon={<Star aria-hidden />} title={t('weeklyImpulse.weeklyAdvice')}>
              <p className="text-sm leading-relaxed text-ink-muted">{impulse.advice}</p>
            </InfoBox>
          ) : null}
          <EnergyBoxes energy={energy.cardEnergyType} energyText={energy.cardEnergyImpulseText} suitText={energy.suit?.suitEnergyImpulseText} />
          <div className="flex flex-wrap items-center gap-3 border-t border-line pt-5">
            <ExportButton onClick={() => void exportPdf()} busy={pdf.busy} label={t('weeklyImpulse.exportPdf')} />
            {pdf.statusNode}
          </div>
        </div>
      </div>
    </Panel>
  )
}

/** "Card energy" and "suit energy" impulse boxes (legung.result.closingImpulse.*). */
export function EnergyBoxes({ energy, energyText, suitText }: { energy: 'positive' | 'challenging'; energyText: string; suitText?: string | null }) {
  const { t } = useI18n()
  return (
    <>
      <InfoBox tone={energy === 'positive' ? 'success' : 'ember'} icon={<Zap aria-hidden />} title={t('legung.result.closingImpulse.energyTitle')}>
        <p className="max-w-prose font-serif text-base italic leading-relaxed text-ink">{energyText}</p>
      </InfoBox>
      {suitText ? (
        <InfoBox tone="accent" icon={<Sparkles aria-hidden />} title={t('legung.result.closingImpulse.suitEnergyTitle')}>
          <p className="max-w-prose font-serif text-base italic leading-relaxed text-ink">{suitText}</p>
        </InfoBox>
      ) : null}
    </>
  )
}
