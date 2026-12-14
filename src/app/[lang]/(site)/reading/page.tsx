/**
 * Main tarot reading (v1 pages/Legung.tsx). Server HTML: title, intro, entertainment
 * notice, the visible FAQ (v1 only had it as JSON-LD), the long-form explainer and tool
 * links. The reading itself is the <ReadingTool> island on the tool stage.
 */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GROUP_PAGE_LABELS } from '@core/data/tarotGroupContent'
import { CARD_LINK_LABELS } from '@core/utils/cardLinks'
import { READING_FLOW_KEYS } from '@/features/reading/messages'
import { ReadingTool } from '@/features/reading/ReadingTool.client'
import { withoutBrand } from '@/features/reading/server'
import { EntertainmentDisclaimer, ToolCta, ToolExplainer, ToolLinks } from '@/features/reading/ToolContent'
import { FaqBlock, ToolStage } from '@/features/reading/ui'
import { I18nProvider } from '@/i18n/client'
import { getTranslator, pickMessages } from '@/i18n/server'
import { isLocale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, faqPage, webApplication } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { CardFan, PageHeader } from '@/ui/page'
import { Container } from '@/ui/primitives'
import { ContextLinks } from '@/features/links/ContextLinks'

type Props = PageProps<'/[lang]/reading'>

const FAQ_KEYS = ['howWorks', 'topics', 'layouts', 'reversed', 'anonymous'] as const

async function resolveLocale(props: Props) {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await resolveLocale(props)
  const { t } = await getTranslator(locale)
  return pageMetadata({
    locale,
    route: { key: 'reading' },
    title: t('reading.meta.title'),
    description: t('reading.meta.description'),
    image: { url: '/og/legung.jpg', width: 1200, height: 630, alt: withoutBrand(t('reading.meta.title')) },
  })
}

export default async function ReadingPage(props: Props) {
  const locale = await resolveLocale(props)
  const { t } = await getTranslator(locale)
  const messages = await pickMessages(locale, READING_FLOW_KEYS)
  const url = href(locale, { key: 'reading' })
  const title = withoutBrand(t('reading.meta.title'))
  const faq = FAQ_KEYS.map((k) => ({ question: t(`reading.faq.${k}.q`), answer: t(`reading.faq.${k}.a`) }))

  return (
    <div className="overflow-x-clip">
      <Container>
        <Breadcrumbs
          items={[
            { name: CARD_LINK_LABELS[locale].home, href: href(locale, { key: 'home' }) },
            { name: title, href: url },
          ]}
        />
        {/* The Lovers, The Magician, The Chariot: love, the reading itself, the way ahead. */}
        <PageHeader title={title} intro={t('reading.meta.description')} art={<CardFan ids={[6, 1, 7]} />} artOnMobile={false} className="pb-8 sm:pb-12" />

        <ToolStage aria-label={t('nav.reading')} footer={<EntertainmentDisclaimer locale={locale} />}>
          <I18nProvider locale={locale} messages={messages}>
            <ReadingTool
              locale={locale}
              links={{
                prices: href(locale, { key: 'prices' }),
                astroProfile: href(locale, { key: 'astroProfile' }),
                myReadings: href(locale, { key: 'myReadings' }),
              }}
            />
          </I18nProvider>
        </ToolStage>

        <FaqBlock title={GROUP_PAGE_LABELS[locale].faq} items={faq} className="pt-16 sm:pt-20" />
        <ContextLinks locale={locale} set="free" exclude={['reading']} />
        <ToolExplainer locale={locale} page="legung" />
        <ToolLinks locale={locale} exclude="reading" title={t('footer.platform')} />
        <ToolCta locale={locale} to="premium" />

        <JsonLd data={[webApplication({ url, name: title, description: t('reading.meta.description'), locale }), faqPage(faq)]} />
      </Container>
    </div>
  )
}
