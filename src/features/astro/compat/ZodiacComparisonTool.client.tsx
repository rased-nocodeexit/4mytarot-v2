'use client'

/**
 * v1 pages/ZodiacComparison (interactive part): pick two signs or use the birth-date
 * quiz, then overall score, both signs' profiles, the four detailed scores, the Moon
 * layer (after the quiz) and the premium relationship tip / teaser. Quick-select grid.
 * The pair lives in ?sign1=&sign2= like v1. Below: the 12 × 12 table, whose cells open a pair here.
 */
import Link from 'next/link'
import { useRef, useState } from 'react'
import { ArrowLeftRight, Calendar, ChevronDown, Crown, Gem, Heart, MessageCircle, Shield, Sparkles } from 'lucide-react'
import { getCompatibilityDetail, getDynamicsKey } from '@core/data/zodiacCompatibility'
import { ZODIAC_SIGNS, getRulerSymbol, getZodiacSign, type ZodiacSign } from '@core/data/zodiacSigns'
import { useI18n } from '@/i18n/client'
import { useAccount } from '@/features/session/client'
import { cn } from '@/ui/cn'
import { GLYPH_CLASS, ScoreGauge, textGlyph } from '../lumen'
import { WESTERN_TINTS, scoreTone } from '../zodiac/tints'
import { isWesternKey, tipKeyFor, elementText, type MoonInfo } from './logic'
import { CompatibilityTable } from './CompatibilityTable.client'
import { MoonSignCompatibility } from './MoonSignCompatibility.client'
import { PartnerMatchingQuiz } from './PartnerMatchingQuiz.client'
import { PairJoint, PremiumTeaser, ScoreBar, SignToken, Tabs, inputClass } from './ui.client'
import { useSignQuery } from './useSignQuery.client'

function SignSelect({
  id,
  value,
  onChange,
  label,
  exclude,
}: {
  id: string
  value: string
  onChange: (v: string) => void
  label: string
  exclude?: string
}) {
  const { t } = useI18n()
  const sign = value ? getZodiacSign(value) : null
  const tint = sign ? WESTERN_TINTS[sign.element] : undefined
  return (
    <div className={cn('flex w-full flex-1 items-center gap-3 rounded-3xl p-3 ring-1 transition sm:gap-4 sm:p-5', tint ? tint.panel : 'bg-surface ring-line dark:bg-surface-sunken')}>
      <SignToken symbol={sign?.symbol} tint={tint} size="md" />
      <div className="min-w-0 flex-1">
        <label htmlFor={id} className="block text-xs font-bold uppercase tracking-[0.14em] text-ink-muted">
          {label}
        </label>
        <div className="relative">
          <select
            id={id}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={cn(inputClass, 'h-12 cursor-pointer appearance-none pr-9 font-serif text-base sm:text-lg')}
          >
            <option value="">{t('zodiacComparison.selectSign')}</option>
            {ZODIAC_SIGNS.filter((s) => s.key !== exclude).map((s) => (
              <option key={s.key} value={s.key}>
                {textGlyph(s.symbol)} {t(`zodiac.${s.key}`)}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden className="pointer-events-none absolute right-3.5 top-1/2 mt-1 size-4 -translate-y-1/2 text-ink-muted" />
        </div>
      </div>
    </div>
  )
}

export function ZodiacComparisonTool({ signHrefs, premiumHref }: { signHrefs: Record<string, string>; premiumHref: string }) {
  const { t, raw } = useI18n()
  const account = useAccount()
  const isPremium = account.status === 'authenticated' && account.entitlements.premium

  const [sign1, setSign1] = useState('')
  const [sign2, setSign2] = useState('')
  const [tab, setTab] = useState<'select' | 'quiz'>('select')
  const [moonData, setMoonData] = useState<{ person1: MoonInfo; person2: MoonInfo } | null>(null)
  const resultRef = useRef<HTMLDivElement>(null)

  /** A table cell: show that pair (the quiz's Moon layer belonged to another pair) and go to the result. */
  const openPair = (s1: string, s2: string) => {
    setSign1(s1)
    setSign2(s2)
    setMoonData(null)
    setTab('select')
    requestAnimationFrame(() => {
      const el = resultRef.current
      if (!el) return
      el.focus({ preventScroll: true })
      el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
    })
  }

  useSignQuery(
    sign1,
    sign2,
    (s1, s2) => {
      setSign1(s1)
      setSign2(s2)
    },
    isWesternKey,
  )

  const zodiac1 = sign1 ? getZodiacSign(sign1) : null
  const zodiac2 = sign2 ? getZodiacSign(sign2) : null
  const compat = sign1 && sign2 ? getCompatibilityDetail(sign1, sign2) : null
  const tipKey = sign1 && sign2 ? tipKeyFor(sign1, sign2) : ''
  const hasTip = !!tipKey && raw(tipKey) !== undefined

  const signLink = (key: string, sign: ZodiacSign) => (
    <SignToken href={signHrefs[key]} label={t(`zodiac.${key}`)} symbol={sign.symbol} tint={WESTERN_TINTS[sign.element]} />
  )

  const selectPanel = (
    <div className="rounded-3xl bg-surface-raised p-4 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-6">
      <div className="flex flex-col items-stretch gap-3 md:flex-row md:items-center">
        <SignSelect id="zc-sign1" value={sign1} onChange={setSign1} label={t('zodiacComparison.firstSign')} exclude={sign2} />
        <button
          type="button"
          onClick={() => {
            setSign1(sign2)
            setSign2(sign1)
          }}
          disabled={!sign1 || !sign2}
          aria-label={`${t('zodiacComparison.firstSign')} ⇄ ${t('zodiacComparison.secondSign')}`}
          className="grid size-11 shrink-0 place-items-center self-center rounded-full bg-surface-raised text-ink shadow-[var(--shadow-card)] ring-1 ring-line transition hover:ring-accent/40 disabled:opacity-40"
        >
          <ArrowLeftRight className="size-5 rotate-90 md:rotate-0" aria-hidden />
        </button>
        <SignSelect id="zc-sign2" value={sign2} onChange={setSign2} label={t('zodiacComparison.secondSign')} exclude={sign1} />
      </div>
    </div>
  )

  return (
    <div>
      <Tabs
        className="mb-12"
        label={t('zodiacComparison.title')}
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'select', label: t('zodiacComparison.tabs.selectSigns'), icon: ArrowLeftRight, panel: selectPanel },
          {
            value: 'quiz',
            label: t('zodiacComparison.tabs.birthDateQuiz'),
            icon: Calendar,
            panel: (
              <PartnerMatchingQuiz
                onMatch={(s1, s2, moon) => {
                  setSign1(s1)
                  setSign2(s2)
                  setMoonData(moon)
                  setTab('select')
                }}
              />
            ),
          },
        ]}
      />

      <div ref={resultRef} tabIndex={-1} aria-live="polite" className="scroll-mt-28 outline-none">
        {compat && zodiac1 && zodiac2 ? (
          <div key={`${sign1}-${sign2}`} className="animate-fade-up space-y-5">
            <div className={cn('relative isolate overflow-hidden rounded-3xl p-6 ring-1 ring-line sm:p-10', scoreTone(compat.scores.overall).soft)}>
              <div aria-hidden className="lumen-aurora pointer-events-none absolute inset-0 -z-10 opacity-60 blur-2xl" />
              <div className="flex flex-col items-center gap-8 md:flex-row md:justify-between">
                <div className="flex items-center gap-3 sm:gap-5">
                  {signLink(sign1, zodiac1)}
                  <PairJoint icon={Heart} />
                  {signLink(sign2, zodiac2)}
                </div>
                <div className="flex flex-col items-center gap-3 text-center md:flex-row md:gap-6 md:text-left">
                  <ScoreGauge score={compat.scores.overall} stroke={scoreTone(compat.scores.overall).stroke} textTone={scoreTone(compat.scores.overall).text} />
                  <div>
                    <p className="font-serif text-[1.6rem] leading-tight text-ink">{t('zodiacComparison.overallCompatibility')}</p>
                    <p className={cn('mt-1 text-sm font-bold', scoreTone(compat.scores.overall).text)}>{t(getDynamicsKey(compat.dynamics))}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {[
                { sign: zodiac1, key: sign1 },
                { sign: zodiac2, key: sign2 },
              ].map(({ sign, key }) => {
                const tint = WESTERN_TINTS[sign.element]
                return (
                  <div key={key} className="overflow-hidden rounded-3xl bg-surface-raised shadow-[var(--shadow-card)] ring-1 ring-line">
                    <div className={cn('p-5 ring-1', tint.panel)}>
                      <h2 className="flex items-center gap-4 font-serif text-[1.45rem] font-[450] leading-tight tracking-[-0.01em] sm:text-[1.6rem]">
                        <span className={cn('grid size-12 shrink-0 place-items-center rounded-2xl bg-surface-raised/80 text-3xl shadow-[var(--shadow-card)] dark:bg-white/5', GLYPH_CLASS, tint.text)} aria-hidden>
                          {textGlyph(sign.symbol)}
                        </span>
                        <span>
                          <Link href={signHrefs[key]} className="text-ink no-underline hover:text-accent">
                            {t(`zodiac.${key}`)}
                          </Link>
                          <span className="mt-1 flex items-center gap-1.5 font-sans text-sm font-semibold tracking-normal text-ink-muted">
                            <Calendar className="size-3.5" aria-hidden />
                            {sign.dateRange}
                          </span>
                        </span>
                      </h2>
                    </div>
                    <dl className="divide-y divide-line px-5 text-sm">
                      <div className="flex justify-between gap-4 py-3">
                        <dt className="text-ink-muted">{t('zodiacComparison.element')}</dt>
                        <dd className={cn('font-bold', elementText(sign.element))}>{t(`element.${sign.element}`)}</dd>
                      </div>
                      <div className="flex justify-between gap-4 py-3">
                        <dt className="text-ink-muted">{t('zodiacComparison.quality')}</dt>
                        <dd className="font-semibold text-ink">{t(`quality.${sign.quality}`)}</dd>
                      </div>
                      <div className="flex justify-between gap-4 py-3">
                        <dt className="text-ink-muted">{t('zodiacComparison.ruler')}</dt>
                        <dd className="flex items-center gap-1.5 font-semibold text-ink">
                          <span aria-hidden className={cn(GLYPH_CLASS, 'text-accent')}>
                            {textGlyph(getRulerSymbol(sign.ruler))}
                          </span>{' '}
                          {t(`ruler.${sign.ruler}`)}
                        </dd>
                      </div>
                    </dl>
                  </div>
                )
              })}
            </div>

            <section className="rounded-3xl bg-surface-raised p-6 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-8">
              <h2 className="mb-7 flex items-center gap-3 hyphens-auto text-[1.35rem] font-[450] leading-tight tracking-[-0.01em] text-ink sm:text-[1.55rem]">
                <span className="grid size-11 place-items-center rounded-2xl bg-accent-soft text-accent">
                  <Sparkles className="size-5" aria-hidden />
                </span>
                {t('zodiacComparison.detailedAnalysis')}
              </h2>
              <div className="grid gap-x-10 gap-y-6 md:grid-cols-2">
                <ScoreBar label={t('zodiac.compatibility.score.love')} score={compat.scores.love} icon={Heart} />
                <ScoreBar label={t('zodiac.compatibility.score.communication')} score={compat.scores.communication} icon={MessageCircle} delay={100} />
                <ScoreBar label={t('zodiac.compatibility.score.trust')} score={compat.scores.trust} icon={Shield} delay={200} />
                <ScoreBar label={t('zodiac.compatibility.score.values')} score={compat.scores.values} icon={Gem} delay={300} />
              </div>
            </section>

            {moonData ? <MoonSignCompatibility person1={moonData.person1} person2={moonData.person2} isPremium={isPremium} premiumHref={premiumHref} /> : null}

            {hasTip && isPremium ? (
              <section className="rounded-3xl bg-accent-soft p-6 ring-1 ring-accent/20 sm:p-8">
                <h2 className="flex items-center gap-3 hyphens-auto text-[1.35rem] font-[450] leading-tight tracking-[-0.01em] text-ink sm:text-[1.55rem]">
                  <Crown className="size-5 text-accent" aria-hidden />
                  {t('zodiac.compatibility.relationshipTip')}
                </h2>
                <p className="mt-3 font-serif text-xl leading-snug text-ink">{t(tipKey)}</p>
              </section>
            ) : null}

            {hasTip && !isPremium ? (
              <PremiumTeaser
                icon={Crown}
                title={t('zodiacComparison.premium.unlock')}
                description={t('zodiacComparison.premium.description')}
                cta={t('common.unlockPremium')}
                href={premiumHref}
              />
            ) : null}
          </div>
        ) : null}

        {!sign1 || !sign2 ? (
          <div className="rounded-3xl border border-dashed border-line bg-surface-raised/40 px-6 py-14 text-center">
            <div className="mb-5 flex items-center justify-center gap-3" aria-hidden>
              <SignToken symbol="♈" tint={WESTERN_TINTS.fire} size="md" />
              <PairJoint icon={Heart} />
              <SignToken symbol="♎" tint={WESTERN_TINTS.air} size="md" />
            </div>
            <p className="mx-auto max-w-md text-ink-muted">{t('zodiacComparison.emptyState')}</p>
          </div>
        ) : null}
      </div>

      <div className="mt-14">
        <h2 className="mb-6 hyphens-auto text-[1.6rem] font-[450] leading-[1.1] tracking-[-0.015em] text-ink sm:text-[1.95rem]">{t('zodiacComparison.quickSelect')}</h2>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 sm:gap-3 lg:grid-cols-12">
          {ZODIAC_SIGNS.map((s) => {
            const tint = WESTERN_TINTS[s.element]
            const selected = s.key === sign1 || s.key === sign2
            return (
              <button
                key={s.key}
                type="button"
                aria-pressed={selected}
                title={t(`zodiac.${s.key}`)}
                aria-label={t(`zodiac.${s.key}`)}
                onClick={() => {
                  if (!sign1) setSign1(s.key)
                  else if (!sign2 && s.key !== sign1) setSign2(s.key)
                  else if (s.key !== sign2) setSign1(s.key)
                }}
                className={cn(
                  'group relative flex aspect-square min-h-12 flex-col items-center justify-center rounded-2xl ring-1 transition duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card)] motion-reduce:transform-none',
                  tint.panel,
                  selected && 'shadow-[var(--shadow-card)] ring-2 ring-accent',
                )}
              >
                <span className={cn(GLYPH_CLASS, 'text-2xl sm:text-3xl', tint.text)} aria-hidden>
                  {textGlyph(s.symbol)}
                </span>
                {selected ? <span aria-hidden className="absolute right-1.5 top-1.5 size-2 rounded-full bg-accent" /> : null}
              </button>
            )
          })}
        </div>
      </div>

      <CompatibilityTable onSelect={openPair} />
    </div>
  )
}
