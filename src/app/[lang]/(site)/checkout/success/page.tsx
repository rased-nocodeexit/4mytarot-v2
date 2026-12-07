import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CardFan, panelClass } from '@/ui/page'
import { cn } from '@/ui/cn'
import { Suspense } from 'react'
import { CheckoutSuccess, VerifyingMark } from '@/features/billing/CheckoutSuccess.client'
import { I18nProvider } from '@/i18n/client'
import { getTranslator, pickMessages } from '@/i18n/server'
import { isLocale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { privateMetadata } from '@/seo/metadata'
import { Container } from '@/ui/primitives'

type Props = PageProps<'/[lang]/checkout/success'>

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang } = await props.params
  if (!isLocale(lang)) return {}
  const { t } = await getTranslator(lang)
  return privateMetadata(t('checkout.successTitle'))
}

/** Return page of Stripe Checkout (v1 CheckoutSuccess, private + noindex). */
export default async function CheckoutSuccessPage(props: Props) {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  const [{ t }, messages] = await Promise.all([getTranslator(lang), pickMessages(lang, ['checkout.'])])
  const planNames = {
    single: t('pricesPage.single.name'),
    premium: t('pricesPage.premium.name'),
    monthly: t('pricesPage.abo.name'),
    yearly: t('pricesPage.yearly.name'),
    trial: t('pricesPage.trial.name'),
  }
  return (
    <div className="relative isolate overflow-x-clip">
      <div aria-hidden className="lumen-aurora pointer-events-none absolute -inset-x-40 -top-24 -z-10 h-[34rem] opacity-70 blur-3xl" />

      <Container className="pb-16 pt-6 sm:pb-24 sm:pt-10">
        <CardFan ids={[19, 21, 10]} className="relative z-10 -mb-10 max-w-[17rem] sm:-mb-14 sm:max-w-[20rem]" />
        <div className={cn(panelClass, 'relative mx-auto max-w-xl px-6 pb-10 pt-16 text-center shadow-[var(--shadow-float)] sm:px-12 sm:pb-14 sm:pt-20')}>
          <I18nProvider locale={lang} messages={messages}>
            <Suspense
              fallback={
                <div role="status" className="flex flex-col items-center gap-6 py-4">
                  <VerifyingMark />
                  <p className="text-lg font-semibold text-ink-muted">{t('checkout.verifying')}</p>
                </div>
              }
            >
              <CheckoutSuccess
                readingHref={href(lang, { key: 'reading' })}
                profileHref={href(lang, { key: 'profile' })}
                pricesHref={href(lang, { key: 'prices' })}
                planNames={planNames}
              />
            </Suspense>
          </I18nProvider>
        </div>
      </Container>
    </div>
  )
}
