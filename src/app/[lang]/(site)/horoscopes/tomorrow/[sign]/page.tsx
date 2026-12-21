/**
 * Tomorrow's horoscope of one sign (new in v2, fresh horoscopes 2026-12): the generated daily
 * text of the next Zurich day (src/features/astro/fresh), written ahead by the nightly job.
 * Until it exists, or while the language's "tomorrow" switch is off, the page shows a short
 * note with a link to today's horoscope and is `noindex, follow`. The day comes from
 * astroToday() ('use cache', short cacheLife), so the page rolls over at midnight.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, Sunrise } from 'lucide-react'
import { freshCopy, longDate, teaser } from '@/features/astro/fresh/copy'
import { generatedHoroscope, tomorrowIndex } from '@/features/astro/fresh/server'
import { addDays } from '@/features/astro/fresh/sky'
import { GeneratedReading, SkyFacts } from '@/features/astro/fresh/ui'
import { astroToday, horoscopeKeywords, noonOf } from '@/features/astro/horoscope/server'
import { BackToOverview, HoroscopeHeader, HoroscopePanel, PeriodSwitcher, SignQuickNav, WeekStrip, periodItems, signData } from '@/features/astro/horoscope/ui'
import { astroOgImage, intlLocale } from '@/features/astro/shared'
import { getTranslator } from '@/i18n/server'
import { WESTERN_SIGNS, type WesternSign } from '@/routes/astro'
import { LOCALES, isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, article } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { Container } from '@/ui/primitives'

type Props = { params: Promise<{ lang: string; sign: string }> }

export function generateStaticParams() {
  return WESTERN_SIGNS.map((sign) => ({ sign }))
}

async function resolveParams(props: Props): Promise<{ locale: Locale; sign: WesternSign }> {
  const { lang, sign } = await props.params
  if (!isLocale(lang) || !(WESTERN_SIGNS as readonly string[]).includes(sign)) notFound()
  return { locale: lang, sign: sign as WesternSign }
}

async function load(locale: Locale, sign: WesternSign) {
  const [{ t }, today] = await Promise.all([getTranslator(locale), astroToday()])
  const tomorrow = addDays(today.day, 1)
  const generated = await generatedHoroscope('tomorrow', tomorrow, sign, locale)
  const signName = t(`zodiac.${sign}`)
  const copy = freshCopy(locale)
  const date = longDate(locale, tomorrow)
  return {
    t,
    today,
    tomorrow,
    generated,
    signName,
    copy,
    date,
    title: copy.tomorrowTitle(signName),
    description: generated ? `${date}: ${teaser(generated.sections.overview, 150 - date.length)}` : copy.tomorrowDescription(signName, date),
  }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, sign } = await resolveParams(props)
  const { title, description, generated, tomorrow } = await load(locale, sign)
  const written = await tomorrowIndex(tomorrow)
  return pageMetadata({
    locale,
    route: { key: 'tomorrowHoroscopeSign', sign },
    title,
    description,
    // Without tomorrow's text the page is only a note: noindex until the job has written it.
    indexable: generated !== null,
    // hreflang names only the languages whose text for this sign is written (the others are noindex notes).
    indexableLocales: LOCALES.filter((l) => written[l][sign] !== undefined),
    type: 'article',
    publishedTime: generated ? new Date(generated.createdAt) : undefined,
    modifiedTime: generated ? new Date(generated.updatedAt) : undefined,
    image: astroOgImage('horoscope', title),
  })
}

export default async function TomorrowHoroscopePage(props: Props) {
  const { locale, sign } = await resolveParams(props)
  const { t, tomorrow, generated, signName, copy, date, title, description } = await load(locale, sign)
  const data = signData(sign)
  const url = href(locale, { key: 'tomorrowHoroscopeSign', sign })
  const overview = href(locale, { key: 'horoscopesOverview' })
  const hub = href(locale, { key: 'tomorrowHoroscope' })
  const todayHref = href(locale, { key: 'dailyHoroscopeSign', sign })

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(locale, { key: 'home' }) },
          { name: t('nav.astrology.horoscopes'), href: overview },
          { name: copy.tomorrowLabel, href: hub },
          { name: signName, href: url },
        ]}
      />

      <article className="pb-16">
        <BackToOverview href={hub} label={copy.tomorrowHubCta} />

        <HoroscopeHeader
          sign={sign}
          eyebrow={copy.tomorrowLabel}
          eyebrowIcon={<Sunrise aria-hidden />}
          title={copy.tomorrowH1(signName, date)}
          date={<time dateTime={tomorrow}>{longDate(locale, tomorrow, true)}</time>}
          elementLabel={t(`elements.${data.element}`)}
          strip={<WeekStrip monday={addDays(tomorrow, -((noonOf(tomorrow).getUTCDay() + 6) % 7))} active={tomorrow} intl={intlLocale(locale)} />}
        />

        <PeriodSwitcher label={t('nav.astrology.horoscopes')} items={periodItems(locale, sign, 'tomorrow', { daily: t('nav.astrology.dailyHoroscope'), weekly: t('nav.astrology.weeklyHoroscope') })} />

        {generated ? (
          <div className="mt-6 grid gap-3 sm:gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-start">
            <GeneratedReading locale={locale} view="tomorrow" text={generated} title={t('horoscope.general.title')} />
            <SkyFacts locale={locale} view="tomorrow" text={generated} date={date} />
          </div>
        ) : (
          <div className="mt-6">
            <HoroscopePanel title={copy.tomorrowLabel}>
              <p className="leading-relaxed text-ink/85">{copy.tomorrowPending}</p>
            </HoroscopePanel>
          </div>
        )}

        <p className="mt-6 sm:mt-8">
          <Link href={todayHref} className="group inline-flex min-h-11 items-center gap-1.5 font-semibold text-accent no-underline hover:underline">
            {copy.toToday(signName)}
            <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </p>

        <SignQuickNav
          title={t('horoscope.otherSigns')}
          current={sign}
          hrefFor={(s) => href(locale, { key: 'tomorrowHoroscopeSign', sign: s })}
          nameOf={(s) => t(`zodiac.${s}`)}
        />
      </article>

      {generated ? (
        <JsonLd
          data={{
            ...article({
              url,
              headline: copy.tomorrowH1(signName, date),
              description,
              locale,
              image: astroOgImage('horoscope', title).url,
              // Written ahead of its day: the real publication time, not the day it describes.
              datePublished: new Date(generated.createdAt),
              dateModified: new Date(generated.updatedAt),
              section: copy.tomorrowLabel,
            }),
            keywords: horoscopeKeywords(locale, 'daily', signName),
            about: { '@type': 'Thing', name: signName },
          }}
        />
      ) : null}
    </Container>
  )
}
