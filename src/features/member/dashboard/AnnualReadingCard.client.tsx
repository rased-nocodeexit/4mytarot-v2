'use client'

/**
 * v1 components/dashboard/AnnualReadingCard: twelve Major Arcana for the year (yearly
 * subscription only). Like v1 it reads the stored reading on mount and generates on the button.
 */
import { useEffect, useId, useMemo, useState } from 'react'
import { BarChart3, CalendarDays, ChevronDown, Crown, Loader2, Sparkles, Zap } from 'lucide-react'
import { calculateSuitDistribution, getCardEnergyImpulse, getSuitEnergyImpulse, type CardEnergyType, type SuitEnergyType } from '@core/utils/cardEnergyAnalysis'
import { useI18n } from '@/i18n/client'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { Button } from '@/ui/primitives'
import { TarotCardImage } from '@/ui/TarotCardImage'
import { useCardNames, usePersonal } from './data.client'
import { useGate } from './gate'
import type { AnnualReadingData } from './rows'
import {
  Callout,
  Disclosure,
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
  usePdfExport,
  useStatus,
} from './ui.client'
import { AnnualEnergyChart, MONTH_NAMES } from './visualizations/AnnualEnergyChart.client'

export function AnnualReadingCard({ locale }: { locale: Locale }) {
  const { t, raw } = useI18n()
  const gate = useGate(locale)
  const {
    content: reading,
    isLoading,
    error,
    isNew,
    generate,
    isGenerating,
  } = usePersonal<AnnualReadingData>('annual-reading', locale, {
    enabled: gate.yearly,
    onDemand: true,
  })
  const cardName = useCardNames(locale)
  const [expanded, setExpanded] = useState<number | null>(null)
  const [showNew, setShowNew] = useState(false)
  const pdf = usePdfExport()
  const status = useStatus()
  const headingId = useId()
  const currentYear = new Date().getFullYear()
  const currentMonth = new Date().getMonth() + 1
  const monthNames = MONTH_NAMES[locale] ?? MONTH_NAMES.de

  const annualCards = reading?.cards
  const analysis = useMemo(() => {
    if (!annualCards) return null
    const cards = annualCards.map((c) => ({
      id: c.card_id,
      isReversed: c.reversed,
    }))
    const list = (key: string) => {
      const v = raw(key)
      return Array.isArray(v) ? (v as string[]) : [String(v ?? '')]
    }
    return {
      energy: getCardEnergyImpulse(cards, (e: CardEnergyType) => list(`legung.result.closingImpulse.${e}`)),
      suit: getSuitEnergyImpulse(cards, (s: SuitEnergyType) => list(`legung.result.closingImpulse.suitEnergy.${s}`)),
      distribution: calculateSuitDistribution(cards),
    }
  }, [annualCards, raw])

  // v1: the "new" badge shows for 10 s after a fresh generation.
  useEffect(() => {
    if (!isNew) return
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShowNew(true)
    const timer = setTimeout(() => setShowNew(false), 10000)
    return () => clearTimeout(timer)
  }, [isNew])

  const getName = (id: number, reversed: boolean) => {
    const name = cardName(id)
    return reversed ? `${name} ↻` : name
  }
  const subtitle = t('annualReading.subtitle').replace('{year}', String(currentYear))

  if (gate.loading) return <LoadingPanel lines={2} boxes={2} />
  if (!gate.yearly || error?.code === 'YEARLY_REQUIRED') {
    return (
      <Panel tone="sun" labelledBy={headingId}>
        <PanelHeader
          id={headingId}
          icon={<Crown />}
          title={t('annualReading.title')}
          subtitle={subtitle}
          aside={<PremiumBadge label={t('annualReading.yearlyExclusive')} />}
        />
        <LockedTeaser
          prompt={t('annualReading.lockedPrompt')}
          cta={
            <>
              <Sparkles className="size-4" aria-hidden />
              {t('annualReading.upgradeNow')}
            </>
          }
          href={gate.pricesHref}
        />
      </Panel>
    )
  }
  if (isLoading) {
    return (
      <section className="rounded-3xl bg-surface-raised p-5 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-7" aria-busy="true">
        <div className="grid grid-cols-4 gap-2 @lg:grid-cols-6 @lg:gap-3">
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} className="aspect-[2/3] w-full animate-pulse rounded-xl bg-ink/[0.06] motion-reduce:animate-none dark:bg-white/[0.06]" />
          ))}
        </div>
      </section>
    )
  }

  const onGenerate = async () => {
    const ok = await generate()
    if (ok) status.show(`${t('annualReading.generated')} – ${t('annualReading.generatedDescription')}`)
  }

  if (!reading) {
    return (
      <Panel tone="sun" labelledBy={headingId}>
        <PanelHeader id={headingId} tone="sun" icon={<Crown />} title={t('annualReading.title')} subtitle={subtitle} />
        {error && !isGenerating ? (
          <div className="mb-4">
            <ErrorBlock error={error} />
          </div>
        ) : null}
        <EmptyBlock
          icon={<CalendarDays />}
          title={t('annualReading.generatePrompt')}
          action={
            <Button onClick={() => void onGenerate()} disabled={isGenerating}>
              {isGenerating ? (
                <>
                  <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />
                  {t('common.loading')}
                </>
              ) : (
                <>
                  <CalendarDays className="size-4" aria-hidden />
                  {t('annualReading.generate')}
                </>
              )}
            </Button>
          }
        />
        <div className="mt-3">{status.node}</div>
      </Panel>
    )
  }

  const exportPdf = () =>
    pdf.run(
      async () => {
        const { generateAnnualReadingPdf } = await import('@core/utils/annualReadingPdfGenerator')
        await generateAnnualReadingPdf({
          year: reading.year,
          cards: reading.cards,
          messages: reading.messages,
          overallTheme: reading.overall_theme,
          overallAdvice: reading.overall_advice,
          sunSign: reading.sun_sign,
          moonSign: reading.moon_sign,
          createdAt: reading.created_at,
          language: locale,
          t: (k) => t(k),
          getCardName: getName,
          cardEnergyType: analysis?.energy.cardEnergyType,
          cardEnergyImpulseText: analysis?.energy.cardEnergyImpulseText,
          suitEnergyType: analysis?.suit?.suitEnergyType,
          suitEnergyImpulseText: analysis?.suit?.suitEnergyImpulseText,
          suitDistribution: analysis?.distribution,
        })
      },
      `${t('annualReading.pdfExported')} – ${t('annualReading.pdfExportedDescription')}`,
      `${t('common.error')}: ${t('annualReading.pdfError')}`,
    )

  const expandedCard = expanded !== null ? reading.cards.find((c) => c.month === expanded) : null
  const expandedMessage = expanded !== null ? reading.messages.find((m) => m.month === expanded) : null

  return (
    <Panel tone="sun" labelledBy={headingId}>
      <PanelHeader
        id={headingId}
        icon={<Crown />}
        title={`${t('annualReading.title')} ${reading.year}`}
        subtitle={
          <span className="flex flex-wrap gap-2">
            <SignChips sun={reading.sun_sign} moon={reading.moon_sign} />
          </span>
        }
        aside={showNew ? <NewBadge label={t('annualReading.new')} /> : null}
      />
      <div className="space-y-6">
        <ul className="grid grid-cols-4 gap-2 @lg:grid-cols-6 @lg:gap-3">
          {reading.cards.map((card) => {
            const isCurrent = card.month === currentMonth
            const open = expanded === card.month
            return (
              <li key={card.month}>
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={`${headingId}-month`}
                  onClick={() => setExpanded(open ? null : card.month)}
                  className={cn(
                    'group flex min-h-11 w-full flex-col items-center gap-1 rounded-2xl p-1.5 transition hover:-translate-y-1 motion-reduce:hover:translate-y-0',
                    isCurrent ? 'bg-accent-soft ring-2 ring-accent' : 'hover:bg-surface-sunken',
                    open && !isCurrent && 'bg-surface-sunken ring-1 ring-line',
                  )}
                >
                  <span className="relative block w-full">
                    <TarotCardImage
                      cardId={card.card_id}
                      reversed={card.reversed}
                      alt={getName(card.card_id, card.reversed)}
                      sizes="(min-width: 640px) 100px, 22vw"
                      className="rounded-xl"
                    />
                    {card.reversed ? (
                      <span
                        aria-hidden
                        className="absolute right-1 top-1 grid size-5 place-items-center rounded-full bg-surface-raised/90 text-[10px] font-bold text-ink shadow-[var(--shadow-card)]"
                      >
                        ↻
                      </span>
                    ) : null}
                  </span>
                  <span className={cn('text-xs font-semibold', isCurrent ? 'text-accent' : 'text-ink-muted')}>{monthNames[card.month - 1]}</span>
                  <ChevronDown className={cn('size-3 text-ink-muted transition-transform motion-reduce:transition-none', open && 'rotate-180')} aria-hidden />
                </button>
              </li>
            )
          })}
        </ul>
        <div
          id={`${headingId}-month`}
          aria-live="polite"
          hidden={!expandedCard}
          className="animate-fade-up rounded-2xl bg-surface-sunken p-4 ring-1 ring-line sm:p-5"
        >
          {expandedCard ? (
            <>
              <p className="mb-1 font-serif text-lg text-ink">
                {monthNames[expandedCard.month - 1]} · {getName(expandedCard.card_id, expandedCard.reversed)}
              </p>
              {expandedMessage?.impulse ? <p className="text-sm leading-relaxed text-ink-muted">{expandedMessage.impulse}</p> : null}
            </>
          ) : null}
        </div>

        {reading.overall_theme ? (
          <Callout icon={<Sparkles aria-hidden />} title={t('annualReading.overallTheme')}>
            <p className="max-w-prose font-serif text-xl leading-snug text-ink">{reading.overall_theme}</p>
          </Callout>
        ) : null}
        {reading.overall_advice ? (
          <InfoBox tone="accent" title={t('annualReading.overallAdvice')}>
            <p className="max-w-prose text-sm leading-relaxed text-ink">{reading.overall_advice}</p>
          </InfoBox>
        ) : null}
        {analysis?.energy.cardEnergyImpulseText ? (
          <InfoBox
            tone={analysis.energy.cardEnergyType === 'positive' ? 'success' : 'ember'}
            icon={<Zap aria-hidden />}
            title={t('legung.result.closingImpulse.energyTitle')}
          >
            <p className="max-w-prose text-sm leading-relaxed text-ink">{analysis.energy.cardEnergyImpulseText}</p>
          </InfoBox>
        ) : null}

        <Disclosure icon={<BarChart3 aria-hidden />} label={t('annualReading.energyChart.toggle')}>
          <AnnualEnergyChart cards={reading.cards} />
        </Disclosure>

        <div className="space-y-2">
          <ExportButton
            onClick={() => void exportPdf()}
            busy={pdf.busy}
            label={pdf.busy ? t('common.loading') : t('annualReading.exportPdf')}
            className="w-full"
          />
          {pdf.statusNode}
        </div>
      </div>
    </Panel>
  )
}
