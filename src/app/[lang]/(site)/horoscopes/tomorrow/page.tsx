/**
 * Tomorrow's horoscope hub (new in v2, fresh horoscopes 2026-12): the twelve signs with the
 * first lines of tomorrow's generated text and a link to each sign's page. Indexable only
 * while at least one text for tomorrow exists in this language (and its switch is on).
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import { ZODIAC_SIGNS } from '@core/data/zodiacSigns'
import { freshCopy, longDate, teaser } from '@/features/astro/fresh/copy'
import { freshSwitches, generatedPeriod, tomorrowIndex } from '@/features/astro/fresh/server'
import { addDays } from '@/features/astro/fresh/sky'
import { astroToday } from '@/features/astro/horoscope/server'
import { SignBadge, cardClass } from '@/features/astro/lumen'
import { astroOgImage } from '@/features/astro/shared'
import { WESTERN_TINTS } from '@/features/astro/zodiac/tints'
import { getTranslator } from '@/i18n/server'
import type { WesternSign } from '@/routes/astro'
import { LOCALES, isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, itemList } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { PageHeader } from '@/ui/page'
import { Container } from '@/ui/primitives'

type Props = { params: Promise<{ lang: string }> }

async function resolveLocale(props: Props): Promise<Locale> {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

async function load(locale: Locale) {
  const [{ t }, today, switches] = await Promise.all([getTranslator(locale), astroToday(), freshSwitches()])
  const tomorrow = addDays(today.day, 1)
  const texts = switches[locale].tomorrow ? await generatedPeriod('daily', tomorrow, locale) : {}
  const copy = freshCopy(locale)
  const date = longDate(locale, tomorrow)
  return { t, tomorrow, texts, copy, date, title: copy.tomorrowHubTitle, description: copy.tomorrowHubDescription(date) }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await resolveLocale(props)
  const { title, description, texts, tomorrow } = await load(locale)
  const written = await tomorrowIndex(tomorrow)
  return pageMetadata({
    locale,
    route: { key: 'tomorrowHoroscope' },
    title,
    description,
    indexable: Object.keys(texts).length > 0,
    // hreflang names only the languages that have a text for tomorrow (the others are noindex).
    indexableLocales: LOCALES.filter((l) => Object.keys(written[l]).length > 0),
    image: astroOgImage('horoscope', title),
  })
}

export default async function TomorrowHoroscopeHub(props: Props) {
  const locale = await resolveLocale(props)
  const { t, tomorrow, texts, copy, date, title, description } = await load(locale)
  const url = href(locale, { key: 'tomorrowHoroscope' })
  const signs = ZODIAC_SIGNS.map((s) => ({ ...s, key: s.key as WesternSign, name: t(`zodiac.${s.key}`) }))
  const pageOf = (sign: WesternSign) => href(locale, { key: 'tomorrowHoroscopeSign', sign })

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(locale, { key: 'home' }) },
          { name: t('nav.astrology.horoscopes'), href: href(locale, { key: 'horoscopesOverview' }) },
          { name: copy.tomorrowLabel, href: url },
        ]}
      />

      <PageHeader
        eyebrow={<time dateTime={tomorrow}>{longDate(locale, tomorrow, true)}</time>}
        title={copy.tomorrowHubH1(date)}
        intro={<p>{Object.keys(texts).length ? copy.tomorrowHubIntro : copy.tomorrowPending}</p>}
      />

      <ul className="grid gap-3 py-10 sm:grid-cols-2 sm:gap-4 sm:py-14 lg:grid-cols-3">
        {signs.map((s) => {
          const text = texts[s.key]
          const tint = WESTERN_TINTS[s.element]
          return (
            <li key={s.key}>
              <Link
                href={pageOf(s.key)}
                className={cn(cardClass, 'group flex h-full flex-col gap-3 p-5 text-ink no-underline transition hover:-translate-y-0.5 hover:ring-accent/30 motion-reduce:transform-none sm:p-6')}
              >
                <span className="flex items-center gap-3">
                  <SignBadge tint={tint} symbol={s.symbol} size="sm" />
                  <span className="text-lg font-semibold">{copy.toTomorrow(s.name)}</span>
                </span>
                {text ? <span className="text-[0.95rem] leading-relaxed text-ink-muted">{teaser(text.sections.overview, 170)}</span> : null}
                <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                  {copy.readMore}
                  <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
                </span>
              </Link>
            </li>
          )
        })}
      </ul>

      <JsonLd
        data={{
          ...itemList({ url, name: title, items: signs.map((s) => ({ name: copy.toTomorrow(s.name), href: pageOf(s.key) })) }),
          description,
          inLanguage: locale,
        }}
      />
    </Container>
  )
}
