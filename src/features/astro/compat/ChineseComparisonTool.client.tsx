'use client'

/**
 * v1 pages/ChineseZodiacComparison (interactive part): pick two animals or use the
 * birth-year quiz, then overall score (with trine bonus), both animals' element,
 * yin/yang and lucky numbers, four detailed scores and the premium teaser.
 * The pair lives in ?sign1=&sign2= like v1.
 */
import Link from 'next/link'
import { useState } from 'react'
import { ArrowLeftRight, Briefcase, Calendar, ChevronDown, Crown, Heart, MessageCircle, Sparkles, Users } from 'lucide-react'
import { getChineseCompatibilityDetail, getChineseDynamicsKey } from '@core/data/chineseZodiacCompatibility'
import { CHINESE_ZODIAC_SIGNS, getChineseZodiacSign, type ChineseZodiacSign } from '@core/data/chineseZodiacSigns'
import { useI18n } from '@/i18n/client'
import { useAccount } from '@/features/session/client'
import { cn } from '@/ui/cn'
import { ScoreGauge } from '../lumen'
import { CHINESE_TINTS, scoreTone } from '../zodiac/tints'
import { chineseElementText, isChineseKey } from './logic'
import { ChinesePartnerQuiz } from './ChinesePartnerQuiz.client'
import { PairJoint, PremiumTeaser, ScoreBar, SignToken, Tabs, inputClass } from './ui.client'
import { useSignQuery } from './useSignQuery.client'

function AnimalSelect({ id, value, onChange, label, exclude }: { id: string; value: string; onChange: (v: string) => void; label: string; exclude?: string }) {
  const { t } = useI18n()
  const sign = value ? getChineseZodiacSign(value) : null
  const tint = sign ? CHINESE_TINTS[sign.element] : undefined
  return (
    <div className={cn('flex w-full flex-1 items-center gap-3 rounded-3xl p-3 ring-1 transition sm:gap-4 sm:p-5', tint ? tint.panel : 'bg-surface ring-line dark:bg-surface-sunken')}>
      <SignToken symbol={sign?.emoji} emoji tint={tint} size="md" />
      <div className="min-w-0 flex-1">
        <label htmlFor={id} className="block text-xs font-bold uppercase tracking-[0.14em] text-ink-muted">
          {label}
        </label>
        <div className="relative">
          <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={cn(inputClass, 'h-12 cursor-pointer appearance-none pr-9 font-serif text-base sm:text-lg')}>
            <option value="">{t('chineseComparison.selectSign')}</option>
            {CHINESE_ZODIAC_SIGNS.filter((s) => s.key !== exclude).map((s) => (
              <option key={s.key} value={s.key}>
                {s.emoji} {t(`chineseZodiac.${s.key}`)}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden className="pointer-events-none absolute right-3.5 top-1/2 mt-1 size-4 -translate-y-1/2 text-ink-muted" />
        </div>
      </div>
    </div>
  )
}

export function ChineseComparisonTool({ signHrefs, pricesHref }: { signHrefs: Record<string, string>; pricesHref: string }) {
  const { t } = useI18n()
  const account = useAccount()
  const isPremium = account.status === 'authenticated' && account.entitlements.premium

  const [sign1, setSign1] = useState('')
  const [sign2, setSign2] = useState('')
  const [tab, setTab] = useState<'select' | 'quiz'>('select')

  useSignQuery(
    sign1,
    sign2,
    (s1, s2) => {
      setSign1(s1)
      setSign2(s2)
    },
    isChineseKey,
  )

  const z1 = sign1 ? getChineseZodiacSign(sign1) : null
  const z2 = sign2 ? getChineseZodiacSign(sign2) : null
  const compat = sign1 && sign2 ? getChineseCompatibilityDetail(sign1, sign2) : null

  const animalLink = (key: string, sign: ChineseZodiacSign) => (
    <SignToken href={signHrefs[key]} label={t(`chineseZodiac.${key}`)} symbol={sign.emoji} emoji tint={CHINESE_TINTS[sign.element]} />
  )

  const selectPanel = (
    <div className="rounded-3xl bg-surface-raised p-4 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-6">
      <div className="flex flex-col items-stretch gap-3 md:flex-row md:items-center">
        <AnimalSelect id="cc-sign1" value={sign1} onChange={setSign1} label={t('chineseComparison.firstSign')} exclude={sign2} />
        <button
          type="button"
          onClick={() => {
            setSign1(sign2)
            setSign2(sign1)
          }}
          disabled={!sign1 || !sign2}
          aria-label={`${t('chineseComparison.firstSign')} ⇄ ${t('chineseComparison.secondSign')}`}
          className="grid size-11 shrink-0 place-items-center self-center rounded-full bg-surface-raised text-ink shadow-[var(--shadow-card)] ring-1 ring-line transition hover:ring-accent/40 disabled:opacity-40"
        >
          <ArrowLeftRight className="size-5 rotate-90 md:rotate-0" aria-hidden />
        </button>
        <AnimalSelect id="cc-sign2" value={sign2} onChange={setSign2} label={t('chineseComparison.secondSign')} exclude={sign1} />
      </div>
    </div>
  )

  return (
    <div>
      <Tabs
        className="mb-12"
        label={t('chineseComparison.title')}
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'select', label: t('chineseComparison.tabs.selectSigns'), icon: ArrowLeftRight, panel: selectPanel },
          {
            value: 'quiz',
            label: t('chineseComparison.tabs.birthYearQuiz'),
            icon: Calendar,
            panel: (
              <ChinesePartnerQuiz
                onMatch={(s1, s2) => {
                  setSign1(s1)
                  setSign2(s2)
                  setTab('select')
                }}
              />
            ),
          },
        ]}
      />

      <div aria-live="polite">
        {compat && z1 && z2 ? (
          <div key={`${sign1}-${sign2}`} className="animate-fade-up space-y-5">
            <div className={cn('relative isolate overflow-hidden rounded-3xl p-6 ring-1 ring-line sm:p-10', scoreTone(compat.scores.overall).soft)}>
              <div aria-hidden className="lumen-aurora pointer-events-none absolute inset-0 -z-10 opacity-60 blur-2xl" />
              <div className="flex flex-col items-center gap-8 md:flex-row md:justify-between">
                <div className="flex items-center gap-3 sm:gap-5">
                  {animalLink(sign1, z1)}
                  <PairJoint icon={Heart} />
                  {animalLink(sign2, z2)}
                </div>
                <div className="flex flex-col items-center gap-3 text-center md:flex-row md:gap-6 md:text-left">
                  <ScoreGauge score={compat.scores.overall} stroke={scoreTone(compat.scores.overall).stroke} textTone={scoreTone(compat.scores.overall).text} />
                  <div>
                    <p className="font-serif text-[1.6rem] leading-tight text-ink">{t('chineseComparison.overallCompatibility')}</p>
                    <p className={cn('mt-1 text-sm font-bold', scoreTone(compat.scores.overall).text)}>{t(getChineseDynamicsKey(compat.dynamics))}</p>
                    {compat.trineGroup ? (
                      <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-surface-raised px-3 py-1 text-xs font-bold text-accent ring-1 ring-accent/20">
                        <Sparkles className="size-3.5" aria-hidden />
                        {t('chineseComparison.trineBonus')}
                      </p>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {[
                { sign: z1, key: sign1 },
                { sign: z2, key: sign2 },
              ].map(({ sign, key }) => {
                const tint = CHINESE_TINTS[sign.element]
                return (
                  <div key={key} className="overflow-hidden rounded-3xl bg-surface-raised shadow-[var(--shadow-card)] ring-1 ring-line">
                    <div className={cn('p-5 ring-1', tint.panel)}>
                      <h2 className="flex items-center gap-4 font-serif text-[1.45rem] font-[450] leading-tight tracking-[-0.01em] sm:text-[1.6rem]">
                        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-surface-raised/80 text-3xl leading-none shadow-[var(--shadow-card)] dark:bg-white/5" aria-hidden>
                          {sign.emoji}
                        </span>
                        <Link href={signHrefs[key]} className="text-ink no-underline hover:text-accent">
                          {t(`chineseZodiac.${key}`)}
                        </Link>
                      </h2>
                    </div>
                    <dl className="divide-y divide-line px-5 text-sm">
                      <div className="flex justify-between gap-4 py-3">
                        <dt className="text-ink-muted">{t('chineseComparison.element')}</dt>
                        <dd className={cn('font-bold', chineseElementText(sign.element))}>{t(`chineseElement.${sign.element}`)}</dd>
                      </div>
                      <div className="flex justify-between gap-4 py-3">
                        <dt className="text-ink-muted">{t('chineseComparison.yinYang')}</dt>
                        <dd className="font-semibold text-ink">☯ {sign.yinYang === 'yin' ? t('chineseZodiac.yin') : t('chineseZodiac.yang')}</dd>
                      </div>
                      <div className="flex justify-between gap-4 py-3">
                        <dt className="text-ink-muted">{t('chineseComparison.luckyNumbers')}</dt>
                        <dd className="font-semibold tabular-nums text-ink">{sign.luckyNumbers.join(', ')}</dd>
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
                {t('chineseComparison.detailedAnalysis')}
              </h2>
              <div className="grid gap-x-10 gap-y-6 md:grid-cols-2">
                <ScoreBar chinese label={t('chineseZodiac.compatibility.score.love')} score={compat.scores.love} icon={Heart} />
                <ScoreBar chinese label={t('chineseZodiac.compatibility.score.friendship')} score={compat.scores.friendship} icon={Users} delay={100} />
                <ScoreBar chinese label={t('chineseZodiac.compatibility.score.business')} score={compat.scores.business} icon={Briefcase} delay={200} />
                <ScoreBar chinese label={t('chineseZodiac.compatibility.score.communication')} score={compat.scores.communication} icon={MessageCircle} delay={300} />
              </div>
            </section>

            {!isPremium ? (
              <PremiumTeaser
                icon={Crown}
                title={t('chineseComparison.premium.unlock')}
                description={t('chineseComparison.premium.description')}
                cta={t('chineseComparison.premium.cta')}
                href={pricesHref}
              />
            ) : null}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-line bg-surface-raised/40 px-6 py-14 text-center">
            <div className="mb-5 flex items-center justify-center gap-3" aria-hidden>
              <SignToken symbol="🐉" emoji tint={CHINESE_TINTS.earth} size="md" />
              <PairJoint icon={Heart} />
              <SignToken symbol="🐰" emoji tint={CHINESE_TINTS.wood} size="md" />
            </div>
            <p className="mx-auto max-w-md text-ink-muted">{t('chineseComparison.emptyState')}</p>
          </div>
        )}
      </div>
    </div>
  )
}
