/**
 * Public partner application (v1 Partner.tsx). The heading and intro are the page's own
 * per-language texts (v1 used them for title/description so the page no longer shared the
 * home page's metadata); the form is a client island posting to /api/partners/register.
 */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Handshake } from 'lucide-react'
import { PartnerSignupForm } from '@/features/partner/PartnerSignupForm.client'
import { PARTNER_STRINGS } from '@/features/partner/signup'
import { getTranslator } from '@/i18n/server'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, webPage } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { CardFan, h3Class, PageHeader, panelClass } from '@/ui/page'
import { Container } from '@/ui/primitives'

type Props = PageProps<'/[lang]/partner'>

async function resolveLocale(props: Props): Promise<Locale> {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await resolveLocale(props)
  const L = PARTNER_STRINGS[locale]
  return pageMetadata({
    locale,
    route: { key: 'partner' },
    title: `${L.title} | 4mytarot`,
    description: L.subtitle,
  })
}

export default async function PartnerPage(props: Props) {
  const locale = await resolveLocale(props)
  const { t } = await getTranslator(locale)
  const L = PARTNER_STRINGS[locale]
  const url = href(locale, { key: 'partner' })

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(locale, { key: 'home' }) },
          { name: L.title, href: url },
        ]}
      />
      <div className="grid gap-6 pb-16 sm:pb-24 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <PageHeader title={L.title} intro={L.subtitle} className="pb-2 sm:pb-6" />
          <CardFan ids={[66, 37, 73]} className="hidden max-w-[24rem] lg:block" />
        </div>

        <section aria-labelledby="partner-form" className={cn(panelClass, 'relative isolate overflow-hidden lg:mt-12')}>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-48 bg-[linear-gradient(to_bottom,var(--accent-soft),transparent)] opacity-70"
          />
          <div className="p-5 sm:p-9 lg:p-10">
            <div className="mb-8 flex items-center gap-4">
              <span
                aria-hidden
                className="grid size-12 shrink-0 place-items-center rounded-2xl bg-surface-raised text-accent shadow-[var(--shadow-card)] ring-1 ring-line"
              >
                <Handshake className="size-5" strokeWidth={1.9} />
              </span>
              <h2 id="partner-form" className={cn(h3Class, 'text-[1.6rem] sm:text-[2rem]')}>
                {L.title}
              </h2>
            </div>
            <PartnerSignupForm locale={locale} strings={L} termsHref={href(locale, { key: 'affiliateTerms' })} />
          </div>
        </section>
      </div>

      <JsonLd data={webPage({ url, name: L.title, description: L.subtitle, locale })} />
    </Container>
  )
}
