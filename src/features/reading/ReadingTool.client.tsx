'use client'

/**
 * The main tarot reading (v1 pages/Legung.tsx): age gate → topic → subtopic → question
 * → optional sun/moon sign → time perspective → layout → shuffle, draw and reveal one
 * card after the other → result. The result view and its texts load only when cards
 * are drawn, so the page itself ships just this flow.
 */
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useCallback, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Calendar,
  Check,
  ChevronRight,
  Compass,
  Crown,
  Eye,
  Heart,
  HelpCircle,
  Layers,
  Lock,
  Moon,
  Sparkles,
  Star,
  Sun,
  TrendingUp,
  User,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { getZodiacSign } from '@core/data/zodiacSigns'
import { accountApi, useAccount } from '@/features/session/client'
import { I18nProvider, useI18n } from '@/i18n/client'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { useLeaveGuard } from '@/ui/dialog'
import { CardArt } from '@/ui/page'
import { buttonClass } from '@/ui/primitives'
import { CardBack } from '@/ui/TarotCardImage'
import { DIAGRAMS } from '@/features/spreads/logic'
import { AgeGateProvider, AgeGateRequired, useAgeGate } from './AgeGate.client'
import { BirthDateInput } from './BirthDateInput'
import { gtm, loadCardTexts, useHydrated, useLazyMessages } from './client-utils'
import { FlipCard } from './FlipCard'
import { ARC_OFFSETS_REM, TREE_CELLS, TREE_ROWS, boardKind, type BoardKind } from './board'
import { LAYOUT_ICON } from './layoutIcons'
import {
  LAYOUTS,
  LAYOUT_ORDER,
  MAX_QUESTION_LENGTH,
  MIN_QUESTION_LENGTH,
  PERSPECTIVES,
  REVERSED_CHANCE,
  TOPICS,
  accessFrom,
  canUseLayout,
  drawCardIds,
  layoutAccessLevel,
  layoutFromSearch,
  randomSeed,
  positionLabelKey,
  resolveCardVariants,
  resolveSigns,
  subtopicKey,
  subtopicNameKey,
  suggestedLayout,
  topicKey,
  topicNameKey,
  type LayoutType,
  type Perspective,
  type TopicId,
} from './logic'
import { interpretationRequest, requestInterpretation } from './interpretationClient'
import { Notice, useNotice } from './Notice'
import type { DrawnCard, ReadingLinks } from './ReadingResult'
import { styles } from './motion'
import { ArtChoice, FaceDownFan, TONE, TOPIC_CARDS, WESTERN_ELEMENT_TONE, alertClass, fieldLabel, overline, stepHeading, type Tone } from './ui'

const ReadingResult = dynamic(() => import('./ReadingResult').then((m) => m.ReadingResult), {
  ssr: false,
  loading: () => <ResultSkeleton />,
})

const TOPIC_STYLE: Record<TopicId, { icon: LucideIcon; tone: Tone }> = {
  love: { icon: Heart, tone: 'ember' },
  career: { icon: Briefcase, tone: 'warning' },
  decision: { icon: Compass, tone: 'accent' },
  personal: { icon: Star, tone: 'accent' },
  family: { icon: Users, tone: 'success' },
  spiritual: { icon: Sparkles, tone: 'accent' },
  general: { icon: HelpCircle, tone: 'neutral' },
}

const PERSPECTIVE_STYLE: Record<Perspective, { icon: LucideIcon; tone: Tone }> = {
  current: { icon: Eye, tone: 'accent' },
  nextWeeks: { icon: Calendar, tone: 'warning' },
  nextStep: { icon: TrendingUp, tone: 'success' },
}

/** The layout step in three groups: free, premium (subscription or single purchase), subscription only. */
const LAYOUT_GROUPS = (['free', 'premium', 'subscription'] as const).map((level) => ({
  level,
  ids: LAYOUT_ORDER.filter((id) => layoutAccessLevel(id) === level),
}))
const GROUP_LABEL = { free: 'reading.layout.basicFree', premium: 'reading.layout.premium', subscription: 'reading.layout.subscriptionOnly' } as const

/** The card board of step 7 per layout shape (./board.ts): list and item classes. */
const BOARD_LIST: Record<BoardKind, string> = {
  row: 'flex flex-wrap justify-center gap-x-3 gap-y-8 sm:gap-x-6',
  grid4: 'flex flex-wrap justify-center gap-x-3 gap-y-8 sm:gap-x-6',
  arc: 'flex flex-wrap justify-center gap-x-3 gap-y-8 md:flex-nowrap md:items-start',
  houses: 'flex flex-wrap justify-center gap-x-3 gap-y-8 sm:gap-x-6',
  column: 'mx-auto flex max-w-lg flex-col-reverse gap-3',
  tree: 'mx-auto grid max-w-2xl grid-cols-3 gap-x-3 sm:gap-x-6',
}
const BOARD_ITEM: Record<BoardKind, string> = {
  row: 'flex w-[calc((100%-1.5rem)/3)] max-w-[11.5rem] flex-col items-center transition duration-300',
  grid4: 'flex w-[calc((100%-0.75rem)/2)] max-w-[11.5rem] flex-col items-center transition duration-300 sm:w-[calc((100%-4.5rem)/4)]',
  arc: 'flex w-[calc((100%-1.5rem)/3)] max-w-[11.5rem] flex-col items-center transition duration-300 md:mt-[var(--arc)] md:w-[calc((100%-4.5rem)/7)]',
  houses:
    'flex w-[calc((100%-1.5rem)/3)] max-w-[11.5rem] flex-col items-center transition duration-300 md:w-[calc((100%-4.5rem)/4)] lg:w-[calc((100%-7.5rem)/6)]',
  column: 'flex items-center gap-4 rounded-2xl bg-surface-raised/70 p-3 ring-1 ring-line transition duration-300',
  tree: 'flex flex-col items-center pb-4 transition duration-300',
}

/** Inline position of one card: the arc's drop (from md) and the tree's grid cell. */
function boardItemStyle(board: BoardKind, index: number): CSSProperties | undefined {
  if (board === 'arc') return { '--arc': `${ARC_OFFSETS_REM[index] ?? 0}rem` } as CSSProperties
  if (board === 'tree') {
    const [column, row] = TREE_CELLS[index] ?? [2, 1]
    return { gridColumn: column, gridRow: `${row} / span 2` }
  }
  return undefined
}

const STEPS = [1, 2, 3, 4, 5, 6, 7, 8] as const
const SHUFFLE_MS = 2000

export function ReadingTool({ locale, links }: { locale: Locale; links: ReadingLinks }) {
  return (
    <AgeGateProvider autoPrompt>
      <Reading locale={locale} links={links} />
    </AgeGateProvider>
  )
}

function Reading({ locale, links }: { locale: Locale; links: ReadingLinks }) {
  const { t } = useI18n()
  const gate = useAgeGate()
  const hydrated = useHydrated()
  const account = useAccount()
  const access = accessFrom(account.entitlements)
  const user = account.status === 'authenticated' ? account.user : null
  const result = useLazyMessages(locale, 'readingResult')
  const { notice, show, hide } = useNotice()
  const topRef = useRef<HTMLDivElement>(null)
  const trackedRef = useRef(false)
  /** A `?layout=` preselection (links from the spreads library) is offered once, on reaching the layout step. */
  const layoutParamRef = useRef(false)
  /** The topic whose suggested layout was applied; a layout picked by hand is never overridden. */
  const suggestedForRef = useRef<TopicId | null>(null)
  const pickedLayoutRef = useRef(false)

  const [step, setStep] = useState(1)
  const [topic, setTopic] = useState<TopicId | null>(null)
  const [subtopic, setSubtopic] = useState<string | null>(null)
  const [question, setQuestion] = useState('')
  const [birthdate, setBirthdate] = useState('')
  const [useProfileSigns, setUseProfileSigns] = useState(true)
  const [perspective, setPerspective] = useState<Perspective>('current')
  const [layout, setLayout] = useState<LayoutType>('basic')
  const [cards, setCards] = useState<DrawnCard[]>([])
  const [revealedCount, setRevealedCount] = useState(0)
  const [shuffling, setShuffling] = useState(false)
  const [drawError, setDrawError] = useState(false)
  const [seed, setSeed] = useState(0)

  const config = LAYOUTS[layout]
  const allRevealed = cards.length > 0 && revealedCount === config.cardCount
  // Cards on the table (step 7): leaving asks first; the result view (step 8) guards itself.
  useLeaveGuard(step === 7 && cards.length > 0, () => ({ title: t('dialog.leaveReading.title'), description: t('dialog.leaveReading.text'), confirmLabel: t('dialog.leave'), cancelLabel: t('dialog.stay') }))
  const topicLabel = topic ? t(topicKey(topic)) : ''
  const subtopicLabel = topic && subtopic ? t(subtopicKey(topic, subtopic)) : ''
  // Short names for the controls (chips, step 2 heading, subtopic buttons); the long labels above go into the saved reading and the result.
  const topicName = topic ? t(topicNameKey(topic)) : ''
  const subtopicName = topic && subtopic ? t(subtopicNameKey(topic, subtopic)) : ''

  const profileSun = user?.signs.sun ?? null
  const profileMoon = user?.signs.moon ?? null
  const hasProfileSigns = Boolean(profileSun || profileMoon)
  const signs = useMemo(
    () => resolveSigns({ useProfile: useProfileSigns, profileSun, profileMoon, birthdate }),
    [useProfileSigns, profileSun, profileMoon, birthdate],
  )
  // Birth date for the Chinese zodiac and the PDF's East-West page (v1 fallback order).
  const resultBirthDate = (useProfileSigns && hasProfileSigns ? user?.birth.date : birthdate) || birthdate || user?.birth.date || null

  const scrollToTop = useCallback(() => {
    requestAnimationFrame(() => {
      const el = topRef.current
      if (!el) return
      if (document.activeElement instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
        document.activeElement.blur()
      }
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' })
      el.querySelector<HTMLElement>('[data-step-heading]')?.focus({ preventScroll: true })
    })
  }, [])

  const goTo = (next: number) => {
    setStep(next)
    scrollToTop()
  }

  const canProceed =
    (step === 1 && !!topic) || (step === 2 && !!subtopic) || (step === 3 && question.trim().length >= MIN_QUESTION_LENGTH) || step >= 4

  const selectTopic = (id: TopicId) => {
    setTopic(id)
    setSubtopic(null)
    goTo(2)
  }

  const selectSubtopic = (id: string) => {
    setSubtopic(id)
    goTo(3)
  }

  const back = () => {
    if (step === 2) setSubtopic(null)
    goTo(step - 1)
  }

  const next = () => {
    if (step === 6) {
      // Warm up the result view and its texts while the visitor reads the ready screen.
      void import('./ReadingResult')
      void result.load()
    }
    let preselectedNow = false
    if (step === 5 && !layoutParamRef.current && account.status !== 'loading') {
      layoutParamRef.current = true
      const preselected = layoutFromSearch(window.location.search)
      // Same path as a click on that option: a locked layout only shows the upgrade notice.
      if (preselected) {
        preselectedNow = true
        pickedLayoutRef.current = true
        if (preselected !== layout) selectLayout(preselected)
      }
    }
    // The topic's spread (career → Career Spread, personal → Shadow Work …) is preselected when the
    // visitor may use it and has not chosen a layout yet; otherwise the layout step only marks it.
    const suggestion = suggestedLayout(topic)
    if (step === 5 && !preselectedNow && !pickedLayoutRef.current && topic && suggestedForRef.current !== topic && account.status !== 'loading') {
      suggestedForRef.current = topic
      setLayout(suggestion && canUseLayout(suggestion, access) ? suggestion : 'basic')
    }
    goTo(step + 1)
  }

  const pickLayout = (id: LayoutType) => {
    pickedLayoutRef.current = true
    selectLayout(id)
  }

  const selectLayout = (id: LayoutType) => {
    const cfg = LAYOUTS[id]
    if (cfg.isSubscriptionOnly && !access.subscriptionOnly) {
      show({
        title: t('reading.subscriptionRequired'),
        description: t('reading.subscriptionLayoutHint'),
        action: { label: t('reading.upgradeToSubscription'), href: links.prices },
      })
      return
    }
    if (cfg.isPremium && !cfg.isSubscriptionOnly && !access.premiumLayout) {
      show({
        title: t('reading.premiumRequired'),
        description: t('reading.premiumLayoutHint'),
        action: { label: t('reading.upgradeToPremium'), href: links.prices },
      })
      return
    }
    setLayout(id)
  }

  const draw = async () => {
    if (!topic || shuffling) return
    setShuffling(true)
    setDrawError(false)
    setCards([])
    setRevealedCount(0)
    gtm.readingStarted(topic, subtopicLabel || undefined)
    scrollToTop()

    const ids = drawCardIds(config.cardCount)
    const reversed = ids.map(() => Math.random() < REVERSED_CHANCE)
    const nextSeed = randomSeed()
    try {
      const [texts] = await Promise.all([
        loadCardTexts(locale, ids),
        new Promise((resolve) => setTimeout(resolve, SHUFFLE_MS)),
        result.load(),
      ])
      setCards(
        texts.map((card, i) => ({
          id: card.id,
          suit: card.suit,
          baseName: card.baseName,
          position: config.positions[i],
          reversed: reversed[i],
          revealed: false,
          text: resolveCardVariants(card.text),
        })),
      )
      setSeed(nextSeed)
      trackedRef.current = false
    } catch {
      setDrawError(true)
    } finally {
      setShuffling(false)
    }
  }

  const reveal = (index: number) => {
    if (index !== revealedCount || cards[index]?.revealed) return
    const card = cards[index]
    gtm.cardDrawn(card.baseName, index + 1, card.reversed)
    setCards((prev) => prev.map((c, i) => (i === index ? { ...c, revealed: true } : c)))
    const count = revealedCount + 1
    setRevealedCount(count)
    if (count === config.cardCount && topic && !trackedRef.current) {
      trackedRef.current = true
      // Start the personal interpretation now: it is often ready when the result opens.
      void requestInterpretation(interpretationRequest({ locale, topic, subtopic, question, layout: config.id, cards }))
      gtm.readingCompleted(topic, config.cardCount, config.isPremium)
      void accountApi.trackReadingSession({
        topic,
        subtopic: subtopicLabel || null,
        layout: config.id,
        cardCount: config.cardCount,
        isPremium: config.isPremium,
      })
    }
  }

  const startNew = () => {
    trackedRef.current = false
    pickedLayoutRef.current = false
    suggestedForRef.current = null
    setTopic(null)
    setSubtopic(null)
    setLayout('basic')
    setPerspective('current')
    setQuestion('')
    setBirthdate('')
    setUseProfileSigns(true)
    setCards([])
    setRevealedCount(0)
    setShuffling(false)
    setDrawError(false)
    goTo(1)
  }

  // Before the age check is known (SSR, hydration) show the first step's frame only.
  if (hydrated && gate.verified === false) {
    return (
      <div ref={topRef} className="scroll-mt-28">
        <AgeGateRequired className="my-6" />
        <Notice notice={notice} onClose={hide} />
      </div>
    )
  }

  const TopicIcon = topic ? TOPIC_STYLE[topic].icon : null

  return (
    <div ref={topRef} className="scroll-mt-28">
      {step < 8 ? (
        <div className="mx-auto mb-6 flex max-w-3xl flex-col items-center gap-3 sm:mb-12 sm:gap-4">
          <Progress step={step} />
          {step > 1 && topic ? (
            <ul className="flex flex-wrap justify-center gap-2">
              <li className="inline-flex h-8 items-center gap-1.5 rounded-full bg-surface-raised px-3 text-xs font-semibold text-ink ring-1 ring-line">
                {TopicIcon ? <TopicIcon className="size-3.5 text-accent" aria-hidden /> : null}
                {topicName}
              </li>
              {step > 2 && subtopicName ? (
                <li className="inline-flex h-8 items-center rounded-full bg-surface-raised px-3 text-xs font-semibold text-ink ring-1 ring-line">
                  {subtopicName}
                </li>
              ) : null}
              {step > 6 ? (
                <li className="inline-flex h-8 items-center gap-1.5 rounded-full bg-surface-raised px-3 text-xs font-semibold text-ink ring-1 ring-line">
                  <Layers className="size-3.5 text-accent" aria-hidden />
                  {t(`reading.layout.${layout}`)}
                </li>
              ) : null}
            </ul>
          ) : null}
        </div>
      ) : null}

      {step === 1 ? (
        <section className={cn(styles.stepIn, 'mx-auto max-w-4xl')} aria-labelledby="step-title">
          <StepHeader title={t('reading.chooseTheme')} subtitle={t('reading.themeSubtitle')} />
          {/* Seven topics as compact card-art tiles (short names, low height: the whole choice fits on one phone screen); love is the wide lead tile; the grid closes evenly at 2, 3 and 4 columns. */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
            {TOPICS.map(({ id }, i) => {
              const { icon: Icon } = TOPIC_STYLE[id]
              return (
                <ArtChoice
                  key={id}
                  cardId={TOPIC_CARDS[id]}
                  label={t(`topics.${id}`)}
                  icon={<Icon />}
                  selected={topic === id}
                  onClick={() => selectTopic(id)}
                  className={cn(styles.scaleIn, 'min-h-28 sm:min-h-36', id === 'love' && 'col-span-2 [&_img]:object-[50%_22%]', id === 'general' && 'sm:col-span-2 lg:col-span-1')}
                  style={{ animationDelay: `${0.04 * i}s` }}
                  sizes={id === 'love' ? '(min-width: 640px) 440px, 92vw' : undefined}
                />
              )
            })}
          </div>
        </section>
      ) : null}

      {step === 2 && topic ? (
        <section className={cn(styles.stepIn, 'mx-auto max-w-3xl')} aria-labelledby="step-title">
          <StepHeader title={topicName} subtitle={t('reading.chooseSubtopic')}>
            {/* The topic's card as a small accent (it was 80 px wide, ~120 px tall, and pushed the choices down). */}
            <span aria-hidden className={cn(styles.scaleIn, 'relative mx-auto mb-3 block w-11 -rotate-3 sm:mb-4 sm:w-14')}>
              <span className="absolute -inset-6 -z-10 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.3),transparent)] blur-2xl" />
              <CardArt cardId={TOPIC_CARDS[topic]} sizes="56px" eager className="rounded-lg" />
            </span>
          </StepHeader>
          <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-3">
            {TOPICS.find((x) => x.id === topic)!.subtopics.map((id) => {
              const selected = subtopic === id
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => selectSubtopic(id)}
                  aria-pressed={selected}
                  className={cn(
                    'group flex min-h-13 items-center justify-between gap-3 rounded-2xl px-5 py-2.5 text-left font-semibold text-ink ring-1 transition duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card)] motion-reduce:hover:translate-y-0',
                    selected ? 'bg-accent-soft ring-2 ring-accent' : 'bg-surface-raised ring-line hover:ring-accent/40',
                  )}
                >
                  {t(subtopicNameKey(topic, id))}
                  <ChevronRight aria-hidden className="size-4 shrink-0 text-ink-muted transition group-hover:translate-x-0.5 group-hover:text-accent" />
                </button>
              )
            })}
          </div>
        </section>
      ) : null}

      {step === 3 ? (
        <section className={cn(styles.stepIn, 'mx-auto max-w-2xl')} aria-labelledby="step-title">
          <StepHeader title={t('reading.yourQuestion')} subtitle={t('reading.questionSubtitle')} />
          <div className="rounded-3xl bg-surface-raised p-5 shadow-[var(--shadow-card)] ring-1 ring-line transition focus-within:ring-2 focus-within:ring-accent/50 sm:p-7">
            <label
              htmlFor="reading-question"
              className="inline-flex max-w-full items-center gap-2 rounded-full bg-accent-soft px-3 py-1.5 text-xs font-bold text-accent"
            >
              {TopicIcon ? <TopicIcon className="size-3.5 shrink-0" aria-hidden /> : null}
              <span className="truncate">
                {t('reading.theme')}: {topicName} – {subtopicName}
              </span>
            </label>
            <textarea
              id="reading-question"
              value={question}
              maxLength={MAX_QUESTION_LENGTH}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={t('reading.questionPlaceholder')}
              aria-describedby="reading-question-count"
              className="mt-4 min-h-[160px] w-full resize-none bg-transparent font-serif text-[1.5rem] leading-snug text-ink placeholder:text-ink-muted/75 focus:outline-none sm:text-[1.75rem]"
            />
            <div className="mt-4 flex items-center gap-3 border-t border-line pt-4">
              <span aria-hidden className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-sunken">
                <span
                  className="block h-full rounded-full bg-[linear-gradient(90deg,var(--color-uv-500),var(--color-ember-400))] transition-[width] duration-300"
                  style={{ width: `${Math.min(question.trim().length / MIN_QUESTION_LENGTH, 1) * 100}%` }}
                />
              </span>
              <p id="reading-question-count" className="flex items-center gap-1.5 text-xs font-semibold tabular-nums text-ink-muted">
                {question.trim().length >= MIN_QUESTION_LENGTH ? <Check className="size-3.5 text-accent" aria-hidden /> : null}
                {question.length}/{MIN_QUESTION_LENGTH} {t('reading.minChars')}
              </p>
            </div>
          </div>
        </section>
      ) : null}

      {step === 4 ? (
        <section className={cn(styles.stepIn, 'mx-auto max-w-2xl')} aria-labelledby="step-title">
          <StepHeader title={t('reading.personalization')} subtitle={t('reading.personalizationSubtitle')} />

          {hasProfileSigns && user ? (
            <div className="mb-4 rounded-3xl bg-surface-raised p-5 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-7">
              <p className="mb-5 flex items-center gap-3 font-bold text-ink">
                <span aria-hidden className={cn('grid size-10 place-items-center rounded-2xl', TONE.accent)}>
                  <User className="size-5" />
                </span>
                {t('reading.profileSigns')}
              </p>
              <div className="mb-5 grid grid-cols-2 gap-3">
                <ProfileSign kind="sun" sign={profileSun} label={t('astroProfile.sunSign')} />
                <ProfileSign kind="moon" sign={profileMoon} label={t('astroProfile.moonSign')} />
              </div>
              <div role="radiogroup" className="flex gap-1 rounded-full bg-surface-sunken p-1 ring-1 ring-line">
                {[
                  { value: true, label: t('reading.useProfileSigns'), icon: User },
                  { value: false, label: t('reading.useBirthdate'), icon: Calendar },
                ].map((opt) => (
                  <button
                    key={String(opt.value)}
                    type="button"
                    role="radio"
                    aria-checked={useProfileSigns === opt.value}
                    onClick={() => setUseProfileSigns(opt.value)}
                    className={cn(
                      'flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full px-3 py-1.5 text-center text-sm font-semibold leading-tight transition',
                      useProfileSigns === opt.value ? 'bg-surface-raised text-ink shadow-[var(--shadow-card)]' : 'text-ink-muted hover:text-ink',
                    )}
                  >
                    <opt.icon className="size-4 shrink-0" aria-hidden />
                    {opt.label}
                  </button>
                ))}
              </div>
              <p className="mt-4 text-sm">
                <Link href={links.astroProfile} className="font-semibold">
                  {t('reading.editAstroProfile')}
                </Link>
              </p>
            </div>
          ) : null}

          {!hasProfileSigns || !useProfileSigns ? (
            <div className="rounded-3xl bg-surface-raised p-5 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-7">
              <label htmlFor="reading-birthdate" className={cn(fieldLabel, 'mb-3 flex items-center gap-3')}>
                <span aria-hidden className={cn('grid size-10 place-items-center rounded-2xl', TONE.accent)}>
                  <Calendar className="size-5" />
                </span>
                {t('reading.birthdate')}
              </label>
              <BirthDateInput id="reading-birthdate" value={birthdate} onChange={setBirthdate} />
              {signs.sun && !(useProfileSigns && hasProfileSigns) ? (
                <div className={cn(styles.scaleIn, 'mt-4 flex flex-wrap gap-2')}>
                  <span className="inline-flex min-h-10 items-center gap-2 rounded-full bg-accent-soft px-4 text-sm text-ink">
                    <Sun className="size-4 text-accent" aria-hidden />
                    {t('reading.yourSign')} <strong>{t(`zodiac.${signs.sun}`)}</strong>
                  </span>
                  {signs.moon ? (
                    <span className="inline-flex min-h-10 items-center gap-2 rounded-full bg-accent-soft px-4 text-sm text-ink">
                      <Moon className="size-4 text-accent" aria-hidden />
                      {t('reading.yourMoonSign')} <strong>{t(`zodiac.${signs.moon}`)}</strong>
                    </span>
                  ) : null}
                </div>
              ) : null}
              <p className="mt-4 text-sm leading-relaxed text-ink-muted">{t('reading.birthdateNote')}</p>
            </div>
          ) : null}

          {!hasProfileSigns && user && !birthdate ? (
            <div className="mt-4 flex flex-col items-center gap-2 rounded-3xl border border-dashed border-line px-5 py-6 text-center">
              <p className="text-sm text-ink-muted">{t('reading.noProfileSigns')}</p>
              <Link href={links.astroProfile} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold">
                <Star className="size-4" aria-hidden />
                {t('reading.createAstroProfile')}
              </Link>
            </div>
          ) : null}
        </section>
      ) : null}

      {step === 5 ? (
        <section className={cn(styles.stepIn, 'mx-auto max-w-4xl')} aria-labelledby="step-title">
          <StepHeader title={t('reading.perspective')} subtitle={t('reading.perspectiveSubtitle')} />
          <PerspectivePreview perspective={perspective} />
          <div role="radiogroup" aria-labelledby="step-title" className="grid gap-3 md:grid-cols-3">
            {PERSPECTIVES.map((id) => {
              const { icon: Icon, tone } = PERSPECTIVE_STYLE[id]
              const active = perspective === id
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setPerspective(id)}
                  className={cn(
                    'relative flex items-center gap-3 rounded-3xl p-4 text-left ring-1 transition duration-200 sm:gap-4 sm:p-5 md:flex-col md:items-start',
                    active ? 'bg-accent-soft ring-2 ring-accent' : 'bg-surface-raised ring-line hover:-translate-y-0.5 hover:ring-accent/40',
                  )}
                >
                  <CheckDot active={active} className="absolute right-4 top-4" />
                  <span aria-hidden className={cn('grid size-10 shrink-0 place-items-center rounded-2xl sm:size-11', TONE[tone])}>
                    <Icon className="size-5" />
                  </span>
                  <span className="min-w-0 pr-8 md:pr-0">
                    <span className="block font-serif text-xl text-ink">{t(`reading.perspective.${id}`)}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-ink-muted">{t(`reading.perspective.${id}Desc`)}</span>
                  </span>
                </button>
              )
            })}
          </div>
          <p className="mx-auto mt-4 max-w-lg text-center text-sm leading-relaxed text-ink-muted sm:mt-6">{t('reading.perspectiveNote')}</p>
        </section>
      ) : null}

      {step === 6 ? (
        <section className={cn(styles.stepIn, 'mx-auto max-w-5xl')} aria-labelledby="step-title">
          <StepHeader title={t('reading.layoutTitle')} subtitle={t('reading.layoutSubtitle')} />
          {/* Free, premium and subscription spreads in groups; three per row on desktop, a short last row centred. */}
          <div className="grid gap-7 sm:gap-10">
            {LAYOUT_GROUPS.map(({ level, ids }) => (
              <section key={level} aria-labelledby={`layout-group-${level}`}>
                <h3 id={`layout-group-${level}`} className={cn(overline, 'mb-2 text-center')}>
                  {t(GROUP_LABEL[level])}
                </h3>
                <div className="flex flex-wrap justify-center gap-x-4 gap-y-5 pt-3 sm:gap-y-7">
                  {ids.map((id) => (
                    <div key={id} className="flex w-full sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)] [&>button]:w-full">
                      <LayoutOption
                        id={id}
                        selected={layout === id}
                        suggested={suggestedLayout(topic) === id}
                        locked={!canUseLayout(id, access)}
                        onSelect={() => pickLayout(id)}
                      />
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </section>
      ) : null}

      {step === 7 && !shuffling && cards.length === 0 ? (
        <section className={cn(styles.stepIn, 'mx-auto max-w-3xl')} aria-labelledby="step-title">
          <div className="relative isolate grid items-center gap-8 overflow-hidden rounded-3xl bg-surface-sunken p-6 ring-1 ring-line sm:p-10 md:grid-cols-[auto_minmax(0,1fr)] md:gap-12">
            <div aria-hidden className="lumen-dots pointer-events-none absolute inset-0 -z-10 opacity-60" />
            <FaceDownFan count={config.cardCount} className="md:mx-0" />
            <div className="text-center md:text-left">
              <h2 id="step-title" data-step-heading tabIndex={-1} className={stepHeading}>
                {t('reading.ready')}
              </h2>
              <p className="mt-3 leading-relaxed text-ink-muted">
                {layout === 'basic'
                  ? t('reading.readySubtitle')
                  : config.scopedPositions
                    ? t('reading.readySubtitleCount', { count: config.cardCount })
                    : config.cardCount === 10
                      ? t('reading.readySubtitle10')
                      : config.cardCount === 5
                        ? t('reading.readySubtitle5')
                        : t('reading.readySubtitleCount', { count: config.cardCount })}
              </p>
              <div className="relative mt-6 overflow-hidden rounded-2xl bg-surface-raised p-4 pl-5 text-left shadow-[var(--shadow-card)] ring-1 ring-line">
                <span
                  aria-hidden
                  className="absolute inset-y-4 left-0 w-1 rounded-r-full bg-[linear-gradient(180deg,var(--color-uv-500),var(--color-ember-400))]"
                />
                <p className={overline}>{t('reading.yourQuestionLabel')}</p>
                <p className="mt-1.5 break-words font-serif text-lg leading-snug text-ink">„{question}“</p>
              </div>
              <p className="mt-4 inline-flex min-h-9 items-center gap-2 rounded-full bg-surface-raised px-4 text-sm font-semibold text-ink ring-1 ring-line">
                {(() => {
                  const Icon = LAYOUT_ICON[layout]
                  return <Icon className="size-4 text-accent" aria-hidden />
                })()}
                <span>{t(`reading.layout.${layout}`)}</span>
                {/* The ten-card name already says "(10 Karten)". */}
                {layout === 'celticCross10' ? null : (
                  <span className="font-medium text-ink-muted">
                    • {config.cardCount} {t('reading.cardCount')}
                  </span>
                )}
              </p>
              {drawError ? (
                <p role="alert" className={cn(alertClass, 'mt-4')}>
                  <HelpCircle className="size-4 shrink-0" aria-hidden />
                  {t('common.error')}
                </p>
              ) : null}
              <div className="mt-8">
                <button type="button" onClick={() => void draw()} className={buttonClass('primary', 'lg', 'w-full sm:w-auto')}>
                  {drawError ? t('common.retry') : t('reading.drawCards')}
                  <ArrowRight className="size-5" aria-hidden />
                </button>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {step === 7 && shuffling ? (
        <section className={cn(styles.stepIn, 'mx-auto max-w-4xl text-center')} aria-labelledby="step-title" aria-busy="true">
          <StepHeader title={t('reading.shuffling')} subtitle={t('reading.shufflingSubtitle')} />
          <div className="flex justify-center py-8" aria-hidden>
            <div className="relative h-52 w-36">
              <div className="absolute -inset-10 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.3),transparent)] blur-2xl" />
              {[0, 1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className={cn('absolute inset-0', i % 2 === 0 ? styles.shuffleLeft : styles.shuffleRight)}
                  style={{ animationDelay: `${i * 0.1}s`, zIndex: 5 - i }}
                >
                  <CardBack className="h-full" style={{ transform: `translateX(${(i - 2) * 3}px) rotate(${(i - 2) * 2}deg)` }} />
                </div>
              ))}
            </div>
          </div>
          <div className="flex justify-center gap-2" aria-hidden>
            {[0, 1, 2].map((i) => (
              <span key={i} className="size-1.5 rounded-full bg-highlight motion-safe:animate-pulse" style={{ animationDelay: `${i * 0.2}s` }} />
            ))}
          </div>
        </section>
      ) : null}

      {step === 7 && !shuffling && cards.length > 0 ? (
        <section className={cn(styles.stepIn, 'mx-auto max-w-5xl')} aria-labelledby="step-title">
          <header className="mx-auto mb-8 max-w-2xl text-center">
            <h2 id="step-title" data-step-heading tabIndex={-1} className={stepHeading}>
              {t('reading.yourCards')}
            </h2>
            <p className="mt-3 text-lg text-ink-muted" aria-live="polite">
              {allRevealed ? t('reading.allRevealed') : t('reading.clickToRevealSequential')}
            </p>
          </header>
          <div className="relative isolate overflow-hidden rounded-3xl bg-surface-sunken px-3 py-8 ring-1 ring-line sm:px-8 sm:py-10">
            <div aria-hidden className="lumen-dots pointer-events-none absolute inset-0 -z-10 opacity-70" />
            <div
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-72 w-[40rem] max-w-full -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.18),transparent)] blur-2xl"
            />
            {(() => {
              const board = boardKind(layout)
              const horizontal = board === 'column'
              return (
                <ol className={BOARD_LIST[board]} style={board === 'tree' ? { gridTemplateRows: `repeat(${TREE_ROWS}, auto)` } : undefined}>
                  {cards.map((card, index) => {
                    const locked = index > revealedCount && !card.revealed
                    const next = index === revealedCount && !card.revealed
                    const positionLabel = t(positionLabelKey(card.position, layout))
                    const name = `${card.text.name}${card.reversed ? ` (${t('legung.result.reversed')})` : ''}`
                    const label = (
                      <p
                        className={cn(
                          'text-[0.68rem] font-bold uppercase leading-tight tracking-[0.12em] text-ink-muted sm:text-[0.72rem]',
                          horizontal ? 'mb-1' : 'mb-3 min-h-8 text-center',
                        )}
                      >
                        <span className="text-accent">{String(index + 1).padStart(2, '0')}</span> · {positionLabel}
                      </p>
                    )
                    const status = card.revealed ? (
                      <div className={styles.stepIn}>
                        <p className="font-serif text-base leading-tight text-ink sm:text-lg">{card.text.name}</p>
                        {card.reversed ? (
                          <span className={cn('mt-1.5 inline-flex rounded-full px-2 py-0.5 text-[11px] font-bold', TONE.ink)}>{t('legung.result.reversed')}</span>
                        ) : null}
                      </div>
                    ) : locked ? (
                      <p className="text-xs leading-snug text-ink-muted">{t('reading.revealPrevious')}</p>
                    ) : null
                    return (
                      <li
                        key={card.position}
                        className={cn(BOARD_ITEM[board], config.cardCount >= 5 && board === 'row' && 'md:w-[calc((100%-6rem)/5)]', locked && 'pointer-events-none')}
                        style={boardItemStyle(board, index)}
                      >
                        {horizontal ? null : label}
                        <div
                          className={cn(
                            'w-full rounded-2xl transition',
                            board === 'tree' && 'max-w-[8.5rem]',
                            horizontal && 'w-20 shrink-0 sm:w-24',
                            locked && 'opacity-50 saturate-50',
                            next && 'ring-4 ring-accent/25 ring-offset-4 ring-offset-surface-sunken',
                          )}
                        >
                          <FlipCard
                            cardId={card.revealed ? card.id : null}
                            revealed={card.revealed}
                            reversed={card.reversed}
                            frontAlt={name}
                            backAlt={t('legung.cardBack')}
                            onClick={() => reveal(index)}
                            ariaLabel={card.revealed ? name : `${positionLabel} – ${t('reading.clickToReveal')}`}
                            overlay={
                              <>
                                <span className="block font-serif text-xs leading-tight text-white sm:text-sm">{card.text.name}</span>
                                <span className="mt-0.5 hidden text-[10px] text-white/80 sm:block">{card.text.keywords.slice(0, 2).join(' • ')}</span>
                              </>
                            }
                          />
                        </div>
                        {horizontal ? (
                          <div className="min-w-0 flex-1">
                            {label}
                            <div className="min-h-[2.75rem]">{status}</div>
                          </div>
                        ) : (
                          <div className="mt-3 min-h-[3.25rem] w-full text-center">{status}</div>
                        )}
                      </li>
                    )
                  })}
                </ol>
              )
            })()}
          </div>
          {allRevealed ? (
            <div className="mt-8 text-center">
              <button type="button" onClick={() => goTo(8)} className={buttonClass('primary', 'lg', styles.scaleIn)}>
                {t('reading.showInterpretation')}
                <ArrowRight className="size-5" aria-hidden />
              </button>
            </div>
          ) : null}
        </section>
      ) : null}

      {step === 8 && topic ? (
        result.messages ? (
          <I18nProvider locale={locale} messages={result.messages}>
            <ReadingResult
              locale={locale}
              cards={cards}
              question={question}
              topic={topic}
              subtopic={subtopic}
              topicLabel={topicLabel}
              subtopicLabel={subtopicLabel}
              sun={signs.sun}
              moon={signs.moon}
              birthDate={resultBirthDate}
              layout={layout}
              perspective={perspective}
              seed={seed}
              links={links}
              onNewReading={startNew}
            />
          </I18nProvider>
        ) : (
          <ResultSkeleton failed={result.failed} onRetry={() => void result.load()} />
        )
      ) : null}

      {step < 7 ? (
        <nav
          className="sticky bottom-3 z-20 mx-auto mt-10 flex max-w-2xl items-center justify-between gap-2 rounded-full bg-surface-raised/90 p-1.5 shadow-[var(--shadow-float)] ring-1 ring-line backdrop-blur-xl"
          aria-label={t('reading.next')}
        >
          <button type="button" onClick={back} disabled={step === 1} className={buttonClass('ghost', 'md')}>
            <ArrowLeft className="size-4" aria-hidden />
            {t('reading.back')}
          </button>
          <span aria-hidden className="text-xs font-bold tabular-nums text-ink-muted">
            {step}/8
          </span>
          <button type="button" onClick={next} disabled={!canProceed} className={buttonClass('primary', 'md')}>
            {t('reading.next')}
            <ArrowRight className="size-4" aria-hidden />
          </button>
        </nav>
      ) : null}

      <Notice notice={notice} onClose={hide} />
    </div>
  )
}

function StepHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <header className="mx-auto mb-5 max-w-2xl text-center sm:mb-10">
      {children}
      <h2 id="step-title" data-step-heading tabIndex={-1} className={stepHeading}>
        {title}
      </h2>
      {subtitle ? <p className="mx-auto mt-2 max-w-lg text-base leading-relaxed text-ink-muted sm:mt-3 sm:text-lg">{subtitle}</p> : null}
    </header>
  )
}

/** Stepper: eight dots joined by a hairline; done dots are filled, the current one ringed. */
function Progress({ step }: { step: number }) {
  const { t } = useI18n()
  return (
    <ol className="flex w-full max-w-md items-center" aria-label={`${t('common.step')} ${step} ${t('common.of')} 8`}>
      {STEPS.map((s) => (
        <li key={s} aria-current={s === step ? 'step' : undefined} className="flex flex-1 items-center last:flex-none">
          <span
            className={cn(
              'grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold tabular-nums transition duration-300',
              s < step && 'bg-accent text-accent-ink',
              s === step && 'bg-surface-raised text-accent shadow-[var(--shadow-card)] ring-2 ring-accent',
              s > step && 'bg-surface-sunken text-ink-muted ring-1 ring-line',
            )}
          >
            {s < step ? <Check className="size-4" aria-hidden /> : s}
          </span>
          {s < STEPS.length ? (
            <span aria-hidden className="mx-1 h-0.5 flex-1 overflow-hidden rounded-full bg-line">
              <span className={cn('block h-full bg-accent transition-[width] duration-500', s < step ? 'w-full' : 'w-0')} />
            </span>
          ) : null}
        </li>
      ))}
    </ol>
  )
}

function CheckDot({ active, className }: { active: boolean; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'grid size-6 place-items-center rounded-full transition',
        active ? 'bg-accent text-accent-ink' : 'bg-surface-raised ring-1 ring-ink/20',
        className,
      )}
    >
      {active ? <Check className={cn(styles.scaleIn, 'size-3.5')} /> : null}
    </span>
  )
}

function ProfileSign({ kind, sign, label }: { kind: 'sun' | 'moon'; sign: string | null; label: string }) {
  const { t } = useI18n()
  const data = sign ? getZodiacSign(sign) : undefined
  if (!data) return <div />
  const tone = WESTERN_ELEMENT_TONE[data.element]
  const Icon = kind === 'sun' ? Sun : Moon
  return (
    <div className="rounded-2xl bg-surface-sunken p-4 ring-1 ring-line/60">
      <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
        <Icon className="size-3.5 text-accent" aria-hidden />
        {label}
      </p>
      <p className="flex items-center gap-2.5">
        <span aria-hidden className={cn('grid size-9 place-items-center rounded-full text-lg', TONE[tone])}>
          {data.symbol}
        </span>
        <span className="font-serif text-lg text-ink">{t(`zodiac.${data.key}`)}</span>
      </p>
    </div>
  )
}

/** Dark hero tile previewing the chosen time perspective (CSS motion only). */
function PerspectivePreview({ perspective }: { perspective: Perspective }) {
  const { t } = useI18n()
  const { icon: Icon } = PERSPECTIVE_STYLE[perspective]
  return (
    <div className="relative isolate mb-4 overflow-hidden rounded-3xl bg-ink-950 p-5 text-white ring-1 ring-white/10 sm:mb-6 sm:p-8" aria-live="polite">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-64 w-[36rem] max-w-[160%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.5),transparent)] blur-2xl"
      />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        {perspective === 'current'
          ? [32, 48, 64].map((size, i) => (
              <span
                key={size}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/15 motion-safe:animate-ping"
                style={{ width: size * 4, height: size * 4, animationDuration: `${2 + i * 0.5}s`, animationDelay: `${i * 0.5}s` }}
              />
            ))
          : null}
        {perspective === 'nextWeeks' ? (
          <>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <span
                key={i}
                className={cn(styles.float, 'absolute size-2 rounded-full bg-sun-300/60')}
                style={{ left: `${15 + i * 15}%`, top: `${20 + (i % 3) * 25}%`, animationDelay: `${i * 0.5}s` }}
              />
            ))}
            <span className="absolute left-1/4 right-1/4 top-1/2 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
          </>
        ) : null}
        {perspective === 'nextStep' ? (
          <div className="absolute bottom-0 left-6 flex items-end gap-1.5 sm:left-1/4">
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} className={cn(styles.grow, 'w-6 rounded-t-lg bg-white/10')} style={{ height: (i + 1) * 16, animationDelay: `${i * 0.2}s` }} />
            ))}
          </div>
        ) : null}
      </div>
      {/* Phones: a short banner (it was ~245 px tall and pushed the three choices below the fold). */}
      <div key={perspective} className={cn(styles.scaleIn, 'relative flex min-h-24 flex-col items-center justify-center text-center sm:min-h-[180px]')}>
        <span className="mb-2.5 grid size-10 place-items-center rounded-xl bg-white/10 ring-1 ring-white/20 sm:mb-5 sm:size-16 sm:rounded-2xl">
          <Icon className="size-5 sm:size-8" aria-hidden />
        </span>
        <p className="max-w-lg font-serif text-xl leading-snug text-white sm:text-2xl">{t(`reading.perspective.${perspective}Question`)}</p>
        <p className="mt-2 text-sm text-white/70">{t(`reading.perspective.${perspective}Snapshot`)}</p>
      </div>
    </div>
  )
}

/**
 * Mini diagram of a spread: the card slots of the spreads library's diagram (DIAGRAMS), without
 * numbers, scaled into a fixed-height thumbnail.
 */
function SpreadDiagram({ id, selected }: { id: LayoutType; selected: boolean }) {
  const { width, height, card, slots } = DIAGRAMS[id]
  return (
    <span aria-hidden className="relative flex h-20 items-center justify-center overflow-hidden rounded-2xl bg-surface-sunken p-1.5 ring-1 ring-line/60 sm:h-32 sm:p-2.5">
      <span className="lumen-dots absolute inset-0 opacity-60" />
      <span className="relative block h-full max-w-full" style={{ aspectRatio: `${width} / ${height}` }}>
        {slots.map((slot, i) => (
          <span
            key={i}
            className={cn(
              'absolute block aspect-[2/3] -translate-x-1/2 -translate-y-1/2 rounded-[12%] transition duration-300',
              selected ? 'bg-[linear-gradient(160deg,var(--color-uv-400),var(--color-uv-700))] shadow-[var(--shadow-card)]' : 'bg-surface-raised ring-1 ring-ink/15',
              slot.crossing && 'z-10 opacity-90',
            )}
            style={{ left: `${(slot.x / width) * 100}%`, top: `${(slot.y / height) * 100}%`, width: `${(card / width) * 100}%`, rotate: slot.crossing ? '90deg' : undefined }}
          />
        ))}
      </span>
    </span>
  )
}

function LayoutOption({
  id,
  selected,
  suggested,
  locked,
  onSelect,
}: {
  id: LayoutType
  selected: boolean
  suggested: boolean
  locked: boolean
  onSelect: () => void
}) {
  const { t } = useI18n()
  const Icon = LAYOUT_ICON[id]
  const level = layoutAccessLevel(id)
  const badgeTone: Tone = level === 'free' ? 'success' : level === 'subscription' ? 'warning' : 'accent'
  const { cardCount, positions } = LAYOUTS[id]
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        // Phones: the diagram as a thumbnail beside the text (each option was ~300 px tall, the list ~5 screens); from sm up the stacked card.
        'relative grid grid-cols-[4.25rem_minmax(0,1fr)] items-start gap-x-3 rounded-3xl p-3 pt-5 text-left ring-1 transition duration-200 sm:flex sm:flex-col sm:p-4 sm:pt-6',
        selected
          ? 'bg-accent-soft ring-2 ring-accent'
          : 'bg-surface-raised ring-line hover:-translate-y-0.5 hover:shadow-[var(--shadow-card)] hover:ring-accent/40',
      )}
    >
      <span className="absolute -top-3 left-5 flex flex-wrap gap-1.5">
        <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold shadow-[var(--shadow-card)]', TONE[badgeTone])}>
          {locked ? <Lock className="size-3" aria-hidden /> : null}
          {level === 'free' ? t('reading.layout.basicFree') : level === 'subscription' ? t('reading.layout.subscriptionOnly') : t('reading.layout.premium')}
        </span>
        {suggested ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-surface-raised px-2.5 py-1 text-xs font-bold text-ink shadow-[var(--shadow-card)] ring-1 ring-accent/40">
            <Star className="size-3 text-accent" aria-hidden />
            {t('reading.layout.suggested')}
          </span>
        ) : null}
      </span>
      <CheckDot active={selected} className="absolute right-4 top-4 z-10" />
      <SpreadDiagram id={id} selected={selected} />
      <span className="block min-w-0">
        <span className="flex items-center gap-2 pr-7 font-serif text-lg leading-snug text-ink sm:mt-4 sm:pr-0 sm:text-xl">
          <Icon className="size-4 shrink-0 text-accent" aria-hidden />
          {t(`reading.layout.${id}`)}
        </span>
        <span className="mt-1 block text-sm leading-relaxed text-ink-muted sm:mt-1.5">{t(`reading.layout.${id}Desc`)}</span>

        {cardCount <= 4 ? (
          // Position chips from sm up only: on phones the description already names the positions.
          <span className="mt-4 hidden flex-wrap gap-1.5 sm:flex">
            {positions.map((p) => (
              <span key={p} className="rounded-full bg-surface-sunken px-2.5 py-1 text-xs font-semibold text-ink-muted ring-1 ring-line/60">
                {t(positionLabelKey(p, id))}
              </span>
            ))}
          </span>
        ) : null}
        {level === 'premium' ? (
          <span className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-accent sm:mt-4">
            <Sparkles className="size-3.5" aria-hidden />
            {t('reading.layout.premiumHint')}
          </span>
        ) : null}
        {level === 'subscription' ? (
          <span className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-accent">
            <Crown className="size-3.5" aria-hidden />
            {t('reading.layout.subscriptionHint')}
          </span>
        ) : null}
      </span>
    </button>
  )
}

/** Loading skeleton shaped like the result (header, card rows) and its error state. */
function ResultSkeleton({ failed = false, onRetry }: { failed?: boolean; onRetry?: () => void }) {
  const { t } = useI18n()
  if (failed) {
    return (
      <div role="alert" className="mx-auto flex max-w-md flex-col items-center rounded-3xl border border-dashed border-line px-6 py-12 text-center">
        <span aria-hidden className={cn('grid size-11 place-items-center rounded-2xl', TONE.danger)}>
          <HelpCircle className="size-5" />
        </span>
        <p className="mt-4 text-ink-muted">{t('common.error')}</p>
        {onRetry ? (
          <button type="button" onClick={onRetry} className={buttonClass('primary', 'md', 'mt-6')}>
            {t('common.retry')}
          </button>
        ) : null}
      </div>
    )
  }
  const bar = 'rounded-full bg-surface-sunken motion-safe:animate-pulse'
  return (
    <div className="mx-auto max-w-5xl" aria-busy="true">
      <div className="mx-auto mb-10 flex max-w-md flex-col items-center gap-3">
        <span className={cn(bar, 'h-10 w-64')} />
        <span className={cn(bar, 'h-4 w-40')} />
      </div>
      <div className="space-y-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex gap-5 rounded-3xl bg-surface-raised p-5 ring-1 ring-line sm:p-7">
            <span className="aspect-[2/3] w-20 shrink-0 rounded-2xl bg-surface-sunken motion-safe:animate-pulse sm:w-28" />
            <span className="flex flex-1 flex-col gap-3 pt-2">
              <span className={cn(bar, 'h-3 w-24')} />
              <span className={cn(bar, 'h-6 w-48 max-w-full')} />
              <span className={cn(bar, 'h-3 w-full')} />
              <span className={cn(bar, 'h-3 w-5/6')} />
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
