/**
 * East-West compatibility analysis (v1 CombinedCompatibility): heading, the three info
 * panels and the links to both single comparisons are server HTML; the quiz is a client
 * island. Explainer: content/pages/<lang>/kompatibilitaet-analyse.md.
 */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ArrowRight, Moon, Star, Sun } from 'lucide-react'
import { AstroExplainer } from '@/features/astro/AstroExplainer'
import { EastWestQuiz } from '@/features/astro/compat/EastWestQuiz.client'
import { v1Title } from '@/features/astro/compat/logic'
import { COMMON_KEYS, WESTERN_SIGN_KEYS } from '@/features/astro/compat/server'
import { IconTile, PairMedallions, cardClass } from '@/features/astro/lumen'
import { CHINESE_TINTS, WESTERN_TINTS } from '@/features/astro/zodiac/tints'
import { astroOgImage } from '@/features/astro/shared'
import { I18nProvider } from '@/i18n/client'
import { getTranslator, pickMessages } from '@/i18n/server'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, webApplication } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { CardFan, CtaPanel, PageHeader, h3Class } from '@/ui/page'
import { ButtonLink, Container } from '@/ui/primitives'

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
    route: { key: 'combinedCompatibility' },
    title: v1Title(t('combinedCompatibility.meta.title')),
    description: t('combinedCompatibility.meta.description'),
    image: astroOgImage('compatibility', t('combinedCompatibility.pageTitle')),
  })
}

export default async function CombinedCompatibilityPage(props: Props) {
  const locale = await resolveLocale(props)
  const { t } = await getTranslator(locale)
  const url = href(locale, { key: 'combinedCompatibility' })
  const messages = await pickMessages(locale, [
    'combinedCompatibility.',
    'eastWest.',
    'zodiac.compatibility.',
    'chineseZodiac.',
    ...WESTERN_SIGN_KEYS,
    ...COMMON_KEYS,
  ])

  const info = [
    { key: 'western', icon: Sun, tone: 'sun' },
    { key: 'moon', icon: Moon, tone: 'accent' },
    { key: 'chinese', icon: Star, tone: 'ember' },
  ] as const

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(locale, { key: 'home' }) },
          { name: t('nav.astrology.horoscopes'), href: href(locale, { key: 'horoscopesOverview' }) },
          { name: t('nav.astrology.eastWestAnalysis'), href: url },
        ]}
      />

      <PageHeader title={t('combinedCompatibility.pageTitle')} intro={<p>{t('combinedCompatibility.pageDescription')}</p>} art={<CardFan ids={[19, 6, 18]} />} artOnMobile={false} />

      <div className="grid gap-3 sm:gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:items-start">
        <I18nProvider locale={locale} messages={messages}>
          <EastWestQuiz premiumHref={href(locale, { key: 'premium' })} loginHref={href(locale, { key: 'login' })} />
        </I18nProvider>

        <div className="grid gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-1">
          {info.map(({ key, icon: Icon, tone }) => (
            <section key={key} className={cn(cardClass, 'relative isolate overflow-hidden p-6 sm:p-7')}>
              <Icon aria-hidden className="absolute -right-6 -top-6 -z-10 size-32 text-accent opacity-[0.06]" />
              <IconTile tone={tone} className="mb-5">
                <Icon aria-hidden />
              </IconTile>
              <h2 className={cn(h3Class, 'mb-2')}>{t(`combinedCompatibility.info.${key}.title`)}</h2>
              <p className="leading-relaxed text-ink-muted">{t(`combinedCompatibility.info.${key}.description`)}</p>
            </section>
          ))}
        </div>
      </div>

      <CtaPanel
        title={t('combinedCompatibility.exploreMore')}
        action={
          <>
            <ButtonLink href={href(locale, { key: 'zodiacComparison' })} size="lg">
              <Sun className="size-4" aria-hidden />
              {t('combinedCompatibility.westernComparison')}
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
            <ButtonLink href={href(locale, { key: 'chineseZodiacComparison' })} variant="outline" size="lg" className="text-white ring-white/25 hover:bg-white/10 hover:ring-white/40">
              <Star className="size-4 text-ember-300" aria-hidden />
              {t('combinedCompatibility.chineseComparison')}
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          </>
        }
        aside={<PairMedallions first={{ tint: WESTERN_TINTS.fire, symbol: '♌' }} second={{ tint: CHINESE_TINTS.earth, symbol: '🐉', emoji: true }} className="max-w-[20rem]" />}
      />

      <AstroExplainer locale={locale} page="kompatibilitaet-analyse" aside={<CardFan ids={[19, 6, 18]} />} />

      <JsonLd
        data={webApplication({
          url,
          name: t('combinedCompatibility.pageTitle'),
          description: t('combinedCompatibility.meta.description'),
          locale,
        })}
      />
    </Container>
  )
}
