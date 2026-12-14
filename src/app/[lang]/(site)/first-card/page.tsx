/** "Erste Karte" free flow (v1 pages/ErsteKarte.tsx): v1 meta texts, explainer on the server, the flow as an island. */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CARD_LINK_LABELS } from '@core/utils/cardLinks'
import { FIRST_CARD_META } from '@/features/reading/content'
import { FirstCardFlow } from '@/features/reading/FirstCardFlow.client'
import { FIRST_CARD_KEYS } from '@/features/reading/messages'
import { withoutBrand } from '@/features/reading/server'
import { EntertainmentDisclaimer, ToolCta, ToolExplainer, ToolLinks } from '@/features/reading/ToolContent'
import { ToolStage } from '@/features/reading/ui'
import { I18nProvider } from '@/i18n/client'
import { getTranslator, pickMessages } from '@/i18n/server'
import { isLocale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, webApplication } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { CardFan, PageHeader } from '@/ui/page'
import { Container } from '@/ui/primitives'
import { ContextLinks } from '@/features/links/ContextLinks'

type Props = PageProps<'/[lang]/first-card'>

async function resolveLocale(props: Props) {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await resolveLocale(props)
  const meta = FIRST_CARD_META[locale]
  return pageMetadata({
    locale,
    route: { key: 'firstCard' },
    title: meta.title,
    description: meta.description,
    image: { url: '/og/erste-karte.jpg', width: 1200, height: 630, alt: withoutBrand(meta.title) },
  })
}

export default async function FirstCardPage(props: Props) {
  const locale = await resolveLocale(props)
  const { t } = await getTranslator(locale)
  const messages = await pickMessages(locale, FIRST_CARD_KEYS)
  const meta = FIRST_CARD_META[locale]
  const title = withoutBrand(meta.title)
  const url = href(locale, { key: 'firstCard' })

  return (
    <div className="overflow-x-clip">
      <Container>
        <Breadcrumbs
          items={[
            { name: CARD_LINK_LABELS[locale].home, href: href(locale, { key: 'home' }) },
            { name: title, href: url },
          ]}
        />
        {/* The Star, The Fool, The Sun: a first step under a good sign. */}
        <PageHeader title={title} intro={meta.description} art={<CardFan ids={[10, 0, 19]} />} artOnMobile={false} className="pb-8 sm:pb-12" />

        <ToolStage aria-label={title} footer={<EntertainmentDisclaimer locale={locale} />}>
          <I18nProvider locale={locale} messages={messages}>
            <FirstCardFlow locale={locale} links={{ prices: href(locale, { key: 'prices' }), home: href(locale, { key: 'home' }) }} />
          </I18nProvider>
        </ToolStage>

        <ContextLinks locale={locale} set="free" exclude={['firstCard']} />
        <ToolExplainer locale={locale} page="erste-karte" />
        <ToolLinks locale={locale} exclude="firstCard" title={t('footer.platform')} />
        <ToolCta locale={locale} />
        <JsonLd data={webApplication({ url, name: title, description: meta.description, locale })} />
      </Container>
    </div>
  )
}
