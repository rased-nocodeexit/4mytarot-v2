'use client'

import Link from 'next/link'
import { Cookie } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { buttonClass } from '@/ui/primitives'
import { CONSENT_KEY, consentOutdated } from './consent'

/**
 * Cookie consent (CH nDSG / EU GDPR). Same storage key and shape as v1, so choices made
 * on the old site carry over; a choice is asked again after a year. Google tags run in
 * Consent Mode (<Analytics>): no cookies until "analytics" / "marketing" is granted.
 * The banner is a fixed overlay, so it never shifts layout (CLS). It is server-rendered into
 * every page and shown by CSS while html[data-consent=none] is set (the layout inlines a tiny
 * script in <head> that sets it before the first paint), so first-time visitors see it with the
 * first paint instead of after hydration — on phones it is often the largest element (LCP).
 */

export { CONSENT_KEY }
export const CONSENT_EVENT = '4mytarot:consent'
const OPEN_EVENT = '4mytarot:open-consent'

export interface Consent {
  essential: true
  analytics: boolean
  marketing: boolean
  /** When the choice was made: ms since epoch (v1 format; older v2 builds wrote an ISO string). */
  timestamp?: number | string
}

export function readConsent(): Consent | null {
  try {
    const raw = localStorage.getItem(CONSENT_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<Consent>
    // Expired, or marketing granted before the marketing providers changed: ask again (and
    // until then nothing beyond the essentials runs).
    if (consentOutdated(parsed)) return null
    return { essential: true, analytics: Boolean(parsed.analytics), marketing: Boolean(parsed.marketing), timestamp: parsed.timestamp }
  } catch {
    return null
  }
}

function saveConsent(consent: Omit<Consent, 'essential' | 'timestamp'>) {
  const value: Consent = { essential: true, ...consent, timestamp: Date.now() }
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(value))
  } catch {}
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: value }))
}

export function CookieSettingsLink({ label, className }: { label: string; className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}
      className={cn('text-left text-sm text-ink-muted hover:text-accent', className)}
    >
      {label}
    </button>
  )
}

export function CookieConsent({ privacyHref }: { privacyHref: string }) {
  const { t } = useI18n()
  // null = not decided on the client yet: the server-rendered banner is shown by CSS only.
  const [open, setOpen] = useState<boolean | null>(null)
  const [custom, setCustom] = useState(false)
  const [analytics, setAnalytics] = useState(false)
  const [marketing, setMarketing] = useState(false)

  useEffect(() => {
    // localStorage exists only in the browser, so the stored choice is read after hydration.
    const stored = readConsent()
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(!stored)
    if (stored) {
      setAnalytics(stored.analytics)
      setMarketing(stored.marketing)
    }
    const reopen = () => {
      setCustom(true)
      setOpen(true)
    }
    window.addEventListener(OPEN_EVENT, reopen)
    return () => window.removeEventListener(OPEN_EVENT, reopen)
  }, [])

  if (open === false) return null

  const decide = (a: boolean, m: boolean) => {
    saveConsent({ analytics: a, marketing: m })
    delete document.documentElement.dataset.consent
    setOpen(false)
  }

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="consent-title"
      className={cn(
        'fixed inset-x-3 bottom-3 isolate z-50 mx-auto max-h-[calc(100dvh-1.5rem)] max-w-xl overflow-y-auto rounded-3xl bg-surface-raised/95 p-4 shadow-[var(--shadow-float)] ring-1 ring-line backdrop-blur-xl sm:inset-x-6 sm:bottom-6 sm:p-6',
        open === null && 'hidden [[data-consent=none]_&]:block',
      )}
    >
      <div aria-hidden className="lumen-aurora pointer-events-none absolute inset-x-0 top-0 -z-10 h-28 opacity-40 blur-2xl" />
      <div className="flex items-start gap-4">
        <span aria-hidden className="hidden size-11 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent sm:grid">
          <Cookie className="size-5" strokeWidth={1.9} />
        </span>
        <div className="min-w-0">
          <p id="consent-title" className="font-serif text-[1.15rem] font-[450] leading-tight tracking-[-0.01em] text-ink sm:text-[1.45rem]">
            {t('cookies.title')}
          </p>
          {/* v1's subtitle under the title. Phones get the compact banner (no icon, no subtitle), so it
              leaves the card draw of the landing pages in view. */}
          <p className="mt-0.5 hidden text-[0.8rem] font-medium text-accent sm:block">{t('cookies.subtitle')}</p>
          <p className="mt-1 text-[0.8rem] leading-snug text-ink-muted sm:mt-1.5 sm:text-sm sm:leading-relaxed">
            {t('cookies.description')}{' '}
            <Link href={privacyHref} className="font-semibold text-link underline decoration-accent/40 underline-offset-2 hover:decoration-accent">
              {t('cookies.privacyLink')}
            </Link>
          </p>
        </div>
      </div>
      {custom ? (
        <fieldset className="mt-5 space-y-2 text-sm">
          <legend className="sr-only">{t('cookies.customize')}</legend>
          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl bg-surface-sunken px-4 py-3 ring-1 ring-line cursor-default opacity-75">
            <span className="min-w-0">
              <strong className="block font-semibold text-ink">{t('cookies.essential')}</strong>
              <span className="text-ink-muted">{t('cookies.essentialDesc')}</span>
            </span>
            <input type="checkbox" checked disabled  className="peer sr-only" />
            <span
              aria-hidden
              className="relative h-7 w-12 shrink-0 rounded-full bg-ink/15 transition peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--focus)] after:absolute after:left-1 after:top-1 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl bg-surface-sunken px-4 py-3 ring-1 ring-line">
            <span className="min-w-0">
              <strong className="block font-semibold text-ink">{t('cookies.analytics')}</strong>
              <span className="text-ink-muted">{t('cookies.analyticsDesc')}</span>
            </span>
            <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} className="peer sr-only" />
            <span
              aria-hidden
              className="relative h-7 w-12 shrink-0 rounded-full bg-ink/15 transition peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--focus)] after:absolute after:left-1 after:top-1 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl bg-surface-sunken px-4 py-3 ring-1 ring-line">
            <span className="min-w-0">
              <strong className="block font-semibold text-ink">{t('cookies.marketing')}</strong>
              <span className="text-ink-muted">{t('cookies.marketingDesc')}</span>
            </span>
            <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} className="peer sr-only" />
            <span
              aria-hidden
              className="relative h-7 w-12 shrink-0 rounded-full bg-ink/15 transition peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--focus)] after:absolute after:left-1 after:top-1 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5"
            />
          </label>
        </fieldset>
      ) : null}
      <div className="mt-3 grid grid-cols-2 gap-2 sm:mt-5 sm:flex sm:flex-wrap sm:items-center">
        <button type="button" className={buttonClass('primary', 'md', 'sm:order-1')} onClick={() => decide(true, true)}>
          {t('cookies.acceptAll')}
        </button>
        <button type="button" className={buttonClass('secondary', 'md', 'sm:order-2')} onClick={() => decide(false, false)}>
          {t('cookies.rejectAll')}
        </button>
        {custom ? (
          <button type="button" className={buttonClass('ghost', 'md', 'col-span-2 max-sm:min-h-9 max-sm:py-1 sm:order-3 sm:ml-auto')} onClick={() => decide(analytics, marketing)}>
            {t('cookies.saveSelection')}
          </button>
        ) : (
          <button type="button" className={buttonClass('ghost', 'md', 'col-span-2 max-sm:min-h-9 max-sm:py-1 sm:order-3 sm:ml-auto')} onClick={() => setCustom(true)}>
            {t('cookies.customize')}
          </button>
        )}
      </div>
    </div>
  )
}
