/**
 * Chinese zodiac comparison (v1 ChineseZodiacComparison): server heading, intro and animal
 * links; the selector / birth-year quiz / results are one client island reading
 * ?sign1=&sign2= after mount. Explainer: content/pages/<lang>/chinesische-sternzeichen-vergleich.md.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CHINESE_ZODIAC_SIGNS } from '@core/data/chineseZodiacSigns'
import { AstroExplainer } from '@/features/astro/AstroExplainer'
import { ChineseComparisonTool } from '@/features/astro/compat/ChineseComparisonTool.client'
import { v1Title } from '@/features/astro/compat/logic'
import { COMMON_KEYS, chineseSignHrefs } from '@/features/astro/compat/server'
import { PairMedallions, SignBadge, cardClass } from '@/features/astro/lumen'
import { astroOgImage } from '@/features/astro/shared'
import { CHINESE_TINTS } from '@/features/astro/zodiac/tints'
import { I18nProvider } from '@/i18n/client'
import { getTranslator, pickMessages } from '@/i18n/server'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, webApplication } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { PageHeader, h2Class } from '@/ui/page'
import { Container } from '@/ui/primitives'

type Props = { params: Promise<{ lang: string }> }

async function resolveLocale(props: Props): Promise<Locale> {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await resolveLocale(props)
  const { t } = await getTranslator(locale)
  return pageMetadata({
    locale,
    route: { key: 'chineseZodiacComparison' },
    // v1: "<title> | 4mytarot"
    title: v1Title(`${t('chineseComparison.title')} | 4mytarot`),
    description: t('chineseComparison.meta.description'),
    image: astroOgImage('compatibility', t('chineseComparison.title')),
  })
}

export default async function ChineseZodiacComparisonPage(props: Props) {
  const locale = await resolveLocale(props)
  const { t } = await getTranslator(locale)
  const url = href(locale, { key: 'chineseZodiacComparison' })
  const signHrefs = chineseSignHrefs(locale)
  const messages = await pickMessages(locale, ['chineseComparison.', 'chineseQuiz.', 'chineseZodiac.', 'chineseElement.', ...COMMON_KEYS])
  const pair = <PairMedallions first={{ tint: CHINESE_TINTS.earth, symbol: '🐉', emoji: true }} second={{ tint: CHINESE_TINTS.wood, symbol: '🐰', emoji: true }} />

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(locale, { key: 'home' }) },
          { name: t('nav.astrology.chineseSigns'), href: href(locale, { key: 'chineseSigns' }) },
          { name: t('nav.astrology.chineseComparison'), href: url },
        ]}
      />

      <PageHeader title={t('chineseComparison.title')} intro={t('chineseComparison.subtitle')} art={pair} artOnMobile={false} />

      <I18nProvider locale={locale} messages={messages}>
        <ChineseComparisonTool signHrefs={signHrefs} pricesHref={href(locale, { key: 'prices' })} />
      </I18nProvider>

      <nav aria-labelledby="cc-signs" className="py-10 sm:py-14">
        <h2 id="cc-signs" className={cn(h2Class, 'mb-8 sm:mb-10')}>
          {t('nav.astrology.chineseSigns')}
        </h2>
        <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-3 lg:grid-cols-4">
          {CHINESE_ZODIAC_SIGNS.map((s) => (
            <li key={s.key}>
              <Link
                href={signHrefs[s.key]}
                className={cn(cardClass, 'group flex min-h-16 items-center gap-3.5 rounded-3xl p-2.5 pr-4 text-ink no-underline transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-float)] hover:ring-accent/40 motion-reduce:transform-none')}
              >
                <SignBadge tint={CHINESE_TINTS[s.element]} symbol={s.emoji} emoji size="sm" className="size-11" />
                <span className="font-serif text-[1.15rem] leading-tight group-hover:text-accent">{t(`chineseZodiac.${s.key}`)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <AstroExplainer locale={locale} page="chinesische-sternzeichen-vergleich" aside={pair} />

      <JsonLd
        data={webApplication({
          url,
          name: t('chineseComparison.title'),
          description: t('chineseComparison.meta.description'),
          locale,
        })}
      />
    </Container>
  )
}
