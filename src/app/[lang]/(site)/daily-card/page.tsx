/** Daily card (v1 pages/Tageskarte.tsx): title, intro and SEO text on the server, the draw as an island. */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CARD_LINK_LABELS } from '@core/utils/cardLinks'
import { DailyCardTool, DailyGreeting } from '@/features/reading/DailyCardTool.client'
import { DAILY_CARD_KEYS } from '@/features/reading/messages'
import { EntertainmentDisclaimer, ToolCta, ToolExplainer, ToolLinks } from '@/features/reading/ToolContent'
import { ToolStage } from '@/features/reading/ui'
import { ContextLinks } from '@/features/links/ContextLinks'
import { SpreadLinks } from '@/features/spreads/SpreadLinks'
import { I18nProvider } from '@/i18n/client'
import { getTranslator, pickMessages } from '@/i18n/server'
import { isLocale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, webApplication } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { CardFan, PageHeader } from '@/ui/page'
import { Container } from '@/ui/primitives'

type Props = PageProps<'/[lang]/daily-card'>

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
    route: { key: 'dailyCard' },
    title: t('dailyCard.meta.title'),
    description: t('dailyCard.meta.description'),
    image: { url: '/og/tageskarte.jpg', width: 1200, height: 630, alt: t('dailyCard.h1') },
  })
}

export default async function DailyCardPage(props: Props) {
  const locale = await resolveLocale(props)
  const { t } = await getTranslator(locale)
  const messages = await pickMessages(locale, DAILY_CARD_KEYS)
  const url = href(locale, { key: 'dailyCard' })

  return (
    <div className="overflow-x-clip">
      <Container>
        <Breadcrumbs
          items={[
            { name: CARD_LINK_LABELS[locale].home, href: href(locale, { key: 'home' }) },
            { name: t('dailyCard.title'), href: url },
          ]}
        />
        <I18nProvider locale={locale} messages={messages}>
          {/* The Moon, The Sun, The Star: the day from morning to night. */}
          <PageHeader
            eyebrow={<DailyGreeting />}
            // The h1 carries the search term ("Tarot Tageskarte kostenlos ziehen"); the short label stays in the breadcrumb.
            title={t('dailyCard.h1')}
            intro={
              <>
                <p>{t('dailyCard.subtitle')}</p>
                <p className="mt-3 text-base sm:text-lg">{t('dailyCard.seo.intro')}</p>
              </>
            }
            art={<CardFan ids={[18, 19, 10]} />}
            artOnMobile={false}
            className="pb-8 sm:pb-12"
          />
          <ToolStage
            aria-label={t('dailyCard.title')}
            footer={
              <div className="space-y-2">
                <EntertainmentDisclaimer locale={locale} />
                <p className="pl-9 text-sm leading-relaxed text-ink-muted">{t('dailyCard.disclaimer')}</p>
              </div>
            }
          >
            <DailyCardTool locale={locale} readingHref={href(locale, { key: 'reading' })} />
          </ToolStage>
        </I18nProvider>

        <ToolExplainer locale={locale} page="tageskarte" />
        <ContextLinks locale={locale} set="free" />
        <SpreadLinks locale={locale} tool="dailyCard" />
        <ToolLinks locale={locale} exclude="dailyCard" title={t('footer.platform')} />
        <ToolCta locale={locale} />
        <JsonLd data={webApplication({ url, name: t('dailyCard.title'), description: t('dailyCard.meta.description'), locale })} />
      </Container>
    </div>
  )
}
