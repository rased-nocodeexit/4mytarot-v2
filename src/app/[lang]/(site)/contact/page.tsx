/**
 * Contact (v1 Kontakt): notice + form island posting to /api/contact.
 *
 * Page kit: PageHeader with a card fan (desktop) → the notice beside the form panel.
 */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { AlertCircle } from 'lucide-react'
import { ContactForm } from '@/features/contact/ContactForm.client'
import { metadataFromKeys } from '@/features/legal/server'
import { I18nProvider } from '@/i18n/client'
import { getTranslator, pickMessages } from '@/i18n/server'
import { isLocale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, webPage } from '@/seo/jsonld'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { CardArt, CardFan, PageHeader } from '@/ui/page'
import { Container } from '@/ui/primitives'

type Props = PageProps<'/[lang]/contact'>

async function locale(props: Props) {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  return metadataFromKeys(await locale(props), { key: 'contact' }, 'contact')
}

export default async function ContactPage(props: Props) {
  const lang = await locale(props)
  const [{ t }, messages] = await Promise.all([
    getTranslator(lang),
    pickMessages(lang, ['contact.form.', 'contact.success.', 'contact.error.', 'contact.toast.']),
  ])
  const url = href(lang, { key: 'contact' })

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(lang, { key: 'home' }) },
          { name: t('nav.contact'), href: url },
        ]}
      />

      <PageHeader
        title={t('contact.title')}
        intro={t('contact.subtitle')}
        art={<CardFan ids={[46, 10, 47]} className="max-w-[22rem]" />}
        artOnMobile={false}
        className="lg:pb-6"
      />

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 pb-16 sm:pb-24 lg:grid-cols-[19rem_minmax(0,1fr)] lg:gap-8">
        <aside className="space-y-5 lg:sticky lg:top-28">
          <div className="relative isolate overflow-hidden rounded-3xl bg-[hsl(40_100%_96%)] p-6 ring-1 ring-[hsl(38_80%_82%)] dark:bg-[hsl(40_100%_55%/0.07)] dark:ring-[hsl(40_90%_60%/0.22)] sm:p-7">
            <span
              aria-hidden
              className="grid size-11 place-items-center rounded-2xl bg-[hsl(40_100%_90%)] text-[hsl(30_80%_30%)] dark:bg-[hsl(40_100%_55%/0.15)] dark:text-[hsl(40_95%_72%)]"
            >
              <AlertCircle className="size-5" strokeWidth={1.9} />
            </span>
            <p className="mt-5 font-serif text-[1.45rem] font-[450] leading-tight text-ink">{t('contact.notice.title')}</p>
            <p className="mt-2 text-[0.97rem] leading-relaxed text-ink-muted">{t('contact.notice.text')}</p>
          </div>
          <div aria-hidden className="relative hidden h-56 overflow-hidden rounded-3xl ring-1 ring-line lg:block">
            <CardArt
              cardId={36}
              sizes="304px"
              className="absolute inset-0 aspect-auto size-full scale-[1.18] rounded-none object-cover object-[50%_30%] shadow-none ring-0"
            />
            <span className="absolute inset-0 rounded-3xl ring-1 ring-inset ring-ink/10" />
          </div>
        </aside>

        <I18nProvider locale={lang} messages={messages}>
          <ContactForm privacyHref={href(lang, { key: 'privacy' })} />
        </I18nProvider>
      </div>

      <JsonLd data={webPage({ url, name: t('contact.title'), description: t('contact.meta.description'), locale: lang, type: 'ContactPage' })} />
    </Container>
  )
}
