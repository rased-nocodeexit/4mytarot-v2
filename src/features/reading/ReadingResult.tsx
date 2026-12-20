'use client'

/**
 * Result of the main reading (v1 components/tarot/TarotResult.tsx): sun/moon badges,
 * astrological context, astro synergy, Chinese zodiac, every card with its position,
 * keywords, meaning, topic context and impulse, the summary (or the Decision Mirror
 * synthesis), suit distribution, 3-month perspective and action steps (premium layouts),
 * moon impulse, closing impulses, disclaimer, PDF, save and new reading.
 *
 * Loaded on demand (next/dynamic) with its texts, after the cards are drawn.
 *
 * What is paid is decided by the server: a signed-in visitor's result asks
 * POST /api/readings/unlock once (src/features/reading/unlock.ts), which uses a credit if
 * needed and returns the access, the paid texts and the 3-month perspective / action steps.
 * Until then, and for free readings, paid sections show a placeholder (LockedPreview).
 */
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertTriangle,
  BookOpen,
  Check,
  Crown,
  Calendar,
  Compass,
  Download,
  Info,
  Layers,
  Lightbulb,
  Lock,
  Moon,
  RefreshCcw,
  RotateCcw,
  Save,
  Sparkles,
  Sun,
  TrendingUp,
  Zap,
} from 'lucide-react'
import { getLocalizedSuitElement, getLocalizedSuitName, type TarotCardData } from '@core/data/tarotDeck'
import type { TarotCardTranslationResolved } from '@core/data/tarotTranslations'
import { calculateSuitDistribution, getCardEnergyImpulse, getSuitEnergyImpulse } from '@core/utils/cardEnergyAnalysis'
import { calculateCombinedHarmony } from '@core/utils/elementHarmony'
import { openingQuoteMark, quoteText } from '@core/i18n/quotes'
import { accountApi, useAccount, type ReadingUnlock } from '@/features/session/client'
import { I18nProvider, useI18n } from '@/i18n/client'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { confirmDialog, successDialog, useLeaveGuard } from '@/ui/dialog'
import { CardZoomButton } from '@/ui/dialog/CardZoom.client'
import { buttonClass } from '@/ui/primitives'
import { TarotCardImage } from '@/ui/TarotCardImage'
import { gtm } from './client-utils'
import {
  LAYOUTS,
  NO_ACCESS,
  contextualMeaning,
  positionDescKey,
  positionLabelKey,
  topicTheme,
  zodiacContextField,
  type Access,
  type LayoutType,
  type Perspective,
  type Suit,
  type TopicId,
  type ZodiacKey,
} from './logic'
import { interpretationRequest } from './interpretationClient'
import { DECISION_MIRROR_FRAME_KEYS, decisionMirrorTexts, moonBadgeLabel, SUIT_ENERGY_EMOJI, summaryParts } from './resultLogic'
import { Notice, useNotice } from './Notice'
import { GeneralMeaning, PersonalCardText, PersonalSynthesis, SelfHarmSupport, SensitiveNotice, usePersonalInterpretation } from './PersonalInterpretation'
import {
  AstroSynergySection,
  BlockHeader,
  ChineseZodiacSection,
  ElementHarmonyBadge,
  Locked,
  LockedPreview,
  PremiumTeaser,
  SuitDistributionChart,
  Tooltip,
  panel,
  useSeededText,
} from './ResultSections'
import { styles } from './motion'
import { Spinner, TONE } from './ui'

export interface DrawnCard {
  id: number
  suit: Suit
  /** German deck name (GTM). */
  baseName: string
  position: string
  reversed: boolean
  revealed: boolean
  /** Variants already chosen for this reading. */
  text: TarotCardTranslationResolved
}

export interface ReadingLinks {
  prices: string
  astroProfile: string
  myReadings: string
}

interface ResultProps {
  locale: Locale
  cards: DrawnCard[]
  question: string
  topic: TopicId
  /** Subtopic id (for the personal interpretation). */
  subtopic: string | null
  topicLabel: string
  subtopicLabel: string
  sun: ZodiacKey | null
  moon: ZodiacKey | null
  birthDate: string | null
  layout: LayoutType
  perspective: Perspective
  seed: number
  links: ReadingLinks
  onNewReading: () => void
}

/** Random per shown result: the server uses at most one credit per key. */
function newUnlockKey() {
  return Array.from(crypto.getRandomValues(new Uint8Array(18)), (b) => b.toString(16).padStart(2, '0')).join('')
}

const NO_MESSAGES = {}

export function ReadingResult(props: ResultProps) {
  const { locale, cards, layout, sun, perspective, seed } = props
  const account = useAccount()
  const refresh = account.refresh
  const refreshRef = useRef(refresh)
  useEffect(() => {
    refreshRef.current = refresh
  }, [refresh])
  const [key] = useState(newUnlockKey)
  const [unlock, setUnlock] = useState<{ data: ReadingUnlock | null; failed: boolean }>({ data: null, failed: false })
  const [attempt, setAttempt] = useState(0)
  const signedIn = account.status === 'authenticated'
  const input = useMemo(
    () => ({ key, locale, layout, cards: cards.map((c) => ({ id: c.id, reversed: c.reversed, position: c.position })), sun, perspective, seed }),
    [key, locale, layout, cards, sun, perspective, seed],
  )

  useEffect(() => {
    if (!signedIn) return
    let live = true
    accountApi.unlockReading(input).then(
      (data) => {
        if (!live) return
        setUnlock({ data, failed: false })
        // Credit counts in the header and on the next reading.
        void refreshRef.current()
      },
      () => {
        if (live) setUnlock((u) => ({ ...u, failed: true }))
      },
    )
    return () => {
      live = false
    }
  }, [signedIn, input, attempt])

  const paid = (unlock.data?.messages ?? NO_MESSAGES) as Record<string, string | readonly string[]>
  return (
    <I18nProvider locale={locale} messages={paid}>
      <ResultView
        {...props}
        access={unlock.data?.access ?? NO_ACCESS}
        unlocked={unlock.data?.unlocked ?? false}
        pending={account.status === 'loading' || (signedIn && !unlock.data && !unlock.failed)}
        failed={signedIn && unlock.failed}
        premium={unlock.data?.premium ?? null}
        onRetry={() => {
          setUnlock({ data: null, failed: false })
          setAttempt((a) => a + 1)
        }}
      />
    </I18nProvider>
  )
}

function ResultView({
  locale,
  cards,
  question,
  topic,
  subtopic,
  topicLabel,
  subtopicLabel,
  sun,
  moon,
  birthDate,
  layout,
  seed,
  links,
  onNewReading,
  access,
  unlocked,
  pending,
  failed,
  premium,
  onRetry,
}: ResultProps & {
  access: Access
  unlocked: boolean
  pending: boolean
  failed: boolean
  premium: ReadingUnlock['premium']
  onRetry: () => void
}) {
  const { t, raw } = useI18n()
  const pick = useSeededText(seed)
  const account = useAccount()
  const { notice, show, hide } = useNotice()
  const [saving, setSaving] = useState(false)
  const [savedId, setSavedId] = useState<string | null>(null)
  const [pdfBusy, setPdfBusy] = useState(false)

  // An unsaved result is lost when the visitor follows a link away: ask first ("Bleiben" / "Verlassen").
  useLeaveGuard(savedId === null, () => ({
    title: t('dialog.leaveReading.title'),
    description: t('dialog.leaveReading.text'),
    confirmLabel: t('dialog.leave'),
    cancelLabel: t('dialog.stay'),
  }))

  /** "Neue Legung": a saved reading is safe; an unsaved one asks first. */
  const startNewReading = async () => {
    if (
      savedId === null &&
      !(await confirmDialog({
        tone: 'danger',
        icon: 'redraw',
        title: t('dialog.redraw.title'),
        description: t('dialog.redraw.text'),
        confirmLabel: t('dialog.redraw.confirm'),
      }))
    )
      return
    onNewReading()
  }

  const config = LAYOUTS[layout]
  const isPremiumLayout = config.isPremium
  // Paid sections: hidden behind a placeholder unless the server unlocked this reading.
  const locked = !unlocked && !pending
  const user = account.status === 'authenticated' ? account.user : null
  const sunName = sun ? t(`zodiac.${sun}`) : null
  const moonName = moon ? t(`zodiac.${moon}`) : null
  const theme = topicTheme(topic)
  const cardData = useMemo(() => cards.map((c) => ({ id: c.id, isReversed: c.reversed })), [cards])
  // 3-month perspective and action steps, generated on the server for an unlocked premium layout.
  const dynamic = premium
  const translations = useMemo(
    () => Object.fromEntries(cards.map((c) => [`${c.id}-${c.position}`, c.text])) as Record<string, TarotCardTranslationResolved>,
    [cards],
  )

  const label = (position: string) => t(positionLabelKey(position, layout))

  // Personal AI interpretation (per card text + reflection, synthesis); static texts without it.
  const personalRequest = useMemo(
    () => interpretationRequest({ locale, topic, subtopic, question, layout, cards }),
    [locale, topic, subtopic, question, layout, cards],
  )
  const personal = usePersonalInterpretation(personalRequest)
  const personalByPosition = useMemo(
    () => new Map((personal.interpretation?.cards ?? []).map((c) => [c.position, c])),
    [personal.interpretation],
  )

  // All four parts from the same style index, like v1.
  const summary = useMemo(() => summaryParts(raw, cards.length, seed, locale), [cards.length, raw, seed, locale])

  // Decision Mirror: variants by the sum of the card ids, exactly like v1.
  const mirror = useMemo(() => {
    if (layout !== 'decisionMirror') return null
    const texts = decisionMirrorTexts(
      raw,
      cards.map((c) => c.id),
    )
    return {
      title: t('legung.result.decisionMirror.synthesis.title'),
      intro: texts.intro,
      conclusion: texts.conclusion,
      reflectionTitle: t('legung.result.decisionMirror.reflectionQuestion.title'),
      reflectionQuestion: texts.reflectionQuestion,
      frames: Object.fromEntries(Object.entries(DECISION_MIRROR_FRAME_KEYS).map(([position, key]) => [position, pick(key)])) as Record<string, string>,
    }
  }, [layout, cards, raw, t, pick])

  const closingImpulse = pick(`legung.result.closingImpulse.${theme === 'spirituality' ? 'spirituality' : theme}`)
  const energy = useMemo(
    () => getCardEnergyImpulse(cardData, (type) => (raw(`legung.result.closingImpulse.${type}`) as string | string[]) ?? ''),
    [cardData, raw],
  )
  const suitEnergy = useMemo(
    () => getSuitEnergyImpulse(cardData, (type) => (raw(`legung.result.closingImpulse.suitEnergy.${type}`) as string | string[]) ?? ''),
    [cardData, raw],
  )
  const zodiacImpulse = sun ? pick(`legung.result.closingImpulse.zodiac.${sun}`) : null
  const distribution = useMemo(() => calculateSuitDistribution(cardData), [cardData])
  const context = sun ? zodiacContextField(topic) : null

  const save = async () => {
    if (!user) {
      show({ title: t('tarotResult.loginRequired'), description: t('tarotResult.loginRequiredDesc'), tone: 'error' })
      return
    }
    setSaving(true)
    try {
      const { id } = await accountApi.saveReading({
        topic: topicLabel,
        subtopic: subtopicLabel || null,
        question: question || null,
        layout,
        cards: cards.map((c) => ({ cardId: c.id, reversed: c.reversed, position: c.position })),
        sunSign: sun,
        moonSign: moon,
        interpretationId: personal.id,
      })
      setSavedId(id)
      gtm.readingSaved(id, topic)
      const first = cards[0]
      void successDialog({
        icon: 'journal',
        art: first ? { cardId: first.id, alt: first.text.name, reversed: first.reversed } : undefined,
        title: t('dialog.savedReading.title'),
        description: t('dialog.savedReading.text'),
        actions: [
          { id: 'journal', label: t('dialog.savedReading.toJournal'), href: links.myReadings, primary: true },
          { id: 'continue', label: t('dialog.continue') },
        ],
      })
    } catch (error) {
      show({ title: t('tarotResult.error'), description: error instanceof Error ? error.message : undefined, tone: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const downloadPdf = async () => {
    setPdfBusy(true)
    try {
      const { generateTarotPdf } = await import('@core/utils/pdfGenerator')
      await generateTarotPdf({
        cards: cards.map((c) => ({
          card: { ...c.text, id: c.id, suit: c.suit, number: 0 } as TarotCardData,
          position: c.position,
          isRevealed: true,
          isReversed: c.reversed,
        })),
        question,
        topic: topicLabel,
        subtopic: subtopicLabel,
        zodiac: sunName,
        zodiacSignKey: sun ? `zodiac.${sun}` : null,
        moonSign: moonName,
        birthDate,
        layoutType: layout,
        premiumLayout: config.isPremium && !config.isSubscriptionOnly,
        language: locale,
        cardTranslations: translations,
        getPositionLabel: label,
        t: (key) => t(key),
        closingImpulseText: closingImpulse,
        cardEnergyType: energy.cardEnergyType,
        cardEnergyImpulseText: energy.cardEnergyImpulseText,
        suitEnergyType: suitEnergy?.suitEnergyType,
        suitEnergyImpulseText: suitEnergy?.suitEnergyImpulseText,
        suitDistribution: distribution,
        premiumContent: premium,
      })
      gtm.pdfDownloaded()
      void successDialog({ icon: 'file', title: t('dialog.pdf.title'), description: t('dialog.pdf.text') })
    } catch {
      show({ title: t('pdf.error'), description: t('pdf.errorDesc'), tone: 'error' })
    } finally {
      setPdfBusy(false)
    }
  }

  const moonLabel = moonBadgeLabel(t('legung.result.moonSign'))

  return (
    <article className={cn(styles.stepIn, 'mx-auto max-w-6xl')} aria-labelledby="result-title">
      <header className="mx-auto max-w-3xl text-center">
        <ul aria-hidden className="mb-8 flex items-end justify-center">
          {cards.map((card, i) => {
            const mid = (cards.length - 1) / 2
            // Larger spreads (7–12 cards) fan tighter so the row fits a phone.
            const many = cards.length > 5
            const step = many ? (cards.length > 10 ? 2.5 : 3.5) : 6
            return (
              <li
                key={card.position}
                className={many ? (cards.length > 10 ? '-mx-1.5 w-9 sm:-mx-2.5 sm:w-14' : '-mx-1.5 w-11 sm:-mx-2.5 sm:w-16') : '-mx-2 w-16 sm:-mx-3 sm:w-20'}
                style={{ transform: `rotate(${(i - mid) * step}deg) translateY(${Math.abs(i - mid) * (many ? 3 : 6)}px)`, zIndex: 10 - Math.abs(i - mid) }}
              >
                <TarotCardImage cardId={card.id} alt="" reversed={card.reversed} sizes="80px" className="rounded-xl ring-2 ring-surface-raised" />
              </li>
            )
          })}
        </ul>
        <h2
          id="result-title"
          data-step-heading
          tabIndex={-1}
          className="hyphens-auto text-[2.4rem] font-[450] leading-[1.04] tracking-[-0.02em] text-ink outline-none sm:text-5xl"
        >
          {t('legung.result.title')}
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-lg text-ink-muted">
          {topicLabel} – {subtopicLabel}
        </p>
        {sunName || moonName ? (
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {sunName ? (
              <div className="flex items-center gap-3 rounded-full bg-surface-raised py-1.5 pl-1.5 pr-5 shadow-[var(--shadow-card)] ring-1 ring-line">
                <span className="grid size-10 place-items-center rounded-full bg-accent-soft">
                  <Sun className={cn(styles.spinSlow, 'size-5 text-accent')} aria-hidden />
                </span>
                <span className="text-left">
                  <span className="block text-[0.68rem] font-bold uppercase tracking-[0.14em] text-ink-muted">{t('legung.result.personalizedFor')}</span>
                  <span className="block font-serif text-lg leading-tight text-ink">{sunName}</span>
                </span>
              </div>
            ) : null}
            {moonName ? (
              <div className="group relative flex items-center gap-3 rounded-full bg-surface-raised py-1.5 pl-1.5 pr-3 shadow-[var(--shadow-card)] ring-1 ring-line">
                <span className="grid size-10 place-items-center rounded-full bg-accent-soft">
                  <Moon className="size-5 text-accent" aria-hidden />
                </span>
                <span className="text-left">
                  <span className="block text-[0.68rem] font-bold uppercase tracking-[0.14em] text-ink-muted">{moonLabel}</span>
                  <span className="block font-serif text-lg leading-tight text-ink">{moonName}</span>
                </span>
                <button
                  type="button"
                  aria-label={moonLabel}
                  aria-describedby="moon-tooltip"
                  className="grid size-11 place-items-center rounded-full text-ink-muted transition hover:bg-ink/[0.06] hover:text-ink"
                >
                  <Info className="size-4" aria-hidden />
                </button>
                <Tooltip id="moon-tooltip" placement="bottom" className="w-72 text-center">
                  {t('legung.result.moonSignTooltip')}
                </Tooltip>
              </div>
            ) : null}
          </div>
        ) : null}
      </header>

      <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-10">
        <div className="min-w-0 space-y-6">
          <section
            className="relative overflow-hidden rounded-3xl bg-surface-sunken px-6 py-7 ring-1 ring-line sm:px-8"
            aria-label={t('legung.result.yourQuestion')}
          >
            <span aria-hidden className="absolute -top-4 right-5 font-serif text-[8rem] leading-none text-accent/15">
              {openingQuoteMark(locale)}
            </span>
            <p className="relative text-[0.7rem] font-bold uppercase tracking-[0.18em] text-ink-muted">{t('legung.result.yourQuestion')}:</p>
            <p className="relative mt-2 font-serif text-2xl leading-snug text-ink">{quoteText(locale, question)}</p>
          </section>

          {personal.selfHarm ? <SelfHarmSupport /> : personal.notice ? <SensitiveNotice kind={personal.notice} /> : null}

          {context && sun ? (
            <section className={panel} aria-labelledby="zodiac-context">
              <BlockHeader icon={Sun} id="zodiac-context" title={t('zodiacContext.title')} subtitle={t('zodiacContext.subtitle')} />
              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-2xl bg-surface-sunken p-4">
                  <p className="mb-1.5 text-xs font-bold uppercase tracking-[0.14em] text-accent">{t(context.labelKey)}</p>
                  <p className="text-sm leading-relaxed text-ink">{pick(`zodiacProfile.${sun}.${context.field}`)}</p>
                </div>
                <div className="rounded-2xl bg-surface-sunken p-4">
                  <p className="mb-1.5 text-xs font-bold uppercase tracking-[0.14em] text-accent">{t('zodiacContext.decisionStyle')}</p>
                  <p className="text-sm leading-relaxed text-ink">{pick(`zodiacProfile.${sun}.decision`)}</p>
                </div>
              </div>
            </section>
          ) : null}

          {sun && moon && access.astroAnalysis ? <AstroSynergySection sun={sun} moon={moon} pick={pick} /> : null}
          {birthDate && access.astroAnalysis ? <ChineseZodiacSection birthDate={birthDate} cardIds={cards.map((c) => c.id)} pick={pick} /> : null}

          <ol className="space-y-6">
            {cards.map((card, index) => {
              const harmony = access.astroAnalysis ? calculateCombinedHarmony(card.id, sun, moon) : null
              const frame = mirror?.frames[card.position]
              const own = personalByPosition.get(card.position) ?? null
              // Under a personal text, or below the self-harm support panel, the general texts start collapsed.
              const collapse = Boolean(own) || personal.selfHarm
              const topicBox = (className: string) => (
                <p className={cn('rounded-2xl p-4 text-sm leading-relaxed', className)}>
                  <span className="font-bold text-ink">{t('legung.result.toYourTopic')}:</span>{' '}
                  <span className="text-ink-muted">{contextualMeaning(card.text, topic, card.reversed)}</span>
                </p>
              )
              return (
                <li key={card.position} id={`card-${card.position}`} className={cn(panel, 'scroll-mt-28')}>
                  <div className="grid gap-6 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-8">
                    <div className="flex flex-col items-center sm:items-start">
                      <div className="relative w-32 sm:w-full">
                        <CardZoomButton
                          cardId={card.id}
                          name={card.text.name}
                          reversed={card.reversed}
                          caption={`${getLocalizedSuitName(card.suit, locale)} · ${getLocalizedSuitElement(card.suit, locale)}${card.reversed ? ` · ${t('legung.result.reversed')}` : ''}`}
                        >
                          <TarotCardImage cardId={card.id} alt={card.text.name} reversed={card.reversed} sizes="136px" />
                        </CardZoomButton>
                        {card.reversed ? (
                          <span
                            aria-hidden
                            className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-ink text-surface shadow-[var(--shadow-card)]"
                          >
                            <RotateCcw className="size-3.5" />
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-3 text-center text-xs font-semibold text-ink-muted sm:text-left">
                        {getLocalizedSuitName(card.suit, locale)} <span className="text-accent">• {getLocalizedSuitElement(card.suit, locale)}</span>
                      </p>
                      {card.reversed ? (
                        <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-ink px-2.5 py-1 text-[11px] font-bold text-surface">
                          <RotateCcw className="size-3" aria-hidden />
                          {t('legung.result.reversed')}
                        </span>
                      ) : null}
                      {harmony ? (
                        <span className="mt-2">
                          <ElementHarmonyBadge harmonyType={harmony.harmonyType} percentage={harmony.percentage} size="sm" />
                        </span>
                      ) : null}
                    </div>
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-baseline gap-x-2 text-[0.72rem] font-bold uppercase tracking-[0.14em] text-ink-muted">
                        <span className="text-accent">{String(index + 1).padStart(2, '0')}</span>
                        <span className="text-ink">{label(card.position)}</span>
                        <span className="font-semibold normal-case tracking-normal">– {t(positionDescKey(card.position, layout))}</span>
                      </p>
                      <h3 className="mt-2 hyphens-auto font-serif text-3xl font-[450] leading-tight tracking-[-0.015em] text-ink">
                        {card.text.name}
                        {card.reversed ? (
                          <span className="ml-2 align-middle font-sans text-sm font-semibold text-ink-muted">({t('legung.result.reversed')})</span>
                        ) : null}
                      </h3>
                      <ul className="mt-3 flex flex-wrap gap-1.5">
                        {card.text.keywords.map((k) => (
                          <li key={k} className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent">
                            {k}
                          </li>
                        ))}
                      </ul>
                      <PersonalCardText locale={locale} loading={personal.loading} entry={own} />
                      {collapse ? (
                        <GeneralMeaning>
                          <p className="leading-relaxed text-ink">{card.reversed ? card.text.reversed : card.text.upright}</p>
                          {topicBox('mt-3 bg-surface-raised')}
                        </GeneralMeaning>
                      ) : (
                        <p className="mt-4 leading-relaxed text-ink">{card.reversed ? card.text.reversed : card.text.upright}</p>
                      )}
                      <div className="mt-5 space-y-2.5">
                        {collapse ? null : topicBox('bg-surface-sunken')}
                        {frame ? <p className={cn('rounded-2xl p-4 text-sm italic leading-relaxed', TONE.success)}>{frame}</p> : null}
                        <p className="flex gap-3 rounded-2xl bg-accent-soft p-4 text-sm leading-relaxed text-ink">
                          <Lightbulb className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
                          <span>
                            <span className="font-bold text-accent">{t('legung.result.impulse')}:</span> {card.text.advice}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>

          {failed ? (
            <p role="alert" className={cn('flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 text-sm', TONE.warning)}>
              <span>{t('common.error')}</span>
              <button type="button" onClick={onRetry} className={buttonClass('secondary', 'sm')}>
                <RefreshCcw className="size-4" aria-hidden />
                {t('common.retry')}
              </button>
            </p>
          ) : null}

          <PersonalSynthesis locale={locale} state={personal} />

          <Locked
            locked={locked}
            pending={pending}
            pricesHref={links.prices}
            title={layout === 'decisionMirror' ? t('legung.result.decisionMirror.synthesis.title') : t('legung.result.summary')}
          >
            <section className={cn(panel, 'relative overflow-hidden')}>
              <div aria-hidden className="lumen-aurora pointer-events-none absolute -inset-x-20 -top-28 h-56 opacity-35 blur-2xl" />
              <div className="relative">
                {mirror ? (
                  <>
                    <BlockHeader icon={Compass} title={mirror.title} />
                    <p className="mb-4 leading-relaxed text-ink">{mirror.intro}</p>
                    <p className="mb-6 leading-relaxed text-ink-muted">{mirror.conclusion}</p>
                    <div className={cn('rounded-2xl p-5', TONE.success)}>
                      <h4 className="mb-2 flex items-center gap-2 font-serif text-lg font-medium">
                        <Lightbulb className="size-4" aria-hidden />
                        {mirror.reflectionTitle}
                      </h4>
                      <p className="font-serif text-lg italic">{quoteText(locale, mirror.reflectionQuestion)}</p>
                    </div>
                  </>
                ) : (
                  <>
                    <BlockHeader icon={Sparkles} title={t('legung.result.summary')} />
                    <p className="mb-4 leading-relaxed text-ink-muted">
                      {summary.intro} <SummaryCard card={cards[0]} label={label} fallback="past" /> {summary.middle}{' '}
                      <SummaryCard card={cards[1]} label={label} fallback="present" /> {summary.end}{' '}
                      <SummaryCard card={cards[2]} label={label} fallback="future" />.
                    </p>
                    <p className="font-serif text-xl leading-snug text-ink">
                      {summary.conclusion} {quoteText(locale, topicLabel)}.
                    </p>
                  </>
                )}
              </div>
            </section>
          </Locked>

          {distribution.cups + distribution.wands + distribution.swords + distribution.pentacles + distribution.major > 0 ? (
            <Locked locked={locked} pricesHref={links.prices} quiet>
              {/* No paid text in the chart: it is its own preview, and is not held back while unlocking. */}
              <section className={panel}>
                <BlockHeader icon={Layers} title={t('legung.result.suitDistribution.title')} />
                <SuitDistributionChart distribution={distribution} totalCards={cards.length} />
                <p className="mt-6 border-t border-line pt-4 text-sm text-ink-muted">{t('legung.result.suitDistribution.hint')}</p>
              </section>
            </Locked>
          ) : null}

          {isPremiumLayout ? (
            pending ? (
              <div aria-hidden className="animate-pulse">
                <LockedPreview title={t('legung.result.timePerspective.title')} lines={3} />
              </div>
            ) : access.astroAnalysis && dynamic ? (
              <>
                <section className={panel} aria-labelledby="time-perspective">
                  <BlockHeader
                    icon={Calendar}
                    id="time-perspective"
                    title={t('legung.result.timePerspective.title')}
                    subtitle={t('legung.result.timePerspective.intro')}
                  />
                  <ol className="grid gap-3 md:grid-cols-3">
                    {(['month1', 'month2', 'month3'] as const).map((m, i) => (
                      <li key={m} className="relative rounded-2xl bg-surface-sunken p-4 pt-5">
                        <span className="mb-3 flex items-center gap-2">
                          <span aria-hidden className="grid size-7 place-items-center rounded-full bg-accent font-serif text-sm text-accent-ink">
                            {i + 1}
                          </span>
                          <span className="text-xs font-bold uppercase tracking-[0.14em] text-accent">{t(`legung.result.timePerspective.${m}`)}</span>
                        </span>
                        <p className="text-sm leading-relaxed text-ink">{dynamic.timePerspective[m]}</p>
                      </li>
                    ))}
                  </ol>
                </section>

                <section className={panel} aria-labelledby="actions">
                  <BlockHeader
                    icon={Lightbulb}
                    tone="success"
                    id="actions"
                    title={t('legung.result.actionRecommendations.title')}
                    subtitle={t('legung.result.actionRecommendations.intro')}
                  />
                  {dynamic.decisionStyleHighlight ? (
                    <div className="mb-5 rounded-2xl bg-accent-soft p-5">
                      <p className="text-xs font-bold uppercase tracking-[0.14em] text-accent">{t('legung.result.decisionStyle.label')}</p>
                      <p className="mt-1.5 font-serif text-xl leading-snug text-ink">
                        {dynamic.decisionStyleHighlight.zodiacName}: <span className="italic">{dynamic.decisionStyleHighlight.decisionStyle}</span>
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-ink">{dynamic.decisionStyleHighlight.applicationTip}</p>
                    </div>
                  ) : null}
                  <ul className="divide-y divide-line">
                    {(['action1', 'action2', 'action3'] as const).map((a) => (
                      <li key={a} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
                        <span aria-hidden className={cn('grid size-9 shrink-0 place-items-center rounded-xl', TONE.success)}>
                          <TrendingUp className="size-4" />
                        </span>
                        <span>
                          <span className="block font-bold text-ink">{dynamic.actionRecommendations[a].title}</span>
                          <span className="mt-0.5 block text-sm leading-relaxed text-ink-muted">{dynamic.actionRecommendations[a].text}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              </>
            ) : (
              <PremiumTeaser pricesHref={links.prices} />
            )
          ) : null}

          {moon ? (
            <Locked locked={locked} pending={pending} pricesHref={links.prices} quiet title={t('legung.result.moonImpulseTitle')}>
              <section className={panel}>
                <BlockHeader icon={Moon} title={t('legung.result.moonImpulseTitle')} />
                <p className="leading-relaxed text-ink">{pick(`legung.result.moonImpulse.${moon}`)}</p>
              </section>
            </Locked>
          ) : null}

          <Locked
            locked={locked}
            pending={pending}
            pricesHref={links.prices}
            quiet
            preview={<LockedPreview dark title={t('legung.result.closingImpulse.title')} lines={5} />}
          >
            <section className="relative isolate overflow-hidden rounded-3xl bg-ink-950 px-6 py-12 text-center text-white ring-1 ring-white/10 sm:px-12 sm:py-16">
              <div
                aria-hidden
                className="pointer-events-none absolute -top-32 left-1/2 -z-10 h-72 w-[44rem] max-w-[200%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.55),transparent)] blur-2xl"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute -bottom-24 right-0 -z-10 h-56 w-80 rounded-full bg-[radial-gradient(closest-side,hsl(14_100%_68%/0.25),transparent)] blur-2xl"
              />
              <span aria-hidden className="mx-auto mb-5 grid size-12 place-items-center rounded-2xl bg-white/10 ring-1 ring-white/15">
                <Sparkles className="size-6" />
              </span>
              <h3 className="mb-5 text-xs font-bold uppercase tracking-[0.2em] text-uv-200">{t('legung.result.closingImpulse.title')}</h3>
              <blockquote className="mx-auto max-w-2xl font-serif text-2xl font-[450] italic leading-snug text-white sm:text-[2rem]">
                {quoteText(locale, closingImpulse)}
              </blockquote>
              <div className="mx-auto mt-10 grid max-w-3xl gap-3 text-left sm:grid-cols-2">
                <div className="rounded-2xl bg-white/[0.06] p-5 ring-1 ring-white/10 sm:col-span-2">
                  <h4 className="mb-2 flex items-center gap-2 text-sm font-bold text-white">
                    <Zap className={cn('size-4', energy.cardEnergyType === 'positive' ? 'text-[hsl(152_55%_70%)]' : 'text-uv-300')} aria-hidden />
                    {t('legung.result.closingImpulse.energyTitle')}
                  </h4>
                  <p className="leading-relaxed text-white/85">{energy.cardEnergyImpulseText}</p>
                </div>
                {suitEnergy ? (
                  <div className={cn('rounded-2xl bg-white/[0.06] p-5 ring-1 ring-white/10', !zodiacImpulse && 'sm:col-span-2')}>
                    <h4 className="mb-2 flex items-center gap-2 text-sm font-bold text-white">
                      <span aria-hidden>{SUIT_ENERGY_EMOJI[suitEnergy.suitEnergyType as 'cups']}</span>
                      {t('legung.result.closingImpulse.suitEnergyTitle')}
                    </h4>
                    <p className="leading-relaxed text-white/85">{suitEnergy.suitEnergyImpulseText}</p>
                  </div>
                ) : null}
                {zodiacImpulse ? (
                  <div className={cn('rounded-2xl bg-white/[0.06] p-5 ring-1 ring-white/10', !suitEnergy && 'sm:col-span-2')}>
                    <h4 className="mb-2 flex items-center gap-2 text-sm font-bold text-white">
                      <Sun className="size-4 text-sun-300" aria-hidden />
                      {t('legung.result.closingImpulse.zodiacTitle')}
                    </h4>
                    <p className="leading-relaxed text-white/85">{zodiacImpulse}</p>
                  </div>
                ) : null}
              </div>
              <p className="mt-8 text-sm text-white/65">{t('legung.result.closingImpulse.reminder')}</p>
            </section>
          </Locked>

          <p className={cn('flex items-start gap-3 rounded-2xl p-4 text-sm leading-relaxed', TONE.warning)}>
            <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>
              <strong>{t('legung.result.disclaimerTitle')}:</strong> {t('legung.result.disclaimerText')}
            </span>
          </p>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
          <nav
            aria-label={t('legung.result.title')}
            className="hidden rounded-3xl bg-surface-raised p-3 shadow-[var(--shadow-card)] ring-1 ring-line lg:block"
          >
            <ol className="space-y-1">
              {cards.map((card, index) => (
                <li key={card.position}>
                  <a
                    href={`#card-${card.position}`}
                    className="flex min-h-14 items-center gap-3 rounded-2xl px-2 py-1.5 no-underline transition hover:bg-surface-sunken"
                  >
                    <span className="w-9 shrink-0">
                      <TarotCardImage cardId={card.id} alt="" reversed={card.reversed} sizes="36px" className="rounded-md shadow-none" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[0.68rem] font-bold uppercase tracking-[0.14em] text-ink-muted">
                        <span className="text-accent">{String(index + 1).padStart(2, '0')}</span> · {label(card.position)}
                      </span>
                      <span className="block truncate font-serif text-base leading-tight text-ink">{card.text.name}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="flex flex-col gap-2.5 rounded-3xl bg-surface-raised p-4 shadow-[var(--shadow-card)] ring-1 ring-line">
            <button type="button" onClick={() => void startNewReading()} className={buttonClass('primary', 'lg', 'w-full')}>
              <RefreshCcw className="size-4" aria-hidden />
              {t('legung.result.newReading')}
            </button>
            {unlocked ? (
              <button type="button" onClick={() => void downloadPdf()} disabled={pdfBusy} className={buttonClass('secondary', 'lg', 'w-full')}>
                {pdfBusy ? <Spinner /> : <Download className="size-4" aria-hidden />}
                {pdfBusy ? t('pdf.generating') : t('pdf.download')}
              </button>
            ) : (
              <span className="group relative flex">
                <button type="button" disabled aria-describedby="pdf-locked" className={buttonClass('secondary', 'lg', 'w-full')}>
                  <Lock className="size-4" aria-hidden />
                  {t('pdf.download')}
                </button>
                <Tooltip id="pdf-locked" className="text-center">
                  {t('pdf.premiumRequired')}
                </Tooltip>
              </span>
            )}
            {user ? (
              <>
                <button type="button" onClick={() => void save()} disabled={saving || savedId !== null} className={buttonClass('secondary', 'lg', 'w-full')}>
                  {saving ? <Spinner /> : savedId ? <Check className="size-4 text-accent" aria-hidden /> : <Save className="size-4" aria-hidden />}
                  {saving ? '…' : savedId ? t('tarotResult.savedButton') : t('tarotResult.saveReading')}
                </button>
                {savedId ? (
                  <Link href={links.myReadings} className={buttonClass('ghost', 'lg', 'w-full')}>
                    <BookOpen className="size-4" aria-hidden />
                    {t('tarotResult.myReadings')}
                  </Link>
                ) : null}
              </>
            ) : null}
            <Link href={links.prices} className={buttonClass('ghost', 'lg', 'w-full')}>
              <Crown className="size-4 text-accent" aria-hidden />
              {t('legung.result.discoverPremium')}
            </Link>
          </div>
        </aside>
      </div>

      <Notice notice={notice} onClose={hide} />
    </article>
  )
}

function SummaryCard({ card, label, fallback }: { card: DrawnCard | undefined; label: (p: string) => string; fallback: string }) {
  const { t } = useI18n()
  return (
    <>
      <strong className="font-bold text-ink">
        {card?.text.name}
        {card?.reversed ? ` (${t('legung.result.reversed')})` : ''}
      </strong>{' '}
      ({label(card?.position ?? fallback)})
    </>
  )
}
