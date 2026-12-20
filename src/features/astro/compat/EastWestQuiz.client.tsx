'use client'

/**
 * v1 components/astro/EastWestCompatibilityQuiz: two birth dates (+ optional times) →
 * sun sign, Moon sign and Chinese animal for each person; combined score (40/30/30),
 * tabs Combined / Western / Chinese, premium synthesis or teaser, PDF download for
 * everyone (jsPDF, loaded on click), save for signed-in users, login link otherwise.
 */
import Link from 'next/link'
import { useState, type ReactNode } from 'react'
import { AlertCircle, Calendar, ChevronRight, Clock, Crown, Download, Globe, Heart, Loader2, Moon, RotateCcw, Save, Sparkles, Star, Sun, Zap } from 'lucide-react'
import { getChineseCompatibilityDetail } from '@core/data/chineseZodiacCompatibility'
import { getChineseZodiacSign } from '@core/data/chineseZodiacSigns'
import { getCompatibilityDetail } from '@core/data/zodiacCompatibility'
import { getZodiacSign } from '@core/data/zodiacSigns'
import type { ZodiacSignKey } from '@core/utils/moonCalculator'
import { useAccount } from '@/features/session/client'
import { ShareButton } from '@/features/share/ShareButton.client'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { successDialog, toast } from '@/ui/dialog'
import { Badge, Button, buttonClass } from '@/ui/primitives'
import { saveCompatibilityAnalysis } from './api'
import { ScoreGauge, textGlyph } from '../lumen'
import { WESTERN_TINTS, scoreTone } from '../zodiac/tints'
import { combinedScore, elementText, signsForBirth } from './logic'
import { Field, FlowShell, PairJoint, ScoreBar, SignToken, StepLabel, Tabs, lineInputClass, useTodayIso } from './ui.client'

interface Person {
  name: string
  birthDate: string
  birthTime: string
  sunSign: string | null
  moonSign: ZodiacSignKey | null
  moonIsExact: boolean
  moonIsNearBoundary: boolean
  chineseSign: string | null
}
const EMPTY: Person = { name: '', birthDate: '', birthTime: '', sunSign: null, moonSign: null, moonIsExact: false, moonIsNearBoundary: false, chineseSign: null }
type Step = 'intro' | 'person1' | 'person2' | 'result'
type SaveState = 'idle' | 'saving' | 'saved' | 'error'

export function EastWestQuiz({ premiumHref, loginHref }: { premiumHref: string; loginHref: string }) {
  const { t, locale } = useI18n()
  const account = useAccount()
  const today = useTodayIso()
  // v1: isPremium = hasSubscription; saving needs only a signed-in user.
  const isPremium = account.entitlements.premium
  const canSave = account.status === 'authenticated'

  const [step, setStep] = useState<Step>('intro')
  const [p1, setP1] = useState<Person>({ ...EMPTY })
  const [p2, setP2] = useState<Person>({ ...EMPTY })
  const [tab, setTab] = useState<'combined' | 'western' | 'chinese'>('combined')
  const [save, setSave] = useState<SaveState>('idle')
  /** Id of the saved analysis: the share link is made from it. */
  const [savedId, setSavedId] = useState<string | null>(null)
  const [pdfBusy, setPdfBusy] = useState(false)

  const calc = (p: Person): Person => {
    const s = signsForBirth(p.birthDate, p.birthTime)
    return s
      ? { ...p, sunSign: s.sunSign, moonSign: s.moonSign, moonIsExact: s.moonIsExact, moonIsNearBoundary: s.moonIsNearBoundary, chineseSign: s.chineseSign }
      : p
  }
  const reset = () => {
    setStep('intro')
    setP1({ ...EMPTY })
    setP2({ ...EMPTY })
    setTab('combined')
    setSave('idle')
    setSavedId(null)
    setPdfBusy(false)
  }

  const western = p1.sunSign && p2.sunSign ? getCompatibilityDetail(p1.sunSign, p2.sunSign) : null
  const moon = p1.moonSign && p2.moonSign ? getCompatibilityDetail(p1.moonSign, p2.moonSign) : null
  const chinese = p1.chineseSign && p2.chineseSign ? getChineseCompatibilityDetail(p1.chineseSign, p2.chineseSign) : null
  const combined = combinedScore(western, moon, chinese)

  const sun1 = p1.sunSign ? getZodiacSign(p1.sunSign) : null
  const sun2 = p2.sunSign ? getZodiacSign(p2.sunSign) : null
  const moon1 = p1.moonSign ? getZodiacSign(p1.moonSign) : null
  const moon2 = p2.moonSign ? getZodiacSign(p2.moonSign) : null
  const cn1 = p1.chineseSign ? getChineseZodiacSign(p1.chineseSign) : null
  const cn2 = p2.chineseSign ? getChineseZodiacSign(p2.chineseSign) : null
  const person1Label = t('combinedCompatibility.person1')
  const person2Label = t('combinedCompatibility.person2')

  const downloadPdf = async () => {
    if (!western || !chinese || !p1.sunSign || !p2.sunSign || !p1.chineseSign || !p2.chineseSign) return
    setPdfBusy(true)
    try {
      const [{ generateCompatibilityPdf }, { trackPdfDownloaded }] = await Promise.all([
        import('@core/utils/compatibilityPdfGenerator'),
        import('@core/utils/gtmTracking'),
      ])
      const person = (p: Person) => ({
        name: p.name,
        birthDate: p.birthDate,
        birthTime: p.birthTime || undefined,
        sunSign: p.sunSign!,
        moonSign: p.moonSign,
        moonIsExact: p.moonIsExact,
        chineseSign: p.chineseSign!,
      })
      await generateCompatibilityPdf({
        person1: person(p1),
        person2: person(p2),
        westernCompat: western,
        moonCompat: moon,
        chineseCompat: chinese,
        combinedScore: combined,
        isPremium,
        t: (key) => t(key) || key,
        language: locale,
      })
      trackPdfDownloaded('reading')
      void successDialog({ icon: 'file', title: t('dialog.pdf.title'), description: t('dialog.pdf.text') })
    } catch (error) {
      console.error('Error generating PDF:', error)
      toast(t('common.error'), { tone: 'error' })
    } finally {
      setPdfBusy(false)
    }
  }

  const saveAnalysis = async () => {
    if (!canSave || !western || !chinese || save === 'saved' || save === 'saving') return
    setSave('saving')
    const person = (p: Person) => ({
      name: p.name || null,
      birthDate: p.birthDate,
      birthTime: p.birthTime || null,
      sunSign: p.sunSign!,
      moonSign: p.moonSign,
      chineseSign: p.chineseSign!,
    })
    try {
      const saved = await saveCompatibilityAnalysis({
        person1: person(p1),
        person2: person(p2),
        westernScore: western.scores.overall,
        moonScore: moon?.scores.overall ?? null,
        chineseScore: chinese.scores.overall,
        combinedScore: combined,
        analysisData: { westernDynamics: western.dynamics, chineseDynamics: chinese.dynamics, moonDynamics: moon?.dynamics ?? null },
      })
      setSavedId(saved.id)
      setSave('saved')
    } catch (error) {
      console.error('Error saving analysis:', error)
      setSave('error')
    }
  }

  const editing = step === 'person1' ? p1 : p2
  const setEditing = step === 'person1' ? setP1 : setP2

  const sunToken = (s: typeof sun1) => (s ? <SignToken symbol={s.symbol} tint={WESTERN_TINTS[s.element]} /> : null)

  const SYSTEM_TONES = {
    sun: { icon: 'bg-[hsl(40_100%_93%)] text-[hsl(30_85%_30%)] dark:bg-[hsl(34_40%_14%)] dark:text-sun-300' },
    moon: { icon: 'bg-accent-soft text-accent' },
    chinese: { icon: 'bg-[hsl(14_100%_95%)] text-[hsl(10_72%_40%)] dark:bg-[hsl(12_38%_14%)] dark:text-ember-300' },
  } as const

  const systemRow = (opts: {
    tone: keyof typeof SYSTEM_TONES
    icon: typeof Sun
    title: string
    score: number
    left: string
    right: string
    extra?: ReactNode
    titleExtra?: ReactNode
  }) => {
    const Icon = opts.icon
    const tone = scoreTone(opts.score)
    return (
      <div className="rounded-3xl bg-surface p-4 ring-1 ring-line sm:p-5 dark:bg-surface-sunken">
        <div className="flex items-center gap-3">
          <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl', SYSTEM_TONES[opts.tone].icon)}>
            <Icon className="size-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 font-bold text-ink">
              {opts.title}
              {opts.titleExtra}
            </p>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-ink-muted">
              <span>{opts.left}</span>
              <span aria-hidden>×</span>
              <span>{opts.right}</span>
            </p>
          </div>
          <span className={cn('font-serif text-3xl tabular-nums', tone.text)}>{opts.score}%</span>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-surface-sunken ring-1 ring-line dark:bg-surface-raised" aria-hidden>
          <div className={cn('h-full rounded-full', tone.bar)} style={{ width: `${opts.score}%` }} />
        </div>
        {opts.extra}
      </div>
    )
  }

  const stepIndex = { intro: 0, person1: 1, person2: 2, result: 3 }[step]

  return (
    <FlowShell as="section" titleId="ew-title" icon={Globe} title={t('combinedCompatibility.title')} subtitle={t('combinedCompatibility.subtitle')} steps={4} step={stepIndex}>
      {step === 'intro' ? (
        <div className="flex flex-col items-center gap-6 py-4 text-center">
          <div className="relative flex items-center -space-x-4 py-2" aria-hidden>
            <span className="absolute inset-x-0 top-1/2 -z-10 h-24 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_72%/0.4),transparent)] blur-xl" />
            <span className="grid size-20 place-items-center rounded-full bg-[radial-gradient(circle_at_32%_26%,var(--color-sun-200),var(--color-sun-400)_55%,var(--color-ember-500))] text-white shadow-[var(--shadow-float)] ring-4 ring-surface-raised">
              <Sun className="size-8" />
            </span>
            <span className="relative z-10 grid size-24 place-items-center rounded-full bg-[radial-gradient(circle_at_32%_26%,var(--color-uv-200),var(--color-uv-500)_55%,var(--color-uv-800))] text-white shadow-[var(--shadow-float)] ring-4 ring-surface-raised">
              <Moon className="size-9" />
            </span>
            <span className="grid size-20 place-items-center rounded-full bg-[radial-gradient(circle_at_32%_26%,var(--color-ember-200),var(--color-ember-500)_55%,hsl(352_60%_32%))] text-white shadow-[var(--shadow-float)] ring-4 ring-surface-raised">
              <Star className="size-8" />
            </span>
          </div>
          <div className="space-y-4">
            <p className="mx-auto max-w-md text-lg leading-relaxed text-ink-muted">{t('combinedCompatibility.intro')}</p>
            <div className="flex flex-wrap justify-center gap-2 text-sm">
              <Badge className="bg-[hsl(40_100%_93%)] px-3 py-1 text-[hsl(30_85%_28%)] ring-[hsl(38_80%_80%)] dark:bg-[hsl(34_40%_14%)] dark:text-sun-300 dark:ring-[hsl(34_40%_24%)]">
                <Sun className="size-3.5" aria-hidden />
                {t('combinedCompatibility.sunSign')}
              </Badge>
              <Badge className="px-3 py-1">
                <Moon className="size-3.5" aria-hidden />
                {t('combinedCompatibility.moonSign')}
              </Badge>
              <Badge className="bg-[hsl(14_100%_95%)] px-3 py-1 text-[hsl(10_72%_38%)] ring-[hsl(16_85%_86%)] dark:bg-[hsl(12_38%_14%)] dark:text-ember-300 dark:ring-[hsl(12_40%_24%)]">
                <Star className="size-3.5" aria-hidden />
                {t('combinedCompatibility.chineseSign')}
              </Badge>
            </div>
          </div>
          <Button size="lg" onClick={() => setStep('person1')}>
            {t('combinedCompatibility.startQuiz')}
            <ChevronRight className="size-4" aria-hidden />
          </Button>
        </div>
      ) : null}

      {step === 'person1' || step === 'person2' ? (
        <div key={step} className="space-y-6">
          {step === 'person2' && sun1 ? (
            <div className={cn('flex items-center gap-4 rounded-3xl p-4 ring-1', WESTERN_TINTS[sun1.element].panel)}>
              <SignToken symbol={sun1.symbol} tint={WESTERN_TINTS[sun1.element]} size="md" />
              <div className="min-w-0 flex-1">
                <p className="font-serif text-xl text-ink">{p1.name || person1Label}</p>
                <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm font-semibold text-ink">
                  <span className="flex items-center gap-1.5">
                    <Sun className="size-3.5 text-[hsl(30_85%_35%)] dark:text-sun-300" aria-hidden />
                    {t(`zodiac.${p1.sunSign}`)}
                  </span>
                  {p1.moonSign ? (
                    <span className="flex items-center gap-1.5">
                      <Moon className="size-3.5 text-accent" aria-hidden />
                      {t(`zodiac.${p1.moonSign}`)}
                    </span>
                  ) : null}
                  {cn1 ? (
                    <span className="flex items-center gap-1.5">
                      <span aria-hidden>{cn1.emoji}</span>
                      {t(`chineseZodiac.${p1.chineseSign}`)}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}

          <StepLabel n={step === 'person1' ? 1 : 2}>{step === 'person1' ? person1Label : person2Label}</StepLabel>

          <div className="space-y-5">
            <Field id="ew-name" label={t('combinedCompatibility.nameLabel')}>
              <input
                id="ew-name"
                type="text"
                autoComplete="off"
                value={editing.name}
                onChange={(e) => setEditing((prev) => ({ ...prev, name: e.target.value }))}
                placeholder={t('combinedCompatibility.namePlaceholder')}
                className={lineInputClass}
              />
            </Field>
            <div className="space-y-5">
              <Field
                id="ew-date"
                label={
                  <>
                    <Calendar className="size-4" aria-hidden />
                    {t('combinedCompatibility.birthDateLabel')}
                  </>
                }
              >
                <input
                  id="ew-date"
                  type="date"
                  required
                  min="1920-01-01"
                  max={today}
                  value={editing.birthDate}
                  onChange={(e) => setEditing((prev) => ({ ...prev, birthDate: e.target.value }))}
                  className={lineInputClass}
                />
              </Field>
              <Field
                id="ew-time"
                label={
                  <>
                    <Clock className="size-4" aria-hidden />
                    {t('combinedCompatibility.birthTimeLabel')}
                    <span className="text-xs font-medium text-ink-muted">({t('common.optional')})</span>
                  </>
                }
                hint={t('combinedCompatibility.birthTimeHint')}
              >
                <input
                  id="ew-time"
                  type="time"
                  aria-describedby="ew-time-hint"
                  value={editing.birthTime}
                  onChange={(e) => setEditing((prev) => ({ ...prev, birthTime: e.target.value }))}
                  className={lineInputClass}
                />
              </Field>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button variant="outline" onClick={step === 'person1' ? reset : () => setStep('person1')}>
              {t('common.back')}
            </Button>
            <Button
              className="flex-1"
              disabled={!editing.birthDate}
              onClick={() => {
                if (!editing.birthDate) return
                if (step === 'person1') {
                  setP1(calc(p1))
                  setStep('person2')
                } else {
                  setP2(calc(p2))
                  setStep('result')
                }
              }}
            >
              {step === 'person1' ? t('common.next') : t('combinedCompatibility.calculate')}
              <ChevronRight className="size-4" aria-hidden />
            </Button>
          </div>
        </div>
      ) : null}

      {step === 'result' && western && chinese ? (
        <div className="space-y-6">
          <div className={cn('relative isolate overflow-hidden rounded-3xl p-6 text-center ring-1 ring-line sm:p-8', scoreTone(combined).soft)}>
            <div aria-hidden className="lumen-aurora pointer-events-none absolute inset-0 -z-10 opacity-50 blur-2xl" />
            <div className="flex flex-col items-center gap-6 md:flex-row md:justify-between md:text-left">
              <div className="flex items-center gap-3 sm:gap-5">
                {sunToken(sun1)}
                <PairJoint icon={Heart} />
                {sunToken(sun2)}
              </div>
              <div className="flex flex-col items-center gap-3 md:flex-row md:gap-5">
                <ScoreGauge score={combined} stroke={scoreTone(combined).stroke} textTone={scoreTone(combined).text} size="md" />
                <div className="text-center md:text-left">
                  <p className="text-sm font-bold uppercase tracking-[0.14em] text-ink-muted">{t('combinedCompatibility.overallScore')}</p>
                  <p className="mt-2 flex flex-wrap items-center justify-center gap-2 font-serif text-xl md:justify-start">
                    <span className={sun1 ? elementText(sun1.element) : ''}>{p1.name || person1Label}</span>
                    <span className="italic text-ink-muted">&amp;</span>
                    <span className={sun2 ? elementText(sun2.element) : ''}>{p2.name || person2Label}</span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          <Tabs
            label={t('combinedCompatibility.title')}
            value={tab}
            onChange={setTab}
            tabs={[
              {
                value: 'combined',
                label: t('combinedCompatibility.tab.combined'),
                icon: Sparkles,
                panel: (
                  <div className="space-y-3">
                    {systemRow({
                      tone: 'sun',
                      icon: Sun,
                      title: t('combinedCompatibility.westernSun'),
                      score: western.scores.overall,
                      left: `${sun1?.symbol ? textGlyph(sun1.symbol) : ''} ${t(`zodiac.${p1.sunSign}`)}`,
                      right: `${sun2?.symbol ? textGlyph(sun2.symbol) : ''} ${t(`zodiac.${p2.sunSign}`)}`,
                    })}
                    {moon
                      ? systemRow({
                          tone: 'moon',
                          icon: Moon,
                          title: t('combinedCompatibility.moonSigns'),
                          score: moon.scores.overall,
                          left: `${moon1?.symbol ? textGlyph(moon1.symbol) : ''} ${t(`zodiac.${p1.moonSign}`)}`,
                          right: `${moon2?.symbol ? textGlyph(moon2.symbol) : ''} ${t(`zodiac.${p2.moonSign}`)}`,
                          titleExtra:
                            !p1.moonIsExact || !p2.moonIsExact ? (
                              <span title={t('combinedCompatibility.moonApproximate')} className="text-[hsl(30_80%_30%)] dark:text-sun-300">
                                <AlertCircle className="size-3.5" aria-hidden />
                                <span className="sr-only">{t('combinedCompatibility.moonApproximate')}</span>
                              </span>
                            ) : null,
                        })
                      : null}
                    {systemRow({
                      tone: 'chinese',
                      icon: Star,
                      title: t('combinedCompatibility.chineseZodiac'),
                      score: chinese.scores.overall,
                      left: `${cn1?.emoji ?? ''} ${t(`chineseZodiac.${p1.chineseSign}`)}`,
                      right: `${cn2?.emoji ?? ''} ${t(`chineseZodiac.${p2.chineseSign}`)}`,
                      extra: chinese.trineGroup ? <Badge className="mt-3">{t('combinedCompatibility.trineBonus')}</Badge> : null,
                    })}

                    {isPremium ? (
                      <div className="rounded-3xl bg-accent-soft p-5 ring-1 ring-accent/15">
                        <div className="mb-3 flex items-center gap-2">
                          <Crown className="size-4 text-accent" aria-hidden />
                          <span className="font-bold text-accent">{t('combinedCompatibility.premiumInsights')}</span>
                        </div>
                        <p className="text-sm leading-relaxed text-ink">{t('combinedCompatibility.synthesis')}</p>
                        <div className="mt-4 grid gap-3 sm:grid-cols-2">
                          <div className="rounded-2xl bg-surface-raised p-4 ring-1 ring-line">
                            <p className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[hsl(155_60%_26%)] dark:text-[hsl(150_55%_72%)]">
                              <Zap className="size-3.5" aria-hidden />
                              {t('combinedCompatibility.strengths')}
                            </p>
                            <p className="text-sm text-ink-muted">{t(`combinedCompatibility.strength.${western.dynamics}`)}</p>
                          </div>
                          <div className="rounded-2xl bg-surface-raised p-4 ring-1 ring-line">
                            <p className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[hsl(30_85%_30%)] dark:text-sun-300">
                              <AlertCircle className="size-3.5" aria-hidden />
                              {t('combinedCompatibility.challenges')}
                            </p>
                            <p className="text-sm text-ink-muted">{t(`combinedCompatibility.challenge.${chinese.dynamics}`)}</p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="relative isolate flex flex-col items-center gap-4 overflow-hidden rounded-3xl bg-accent-soft p-6 text-center ring-1 ring-accent/20 sm:flex-row sm:text-left">
                        <div aria-hidden className="lumen-aurora pointer-events-none absolute inset-0 -z-10 opacity-50 blur-2xl" />
                        <Crown className="size-8 shrink-0 text-accent" aria-hidden />
                        <p className="flex-1 text-sm leading-relaxed text-ink">{t('combinedCompatibility.premiumTeaser')}</p>
                        <Link href={premiumHref} className={buttonClass('primary', 'md', 'shrink-0')}>
                          {t('combinedCompatibility.unlockPremium')}
                        </Link>
                      </div>
                    )}
                  </div>
                ),
              },
              {
                value: 'western',
                label: t('combinedCompatibility.tab.western'),
                icon: Sun,
                panel: (
                  <div className="space-y-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                      {(['love', 'communication', 'trust', 'values'] as const).map((c) => (
                        <div key={c} className="rounded-2xl bg-surface p-4 ring-1 ring-line dark:bg-surface-sunken">
                          <ScoreBar size="sm" label={t(`zodiac.compatibility.score.${c}`)} score={western.scores[c]} />
                        </div>
                      ))}
                    </div>
                    <p className="text-center text-sm leading-relaxed text-ink-muted">{t(`zodiac.compatibility.dynamics.${western.dynamics}`)}</p>
                  </div>
                ),
              },
              {
                value: 'chinese',
                label: t('combinedCompatibility.tab.chinese'),
                icon: Star,
                panel: (
                  <div className="space-y-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                      {(['love', 'friendship', 'business', 'communication'] as const).map((c) => (
                        <div key={c} className="rounded-2xl bg-surface p-4 ring-1 ring-line dark:bg-surface-sunken">
                          <ScoreBar size="sm" chinese label={t(`chineseZodiac.compatibility.score.${c}`)} score={chinese.scores[c]} />
                        </div>
                      ))}
                    </div>
                    <p className="text-center text-sm leading-relaxed text-ink-muted">{t(`chineseZodiac.compatibility.dynamics.${chinese.dynamics}`)}</p>
                  </div>
                ),
              },
            ]}
          />

          <div className="flex flex-wrap justify-center gap-3 border-t border-line pt-6">
            <Button variant="secondary" onClick={downloadPdf} disabled={pdfBusy}>
              {pdfBusy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Download className="size-4" aria-hidden />}
              {t('eastWest.downloadPdf')}
            </Button>
            {canSave ? (
              <Button
                variant={save === 'saved' ? 'secondary' : 'ink'}
                onClick={saveAnalysis}
                disabled={save === 'saved' || save === 'saving'}
                className={cn(save === 'saved' && 'text-[hsl(152_60%_26%)] disabled:opacity-100 dark:text-[hsl(150_60%_75%)]')}
              >
                {save === 'saving' ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                ) : save === 'saved' ? (
                  <Sparkles className="size-4" aria-hidden />
                ) : (
                  <Save className="size-4" aria-hidden />
                )}
                {save === 'saved' ? t('eastWest.saved') : t('eastWest.save')}
              </Button>
            ) : (
              <Link href={loginHref} className={buttonClass('ink')}>
                <Save className="size-4" aria-hidden />
                {t('eastWest.loginToSave')}
              </Link>
            )}
            {savedId ? (
              <ShareButton
                title={t('eastWest.sharedTitle')}
                labels={{ share: t('eastWest.share'), copied: t('eastWest.linkCopied'), error: t('eastWest.shareError'), revoke: t('eastWest.shareRevoke'), revoked: t('eastWest.shareRevoked') }}
                request={{ kind: 'compatibility', id: savedId, lang: locale }}
              />
            ) : null}
            <Button variant="ghost" onClick={reset}>
              <RotateCcw className="size-4" aria-hidden />
              {t('combinedCompatibility.newAnalysis')}
            </Button>
          </div>
          <p role="status" className="text-center text-sm font-semibold">
            {save === 'saved' ? <span className="text-[hsl(152_60%_26%)] dark:text-[hsl(150_60%_75%)]">{t('eastWest.saved')}</span> : null}
            {save === 'error' ? <span className="text-[hsl(4_70%_45%)] dark:text-[hsl(4_90%_72%)]">{t('eastWest.saveError')}</span> : null}
          </p>
        </div>
      ) : null}
    </FlowShell>
  )
}
