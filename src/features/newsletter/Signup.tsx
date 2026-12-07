/**
 * "Daily horoscope by e-mail" panel for the horoscope pages (server part): the heading and
 * intro are server HTML, the form is a small island that receives only this language's copy.
 * Placed below the page's main content.
 */
import { getTranslator } from '@/i18n/server'
import { WESTERN_SIGNS, type WesternSign } from '@/routes/astro'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { cn } from '@/ui/cn'
import { h3Class, overlinePillClass, panelClass } from '@/ui/page'
import { FORM_COPY } from './copy'
import { NewsletterSignup } from './Signup.client'

export async function DailyHoroscopeSignup({
  locale,
  sign,
  source,
  className,
}: {
  locale: Locale
  sign?: WesternSign
  source: 'daily' | 'overview'
  className?: string
}) {
  const { t } = await getTranslator(locale)
  const copy = FORM_COPY[locale]
  const signs = WESTERN_SIGNS.map((s) => ({ value: s, label: t(`zodiac.${s}`) }))
  const headingId = `daily-horoscope-mail-${source}`
  return (
    <section aria-labelledby={headingId} className={cn(panelClass, 'relative isolate overflow-hidden p-6 sm:p-9 lg:p-10', className)}>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-40 bg-[linear-gradient(to_bottom,var(--accent-soft),transparent)] opacity-70"
      />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start lg:gap-12">
        <div>
          <p className={overlinePillClass}>{copy.eyebrow}</p>
          <h2 id={headingId} className={cn(h3Class, 'mt-4 font-serif')}>
            {copy.title}
          </h2>
          <p className="mt-3 max-w-prose leading-relaxed text-ink-muted">{copy.intro}</p>
        </div>
        <NewsletterSignup copy={copy} locale={locale} signs={signs} defaultSign={sign} source={source} privacyHref={href(locale, { key: 'privacy' })} />
      </div>
    </section>
  )
}
