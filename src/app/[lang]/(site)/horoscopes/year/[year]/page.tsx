/**
 * Yearly horoscope hub (/de/horoskope/2027/, /en/horoscopes/2027/, …): the year's sky computed from the planets
 * (src/features/astro/yearly), the editorial reading of the year as a whole, the twelve signs
 * with their one-sentence teaser and the method note. The year is a route parameter; a year
 * exists in a language only when src/routes/yearly.ts lists it and its texts are written.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, CalendarRange } from 'lucide-react'
import { yearlyTexts, type YearlyTexts } from '@core/data/yearlyHoroscopeContent'
import { ZODIAC_SIGNS } from '@core/data/zodiacSigns'
import { yearlyCopy, type YearlyCopy } from '@/features/astro/yearly/copy'
import { skyFacts } from '@/features/astro/yearly/rows'
import { zoneOf } from '@/features/calendar/zone'
import { getYearSky } from '@/features/astro/yearly/server'
import { MethodNote, SkyFacts } from '@/features/astro/yearly/ui'
import { GLYPH_CLASS, SignBadge, ZodiacWheel, cardClass, textGlyph } from '@/features/astro/lumen'
import { astroOgImage, intlLocale } from '@/features/astro/shared'
import { WESTERN_TINTS } from '@/features/astro/zodiac/tints'
import { getTranslator } from '@/i18n/server'
import type { WesternSign } from '@/routes/astro'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { YEARLY_HOROSCOPE_YEARS, isYearlyHoroscopeYear } from '@/routes/yearly'
import { JsonLd, itemList } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { PageHeader, PageSection } from '@/ui/page'
import { Container, LinkGrid } from '@/ui/primitives'

type Props = { params: Promise<{ lang: string; year: string }> }

/** Every year with texts in any language (the page answers 404 in the others). */
export function generateStaticParams() {
  const years = new Set(Object.values(YEARLY_HOROSCOPE_YEARS).flat())
  return [...years].map((year) => ({ year: String(year) }))
}

async function resolveParams(props: Props): Promise<{ locale: Locale; year: number; copy: YearlyCopy; texts: YearlyTexts }> {
  const { lang, year: raw } = await props.params
  if (!isLocale(lang) || !/^\d{4}$/.test(raw)) notFound()
  const year = Number(raw)
  const copy = yearlyCopy(lang)
  const texts = yearlyTexts(lang, year)
  if (!isYearlyHoroscopeYear(lang, year) || !copy || !texts) notFound()
  return { locale: lang, year, copy, texts }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, year, copy } = await resolveParams(props)
  const title = copy.hubMetaTitle(year)
  return pageMetadata({
    locale,
    route: { key: 'yearlyHoroscope', year },
    title,
    description: copy.hubMetaDescription(year),
    image: astroOgImage('horoscope', title),
  })
}

export default async function YearlyHoroscopeHubPage(props: Props) {
  const { locale, year, copy, texts } = await resolveParams(props)
  const [{ t }, sky] = await Promise.all([getTranslator(locale), getYearSky(year)])
  const url = href(locale, { key: 'yearlyHoroscope', year })
  const signHref = (sign: WesternSign) => href(locale, { key: 'yearlyHoroscopeSign', year, sign })
  const signs = ZODIAC_SIGNS.map((s) => ({ ...s, key: s.key as WesternSign, name: t(`zodiac.${s.key}`), tint: WESTERN_TINTS[s.element] }))
  const title = copy.hubTitle(year)

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(locale, { key: 'home' }) },
          { name: t('nav.astrology.horoscopes'), href: href(locale, { key: 'horoscopesOverview' }) },
          { name: title, href: url },
        ]}
      />

      <PageHeader
        eyebrow={
          <>
            <CalendarRange aria-hidden className="size-3.5" />
            {copy.eyebrow}
          </>
        }
        title={title}
        intro={<p>{texts.hubIntro}</p>}
        art={<ZodiacWheel signs={signs.map((s) => ({ key: s.key, symbol: s.symbol, tint: s.tint }))} className="mx-auto max-w-[22rem]" />}
        artOnMobile={false}
      />

      <PageSection id="signs" title={copy.signsTitle(year)} intro={copy.signsIntro}>
        <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {signs.map((s) => (
            <li key={s.key} className="flex">
              <article className={cn(cardClass, 'relative isolate flex w-full flex-col overflow-hidden p-5 sm:p-6')}>
                <span aria-hidden className={cn('pointer-events-none absolute -bottom-6 -right-2 -z-10 text-[7rem] leading-none opacity-[0.07] dark:opacity-[0.1]', GLYPH_CLASS, s.tint.text)}>
                  {textGlyph(s.symbol)}
                </span>
                <div className="flex items-center gap-3.5">
                  <SignBadge tint={s.tint} symbol={s.symbol} size="sm" />
                  <div className="min-w-0">
                    <h3 className="font-serif text-[1.4rem] leading-tight text-ink">{s.name}</h3>
                    <p className="text-sm text-ink-muted">{s.dateRange}</p>
                  </div>
                </div>
                <p className="mt-4 flex-1 leading-relaxed text-ink/85">{texts.signs[s.key].summary[0]}</p>
                <Link href={signHref(s.key)} className="mt-5 inline-flex min-h-11 items-center gap-1.5 self-start font-semibold text-accent no-underline hover:underline">
                  {copy.readMore(s.name, year)}
                  <ArrowRight aria-hidden className="size-4" />
                </Link>
              </article>
            </li>
          ))}
        </ul>
      </PageSection>

      <PageSection id="sky" tone="tint" title={copy.skyTitle(year)} intro={copy.skyIntro}>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-12">
          <div className="max-w-2xl space-y-4 text-[1.05rem] leading-relaxed text-ink/85">
            {texts.hubOverview.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <SkyFacts facts={skyFacts(sky, copy, intlLocale(locale), zoneOf(locale))} />
        </div>
      </PageSection>

      <PageSection id="method" title={copy.methodTitle}>
        <MethodNote paragraphs={copy.method} />
      </PageSection>

      <PageSection id="related" title={copy.relatedTitle}>
        <LinkGrid
          className="lg:grid-cols-2"
          items={[
            { href: href(locale, { key: 'yearCard' }), title: copy.related.yearCard(year)[0], description: copy.related.yearCard(year)[1] },
            { href: href(locale, { key: 'retrogradesYear', year }), title: copy.related.retrogrades(year)[0], description: copy.related.retrogrades(year)[1] },
            { href: href(locale, { key: 'moonCalendar' }), title: copy.related.moonCalendar[0], description: copy.related.moonCalendar[1] },
            { href: href(locale, { key: 'horoscopesOverview' }), title: copy.related.daily[0], description: copy.related.daily[1] },
          ]}
        />
      </PageSection>

      <JsonLd
        data={{
          ...itemList({ url, name: copy.hubMetaTitle(year), items: signs.map((s) => ({ name: copy.linkLabel(year, s.name), href: signHref(s.key) })) }),
          description: copy.hubMetaDescription(year),
          inLanguage: locale,
          datePublished: texts.published.toISOString(),
          dateModified: texts.modified.toISOString(),
        }}
      />
    </Container>
  )
}
