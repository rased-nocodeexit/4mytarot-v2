/**
 * Rauhnächte (v1 pages/Rauhnaechte.tsx), German only: a custom of the Alpine and
 * German-speaking regions. The season label follows the Zurich date (recomputed hourly);
 * the twelve nights with their questions are in the HTML, the drawn cards in the browser.
 */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { seasonLabel } from '@core/utils/rauhnaechte'
import { RAUHNAECHTE_COPY } from '@/features/reading/content'
import { AGE_GATE_KEYS } from '@/features/reading/messages'
import { RauhnaechteTool } from '@/features/reading/RauhnaechteTool.client'
import { cardDirectory, currentRauhnachtSeason } from '@/features/reading/server'
import { EntertainmentDisclaimer, ToolCta, ToolExplainer, ToolLinks } from '@/features/reading/ToolContent'
import { ToolStage } from '@/features/reading/ui'
import { I18nProvider } from '@/i18n/client'
import { getTranslator, pickMessages } from '@/i18n/server'
import { href } from '@/routes/registry'
import { JsonLd, webApplication } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { CardFan, PageHeader } from '@/ui/page'
import { Container } from '@/ui/primitives'

type Props = PageProps<'/[lang]/rauhnaechte'>

async function resolveLocale(props: Props) {
  const { lang } = await props.params
  if (lang !== 'de') notFound()
  return 'de' as const
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await resolveLocale(props)
  const label = seasonLabel(await currentRauhnachtSeason())
  return pageMetadata({
    locale,
    route: { key: 'rauhnaechte' },
    title: RAUHNAECHTE_COPY.title(label),
    description: RAUHNAECHTE_COPY.description(label),
  })
}

export default async function RauhnaechtePage(props: Props) {
  const locale = await resolveLocale(props)
  const [{ t }, { names, lexicon }, season, messages] = await Promise.all([
    getTranslator(locale),
    cardDirectory(locale),
    currentRauhnachtSeason(),
    pickMessages(locale, AGE_GATE_KEYS),
  ])
  const label = seasonLabel(season)
  const url = href(locale, { key: 'rauhnaechte' })

  return (
    <div className="overflow-x-clip">
      <Container>
        <Breadcrumbs
          items={[
            { name: RAUHNAECHTE_COPY.home, href: href(locale, { key: 'home' }) },
            { name: RAUHNAECHTE_COPY.h1(label), href: url },
          ]}
        />
        {/* The Star, The Moon, Temperance: the long nights between the years. */}
        <PageHeader
          title={RAUHNAECHTE_COPY.h1(label)}
          intro={RAUHNAECHTE_COPY.lead}
          art={<CardFan ids={[10, 18, 14]} />}
          artOnMobile={false}
          className="pb-8 sm:pb-12"
        />
        <ToolStage aria-label={RAUHNAECHTE_COPY.h1(label)} footer={<EntertainmentDisclaimer locale={locale} />} bodyClassName="px-3 sm:px-8">
          <I18nProvider locale={locale} messages={messages}>
            <RauhnaechteTool season={season} names={names} lexicon={lexicon} />
          </I18nProvider>
        </ToolStage>
        <ToolExplainer locale={locale} page="rauhnaechte" />
        <ToolLinks locale={locale} title={t('footer.platform')} />
        <ToolCta locale={locale} />
        <JsonLd data={webApplication({ url, name: RAUHNAECHTE_COPY.h1(label), description: RAUHNAECHTE_COPY.description(label), locale })} />
      </Container>
    </div>
  )
}
