'use client'

/**
 * The personal (AI) parts of a reading result: per card text and reflection question,
 * the synthesis with a closing question, the gentle professional-help notes and the
 * self-harm support panel. Every part has a quiet skeleton while the text is on its way and
 * renders nothing when there is none (the static texts stay as they are).
 */
import { useEffect, useState, type ReactNode } from 'react'
import { BookOpen, ChevronDown, HeartHandshake, Info, MessageCircleQuestion, Sparkles } from 'lucide-react'
import { quoteText } from '@core/i18n/quotes'
import { useI18n } from '@/i18n/client'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { interpretationKey, requestInterpretationByKey, type InterpretationRequest } from './interpretationClient'
import type { InterpretationResponse, NoticeKind, PersonalInterpretationDto } from './interpretationRules'
import { BlockHeader, panel } from './ResultSections'
import { detectSensitivity } from './sensitivity'
import { TONE } from './ui'

export interface PersonalState {
  /** The request is still running. */
  loading: boolean
  /** The personal texts, when the AI delivered them. */
  interpretation: PersonalInterpretationDto | null
  /** Id of the stored text (sent with "save reading"). */
  id: string | null
  /** Professional-help note to show, if the question touches one of these areas. */
  notice: NoticeKind | null
  /** Self-harm: show help resources, no personal text. */
  selfHarm: boolean
}

/** The personal interpretation of one reading (null request = none). */
export function usePersonalInterpretation(request: InterpretationRequest | null): PersonalState {
  const key = request ? interpretationKey(request) : null
  const [result, setResult] = useState<{ key: string; value: InterpretationResponse } | null>(null)
  useEffect(() => {
    if (!key) return
    let live = true
    void requestInterpretationByKey(key).then((value) => {
      if (live) setResult({ key, value })
    })
    return () => {
      live = false
    }
  }, [key])

  const local = detectSensitivity(request?.question)
  const value = result && result.key === key ? result.value : null
  const selfHarm = local === 'selfHarm' || value?.status === 'safety'
  const notice: NoticeKind | null =
    value?.status === 'ok' ? value.interpretation.notice : value?.status === 'fallback' ? value.notice : local === 'selfHarm' ? null : local
  return {
    loading: Boolean(key) && !value && !selfHarm,
    interpretation: value?.status === 'ok' ? value.interpretation : null,
    id: value?.status === 'ok' ? value.id : null,
    notice: selfHarm ? null : notice,
    selfHarm,
  }
}

const label = 'flex items-center gap-1.5 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-accent'

function Lines({ widths }: { widths: number[] }) {
  return (
    <span className="block space-y-2.5">
      {widths.map((w, i) => (
        <span key={i} className="block h-3 rounded-full bg-ink/10" style={{ width: `${w}%` }} />
      ))}
    </span>
  )
}

/** The reflection question, styled as a quote. */
export function ReflectionQuote({ locale, title, text, className }: { locale: Locale; title: string; text: string; className?: string }) {
  return (
    <figure className={cn('relative overflow-hidden rounded-2xl border-l-4 border-accent bg-accent-soft py-4 pl-5 pr-4', className)}>
      <figcaption className={label}>
        <MessageCircleQuestion className="size-3.5" aria-hidden />
        {title}
      </figcaption>
      <blockquote className="mt-1.5 font-serif text-lg italic leading-snug text-ink">{quoteText(locale, text)}</blockquote>
    </figure>
  )
}

/** Personal text and reflection question of one card (skeleton while loading, nothing without). */
export function PersonalCardText({
  locale,
  loading,
  entry,
}: {
  locale: Locale
  loading: boolean
  entry: { text: string; reflection: string } | null
}) {
  const { t } = useI18n()
  if (entry) {
    return (
      <div className="mt-4">
        <p className={label}>
          <Sparkles className="size-3.5" aria-hidden />
          {t('legung.result.personal.label')}
        </p>
        <p className="mt-2 leading-relaxed text-ink">{entry.text}</p>
        <ReflectionQuote locale={locale} title={t('legung.result.personal.reflection')} text={entry.reflection} className="mt-4" />
      </div>
    )
  }
  if (!loading) return null
  return (
    <div aria-hidden className="mt-4 animate-pulse motion-reduce:animate-none">
      <p className={cn(label, 'opacity-70')}>
        <Sparkles className="size-3.5" />
        {t('legung.result.personal.label')}
      </p>
      <span className="mt-3 block">
        <Lines widths={[96, 90, 72]} />
      </span>
      <span className="mt-4 block rounded-2xl bg-accent-soft/60 p-4">
        <Lines widths={[70, 45]} />
      </span>
    </div>
  )
}

/** The card's general meaning, collapsed under the personal text (without one it stays open, as before). */
export function GeneralMeaning({ children }: { children: ReactNode }) {
  const { t } = useI18n()
  return (
    <details className="group/general mt-5 rounded-2xl bg-surface-sunken ring-1 ring-line">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-2 text-sm font-semibold text-ink transition hover:bg-ink/[0.04] [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2">
          <BookOpen className="size-4 text-accent" aria-hidden />
          {t('legung.result.personal.generalMeaning')}
        </span>
        <ChevronDown className="size-4 text-ink-muted transition-transform group-open/general:rotate-180 motion-reduce:transition-none" aria-hidden />
      </summary>
      <div className="px-4 pb-4 pt-1">{children}</div>
    </details>
  )
}

/** Synthesis and closing question (the summary section of the personal texts). */
export function PersonalSynthesis({ locale, state }: { locale: Locale; state: PersonalState }) {
  const { t } = useI18n()
  const value = state.interpretation
  if (!value && !state.loading) return null
  return (
    <section className={cn(panel, 'relative overflow-hidden')} aria-labelledby="personal-synthesis" aria-busy={state.loading || undefined}>
      <div aria-hidden className="lumen-aurora pointer-events-none absolute -inset-x-20 -top-28 h-56 opacity-35 blur-2xl" />
      <div className="relative">
        <BlockHeader icon={Sparkles} id="personal-synthesis" title={t('legung.result.personal.synthesisTitle')} />
        {value ? (
          <>
            <p className="text-[1.05rem] leading-relaxed text-ink">{value.synthesis}</p>
            <ReflectionQuote locale={locale} title={t('legung.result.personal.closingTitle')} text={value.closing} className="mt-6" />
            <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-ink-muted">
              <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              {t('legung.result.personal.aiNote')}
            </p>
          </>
        ) : (
          <>
            <p role="status" className="sr-only">
              {t('legung.result.personal.loading')}
            </p>
            <div aria-hidden className="animate-pulse motion-reduce:animate-none">
              <Lines widths={[94, 88, 91, 64]} />
              <span className="mt-6 block rounded-2xl bg-accent-soft/60 p-4">
                <Lines widths={[66, 40]} />
              </span>
            </div>
          </>
        )}
      </div>
    </section>
  )
}

/** "Please also ask a professional" for health, legal and money questions. */
export function SensitiveNotice({ kind }: { kind: NoticeKind }) {
  const { t } = useI18n()
  return (
    <p role="note" className={cn('flex items-start gap-3 rounded-2xl p-4 text-sm leading-relaxed', TONE.warning)}>
      <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>
        <strong>{t('legung.result.personal.noticeTitle')}:</strong> {t(`legung.result.personal.notice.${kind}`)}
      </span>
    </p>
  )
}

/** Help resources instead of a personal reading when the question mentions self-harm. */
export function SelfHarmSupport() {
  const { t } = useI18n()
  return (
    <section role="note" aria-labelledby="support-title" className="rounded-3xl bg-surface-raised p-6 shadow-[var(--shadow-card)] ring-2 ring-accent/30 sm:p-8">
      <div className="flex items-start gap-4">
        <span aria-hidden className={cn('grid size-11 shrink-0 place-items-center rounded-2xl', TONE.accent)}>
          <HeartHandshake className="size-5" />
        </span>
        <div className="min-w-0">
          <h3 id="support-title" className="font-serif text-2xl leading-tight text-ink">
            {t('legung.result.personal.selfHarm.title')}
          </h3>
          <p className="mt-2 leading-relaxed text-ink">{t('legung.result.personal.selfHarm.text')}</p>
          <p className="mt-3 text-sm font-semibold leading-relaxed text-ink">{t('legung.result.personal.selfHarm.resources')}</p>
        </div>
      </div>
    </section>
  )
}
