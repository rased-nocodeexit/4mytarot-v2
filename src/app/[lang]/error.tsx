'use client'

import { AlertTriangle, Home, RefreshCw } from 'lucide-react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEffect } from 'react'
import { useI18n } from '@/i18n/client'
import { isLocale } from '@/routes/locales'
import { buttonClass } from '@/ui/primitives'

/**
 * v1 ErrorBoundary for every page under a locale (public site, member area, partner
 * portal): retry, back to the home page, and the message in development only.
 * Rendered inside the [lang] layout, so the translations are available.
 */
export default function LocaleError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t } = useI18n()
  const params = useParams<{ lang?: string }>()
  const lang = params.lang && isLocale(params.lang) ? params.lang : 'de'

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="relative isolate grid min-h-[80vh] place-items-center overflow-hidden px-4 py-20">
      <div aria-hidden className="lumen-aurora pointer-events-none absolute -inset-x-40 -top-40 h-[34rem] -z-10 opacity-70 blur-2xl" />
      <div aria-hidden className="lumen-dots pointer-events-none absolute inset-x-0 top-10 -z-10 mx-auto h-80 max-w-3xl" />
      <div className="w-full max-w-xl rounded-3xl bg-surface-raised/90 p-7 text-center shadow-[var(--shadow-float)] ring-1 ring-line backdrop-blur-xl motion-safe:animate-fade-up sm:p-12">
        <span
          aria-hidden
          className="mx-auto grid size-16 place-items-center rounded-3xl bg-[hsl(4_90%_95%)] text-[hsl(4_70%_42%)] ring-8 ring-[hsl(4_90%_95%)]/40 dark:bg-[hsl(4_90%_60%/0.14)] dark:text-[hsl(4_90%_76%)] dark:ring-[hsl(4_90%_60%/0.06)]"
        >
          <AlertTriangle className="size-7" />
        </span>
        <h1 className="mt-7 text-[2.2rem] leading-[1.06] text-ink sm:text-5xl">{t('checkout.errorTitle')}</h1>
        <p className="mx-auto mt-4 max-w-md text-lg leading-relaxed text-ink-muted">{t('errorBoundary.description')}</p>
        {process.env.NODE_ENV === 'development' ? (
          <pre className="mt-6 max-h-40 overflow-auto rounded-2xl bg-surface-sunken p-4 text-left font-mono text-xs leading-relaxed text-[hsl(4_70%_42%)] ring-1 ring-line dark:text-[hsl(4_90%_76%)]">
            {error.message}
          </pre>
        ) : null}
        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" onClick={reset} className={buttonClass('secondary', 'lg')}>
            <RefreshCw className="size-4" aria-hidden />
            {t('common.retry')}
          </button>
          {/* A plain link: after an error a full page load is the safest way home. */}
          <Link href={`/${lang}/`} className={buttonClass('primary', 'lg')}>
            <Home className="size-4" aria-hidden />
            {t('errorBoundary.goHome')}
          </Link>
        </div>
      </div>
    </div>
  )
}
