'use client'

/**
 * "Erste Karte" free flow (v1 pages/ErsteKarte.tsx + components/freeflow/*):
 * intro → topic → optional birth date → one card turns over by itself → upgrade offer.
 */
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Briefcase, Calendar, Check, Clock, Compass, Heart, Info, Sparkles, Sprout, Star, Users, type LucideIcon } from 'lucide-react'
import { getChineseZodiacByYear } from '@core/data/chineseZodiacSigns'
import { getZodiacSign, type ZodiacElement } from '@core/data/zodiacSigns'
import { getZodiacSignFromDate } from '@core/utils/zodiacCalculator'
import { accountApi } from '@/features/session/client'
import { useI18n } from '@/i18n/client'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { buttonClass } from '@/ui/primitives'
import { loadCardTexts, loadMessageGroup } from './client-utils'
import { FlipCard } from './FlipCard'
import { DECK_SIZE, REVERSED_CHANCE, parseIsoDate, pickVariant, resolveCardVariants, suitOf } from './logic'
import { BirthDateInput } from './BirthDateInput'
import type { TarotCardTranslationResolved } from '@core/data/tarotTranslations'
import { styles } from './motion'
import {
  ArtChoice,
  CHINESE_ELEMENT_TONE,
  Deck,
  Spinner,
  TONE,
  TOPIC_CARDS,
  WESTERN_ELEMENT_TONE,
  alertClass,
  field,
  fieldLabel,
  keywordChip,
  stepHeading,
  type Tone,
} from './ui'

type Step = 'intro' | 'topic' | 'astro' | 'reveal' | 'upgrade'
type FreeFlowTopic = 'love' | 'career' | 'decision' | 'growth' | 'family' | 'spiritual'

const TOPICS: { key: FreeFlowTopic; icon: LucideIcon; tone: Tone }[] = [
  { key: 'love', icon: Heart, tone: 'ember' },
  { key: 'career', icon: Briefcase, tone: 'warning' },
  { key: 'decision', icon: Compass, tone: 'accent' },
  { key: 'growth', icon: Sprout, tone: 'success' },
  { key: 'family', icon: Users, tone: 'accent' },
  { key: 'spiritual', icon: Sparkles, tone: 'accent' },
]

const SUIT_ELEMENT: Record<string, ZodiacElement> = { cups: 'water', wands: 'fire', swords: 'air', pentacles: 'earth' }

interface Drawn {
  id: number
  reversed: boolean
  text: TarotCardTranslationResolved
  /** v1 "cardSeed" (0-11): picks the zodiac impulse variant. */
  seed: number
  chineseSeed: number
}

export function FirstCardFlow({ locale, links }: { locale: Locale; links: { prices: string; home: string } }) {
  const { t } = useI18n()
  const [step, setStep] = useState<Step>('intro')
  const [topic, setTopic] = useState<FreeFlowTopic>('love')
  const [birthDate, setBirthDate] = useState('')
  const [birthTime, setBirthTime] = useState('')
  const [userBirthDate, setUserBirthDate] = useState<string | null>(null)
  const [drawn, setDrawn] = useState<Drawn | null>(null)
  const [extra, setExtra] = useState<Record<string, string | readonly string[]>>({})
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)

  const goTo = (next: Step) => {
    setStep(next)
    requestAnimationFrame(() => document.getElementById('first-card-step')?.focus({ preventScroll: false }))
  }

  const reveal = async (date: string | null) => {
    setUserBirthDate(date)
    setLoading(true)
    setFailed(false)
    const id = Math.floor(Math.random() * DECK_SIZE)
    const reversed = Math.random() < REVERSED_CHANCE
    const seed = Math.floor(Math.random() * 12)
    const chineseSeed = Math.floor(Math.random() * 12)
    try {
      const [[card], messages] = await Promise.all([loadCardTexts(locale, [id]), date ? loadMessageGroup(locale, 'firstCardReveal') : Promise.resolve({})])
      setExtra(messages)
      setDrawn({ id, reversed, text: resolveCardVariants(card.text), seed, chineseSeed })
      goTo('reveal')
      void accountApi.trackReadingSession({ topic, subtopic: null, layout: 'single', cardCount: 1, isPremium: false })
    } catch {
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-[26rem]">
      {step === 'intro' ? (
        <section className={cn(styles.stepIn, 'relative flex flex-col items-center py-6 text-center sm:py-10')}>
          <Deck className="mb-10 w-32 sm:w-36" />
          <h2 id="first-card-step" tabIndex={-1} className={cn(stepHeading, 'mb-5 max-w-xl')}>
            {t('freeFlow.intro.title')}
          </h2>
          <p className="mb-10 max-w-md text-lg leading-relaxed text-ink-muted">{t('freeFlow.intro.text')}</p>
          <button type="button" onClick={() => goTo('topic')} className={buttonClass('primary', 'lg', 'group')}>
            {t('freeFlow.intro.cta')}
            <ArrowRight className="size-5 transition group-hover:translate-x-1" aria-hidden />
          </button>
        </section>
      ) : null}

      {step === 'topic' ? (
        <section className={cn(styles.stepIn, 'relative flex flex-col items-center py-6 sm:py-10')}>
          <h2 id="first-card-step" tabIndex={-1} className={cn(stepHeading, 'mb-10 text-center')}>
            {t('freeFlow.topic.title')}
          </h2>
          <div className="grid w-full max-w-3xl grid-cols-2 gap-2.5 sm:gap-3 md:grid-cols-3">
            {TOPICS.map(({ key, icon: Icon }, i) => (
              <ArtChoice
                key={key}
                cardId={TOPIC_CARDS[key]}
                label={t(`freeFlow.topic.${key}`)}
                icon={<Icon />}
                selected={false}
                onClick={() => {
                  setTopic(key)
                  goTo('astro')
                }}
                className={styles.scaleIn}
                style={{ animationDelay: `${0.05 * i}s` }}
                sizes="(min-width: 768px) 240px, 46vw"
              />
            ))}
          </div>
        </section>
      ) : null}

      {step === 'astro' ? (
        <section className={cn(styles.stepIn, 'relative flex flex-col items-center py-6 sm:py-10')}>
          <h2 id="first-card-step" tabIndex={-1} className="mb-8 max-w-lg text-center font-serif text-2xl leading-snug text-ink outline-none sm:text-3xl">
            {t('freeFlow.astro.title')}
          </h2>
          <div className="w-full max-w-md space-y-5 rounded-3xl bg-surface-raised p-5 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-7">
            <div className="space-y-2">
              <label htmlFor="ff-birthdate" className={cn(fieldLabel, 'flex items-center gap-2')}>
                <Calendar className="size-4 text-accent" aria-hidden />
                {t('freeFlow.astro.birthdate')}
              </label>
              <BirthDateInput id="ff-birthdate" value={birthDate} onChange={setBirthDate} />
            </div>
            <div className="space-y-2">
              <label htmlFor="ff-birthtime" className={cn(fieldLabel, 'flex items-center gap-2')}>
                <Clock className="size-4 text-accent" aria-hidden />
                {t('freeFlow.astro.birthtime')}
              </label>
              <input id="ff-birthtime" type="time" value={birthTime} onChange={(e) => setBirthTime(e.target.value)} className={field} />
            </div>
            <p className="flex items-start gap-2.5 rounded-2xl bg-surface-sunken p-3.5 text-sm leading-relaxed text-ink-muted">
              <Info className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
              <span>{t('freeFlow.astro.hint')}</span>
            </p>
          </div>
          {failed ? (
            <p role="alert" className={cn(alertClass, 'mt-4')}>
              {t('common.error')}
            </p>
          ) : null}
          <div className="mt-8 flex w-full max-w-md flex-col gap-3 sm:flex-row-reverse">
            <button
              type="button"
              onClick={() => void reveal(birthDate || null)}
              disabled={loading}
              aria-busy={loading}
              className={buttonClass('primary', 'lg', 'flex-1')}
            >
              {loading ? <Spinner /> : <Sparkles className="size-4" aria-hidden />}
              {failed ? t('common.retry') : t('freeFlow.astro.cta')}
            </button>
            <button type="button" onClick={() => void reveal(null)} disabled={loading} className={buttonClass('ghost', 'lg')}>
              {t('freeFlow.astro.skip')}
            </button>
          </div>
        </section>
      ) : null}

      {step === 'reveal' && drawn ? <Reveal drawn={drawn} topic={topic} birthDate={userBirthDate} extra={extra} onNext={() => goTo('upgrade')} /> : null}

      {step === 'upgrade' ? (
        <section className={cn(styles.stepIn, 'relative flex flex-col items-center py-6 sm:py-10')}>
          <h2 id="first-card-step" tabIndex={-1} className={cn(stepHeading, 'mb-8 max-w-xl text-center')}>
            {t('freeFlow.upgrade.title')}
          </h2>
          <div className="relative isolate w-full max-w-md overflow-hidden rounded-3xl bg-ink-950 p-6 text-white ring-1 ring-white/10 sm:p-8">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-20 -top-24 -z-10 size-72 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.55),transparent)] blur-2xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-24 -left-10 -z-10 size-60 rounded-full bg-[radial-gradient(closest-side,hsl(14_100%_68%/0.28),transparent)] blur-2xl"
            />
            <p className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-white ring-1 ring-white/15">
              <Star className="size-3.5 fill-current text-sun-300" aria-hidden />
              {t('freeFlow.upgrade.trialTitle')}
            </p>
            <ul className="mb-7 space-y-3">
              {[1, 2, 3, 4].map((n, i) => (
                <li
                  key={n}
                  className={cn(styles.stepIn, 'flex items-start gap-3 text-[0.95rem] text-white/90')}
                  style={{ animationDelay: `${0.1 * i + 0.2}s` }}
                >
                  <span aria-hidden className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-uv-300 text-ink-950">
                    <Check className="size-3" />
                  </span>
                  {t(`freeFlow.upgrade.trialFeature${n}`)}
                </li>
              ))}
            </ul>
            <p className="mb-6 font-serif text-4xl font-[450] text-white">{t('freeFlow.upgrade.trialPrice')}</p>
            <Link href={`${links.prices}#trial`} className={buttonClass('primary', 'lg', 'w-full')}>
              {t('freeFlow.upgrade.trialCta')}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <p className="mb-2 mt-8 text-sm text-ink-muted">{t('freeFlow.upgrade.done')}</p>
          <Link href={links.home} className={buttonClass('ghost', 'md')}>
            <ArrowLeft className="size-4" aria-hidden />
            {t('freeFlow.upgrade.back')}
          </Link>
        </section>
      ) : null}
    </div>
  )
}

function Reveal({
  drawn,
  topic,
  birthDate,
  extra,
  onNext,
}: {
  drawn: Drawn
  topic: FreeFlowTopic
  birthDate: string | null
  extra: Record<string, string | readonly string[]>
  onNext: () => void
}) {
  const { t } = useI18n()
  const [revealed, setRevealed] = useState(false)

  // Turns over by itself after a short pause, as in v1.
  useEffect(() => {
    const id = window.setTimeout(() => setRevealed(true), 800)
    return () => window.clearTimeout(id)
  }, [])

  const parsed = parseIsoDate(birthDate)
  const zodiacKey = parsed ? getZodiacSignFromDate(new Date(parsed.year, parsed.month - 1, parsed.day)) : null
  const zodiac = zodiacKey ? getZodiacSign(zodiacKey) : null
  const chinese = parsed ? getChineseZodiacByYear(parsed.year) : null
  const suit = suitOf(drawn.id)
  const cardElement = suit === 'major' ? null : SUIT_ELEMENT[suit]
  const synergy = zodiac && cardElement === zodiac.element ? cardElement : null
  const { text } = drawn

  const interpretation =
    topic === 'love'
      ? text.loveContext
      : topic === 'career'
        ? text.careerContext
        : topic === 'spiritual'
          ? text.spiritualContext
          : drawn.reversed
            ? text.reversed
            : text.upright

  return (
    <section className={cn(styles.stepIn, 'relative flex flex-col items-center py-6 sm:py-8')} aria-live="polite">
      <h2 id="first-card-step" tabIndex={-1} className="mb-8 text-center font-serif text-2xl text-ink outline-none sm:text-3xl">
        {t('freeFlow.reveal.title')}
      </h2>
      <div className="relative mb-6 w-52 md:w-60">
        <span aria-hidden className="absolute -inset-12 -z-10 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.35),transparent)] blur-2xl" />
        <FlipCard
          cardId={drawn.id}
          revealed={revealed}
          reversed={drawn.reversed}
          frontAlt={text.name}
          backAlt={t('alt.tarotCardBack')}
          onClick={revealed ? undefined : () => setRevealed(true)}
          ariaLabel={t('dailyCard.clickToReveal')}
          sizes="240px"
        />
      </div>
      {!revealed ? <p className="mt-2 text-sm text-ink-muted motion-safe:animate-pulse">{t('dailyCard.clickToReveal')}</p> : null}
      {revealed ? (
        <div className={cn(styles.stepIn, 'flex w-full max-w-lg flex-col items-center text-center')} style={{ animationDelay: '0.3s' }}>
          <h3 className="text-4xl text-ink">
            {text.name}
            {drawn.reversed ? <span className="ml-2 align-middle font-sans text-base font-semibold text-ink-muted">({t('freeFlow.reversed')})</span> : null}
          </h3>
          <ul className="mb-5 mt-3 flex flex-wrap justify-center gap-1.5">
            {text.keywords.slice(0, 4).map((k) => (
              <li key={k} className={keywordChip}>
                {k}
              </li>
            ))}
          </ul>
          <p className="mb-4 w-full rounded-3xl bg-surface-raised p-5 text-left font-serif text-lg leading-snug text-ink shadow-[var(--shadow-card)] ring-1 ring-line sm:p-6">
            {interpretation}
          </p>
          {synergy && zodiac ? (
            <div className={cn(styles.scaleIn, 'mb-3 w-full rounded-2xl p-4 text-left', TONE[WESTERN_ELEMENT_TONE[synergy]])}>
              <h4 className="mb-1.5 flex items-center gap-2 font-sans text-sm font-bold">
                <Sparkles className="size-4" aria-hidden />
                {t('freeFlow.reveal.elementSynergy.title')}
              </h4>
              <p className="text-sm leading-relaxed">{t(`freeFlow.reveal.elementSynergy.${synergy}`)}</p>
            </div>
          ) : null}
          {zodiac && zodiacKey ? (
            <div className={cn(styles.stepIn, 'mb-3 w-full rounded-2xl bg-surface-sunken p-4 text-left ring-1 ring-line/60')}>
              <h4 className="mb-1.5 flex items-center gap-2.5 font-sans text-sm font-bold text-ink">
                <span aria-hidden className={cn('grid size-8 place-items-center rounded-full text-base', TONE[WESTERN_ELEMENT_TONE[zodiac.element]])}>
                  {zodiac.symbol}
                </span>
                {t('freeFlow.reveal.zodiacImpulse.title')} – {t(`zodiac.${zodiacKey}`)}
              </h4>
              <p className="text-sm leading-relaxed text-ink-muted">{pickVariant(extra[`freeFlow.reveal.zodiacImpulse.${zodiacKey}`], drawn.seed)}</p>
            </div>
          ) : null}
          {chinese ? (
            <div className={cn(styles.stepIn, 'mb-3 w-full rounded-2xl bg-surface-sunken p-4 text-left ring-1 ring-line/60')}>
              <h4 className="mb-1.5 flex flex-wrap items-center gap-2.5 font-sans text-sm font-bold text-ink">
                <span aria-hidden className={cn('grid size-8 place-items-center rounded-full text-base', TONE[CHINESE_ELEMENT_TONE[chinese.element]])}>
                  {chinese.emoji}
                </span>
                {t('freeFlow.reveal.chineseZodiac.title')} – {t(`chineseZodiac.${chinese.key}`)}
                <span className="rounded-full bg-surface-raised px-2 py-0.5 text-xs font-semibold text-ink-muted ring-1 ring-line">
                  ☯ {t(`chineseZodiac.${chinese.yinYang}`)}
                </span>
              </h4>
              <p className="text-sm leading-relaxed text-ink-muted">{pickVariant(extra[`freeFlow.reveal.chineseZodiac.${chinese.key}`], drawn.chineseSeed)}</p>
            </div>
          ) : null}
          <button type="button" onClick={onNext} className={buttonClass('primary', 'lg', 'group mt-5')}>
            {t('freeFlow.reveal.cta')}
            <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden />
          </button>
        </div>
      ) : null}
    </section>
  )
}
