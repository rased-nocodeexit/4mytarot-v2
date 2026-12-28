/**
 * Western zodiac overview (v1 ZodiacOverview): the twelve signs with dates, element and
 * modality, the element legend, the sign finder (date of birth), the sign changes of the year by
 * month, the note on elements and the Git explainer.
 * Page kit composition: astrolabe wheel header, sign tiles, tinted info panel, explainer.
 */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Star, Sun } from 'lucide-react'
import { ZODIAC_OVERVIEW_META } from '@core/data/astroSeoMeta'
import { ZODIAC_SIGNS } from '@core/data/zodiacSigns'
import { AstroExplainer } from '@/features/astro/AstroExplainer'
import { IconTile, SignTile, TileMore, ZodiacWheel } from '@/features/astro/lumen'
import { astroOgImage } from '@/features/astro/shared'
import { SignFinderSection, SignMonthsSection } from '@/features/astro/zodiac/signFinder'
import { WESTERN_TINTS } from '@/features/astro/zodiac/tints'
import { currentZurichYear } from '@/features/reading/server'
import { getTranslator } from '@/i18n/server'
import type { WesternSign } from '@/routes/astro'
import { isLocale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, itemList } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { PageHeader, PageSection } from '@/ui/page'
import { Container } from '@/ui/primitives'
import { ContextLinks, featuredYear } from '@/features/links/ContextLinks'

type Props = { params: Promise<{ lang: string }> }

async function resolveLocale(props: Props) {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await resolveLocale(props)
  const meta = ZODIAC_OVERVIEW_META[locale]
  return pageMetadata({
    locale,
    route: { key: 'westernSigns' },
    title: meta.title,
    description: meta.description,
    image: astroOgImage('western', meta.title),
  })
}

export default async function ZodiacOverviewPage(props: Props) {
  const locale = await resolveLocale(props)
  const [{ t }, maxYear] = await Promise.all([getTranslator(locale), currentZurichYear()])
  const url = href(locale, { key: 'westernSigns' })
  const signs = ZODIAC_SIGNS.map((s) => ({
    ...s,
    name: t(`zodiac.${s.key}`),
    href: href(locale, { key: 'westernSign', sign: s.key as WesternSign }),
  }))

  const names = Object.fromEntries(signs.map((s) => [s.key, s.name]))
  const hrefs = Object.fromEntries(signs.map((s) => [s.key, s.href]))
  const year = featuredYear(locale)

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(locale, { key: 'home' }) },
          { name: t('nav.astrology.horoscopes'), href: href(locale, { key: 'horoscopesOverview' }) },
          { name: t('nav.astrology.allZodiacSigns'), href: url },
        ]}
      />

      <PageHeader
        eyebrow={
          <>
            <Sun className="size-3.5" aria-hidden />
            {t('zodiac.overview.badge')}
          </>
        }
        title={t('zodiac.overview.title')}
        intro={<p>{t('zodiac.overview.subtitle')}</p>}
        art={<ZodiacWheel className="max-w-[19rem] sm:max-w-[24rem] lg:max-w-[26rem]" signs={signs.map((s) => ({ key: s.key, symbol: s.symbol, tint: WESTERN_TINTS[s.element] }))} />}
      >
        <ul className="mt-8 flex flex-wrap gap-2" aria-label={t('nav.astrology.westernSigns')}>
          {(['fire', 'earth', 'air', 'water'] as const).map((element) => (
            <li
              key={element}
              className={cn('inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-sm font-bold shadow-[var(--shadow-card)] ring-1', WESTERN_TINTS[element].panel, WESTERN_TINTS[element].text)}
            >
              <span aria-hidden className={cn('size-2 rounded-full', WESTERN_TINTS[element].dot)} />
              {t(`element.${element}`)}
            </li>
          ))}
        </ul>
      </PageHeader>

      <ul className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
        {signs.map((sign) => {
          const tint = WESTERN_TINTS[sign.element]
          return (
            <li key={sign.key}>
              <SignTile
                href={sign.href}
                tint={tint}
                symbol={sign.symbol}
                nameAs="h2"
                name={sign.name}
                meta={
                  <>
                    <span className="block tabular-nums">{sign.dateRange}</span>
                    <span className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
                      <span className={cn('rounded-full px-2.5 py-1 font-bold ring-1', tint.panel, tint.text)}>{t(`element.${sign.element}`)}</span>
                      <span className="rounded-full bg-surface-sunken px-2.5 py-1 font-semibold text-ink-muted ring-1 ring-line">{t(`quality.${sign.quality}`)}</span>
                    </span>
                  </>
                }
                footer={<TileMore>{t('zodiac.overview.learnMore')}</TileMore>}
              />
            </li>
          )
        })}
      </ul>

      <SignFinderSection locale={locale} names={names} hrefs={hrefs} maxYear={maxYear} />
      <SignMonthsSection locale={locale} names={names} hrefs={hrefs} year={year} />

      <PageSection tone="tint" id="your-sign">
        <div aria-hidden className="lumen-dots pointer-events-none absolute inset-y-0 right-0 -z-10 w-1/2 opacity-60" />
        <div className="grid gap-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-8">
          <IconTile className="size-16 rounded-3xl bg-surface-raised shadow-[var(--shadow-card)] [&_svg]:size-7">
            <Star aria-hidden />
          </IconTile>
          <div className="max-w-3xl">
            <h2 className="hyphens-auto text-[2rem] font-[450] leading-[1.06] tracking-[-0.02em] text-ink sm:text-[2.6rem]">{t('zodiac.overview.info.title')}</h2>
            <p className="mt-4 text-lg leading-relaxed text-ink-muted">{t('zodiac.overview.info.description')}</p>
          </div>
        </div>
      </PageSection>

      <AstroExplainer locale={locale} page="zodiac-overview" aside={<ZodiacWheel signs={signs.map((s) => ({ key: s.key, symbol: s.symbol, tint: WESTERN_TINTS[s.element] }))} />} />

      <ContextLinks locale={locale} set="tools" />
      <JsonLd
        data={itemList({
          url,
          name: t('zodiac.overview.title'),
          items: signs.map((s) => ({ name: s.name, href: s.href })),
        })}
      />
    </Container>
  )
}
