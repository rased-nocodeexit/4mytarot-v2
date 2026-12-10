'use client'

/**
 * v1 CheckoutSuccess: verifies the Stripe session (from ?session_id=, else the one the
 * server remembered at checkout, else check-subscription, else verify-checkout-fallback),
 * refreshes the account state and reports the GTM purchase.
 */
import { AlertCircle, ArrowLeft, CheckCircle, Crown, Sparkles } from 'lucide-react'
import { useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { trackPurchaseCompleted } from '@core/utils/gtmTracking'
import { measureSubscriptionCreated } from '@/features/ads/openai/pixel.client'
import { SUBSCRIPTION_PLANS, subscriptionCreatedEventId } from '@/features/ads/openai/shared'
import { useAccount } from '@/features/session/client'
import { useI18n } from '@/i18n/client'
import { TONE_SOFT } from '@/features/marketing/ui'
import { cn } from '@/ui/cn'
import { ButtonLink } from '@/ui/primitives'
import { purchaseValue } from './catalog'

interface Result {
  success: boolean
  mode?: string
  planType?: string
  conversion?: { sessionId: string; amount: number; currency: string }
}


export function CheckoutSuccess({ readingHref, profileHref, pricesHref, planNames }: { readingHref: string; profileHref: string; pricesHref: string; planNames: Record<string, string> }) {
  const { t } = useI18n()
  const account = useAccount()
  const sessionId = useSearchParams().get('session_id')
  const [verified, setResult] = useState<Result | null>(null)
  const started = useRef(false)
  const { status, refresh } = account

  useEffect(() => {
    if (status !== 'authenticated' || started.current) return
    started.current = true
    void (async () => {
      let data: Result = { success: false }
      try {
        const res = await fetch('/api/checkout/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ sessionId }),
        })
        data = (await res.json().catch(() => ({ success: false }))) as Result
      } catch {
        data = { success: false }
      }
      if (data.success && data.planType) {
        trackPurchaseCompleted(sessionId ?? `checkout_${Date.now()}`, data.planType, purchaseValue(data.planType), ['monthly', 'yearly', 'trial'].includes(data.planType))
        // ChatGPT Ads (only if the pixel runs, i.e. with marketing consent); the webhook sends the same id.
        if (data.conversion && SUBSCRIPTION_PLANS.has(data.planType)) {
          measureSubscriptionCreated({ eventId: subscriptionCreatedEventId(data.conversion.sessionId), planId: data.planType, amount: data.conversion.amount, currency: data.conversion.currency })
        }
        try {
          for (const key of ['zl_last_checkout_session_id', 'zl_last_checkout_plan_type', 'zl_last_checkout_ts']) localStorage.removeItem(key)
        } catch {
          /* storage blocked */
        }
      }
      if (data.success) await refresh()
      setResult(data)
    })()
  }, [status, sessionId, refresh])

  // Signed out: nothing to verify (v1 showed the error state).
  const result = status === 'anonymous' ? { success: false } : verified
  if (!result) {
    return (
      <div role="status" aria-live="polite" className="flex flex-col items-center gap-6 py-4">
        <VerifyingMark />
        <h1 className="font-sans text-lg font-semibold tracking-normal text-ink-muted">{t('checkout.verifying')}</h1>
        <div aria-hidden className="w-full max-w-xs space-y-2.5">
          <span className="block h-3 w-full animate-pulse rounded-full bg-surface-sunken motion-reduce:animate-none" />
          <span className="mx-auto block h-3 w-2/3 animate-pulse rounded-full bg-surface-sunken motion-reduce:animate-none" />
        </div>
      </div>
    )
  }

  if (result.success) {
    const planName = result.planType ? planNames[result.planType] : undefined
    return (
      <div className="flex flex-col items-center">
        <span aria-hidden className="relative grid size-20 place-items-center">
          <span className="absolute inset-0 rounded-3xl bg-[hsl(152_60%_45%/0.18)] motion-safe:animate-ping motion-safe:[animation-iteration-count:2]" />
          <span className={cn('relative grid size-20 place-items-center rounded-3xl ring-1 ring-[hsl(152_60%_40%/0.25)]', TONE_SOFT.success)}>
            <CheckCircle className="size-9" strokeWidth={1.8} />
          </span>
        </span>
        <h1 className="mt-7 text-[2.25rem] text-ink sm:text-5xl">{t('checkout.successTitle')}</h1>
        <p className="mt-4 max-w-md text-lg leading-relaxed text-ink-muted">{t('checkout.successDescription')}</p>
        {planName ? (
          <div className="mt-7 flex w-full items-center gap-4 rounded-3xl bg-surface-sunken p-4 text-left ring-1 ring-line">
            <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(135deg,var(--color-uv-500),var(--color-uv-700))] text-white">
              <Crown className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-ink-muted">{t('checkout.yourPlan')}</p>
              <p className="mt-0.5 font-serif text-2xl text-ink">{planName}</p>
            </div>
          </div>
        ) : null}
        <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row">
          <ButtonLink href={readingHref} size="lg" className="flex-1">
            <Sparkles className="size-4" aria-hidden />
            {t('checkout.startReading')}
          </ButtonLink>
          <ButtonLink href={profileHref} variant="secondary" size="lg" className="flex-1">
            {t('checkout.viewProfile')}
          </ButtonLink>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center">
      <span aria-hidden className={cn('grid size-20 place-items-center rounded-3xl', TONE_SOFT.danger)}>
        <AlertCircle className="size-9" strokeWidth={1.8} />
      </span>
      <h1 className="mt-7 text-[2.25rem] text-ink sm:text-5xl">{t('checkout.errorTitle')}</h1>
      <p className="mt-4 max-w-md text-lg leading-relaxed text-ink-muted">{t('checkout.errorDescription')}</p>
      <ButtonLink href={pricesHref} variant="ink" size="lg" className="mt-8 w-full sm:w-auto">
        <ArrowLeft className="size-4" aria-hidden />
        {t('checkout.backToPricing')}
      </ButtonLink>
    </div>
  )
}

/** Spinning gradient ring around the Lumen star (pure CSS/SVG). */
export function VerifyingMark() {
  return (
    <span aria-hidden className="relative grid size-20 place-items-center">
      <span className="absolute inset-0 animate-spin rounded-full bg-[conic-gradient(from_0deg,transparent,var(--color-uv-500),var(--color-ember-400),transparent_70%)] [animation-duration:1.4s] motion-reduce:animate-none" />
      <span className="absolute inset-[3px] rounded-full bg-surface-raised" />
      <svg viewBox="0 0 32 32" className="relative size-8 text-accent">
        <path d="M16 3c.8 6.6 3.4 9.2 10 10-6.6.8-9.2 3.4-10 10-.8-6.6-3.4-9.2-10-10 6.6-.8 9.2-3.4 10-10Z" fill="currentColor" />
      </svg>
    </span>
  )
}
