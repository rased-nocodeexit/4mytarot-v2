'use client'

/**
 * Demo reading (v1 components/home/DemoReadingModal.tsx): a sample astro profile with the
 * birth-time toggle, three cards to reveal (Fool, Lovers, Sun), then a summary with the
 * premium teasers and a sign-up CTA. Purely illustrative, nothing is saved.
 * Lumen modal recipe (docs/DESIGN.md): ink overlay, raised rounded panel, segmented
 * control, card backs from the design system.
 */
import Link from 'next/link'
import { useEffect, useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { ArrowRight, Briefcase, Check, ChevronRight, Clock, Crown, Heart, HelpCircle, Lock, Moon, Sparkles, Sun, X } from 'lucide-react'
import { iconButtonClass, overlayClass, Pill } from '@/features/marketing/ui'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { buttonClass } from '@/ui/primitives'
import { CardBack, TarotCardImage } from '@/ui/TarotCardImage'

type Step = 'intro' | 'cards' | 'result'

const STEPS: Step[] = ['intro', 'cards', 'result']
const exact = 'bg-[hsl(152_60%_94%)] text-[hsl(152_60%_26%)] dark:bg-[hsl(152_60%_45%/0.15)] dark:text-[hsl(152_60%_72%)]'

export function DemoReadingModal({ open, onOpenChange, loginHref }: { open: boolean; onOpenChange: (open: boolean) => void; loginHref: string }) {
  const { t } = useI18n()
  const [step, setStep] = useState<Step>('intro')
  const [revealed, setRevealed] = useState<number[]>([])
  const [withBirthTime, setWithBirthTime] = useState(true)

  const cards = [
    { id: 0, name: t('demo.cards.fool'), position: t('demo.positions.past') },
    { id: 6, name: t('demo.cards.lovers'), position: t('demo.positions.present') },
    { id: 19, name: t('demo.cards.sun'), position: t('demo.positions.future') },
  ]

  // All three revealed → the result after a short pause (v1: 800 ms).
  useEffect(() => {
    if (step !== 'cards' || revealed.length < 3) return
    const timer = setTimeout(() => setStep('result'), 800)
    return () => clearTimeout(timer)
  }, [revealed, step])

  const reset = () => {
    setStep('intro')
    setRevealed([])
    setWithBirthTime(true)
  }

  const segment = (on: boolean) =>
    cn(
      'flex h-10 flex-1 items-center justify-center gap-2 rounded-full px-3 text-sm font-semibold transition',
      on ? 'bg-surface-raised text-ink shadow-[var(--shadow-card)]' : 'text-ink-muted hover:text-ink',
    )

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) reset()
        onOpenChange(next)
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className={cn(overlayClass, 'z-[90] motion-safe:animate-[home-fade_0.2s_ease-out]')} />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed left-1/2 top-1/2 z-[91] max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-3xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl bg-surface-raised p-5 shadow-[var(--shadow-float)] ring-1 ring-line motion-safe:animate-[home-fade_0.25s_ease-out] sm:p-8"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="flex items-center gap-3 font-serif text-2xl text-ink sm:text-3xl">
                <span aria-hidden className="grid size-10 place-items-center rounded-2xl bg-accent-soft text-accent">
                  <Sparkles className="size-5" />
                </span>
                {t('demo.title')}
              </Dialog.Title>
              {/* Progress: three dots joined by a hairline */}
              <ol aria-hidden className="mt-4 flex items-center gap-2">
                {STEPS.map((s, i) => (
                  <li key={s} className="flex items-center gap-2">
                    <span className={cn('size-2.5 rounded-full transition', STEPS.indexOf(step) >= i ? 'bg-accent' : 'bg-line')} />
                    {i < STEPS.length - 1 ? <span className="h-px w-8 bg-line" /> : null}
                  </li>
                ))}
              </ol>
            </div>
            <Dialog.Close className={iconButtonClass} aria-label={t('common.close')}>
              <X className="size-5" aria-hidden />
            </Dialog.Close>
          </div>

          {step === 'intro' ? (
            <div key="intro" className="space-y-5 pt-6 motion-safe:animate-[home-fade_0.3s_ease-out]">
              <p className="text-ink-muted">{t('demo.intro')}</p>
              <div className="rounded-3xl bg-surface-sunken p-5 ring-1 ring-line">
                <Pill className="mb-4">{t('demo.sampleProfile')}</Pill>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="flex items-center gap-3 rounded-2xl bg-surface-raised p-3 ring-1 ring-line">
                    <span className="grid size-10 place-items-center rounded-xl bg-sun-200/60 text-[hsl(30_80%_30%)] dark:bg-sun-400/15 dark:text-sun-300">
                      <Sun className="size-5" aria-hidden />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-ink-muted">{t('demo.sunSign')}</p>
                      <p className="font-semibold text-ink">{t('demo.leo')}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 rounded-2xl bg-surface-raised p-3 ring-1 ring-line">
                    <span className="grid size-10 place-items-center rounded-xl bg-accent-soft text-accent">
                      <Moon className="size-5" aria-hidden />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-ink-muted">{t('demo.moonSign')}</p>
                      <p className="flex flex-wrap items-center gap-2 font-semibold text-ink">
                        {t('demo.pisces')}
                        <span className={cn('rounded-full px-2 py-0.5 text-xs font-bold', withBirthTime ? exact : 'bg-accent-soft text-accent')}>
                          {withBirthTime ? t('demo.exactBadge') : t('demo.approximateBadge')}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>

                <fieldset className="mt-5">
                  <legend className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
                    <Clock className="size-3.5" aria-hidden />
                    {t('demo.birthTimeSection')}
                  </legend>
                  <div className="flex rounded-full bg-surface-raised p-1 ring-1 ring-line">
                    <button type="button" aria-pressed={withBirthTime} onClick={() => setWithBirthTime(true)} className={segment(withBirthTime)}>
                      <Clock className="size-4" aria-hidden />
                      {t('demo.withBirthTime')}
                    </button>
                    <button type="button" aria-pressed={!withBirthTime} onClick={() => setWithBirthTime(false)} className={segment(!withBirthTime)}>
                      <HelpCircle className="size-4" aria-hidden />
                      {t('demo.withoutBirthTime')}
                    </button>
                  </div>
                  {withBirthTime ? null : <p className="mt-2 text-sm text-ink-muted">{t('demo.birthTimeHint')}</p>}
                </fieldset>
                <p className="mt-4 text-sm text-ink-muted">{t('demo.astroExplanation')}</p>
              </div>

              <div className="grid grid-cols-2 gap-3" aria-hidden>
                <div className="flex items-center gap-3 rounded-2xl bg-ember-200/40 p-4 ring-2 ring-ember-400/60 dark:bg-ember-400/10">
                  <Heart className="size-5 text-ember-600 dark:text-ember-300" />
                  <span className="font-semibold text-ink">{t('demo.topicLove')}</span>
                  <ChevronRight className="ml-auto size-4 text-ember-600 dark:text-ember-300" />
                </div>
                <div className="flex items-center gap-3 rounded-2xl bg-surface-sunken p-4 text-ink-muted ring-1 ring-line">
                  <Briefcase className="size-5" />
                  <span>{t('demo.topicCareer')}</span>
                </div>
              </div>

              <button type="button" className={buttonClass('primary', 'lg', 'w-full')} onClick={() => setStep('cards')}>
                {t('demo.drawCards')}
                <ArrowRight className="size-4" aria-hidden />
              </button>
            </div>
          ) : null}

          {step === 'cards' ? (
            <div key="cards" className="space-y-6 pt-6 motion-safe:animate-[home-fade_0.3s_ease-out]">
              <p className="text-center text-ink-muted">{t('demo.clickToReveal')}</p>
              <ul className="grid grid-cols-3 gap-3 sm:gap-6">
                {cards.map((card, index) => {
                  const shown = revealed.includes(index)
                  return (
                    <li key={card.id} className="text-center">
                      <p className="mb-2 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-ink-muted">{card.position}</p>
                      <button
                        type="button"
                        disabled={shown}
                        onClick={() => setRevealed((r) => (r.includes(index) ? r : [...r, index]))}
                        aria-label={shown ? card.name : `${card.position}: ${t('demo.clickToReveal')}`}
                        className="block w-full rounded-2xl transition duration-200 hover:-translate-y-1 active:translate-y-0 disabled:hover:translate-y-0"
                      >
                        {shown ? (
                          <TarotCardImage cardId={card.id} alt={card.name} sizes="(min-width: 640px) 220px, 30vw" className="motion-safe:animate-[home-flip_0.4s_ease-out]" />
                        ) : (
                          <CardBack />
                        )}
                      </button>
                      <p className={cn('mt-2 min-h-6 font-serif text-lg text-ink transition', shown ? 'opacity-100' : 'opacity-0')}>{shown ? card.name : ''}</p>
                    </li>
                  )
                })}
              </ul>
              {revealed.length < 3 ? <p className="text-center text-sm text-ink-muted">{t('demo.cardsRemaining', { count: 3 - revealed.length })}</p> : null}
            </div>
          ) : null}

          {step === 'result' ? (
            <div key="result" className="space-y-4 pt-6 motion-safe:animate-[home-fade_0.3s_ease-out]">
              <section className="rounded-3xl bg-accent-soft p-5 sm:p-6">
                <h3 className="mb-2 flex items-center gap-2 text-xl text-ink">
                  <Sparkles className="size-5 text-accent" aria-hidden />
                  {t('demo.summary.title')}
                </h3>
                <p className="leading-relaxed text-ink/85">{t('demo.summary.text')}</p>
              </section>
              <section className="rounded-3xl bg-surface-raised p-5 ring-1 ring-line sm:p-6">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <h3 className="flex items-center gap-2 text-xl text-ink">
                    <Sun className="size-5 text-accent" aria-hidden />
                    {t('demo.astroSynergy.title')}
                  </h3>
                  <Pill tone="ink">
                    <Crown className="size-3" aria-hidden />
                    Premium
                  </Pill>
                </div>
                <p className="text-sm leading-relaxed text-ink-muted">{t('demo.astroSynergy.preview')}</p>
              </section>
              {(['timePerspective', 'recommendations'] as const).map((section) => (
                <section key={section} className="flex items-center justify-between gap-3 rounded-3xl bg-surface-sunken p-5 ring-1 ring-dashed ring-line">
                  <div className="flex items-start gap-3">
                    <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-raised text-ink-muted ring-1 ring-line">
                      <Lock className="size-4" />
                    </span>
                    <div>
                      <h4 className="font-serif text-lg font-medium text-ink">{t(`demo.locked.${section}.title`)}</h4>
                      <p className="text-sm text-ink-muted">{t(`demo.locked.${section}.description`)}</p>
                    </div>
                  </div>
                  <Pill tone="ink" className="shrink-0">
                    Premium
                  </Pill>
                </section>
              ))}
              <div className="space-y-4 pt-4 text-center">
                <p className="flex items-center justify-center gap-2 text-sm text-ink-muted">
                  <Check className="size-4 text-accent" aria-hidden />
                  {t('demo.ctaText')}
                </p>
                <div className="flex flex-col justify-center gap-3 sm:flex-row">
                  <Link href={loginHref} className={buttonClass('primary', 'lg')}>
                    {t('demo.ctaSignup')}
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                  <button type="button" className={buttonClass('secondary', 'lg')} onClick={reset}>
                    {t('demo.tryAgain')}
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
