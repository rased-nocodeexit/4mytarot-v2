'use client'

/**
 * Home-page overlays that only exist after hydration (none of them carry content Google
 * needs): the sticky trial banner (v1 StickyTrialBanner), the onboarding tour (v1
 * OnboardingTour + useOnboardingTour) and the round button that restarts it
 * (v1 TourStartButton). Same storage keys and timings as v1.
 */
import Link from 'next/link'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Crown,
  FileText,
  Gift,
  HelpCircle,
  LayoutDashboard,
  Moon,
  Palette,
  Sparkles,
  Target,
  X,
  type LucideIcon,
} from 'lucide-react'
import { iconButtonClass, IconTile, overlayClass, type Tone } from '@/features/marketing/ui'
import { useAccount } from '@/features/session/client'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { buttonClass } from '@/ui/primitives'

const BANNER_KEY = 'stickyTrialBannerDismissed'
const BANNER_DISMISS_MS = 24 * 60 * 60 * 1000
const TOUR_COMPLETED_KEY = 'onboarding_tour_completed'
const TOUR_DISMISSED_KEY = 'onboarding_tour_dismissed'

const TOUR_STEPS: { id: string; icon: LucideIcon; tone: Tone }[] = [
  { id: 'welcome', icon: Sparkles, tone: 'accent' },
  { id: 'reading', icon: Target, tone: 'ember' },
  { id: 'themes', icon: Palette, tone: 'success' },
  { id: 'astro', icon: Moon, tone: 'accent' },
  { id: 'lexicon', icon: BookOpen, tone: 'ember' },
  { id: 'premium', icon: Crown, tone: 'sun' },
  { id: 'dashboard', icon: LayoutDashboard, tone: 'accent' },
  { id: 'weekly', icon: Calendar, tone: 'ember' },
  { id: 'pdf', icon: FileText, tone: 'success' },
  { id: 'faq', icon: HelpCircle, tone: 'accent' },
]

function read(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
function write(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {
    /* storage blocked: the overlay simply shows again next time */
  }
}

export function HomeExtras({ trialHref }: { trialHref: string }) {
  const account = useAccount()
  const [tour, setTour] = useState<{ active: boolean; step: number; seen: boolean }>({ active: false, step: 0, seen: true })

  // First visit: open the tour after 2 s (v1 useOnboardingTour).
  useEffect(() => {
    if (read(TOUR_COMPLETED_KEY) || read(TOUR_DISMISSED_KEY)) return
    const show = () => setTour({ active: false, step: 0, seen: false })
    const t0 = setTimeout(show, 0)
    const t1 = setTimeout(() => setTour((s) => ({ ...s, active: true })), 2000)
    return () => {
      clearTimeout(t0)
      clearTimeout(t1)
    }
  }, [])

  const finish = useCallback((key: string) => {
    write(key, 'true')
    setTour({ active: false, step: 0, seen: true })
  }, [])

  const banner = useStickyBanner(account.status === 'anonymous')

  // While the mobile trial bar shows, the global scroll-to-top button moves up (CSS hook).
  useEffect(() => {
    if (!banner.visible) return
    document.documentElement.dataset.trialbar = ''
    return () => {
      delete document.documentElement.dataset.trialbar
    }
  }, [banner.visible])

  return (
    <>
      {banner.visible ? <StickyTrialBanner href={trialHref} onDismiss={banner.dismiss} /> : null}
      {tour.seen && !tour.active ? <TourStartButton raised={banner.visible} onClick={() => setTour({ active: true, step: 0, seen: true })} /> : null}
      {tour.active ? (
        <OnboardingTour
          step={tour.step}
          onStep={(step) => setTour((s) => ({ ...s, step }))}
          onComplete={() => finish(TOUR_COMPLETED_KEY)}
          onDismiss={() => finish(TOUR_DISMISSED_KEY)}
        />
      ) : null}
    </>
  )
}

// ---------------------------------------------------------------------------
// Sticky trial banner: mobile only (md:hidden), signed-out visitors, after 5 s or 30 % scroll
// ---------------------------------------------------------------------------

function useStickyBanner(enabled: boolean) {
  const [shown, setShown] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    if (!enabled) return
    const at = Number(read(BANNER_KEY) ?? 0)
    if (at && Date.now() - at < BANNER_DISMISS_MS) return
    if (at) write(BANNER_KEY, null)

    let done = false
    const show = () => {
      if (done) return
      done = true
      setShown(true)
    }
    const timer = setTimeout(show, 5000)
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      if (max > 0 && (window.scrollY / max) * 100 >= 30) show()
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      clearTimeout(timer)
      window.removeEventListener('scroll', onScroll)
    }
  }, [enabled])

  const dismiss = useCallback(() => {
    setDismissed(true)
    write(BANNER_KEY, String(Date.now()))
  }, [])

  return { visible: enabled && shown && !dismissed, dismiss }
}

function StickyTrialBanner({ href, onDismiss }: { href: string; onDismiss: () => void }) {
  const { t } = useI18n()
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] motion-safe:animate-[home-slide-up_0.35s_ease-out] md:hidden">
      <div className="relative isolate flex items-center gap-2 overflow-hidden rounded-full bg-ink-950/95 p-1.5 text-white shadow-[var(--shadow-float)] ring-1 ring-white/10 backdrop-blur-xl">
        <span
          aria-hidden
          className="absolute -left-10 -top-10 -z-10 size-32 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.55),transparent)]"
        />
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white/10 text-uv-200 ring-1 ring-white/15">
          <Gift className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold leading-tight">{t('stickyTrial.title')}</p>
          <p className="truncate text-xs text-white/70">{t('stickyTrial.price')}</p>
        </div>
        <Link
          href={href}
          className="inline-flex h-11 shrink-0 items-center gap-1 rounded-full bg-white px-4 text-sm font-semibold text-ink-950 no-underline transition hover:bg-uv-100"
        >
          {t('stickyTrial.cta')}
          <ArrowRight className="size-3.5" aria-hidden />
        </Link>
        <button
          type="button"
          onClick={onDismiss}
          aria-label={t('common.close')}
          className="grid size-11 shrink-0 place-items-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Tour restart button (v1 TourStartButton, "fab" variant)
// ---------------------------------------------------------------------------

function TourStartButton({ onClick, raised }: { onClick: () => void; raised: boolean }) {
  const { t } = useI18n()
  const label = t('tour.startButton')
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        'fixed right-4 z-40 grid size-12 sm:right-6 place-items-center rounded-full bg-surface-raised text-accent shadow-[var(--shadow-float)] ring-1 ring-line transition hover:-translate-y-0.5 hover:ring-accent/50 motion-safe:animate-[home-pop_0.4s_ease-out_1s_both]',
        // Stacked above the scroll-to-top button; on phones also above the sticky trial bar.
        raised ? 'bottom-[10.25rem] md:bottom-[5.25rem]' : 'bottom-[5.25rem]',
      )}
    >
      <HelpCircle className="size-6" aria-hidden />
    </button>
  )
}

// ---------------------------------------------------------------------------
// Onboarding tour (v1 OnboardingTour): ten steps, arrow keys, Escape, progress dots
// ---------------------------------------------------------------------------

function OnboardingTour({
  step,
  onStep,
  onComplete,
  onDismiss,
}: {
  step: number
  onStep: (step: number) => void
  onComplete: () => void
  onDismiss: () => void
}) {
  const { t } = useI18n()
  const titleId = useId()
  const descId = useId()
  const nextRef = useRef<HTMLButtonElement>(null)
  const current = TOUR_STEPS[step]
  const first = step === 0
  const last = step === TOUR_STEPS.length - 1
  const Icon = current.icon

  const next = useCallback(() => (last ? onComplete() : onStep(step + 1)), [last, onComplete, onStep, step])
  const prev = useCallback(() => {
    if (!first) onStep(step - 1)
  }, [first, onStep, step])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault()
        next()
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault()
        prev()
      } else if (e.key === 'Escape') {
        e.preventDefault()
        onDismiss()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev, onDismiss])

  useEffect(() => {
    nextRef.current?.focus({ preventScroll: true })
  }, [step])

  return (
    <div className="fixed inset-0 z-[100]">
      <div className={cn(overlayClass, 'motion-safe:animate-[home-fade_0.3s_ease-out]')} onClick={onDismiss} aria-hidden />
      <div className="absolute inset-x-0 bottom-4 flex justify-center px-3 sm:px-4">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={descId}
          className="relative isolate flex max-h-[calc(100dvh-2rem)] w-full max-w-md flex-col overflow-hidden rounded-3xl bg-surface-raised shadow-[var(--shadow-float)] ring-1 ring-line motion-safe:animate-[home-slide-up_0.45s_cubic-bezier(0.16,1,0.3,1)]"
        >
          <div aria-hidden className="lumen-aurora pointer-events-none absolute inset-x-0 top-0 -z-10 h-40 opacity-50 blur-2xl" />
          <button type="button" onClick={onDismiss} aria-label={t('tour.close')} className={cn(iconButtonClass, 'absolute right-2 top-2 z-10')}>
            <X className="size-4" aria-hidden />
          </button>
          <ol className="absolute left-5 top-6 z-10 flex gap-1" aria-hidden>
            {TOUR_STEPS.map((s, i) => (
              <li
                key={s.id}
                className={cn('h-1.5 rounded-full transition-all duration-300', i === step ? 'w-6 bg-accent' : i < step ? 'w-2 bg-accent/50' : 'w-2 bg-ink/15')}
              />
            ))}
          </ol>

          <div className="relative z-10 min-h-0 overflow-y-auto px-5 pb-5 pt-14 sm:px-7 sm:pb-7">
            <div key={current.id} className="motion-safe:animate-[home-fade_0.35s_ease-out]">
              <IconTile icon={Icon} tone={current.tone} size="lg" className="mb-5" />
              <h2 id={titleId} className="text-[1.75rem] text-ink">
                {t(`tour.${current.id}.title`)}
              </h2>
              <p id={descId} className="mt-2 text-sm leading-relaxed text-ink-muted">
                {t(`tour.${current.id}.description`)}
              </p>
            </div>
            <p className="mt-4 text-xs text-ink-muted" aria-live="polite">
              <span className="font-medium text-accent">{step + 1}</span>
              <span className="mx-1">/</span>
              <span>{TOUR_STEPS.length}</span>
            </p>

            <div className="mt-6 flex flex-col gap-3 border-t border-line/60 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={prev}
                disabled={first}
                className={cn(buttonClass('ghost', 'sm', 'w-full sm:w-auto'), first && 'hidden sm:invisible sm:inline-flex')}
              >
                <ChevronLeft className="size-4" aria-hidden />
                {t('tour.prev')}
              </button>
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
                <button type="button" onClick={onDismiss} className={buttonClass('ghost', 'sm', 'w-full text-ink-muted sm:w-auto')}>
                  {t('tour.skip')}
                </button>
                <button ref={nextRef} type="button" onClick={next} className={buttonClass('primary', 'sm', 'w-full sm:w-auto')}>
                  {last ? t('tour.finish') : t('tour.next')}
                  {last ? null : <ChevronRight className="size-4" aria-hidden />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
