/**
 * Western zodiac comparison (v1 ZodiacComparison): heading, intro and the sign links are
 * server HTML; the selector / birth-date quiz / results are one client island that also
 * reads ?sign1=&sign2= after mount. Explainer from content/pages/<lang>/sternzeichen-vergleich.md.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ZODIAC_SIGNS } from '@core/data/zodiacSigns'
import { AstroExplainer } from '@/features/astro/AstroExplainer'
import { v1Title } from '@/features/astro/compat/logic'
import { COMMON_KEYS, WESTERN_SIGN_KEYS, westernSignHrefs } from '@/features/astro/compat/server'
import { ZodiacComparisonTool } from '@/features/astro/compat/ZodiacComparisonTool.client'
import { PairMedallions, SignBadge, cardClass } from '@/features/astro/lumen'
import { astroOgImage } from '@/features/astro/shared'
import { WESTERN_TINTS } from '@/features/astro/zodiac/tints'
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
  const title = v1Title(t('zodiacComparison.meta.title'))
  return pageMetadata({
    locale,
    route: { key: 'zodiacComparison' },
    title,
    description: t('zodiacComparison.meta.description'),
    image: astroOgImage('compatibility', t('zodiacComparison.title')),
  })
}

export default async function ZodiacComparisonPage(props: Props) {
  const locale = await resolveLocale(props)
  const { t } = await getTranslator(locale)
  const url = href(locale, { key: 'zodiacComparison' })
  const signHrefs = westernSignHrefs(locale)
  const messages = await pickMessages(locale, [
    'zodiacComparison.',
    'zodiacQuiz.',
    'moonCompatibility.',
    'zodiac.compatibility.',
    'element.',
    'quality.',
    'ruler.',
    ...WESTERN_SIGN_KEYS,
    ...COMMON_KEYS,
  ])
  const pair = <PairMedallions first={{ tint: WESTERN_TINTS.fire, symbol: '♌' }} second={{ tint: WESTERN_TINTS.air, symbol: '♒' }} />

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(locale, { key: 'home' }) },
          { name: t('nav.astrology.westernSigns'), href: href(locale, { key: 'westernSigns' }) },
          { name: t('nav.astrology.comparison'), href: url },
        ]}
      />

      <PageHeader title={t('zodiacComparison.title')} intro={t('zodiacComparison.subtitle')} art={pair} artOnMobile={false} />

      <I18nProvider locale={locale} messages={messages}>
        <ZodiacComparisonTool signHrefs={signHrefs} premiumHref={href(locale, { key: 'premium' })} />
      </I18nProvider>

      <nav aria-labelledby="zc-signs" className="py-10 sm:py-14">
        <h2 id="zc-signs" className={cn(h2Class, 'mb-8 sm:mb-10')}>
          {t('nav.astrology.westernSigns')}
        </h2>
        <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {ZODIAC_SIGNS.map((s) => (
            <li key={s.key}>
              <Link
                href={signHrefs[s.key]}
                className={cn(cardClass, 'group flex min-h-16 items-center gap-3.5 rounded-3xl p-2.5 pr-4 text-ink no-underline transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-float)] hover:ring-accent/40 motion-reduce:transform-none')}
              >
                <SignBadge tint={WESTERN_TINTS[s.element]} symbol={s.symbol} size="sm" className="size-11" />
                <span className="font-serif text-[1.15rem] leading-tight group-hover:text-accent">{t(`zodiac.${s.key}`)}</span>
                <span className="ml-auto text-xs font-semibold tabular-nums text-ink-muted">{s.dateRange}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <AstroExplainer locale={locale} page="sternzeichen-vergleich" aside={pair} />

      <JsonLd
        data={webApplication({
          url,
          name: t('zodiacComparison.title'),
          description: t('zodiacComparison.meta.description'),
          locale,
        })}
      />
    </Container>
  )
}
