'use client'

/**
 * v1 components/zodiac/PartnerMatchingQuiz: two people's birth dates (and optional
 * times) → sun and Moon signs, then hands both pairs to the comparison.
 */
import { useState } from 'react'
import { AlertCircle, ChevronRight, Clock, Heart, Moon, RotateCcw, Sparkles, Sun, Users } from 'lucide-react'
import { getZodiacSign } from '@core/data/zodiacSigns'
import type { ZodiacSignKey } from '@core/utils/moonCalculator'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { Button } from '@/ui/primitives'
import { elementText, signsForBirth, type MoonInfo } from './logic'
import { WESTERN_TINTS } from '../zodiac/tints'
import { Field, FlowShell, PairJoint, SignToken, StepLabel, lineInputClass, useTodayIso } from './ui.client'

type Step = 'intro' | 'person1' | 'person2' | 'result'

interface Person {
  name: string
  date: string
  time: string
  sunSign: string | null
  moonSign: ZodiacSignKey | null
  moonIsExact: boolean
  moonIsNearBoundary: boolean
}

const EMPTY: Person = { name: '', date: '', time: '', sunSign: null, moonSign: null, moonIsExact: false, moonIsNearBoundary: false }


export function PartnerMatchingQuiz({ onMatch }: { onMatch: (sign1: string, sign2: string, moon: { person1: MoonInfo; person2: MoonInfo }) => void }) {
  const { t } = useI18n()
  const today = useTodayIso()
  const [step, setStep] = useState<Step>('intro')
  const [p1, setP1] = useState<Person>({ ...EMPTY })
  const [p2, setP2] = useState<Person>({ ...EMPTY })

  const calc = (p: Person): Person => {
    const s = signsForBirth(p.date, p.time)
    return s
      ? { ...p, sunSign: s.sunSign, moonSign: s.moonSign, moonIsExact: s.moonIsExact, moonIsNearBoundary: s.moonIsNearBoundary }
      : p
  }
  const reset = () => {
    setStep('intro')
    setP1({ ...EMPTY })
    setP2({ ...EMPTY })
  }
  const moonInfo = (p: Person): MoonInfo => ({ name: p.name, moonSign: p.moonSign, moonIsExact: p.moonIsExact, moonIsNearBoundary: p.moonIsNearBoundary })

  const sun1 = p1.sunSign ? getZodiacSign(p1.sunSign) : null
  const sun2 = p2.sunSign ? getZodiacSign(p2.sunSign) : null
  const moon1 = p1.moonSign ? getZodiacSign(p1.moonSign) : null
  const moon2 = p2.moonSign ? getZodiacSign(p2.moonSign) : null
  const person1Label = t('zodiacQuiz.person1.title')
  const person2Label = t('zodiacQuiz.person2.title')

  const fields = (n: 1 | 2, p: Person, set: (fn: (prev: Person) => Person) => void) => (
    <div className="space-y-4">
      <Field id={`zq-name${n}`} label={t('zodiacQuiz.nameLabel')}>
        <input
          id={`zq-name${n}`}
          type="text"
          autoComplete="off"
          value={p.name}
          onChange={(e) => set((prev) => ({ ...prev, name: e.target.value }))}
          placeholder={t('zodiacQuiz.namePlaceholder')}
          className={lineInputClass}
        />
      </Field>
      <Field id={`zq-date${n}`} label={t('zodiacQuiz.birthDateLabel')}>
        <input
          id={`zq-date${n}`}
          type="date"
          required
          min="1920-01-01"
          max={today}
          value={p.date}
          onChange={(e) => set((prev) => ({ ...prev, date: e.target.value }))}
          className={lineInputClass}
        />
      </Field>
      <Field
        id={`zq-time${n}`}
        label={
          <>
            <Clock className="size-4" aria-hidden />
            {t('zodiacQuiz.birthTimeLabel')}
            <span className="text-xs font-medium text-ink-muted">({t('zodiacQuiz.optional')})</span>
          </>
        }
        hint={t('zodiacQuiz.birthTimeHint')}
      >
        <input
          id={`zq-time${n}`}
          type="time"
          aria-describedby={`zq-time${n}-hint`}
          value={p.time}
          onChange={(e) => set((prev) => ({ ...prev, time: e.target.value }))}
          className={lineInputClass}
        />
      </Field>
    </div>
  )

  const tintOfSign = (s: { element: string } | null | undefined) => (s ? WESTERN_TINTS[s.element as keyof typeof WESTERN_TINTS] : undefined)

  const signBadges = (p: Person) => (
    <div className="flex flex-wrap justify-center gap-2 text-sm">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[hsl(40_100%_93%)] px-3 py-1 font-semibold text-[hsl(30_80%_28%)] dark:bg-[hsl(40_90%_50%/0.14)] dark:text-sun-200">
        <Sun className="size-3.5" aria-hidden /> {t(`zodiac.${p.sunSign}`)}
      </span>
      {p.moonSign ? (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 font-semibold text-accent">
          <Moon className="size-3.5" aria-hidden /> {t(`zodiac.${p.moonSign}`)}
          {!p.moonIsExact && ' ~'}
        </span>
      ) : null}
    </div>
  )

  const stepIndex = { intro: 0, person1: 1, person2: 2, result: 3 }[step]

  return (
    <FlowShell icon={Users} title={t('zodiacQuiz.title')} subtitle={t('zodiacQuiz.subtitle')} steps={4} step={stepIndex}>
      {step === 'intro' ? (
        <div className="flex flex-col items-center gap-6 py-4 text-center">
          <div className="flex items-center gap-3" aria-hidden>
            <SignToken symbol="♌" tint={WESTERN_TINTS.fire} size="md" />
            <PairJoint icon={Heart} />
            <SignToken symbol="♓" tint={WESTERN_TINTS.water} size="md" />
          </div>
          <p className="max-w-md text-lg leading-relaxed text-ink-muted">{t('zodiacQuiz.intro')}</p>
          <Button size="lg" onClick={() => setStep('person1')}>
            {t('zodiacQuiz.startButton')}
            <ChevronRight className="size-4" aria-hidden />
          </Button>
        </div>
      ) : null}

      {step === 'person1' ? (
        <div className="space-y-6">
          <StepLabel n={1}>{person1Label}</StepLabel>
          {fields(1, p1, setP1)}
          <div className="flex gap-3 pt-2">
            <Button variant="outline" onClick={reset}>
              {t('common.back')}
            </Button>
            <Button
              className="flex-1"
              disabled={!p1.date}
              onClick={() => {
                if (!p1.date) return
                setP1(calc(p1))
                setStep('person2')
              }}
            >
              {t('common.next')}
              <ChevronRight className="size-4" aria-hidden />
            </Button>
          </div>
        </div>
      ) : null}

      {step === 'person2' ? (
        <div className="space-y-6">
          {sun1 ? (
            <div className={cn('flex items-center gap-4 rounded-3xl p-4 ring-1', tintOfSign(sun1)?.panel)}>
              <SignToken symbol={sun1.symbol} tint={tintOfSign(sun1)} size="md" />
              <div className="min-w-0 flex-1">
                <p className="font-serif text-xl text-ink">{p1.name || person1Label}</p>
                <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold text-ink">
                  <span className="flex items-center gap-1.5">
                    <Sun className="size-3.5 text-[hsl(30_85%_35%)] dark:text-sun-300" aria-hidden />
                    {t(`zodiac.${p1.sunSign}`)}
                  </span>
                  {p1.moonSign ? (
                    <span className="flex items-center gap-1.5">
                      <Moon className="size-3.5 text-accent" aria-hidden />
                      {t(`zodiac.${p1.moonSign}`)}
                      {!p1.moonIsExact ? (
                        <span title={t('zodiacQuiz.moonApproximate')} className="inline-flex items-center gap-1 text-[hsl(30_80%_30%)] dark:text-sun-300">
                          <AlertCircle className="size-3.5" aria-hidden />
                          <span className="sr-only">{t('zodiacQuiz.moonApproximate')}</span>
                        </span>
                      ) : null}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}
          <StepLabel n={2}>{person2Label}</StepLabel>
          {fields(2, p2, setP2)}
          <div className="flex gap-3 pt-2">
            <Button variant="outline" onClick={() => setStep('person1')}>
              {t('common.back')}
            </Button>
            <Button
              className="flex-1"
              disabled={!p2.date}
              onClick={() => {
                if (!p2.date) return
                setP2(calc(p2))
                setStep('result')
              }}
            >
              {t('zodiacQuiz.calculateButton')}
              <Sparkles className="size-4" aria-hidden />
            </Button>
          </div>
        </div>
      ) : null}

      {step === 'result' && sun1 && sun2 ? (
        <div className="space-y-6 text-center">
          <div className="rounded-3xl bg-surface-sunken/70 p-5 ring-1 ring-line">
            <div className="mb-4 flex items-center justify-center gap-2">
              <Sun className="size-4 text-[hsl(30_85%_35%)] dark:text-sun-300" aria-hidden />
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-ink-muted">{t('zodiacQuiz.sunSigns')}</span>
            </div>
            <div className="flex items-center justify-center gap-3 sm:gap-5">
              <SignToken symbol={sun1.symbol} tint={tintOfSign(sun1)} />
              <PairJoint icon={Heart} />
              <SignToken symbol={sun2.symbol} tint={tintOfSign(sun2)} />
            </div>
          </div>

          {moon1 || moon2 ? (
            <div className="rounded-3xl bg-surface-sunken/70 p-5 ring-1 ring-line">
              <div className="mb-4 flex items-center justify-center gap-2">
                <Moon className="size-4 text-accent" aria-hidden />
                <span className="text-xs font-bold uppercase tracking-[0.14em] text-ink-muted">{t('zodiacQuiz.moonSigns')}</span>
              </div>
              <div className="flex items-center justify-center gap-3 sm:gap-5">
                <SignToken symbol={moon1?.symbol} tint={tintOfSign(moon1)} size="md" />
                <PairJoint icon={Moon} />
                <SignToken symbol={moon2?.symbol} tint={tintOfSign(moon2)} size="md" />
              </div>
              {p1.moonIsNearBoundary || p2.moonIsNearBoundary ? (
                <p className="mt-4 flex items-center justify-center gap-1.5 text-xs font-semibold text-[hsl(30_80%_30%)] dark:text-sun-300">
                  <AlertCircle className="size-3.5" aria-hidden />
                  {t('zodiacQuiz.moonBoundaryWarning')}
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="space-y-2 pt-2">
            <p className={cn('font-serif text-2xl', elementText(sun1.element))}>{p1.name || person1Label}</p>
            {signBadges(p1)}
            <p className="font-serif text-xl italic text-ink-muted">&amp;</p>
            <p className={cn('font-serif text-2xl', elementText(sun2.element))}>{p2.name || person2Label}</p>
            {signBadges(p2)}
          </div>

          <div className="flex flex-col-reverse justify-center gap-3 pt-2 sm:flex-row">
            <Button variant="outline" onClick={reset}>
              <RotateCcw className="size-4" aria-hidden />
              {t('zodiacQuiz.restartButton')}
            </Button>
            <Button size="lg" onClick={() => p1.sunSign && p2.sunSign && onMatch(p1.sunSign, p2.sunSign, { person1: moonInfo(p1), person2: moonInfo(p2) })}>
              {t('zodiacQuiz.showResultsButton')}
              <ChevronRight className="size-4" aria-hidden />
            </Button>
          </div>
        </div>
      ) : null}
    </FlowShell>
  )
}
