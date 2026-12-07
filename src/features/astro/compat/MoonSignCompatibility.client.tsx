'use client'

/**
 * v1 components/zodiac/MoonSignCompatibility: the emotional (Moon sign) layer of the
 * comparison, shown after the birth-date quiz. Score and dynamics for everyone; the
 * detailed scores, element influence and emotional insight for premium members.
 */
import { useId, useState } from 'react'
import { AlertCircle, ChevronDown, ChevronUp, Eye, Heart, Lock, Moon, Sparkles, Waves } from 'lucide-react'
import { getZodiacSign } from '@core/data/zodiacSigns'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { Notice, ScoreGauge } from '../lumen'
import { WESTERN_TINTS, scoreTone } from '../zodiac/tints'
import { elementText, getMoonCompatibilityDetail, getMoonDynamicsKey, type MoonInfo } from './logic'
import { PremiumTeaser, ScoreBar, SignToken } from './ui.client'

export function MoonSignCompatibility({
  person1,
  person2,
  isPremium,
  premiumHref,
}: {
  person1: MoonInfo
  person2: MoonInfo
  isPremium: boolean
  premiumHref: string
}) {
  const { t } = useI18n()
  const [expanded, setExpanded] = useState(false)
  const panelId = useId()

  const header = (
    <h2 className="flex items-center gap-3 hyphens-auto text-[1.35rem] font-[450] leading-tight tracking-[-0.01em] text-ink sm:text-[1.55rem]">
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent">
        <Moon className="size-5" aria-hidden />
      </span>
      {t('moonCompatibility.title')}
    </h2>
  )
  const shell = 'relative isolate overflow-hidden rounded-3xl bg-surface-raised shadow-[var(--shadow-card)] ring-1 ring-line'
  const glow = (
    <>
      <div aria-hidden className="lumen-aurora pointer-events-none absolute inset-x-0 -top-24 -z-10 h-72 opacity-60 blur-2xl" />
    </>
  )

  if (!person1.moonSign || !person2.moonSign) {
    return (
      <section className={cn(shell, 'p-6 sm:p-8')}>
        {glow}
        {header}
        <div className="mt-6 rounded-3xl bg-surface/60 px-6 py-8 text-center border border-dashed border-line">
          <Moon className="mx-auto mb-3 size-10 text-ink-muted/50" aria-hidden />
          <p className="text-ink-muted">{t('moonCompatibility.needBothMoons')}</p>
          <p className="mt-2 text-xs text-ink-muted">{t('moonCompatibility.birthTimeHint')}</p>
        </div>
      </section>
    )
  }

  const moon1 = getZodiacSign(person1.moonSign)
  const moon2 = getZodiacSign(person2.moonSign)
  const compat = getMoonCompatibilityDetail(person1.moonSign, person2.moonSign)
  if (!moon1 || !moon2 || !compat) return null
  const hasApproximation = !person1.moonIsExact || !person2.moonIsExact
  const hasBoundary = person1.moonIsNearBoundary || person2.moonIsNearBoundary
  const tone = scoreTone(compat.scores.overall)

  const moonCard = (p: MoonInfo, sign: NonNullable<typeof moon1>, fallback: string) => (
    <div className="flex min-w-0 flex-col items-center gap-2 text-center">
      <SignToken symbol={sign.symbol} tint={WESTERN_TINTS[sign.element]} />
      <span className="max-w-[7rem] truncate text-xs font-semibold text-ink-muted">{p.name || fallback}</span>
      <span className="font-serif text-lg text-ink">{t(`zodiac.${p.moonSign}`)}</span>
      {!p.moonIsExact ? (
        <span className="flex items-center gap-1 text-xs font-bold text-[hsl(30_80%_30%)] dark:text-sun-300">
          <AlertCircle className="size-3" aria-hidden /> ~
        </span>
      ) : null}
    </div>
  )

  return (
    <section className={shell}>
      {glow}
      <div className="p-6 sm:p-8">
        <div className="flex items-center justify-between gap-3">
          {header}
          {isPremium ? (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
              aria-controls={panelId}
              aria-label={t('moonCompatibility.detailedScores')}
              className="grid size-11 shrink-0 place-items-center rounded-full bg-surface-raised text-ink ring-1 ring-line transition hover:ring-accent/40"
            >
              {expanded ? <ChevronUp className="size-4" aria-hidden /> : <ChevronDown className="size-4" aria-hidden />}
            </button>
          ) : null}
        </div>
        <p className="mt-3 text-sm text-ink-muted">{t('moonCompatibility.subtitle')}</p>

        <div className="mt-8 grid items-center gap-6 md:grid-cols-[1fr_auto]">
          <div className="flex items-start justify-center gap-4 sm:gap-6">
            {moonCard(person1, moon1, t('zodiacQuiz.person1.title'))}
            <span aria-hidden className="mt-7 grid size-11 shrink-0 place-items-center rounded-full bg-surface-raised text-highlight ring-1 ring-line">
              <Heart className="size-5" />
            </span>
            {moonCard(person2, moon2, t('zodiacQuiz.person2.title'))}
          </div>
          <div className="mx-auto flex flex-col items-center rounded-3xl bg-surface-raised px-8 py-5 text-center text-ink shadow-[var(--shadow-float)] ring-1 ring-line">
            <ScoreGauge score={compat.scores.overall} stroke={tone.stroke} textTone={tone.text} size="md" />
            <p className="mt-2 text-sm font-semibold text-ink-muted">{t('moonCompatibility.overallScore')}</p>
            <p className={cn('mt-0.5 text-xs font-bold', tone.text)}>{t(getMoonDynamicsKey(compat.dynamics))}</p>
          </div>
        </div>
      </div>

      <div className="space-y-5 border-t border-line p-6 sm:p-8">
        {hasApproximation || hasBoundary ? (
          <Notice tone="warning" icon={<AlertCircle aria-hidden />}>
            {hasBoundary ? t('moonCompatibility.boundaryWarning') : t('moonCompatibility.approximateWarning')}
          </Notice>
        ) : null}

        {isPremium ? (
          <div id={panelId} hidden={!expanded} className="space-y-5">
            <div className="space-y-4">
              <h3 className="flex items-center gap-2 font-sans text-sm font-bold uppercase tracking-[0.14em] text-ink-muted">
                <Sparkles className="size-4 text-accent" aria-hidden />
                {t('moonCompatibility.detailedScores')}
              </h3>
              <ScoreBar size="sm" label={t('moonCompatibility.score.emotional')} score={compat.scores.emotional} icon={Heart} />
              <ScoreBar size="sm" label={t('moonCompatibility.score.intuition')} score={compat.scores.intuition} icon={Eye} delay={100} />
              <ScoreBar size="sm" label={t('moonCompatibility.score.comfort')} score={compat.scores.comfort} icon={Waves} delay={200} />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[moon1, moon2].map((m, i) => {
                const tint = WESTERN_TINTS[m.element]
                return (
                  <div key={i} className={cn('rounded-2xl p-4 ring-1', tint.panel)}>
                    <p className={cn('mb-1 text-xs font-bold uppercase tracking-[0.12em]', elementText(m.element))}>{t(`element.${m.element}`)}</p>
                    <p className="text-sm leading-relaxed text-ink">{t(`moonCompatibility.elementInfluence.${m.element}`)}</p>
                  </div>
                )
              })}
            </div>
            <div className="rounded-2xl bg-accent-soft p-5 ring-1 ring-accent/15">
              <p className="mb-2 flex items-center gap-2 text-sm font-bold text-accent">
                <Sparkles className="size-4" aria-hidden />
                {t('moonCompatibility.emotionalInsight')}
              </p>
              <p className="text-sm leading-relaxed text-ink">{t(`moonCompatibility.insight.${compat.dynamics}`)}</p>
            </div>
          </div>
        ) : (
          <PremiumTeaser
            icon={Lock}
            title={t('moonCompatibility.premium.unlock')}
            features={[t('moonCompatibility.premium.feature1'), t('moonCompatibility.premium.feature2'), t('moonCompatibility.premium.feature3')]}
            cta={t('common.unlockPremium')}
            href={premiumHref}
          />
        )}
      </div>
    </section>
  )
}
