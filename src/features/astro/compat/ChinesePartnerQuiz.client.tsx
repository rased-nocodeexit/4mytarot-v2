'use client'

/** v1 components/zodiac/ChinesePartnerQuiz: two birth years → two animal signs (+ year element). */
import { useState } from 'react'
import { ChevronRight, Heart, RotateCcw, Sparkles, Users } from 'lucide-react'
import { getChineseZodiacSign, type ChineseElement } from '@core/data/chineseZodiacSigns'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { Button } from '@/ui/primitives'
import { chineseElementText, chineseSignForYear } from './logic'
import { CHINESE_TINTS, type Tint } from '../zodiac/tints'
import { Field, FlowShell, PairJoint, SignToken, StepLabel, lineInputClass, useCurrentYear } from './ui.client'

type Step = 'intro' | 'person1' | 'person2' | 'result'
interface Person {
  name: string
  birthYear: string
  sign: string | null
  element: string | null
}
const EMPTY: Person = { name: '', birthYear: '', sign: null, element: null }

export function ChinesePartnerQuiz({ onMatch }: { onMatch: (sign1: string, sign2: string) => void }) {
  const { t } = useI18n()
  const [step, setStep] = useState<Step>('intro')
  const [p1, setP1] = useState<Person>({ ...EMPTY })
  const [p2, setP2] = useState<Person>({ ...EMPTY })
  const currentYear = useCurrentYear()

  const reset = () => {
    setStep('intro')
    setP1({ ...EMPTY })
    setP2({ ...EMPTY })
  }
  const submit = (p: Person, set: (p: Person) => void, next: Step) => {
    if (!p.birthYear) return
    const result = chineseSignForYear(p.birthYear, new Date().getFullYear())
    if (result) {
      set({ ...p, sign: result.sign, element: result.element })
      setStep(next)
    }
  }
  const tooEarly = (year: string) => !year || parseInt(year, 10) < 1900

  const z1 = p1.sign ? getChineseZodiacSign(p1.sign) : null
  const z2 = p2.sign ? getChineseZodiacSign(p2.sign) : null
  const c1 = z1 ? CHINESE_TINTS[z1.element as ChineseElement] : null
  const c2 = z2 ? CHINESE_TINTS[z2.element as ChineseElement] : null
  const person1Label = t('chineseQuiz.person1.title')
  const person2Label = t('chineseQuiz.person2.title')

  const fields = (n: 1 | 2, p: Person, set: (fn: (prev: Person) => Person) => void, withHint: boolean) => (
    <div className="space-y-4">
      <Field id={`cq-name${n}`} label={t('chineseQuiz.nameLabel')}>
        <input
          id={`cq-name${n}`}
          type="text"
          autoComplete="off"
          value={p.name}
          onChange={(e) => set((prev) => ({ ...prev, name: e.target.value }))}
          placeholder={t('chineseQuiz.namePlaceholder')}
          className={lineInputClass}
        />
      </Field>
      <Field id={`cq-year${n}`} label={t('chineseQuiz.birthYearLabel')} hint={withHint ? t('chineseQuiz.birthYearHint') : undefined}>
        <input
          id={`cq-year${n}`}
          type="number"
          inputMode="numeric"
          min={1900}
          max={currentYear}
          aria-describedby={withHint ? `cq-year${n}-hint` : undefined}
          value={p.birthYear}
          onChange={(e) => set((prev) => ({ ...prev, birthYear: e.target.value }))}
          placeholder={t('chineseQuiz.birthYearPlaceholder')}
          className={lineInputClass}
        />
      </Field>
    </div>
  )

  const personSummary = (p: Person, z: NonNullable<typeof z1>, tint: Tint, fallback: string) => (
    <>
      <p className={cn('font-serif text-2xl', chineseElementText(z.element))}>{p.name || fallback}</p>
      <div className="flex flex-wrap justify-center gap-2 text-sm">
        <span className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold ring-1', tint.panel, chineseElementText(z.element))}>
          {t(`chineseZodiac.${p.sign}`)} <span aria-hidden>{z.emoji}</span>
        </span>
        <span className="rounded-full bg-surface-sunken px-3 py-1 font-semibold text-ink-muted ring-1 ring-line">{t(`chineseElement.${p.element}`)}</span>
      </div>
    </>
  )

  const stepIndex = { intro: 0, person1: 1, person2: 2, result: 3 }[step]

  return (
    <FlowShell icon={Users} title={t('chineseQuiz.title')} subtitle={t('chineseQuiz.subtitle')} steps={4} step={stepIndex}>
      {step === 'intro' ? (
        <div className="flex flex-col items-center gap-6 py-4 text-center">
          <div className="flex items-center gap-3" aria-hidden>
            <SignToken symbol="🐉" emoji tint={CHINESE_TINTS.earth} size="md" />
            <PairJoint icon={Heart} />
            <SignToken symbol="🐰" emoji tint={CHINESE_TINTS.wood} size="md" />
          </div>
          <p className="max-w-md text-lg leading-relaxed text-ink-muted">{t('chineseQuiz.intro')}</p>
          <Button size="lg" onClick={() => setStep('person1')}>
            {t('chineseQuiz.startButton')}
            <ChevronRight className="size-4" aria-hidden />
          </Button>
        </div>
      ) : null}

      {step === 'person1' ? (
        <div className="space-y-6">
          <StepLabel n={1}>{person1Label}</StepLabel>
          {fields(1, p1, setP1, true)}
          <div className="flex gap-3 pt-2">
            <Button variant="outline" onClick={reset}>
              {t('common.back')}
            </Button>
            <Button className="flex-1" disabled={tooEarly(p1.birthYear)} onClick={() => submit(p1, setP1, 'person2')}>
              {t('common.next')}
              <ChevronRight className="size-4" aria-hidden />
            </Button>
          </div>
        </div>
      ) : null}

      {step === 'person2' ? (
        <div className="space-y-6">
          {z1 && c1 ? (
            <div className={cn('flex items-center gap-4 rounded-3xl p-4 ring-1', c1.panel)}>
              <SignToken symbol={z1.emoji} emoji tint={c1} size="md" />
              <div className="min-w-0 flex-1">
                <p className="font-serif text-xl text-ink">{p1.name || person1Label}</p>
                <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold">
                  <span className={chineseElementText(z1.element)}>
                    {t(`chineseZodiac.${p1.sign}`)} ({p1.birthYear})
                  </span>
                  <span className="text-ink-muted">{t(`chineseElement.${p1.element}`)}</span>
                </div>
              </div>
            </div>
          ) : null}
          <StepLabel n={2}>{person2Label}</StepLabel>
          {fields(2, p2, setP2, false)}
          <div className="flex gap-3 pt-2">
            <Button variant="outline" onClick={() => setStep('person1')}>
              {t('common.back')}
            </Button>
            <Button className="flex-1" disabled={tooEarly(p2.birthYear)} onClick={() => submit(p2, setP2, 'result')}>
              {t('chineseQuiz.calculateButton')}
              <Sparkles className="size-4" aria-hidden />
            </Button>
          </div>
        </div>
      ) : null}

      {step === 'result' && z1 && z2 && c1 && c2 ? (
        <div className="space-y-6 text-center">
          <div className="flex items-center justify-center gap-3 rounded-3xl bg-surface-sunken/70 p-6 ring-1 ring-line sm:gap-5">
            <SignToken symbol={z1.emoji} emoji tint={c1} />
            <PairJoint icon={Heart} />
            <SignToken symbol={z2.emoji} emoji tint={c2} />
          </div>
          <div className="space-y-2 pt-2">
            {personSummary(p1, z1, c1, person1Label)}
            <p className="font-serif text-xl italic text-ink-muted">&amp;</p>
            {personSummary(p2, z2, c2, person2Label)}
          </div>
          <div className="flex flex-col-reverse justify-center gap-3 pt-2 sm:flex-row">
            <Button variant="outline" onClick={reset}>
              <RotateCcw className="size-4" aria-hidden />
              {t('chineseQuiz.restartButton')}
            </Button>
            <Button size="lg" onClick={() => p1.sign && p2.sign && onMatch(p1.sign, p2.sign)}>
              {t('chineseQuiz.showResultsButton')}
              <ChevronRight className="size-4" aria-hidden />
            </Button>
          </div>
        </div>
      ) : null}
    </FlowShell>
  )
}
