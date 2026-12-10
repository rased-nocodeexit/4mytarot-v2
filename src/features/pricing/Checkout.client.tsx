'use client'

/**
 * Checkout island of the prices page (v1 Preise.tsx handlePlanClick + CouponInput). The
 * plan cards themselves are server-rendered; this provider adds the signed-in state, the
 * coupon, the plan buttons and the notices v1 showed as toasts.
 */
import { AlertCircle, BadgeCheck, Info, Loader2, Settings, Tag, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { trackCheckoutStarted } from '@core/utils/gtmTracking'
import { adsAttribution } from '@/features/ads/openai/pixel.client'
import { accountApi, readAffiliateCode, useAccount } from '@/features/session/client'
import { readConsent } from '@/shell/CookieConsent'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { TONE_SOFT, errorClass, fieldClass, iconButtonClass } from '@/features/marketing/ui'
import { Button, buttonClass } from '@/ui/primitives'
import { NetworkError, openCustomerPortal, storeAffiliateCode, validateCoupon, type AppliedCoupon } from './api'
import { CheckoutFallbackDialog, type FallbackLabels } from './CheckoutFallbackDialog.client'
import { PLANS, discountLabel, isCurrentPlan, normaliseCode, planAction, type PlanId } from './plans'

export interface CheckoutLabels {
  loginRequired: string
  /** The trial was used before (server code trial_used). */
  trialUsed: string
  /** This account already used the coupon up to its per-person limit (server code coupon_used). */
  couponUsed: string
  alreadySubscribed: string
  processing: string
  subscribe: string
  buyNow: string
  manageSubscription: string
  currentPlan: string
  popular: string
  error: string
  checkoutErrorDescription: string
  couponTitle: string
  couponPlaceholder: string
  couponApply: string
  couponInvalid: string
  couponConnectionFailed: string
  couponNoResponse: string
  couponConnectionError: string
  couponRemove: string
  fallback: FallbackLabels
}

type Notice = { title: string; description?: string; tone: 'error' | 'info' } | null

interface CheckoutContextValue {
  labels: CheckoutLabels
  loading: boolean
  subscription: boolean
  subscriptionType: string | null
  processing: PlanId | null
  coupon: AppliedCoupon | null
  setCoupon: (coupon: AppliedCoupon | null) => void
  choose: (id: PlanId) => void
}

const CheckoutContext = createContext<CheckoutContextValue | null>(null)

function useCheckout() {
  const ctx = useContext(CheckoutContext)
  if (!ctx) throw new Error('useCheckout must be used inside <CheckoutProvider>')
  return ctx
}

export function CheckoutProvider({
  locale,
  loginHref,
  readingHref,
  labels,
  children,
}: {
  locale: Locale
  loginHref: string
  readingHref: string
  labels: CheckoutLabels
  children: ReactNode
}) {
  const router = useRouter()
  const account = useAccount()
  const signedIn = account.status === 'authenticated'
  const subscription = account.entitlements.subscription
  const [processing, setProcessing] = useState<PlanId | null>(null)
  const [coupon, setCoupon] = useState<AppliedCoupon | null>(null)
  const [notice, setNotice] = useState<Notice>(null)
  const [fallback, setFallback] = useState<{ url: string; plan: PlanId } | null>(null)
  /** The visitor removed the auto-applied code; do not re-apply it in this session. */
  const dismissedCode = useRef(false)

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(null), 6000)
    return () => clearTimeout(timer)
  }, [notice])

  // Auto-apply an affiliate/discount code from ?code=CODE or the stored one (v1). Runs again
  // after the sign-in state is known so the code survives the login round-trip.
  useEffect(() => {
    if (coupon || dismissedCode.current) return
    const code = normaliseCode(new URLSearchParams(window.location.search).get('code') || readAffiliateCode())
    if (!code) return
    let cancelled = false
    validateCoupon(code)
      .then((data) => {
        if (cancelled || !data?.valid) return
        const { code: valid, discountType, discountValue, couponId } = data
        setCoupon({ code: valid, discountType, discountValue, couponId })
        storeAffiliateCode(valid)
      })
      .catch(() => {
        /* invalid or unavailable code: silently no discount */
      })
    return () => {
      cancelled = true
    }
  }, [account.status, coupon])

  const updateCoupon = useCallback((next: AppliedCoupon | null) => {
    if (!next) dismissedCode.current = true
    setCoupon(next)
  }, [])

  const checkout = useCallback(
    async (id: PlanId) => {
      const plan = PLANS.find((p) => p.id === id)!
      setProcessing(id)
      try {
        const { url } = await accountApi.startCheckout({
          product: plan.product!,
          locale,
          coupon: coupon?.code ?? null,
          cancelPath: window.location.pathname,
          ads: adsAttribution(Boolean(readConsent()?.marketing)),
        })
        if (!url) {
          setNotice({ title: labels.error, description: labels.checkoutErrorDescription, tone: 'error' })
          setProcessing(null)
          return
        }
        trackCheckoutStarted(plan.id, `price_${plan.id}`, plan.price)
        // Same-tab redirect (no popup blocker). If the page is still here after a few
        // seconds, something blocked the navigation: offer the fallback dialog.
        let leaving = false
        const markLeaving = () => {
          leaving = true
        }
        window.addEventListener('pagehide', markLeaving, { once: true })
        window.addEventListener('beforeunload', markLeaving, { once: true })
        window.location.href = url
        setTimeout(() => {
          if (!leaving && document.visibilityState === 'visible') {
            setFallback({ url, plan: id })
            setProcessing(null)
          }
        }, 6000)
      } catch (error) {
        const code = error instanceof Error ? error.message : ''
        setNotice({ title: code === 'trial_used' ? labels.trialUsed : code === 'coupon_used' ? labels.couponUsed : labels.error, tone: 'error' })
        setProcessing(null)
      }
    },
    [coupon, labels, locale],
  )

  const choose = useCallback(
    async (id: PlanId) => {
      const plan = PLANS.find((p) => p.id === id)!
      switch (planAction(plan, { signedIn, subscription })) {
        case 'reading':
          router.push(readingHref)
          return
        case 'login':
          setNotice({ title: labels.loginRequired, tone: 'error' })
          router.push(`${loginHref}?next=${encodeURIComponent(window.location.pathname + window.location.search)}`)
          return
        case 'alreadySubscribed':
          setNotice({ title: labels.alreadySubscribed, tone: 'info' })
          return
        case 'portal': {
          const url = await openCustomerPortal(locale)
          if (url) {
            const tab = window.open(url, '_blank')
            if (!tab) window.location.href = url
          } else {
            setNotice({ title: labels.error, tone: 'error' })
          }
          return
        }
        case 'checkout':
          await checkout(id)
      }
    },
    [checkout, labels, locale, loginHref, readingHref, router, signedIn, subscription],
  )

  const value: CheckoutContextValue = {
    labels,
    loading: account.status === 'loading',
    subscription,
    subscriptionType: account.entitlements.subscriptionType,
    processing,
    coupon,
    setCoupon: updateCoupon,
    choose,
  }

  return (
    <CheckoutContext.Provider value={value}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4 pb-[env(safe-area-inset-bottom)]">
        {notice ? (
          <div
            role={notice.tone === 'error' ? 'alert' : 'status'}
            className="pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-3xl bg-surface-raised p-2.5 pl-4 text-sm shadow-[var(--shadow-float)] ring-1 ring-line motion-safe:animate-fade-up"
          >
            <span
              aria-hidden
              className={cn('mt-1.5 grid size-8 shrink-0 place-items-center rounded-full', notice.tone === 'error' ? TONE_SOFT.danger : TONE_SOFT.accent)}
            >
              {notice.tone === 'error' ? <AlertCircle className="size-4" /> : <Info className="size-4" />}
            </span>
            <div className="min-w-0 flex-1 py-2">
              <p className="font-bold text-ink">{notice.title}</p>
              {notice.description ? <p className="mt-0.5 text-ink-muted">{notice.description}</p> : null}
            </div>
            <button type="button" onClick={() => setNotice(null)} aria-label={labels.fallback.close} className={iconButtonClass}>
              <X className="size-4" aria-hidden />
            </button>
          </div>
        ) : null}
      </div>
      <CheckoutFallbackDialog
        open={fallback !== null}
        onOpenChange={(open) => !open && setFallback(null)}
        checkoutUrl={fallback?.url ?? null}
        onRetry={() => {
          const plan = fallback?.plan
          setFallback(null)
          if (plan) void checkout(plan)
        }}
        labels={labels.fallback}
      />
    </CheckoutContext.Provider>
  )
}

/** Coupon field of v1 CouponInput: validate on button or Enter, show the applied code as a chip. */
export function CouponField({ className }: { className?: string }) {
  const { labels: L, coupon, setCoupon } = useCheckout()
  const [code, setCode] = useState('')
  const [validating, setValidating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const apply = async () => {
    if (!code.trim()) return
    setValidating(true)
    setError(null)
    try {
      const data = await validateCoupon(code.trim())
      if (!data) {
        setError(L.couponNoResponse)
      } else if (data.valid) {
        const { code: valid, discountType, discountValue, couponId } = data
        setCoupon({ code: valid, discountType, discountValue, couponId })
        setCode('')
      } else {
        setError(data.message || L.couponInvalid)
      }
    } catch (err) {
      setError(err instanceof NetworkError ? L.couponConnectionFailed : L.couponConnectionError)
    } finally {
      setValidating(false)
    }
  }

  if (coupon) {
    return (
      <div className={cn('flex items-center gap-3 rounded-full bg-surface-raised p-1.5 pl-2 shadow-[var(--shadow-card)] ring-1 ring-line', className)}>
        <span aria-hidden className={cn('grid size-9 shrink-0 place-items-center rounded-full', TONE_SOFT.success)}>
          <BadgeCheck className="size-4" />
        </span>
        <p className="min-w-0 flex-1 truncate text-sm">
          <span className="font-bold tracking-wide text-ink">{coupon.code}</span>{' '}
          <span className="font-semibold text-[hsl(152_60%_28%)] dark:text-[hsl(152_60%_70%)]">{discountLabel(coupon)}</span>
        </p>
        <button
          type="button"
          onClick={() => {
            setCoupon(null)
            setError(null)
          }}
          aria-label={L.couponRemove}
          className={iconButtonClass}
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
    )
  }

  return (
    <div className={className}>
      <label htmlFor="coupon-code" className="sr-only">
        {L.couponTitle}
      </label>
      <div className="flex gap-2 rounded-full bg-surface-raised p-1.5 shadow-[var(--shadow-card)] ring-1 ring-line transition focus-within:ring-2 focus-within:ring-accent/50 has-[[aria-invalid=true]]:ring-2 has-[[aria-invalid=true]]:ring-[hsl(4_70%_50%)]">
        <div className="relative min-w-0 flex-1">
          <Tag className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
          <input
            id="coupon-code"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                void apply()
              }
            }}
            placeholder={L.couponPlaceholder}
            disabled={validating}
            autoComplete="off"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'coupon-error' : undefined}
            className={cn(
              fieldClass,
              'h-11 rounded-full bg-transparent pl-10 pr-2 text-sm font-semibold uppercase tracking-wide ring-0 placeholder:font-normal placeholder:normal-case placeholder:tracking-normal hover:ring-0 focus:ring-0 focus-visible:outline-none aria-[invalid=true]:ring-0',
            )}
          />
        </div>
        <Button variant="ink" onClick={apply} disabled={!code.trim() || validating} className="shrink-0">
          {validating ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-label={L.processing} /> : L.couponApply}
        </Button>
      </div>
      {error ? (
        <p id="coupon-error" role="alert" className={cn(errorClass, 'flex items-center gap-1.5 px-4')}>
          <AlertCircle className="size-4 shrink-0" aria-hidden />
          {error}
        </p>
      ) : null}
    </div>
  )
}

/**
 * Plan card frame: marks the visitor's current plan (ring + badge) instead of "Popular".
 * The badge sits in the card's top-right corner (the card reserves the space).
 */
export function PlanFrame({
  planId,
  popular,
  dark,
  className,
  children,
}: {
  planId: PlanId
  popular?: boolean
  /** The featured plan is a dark island in both themes. */
  dark?: boolean
  className?: string
  children: ReactNode
}) {
  const { labels: L, subscription, subscriptionType } = useCheckout()
  const plan = PLANS.find((p) => p.id === planId)!
  const current = isCurrentPlan(plan, subscriptionType, subscription)
  return (
    <div data-theme={dark ? 'dark' : undefined} className={cn(className, current && 'ring-2 ring-[hsl(152_60%_40%)] dark:ring-[hsl(152_60%_60%)]')}>
      {current ? (
        <span
          className={cn(
            'absolute right-5 top-5 z-10 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold ring-1 ring-[hsl(152_60%_40%/0.25)]',
            TONE_SOFT.success,
          )}
        >
          <BadgeCheck className="size-3.5" aria-hidden />
          {L.currentPlan}
        </span>
      ) : popular ? (
        <span className="absolute right-5 top-5 z-10 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[linear-gradient(100deg,var(--color-ember-300),var(--color-sun-300))] px-3 py-1.5 text-xs font-bold text-ink-950 shadow-[0_8px_20px_-10px_hsl(14_90%_50%/0.6)]">
          <svg aria-hidden viewBox="0 0 32 32" className="size-3">
            <path d="M16 3c.8 6.6 3.4 9.2 10 10-6.6.8-9.2 3.4-10 10-.8-6.6-3.4-9.2-10-10 6.6-.8 9.2-3.4 10-10Z" fill="currentColor" />
          </svg>
          {L.popular}
        </span>
      ) : null}
      {children}
    </div>
  )
}

/** Button style per plan; `tone="onDark"` / `"primary"` for the highlighted plan (primary button). */
const VARIANT = { subtle: 'secondary', goldOutline: 'secondary', gold: 'ink' } as const

/** Buy / subscribe / manage button of a paid plan. */
export function PlanButton({ planId, tone }: { planId: PlanId; tone?: 'onDark' | 'primary' }) {
  const { labels: L, loading, processing, subscription, subscriptionType, choose } = useCheckout()
  const plan = PLANS.find((p) => p.id === planId)!
  const busy = processing === plan.id
  const current = isCurrentPlan(plan, subscriptionType, subscription)

  return (
    <button
      type="button"
      onClick={() => choose(plan.id)}
      disabled={processing !== null || loading}
      aria-busy={busy || undefined}
      className={buttonClass(tone ? 'primary' : VARIANT[plan.variant], 'lg', 'w-full')}
    >
      {busy ? (
        <>
          <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />
          {L.processing}
        </>
      ) : current ? (
        <>
          <Settings className="size-4" aria-hidden />
          {L.manageSubscription}
        </>
      ) : plan.isSubscription ? (
        L.subscribe
      ) : (
        L.buyNow
      )}
    </button>
  )
}
