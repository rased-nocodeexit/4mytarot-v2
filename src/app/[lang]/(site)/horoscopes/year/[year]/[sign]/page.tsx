/**
 * Yearly horoscope of one sign (/de/horoskope/2027/widder/, /en/horoscopes/2027/aries/, …): the year in three sentences, love,
 * career and money, the two half-years (written per sign from the computed transits), the key
 * periods computed for this sign (Jupiter and Saturn by solar house, retrogrades, Venus and
 * Mars in the sign, eclipses in or opposite it) and the method note.
 */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CalendarRange, Sunrise, Sunset } from 'lucide-react'
import { yearlyTexts, type YearlyTexts } from '@core/data/yearlyHoroscopeContent'
import { HoroscopeHeader, PeriodSwitcher, SignQuickNav, TextBox, periodItems, signData } from '@/features/astro/horoscope/ui'
import { yearlyCopy, type YearlyCopy } from '@/features/astro/yearly/copy'
import { signRows } from '@/features/astro/yearly/rows'
import { zoneOf } from '@/features/calendar/zone'
import { getYearSky } from '@/features/astro/yearly/server'
import { MethodNote, PeriodList } from '@/features/astro/yearly/ui'
import { astroOgImage, intlLocale } from '@/features/astro/shared'
import { getTranslator } from '@/i18n/server'
import { WESTERN_SIGNS, type WesternSign } from '@/routes/astro'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { YEARLY_HOROSCOPE_YEARS, isYearlyHoroscopeYear } from '@/routes/yearly'
import { JsonLd, article } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { PageSection, h3Class } from '@/ui/page'
import { Container, LinkGrid } from '@/ui/primitives'

type Props = { params: Promise<{ lang: string; year: string; sign: string }> }

export function generateStaticParams() {
  const years = new Set(Object.values(YEARLY_HOROSCOPE_YEARS).flat())
  return [...years].flatMap((year) => WESTERN_SIGNS.map((sign) => ({ year: String(year), sign })))
}

async function resolveParams(props: Props): Promise<{ locale: Locale; year: number; sign: WesternSign; copy: YearlyCopy; texts: YearlyTexts }> {
  const { lang, year: raw, sign } = await props.params
  if (!isLocale(lang) || !/^\d{4}$/.test(raw) || !(WESTERN_SIGNS as readonly string[]).includes(sign)) notFound()
  const year = Number(raw)
  const copy = yearlyCopy(lang)
  const texts = yearlyTexts(lang, year)
  if (!isYearlyHoroscopeYear(lang, year) || !copy || !texts) notFound()
  return { locale: lang, year, sign: sign as WesternSign, copy, texts }
}

async function seo(props: Props) {
  const params = await resolveParams(props)
  const { t } = await getTranslator(params.locale)
  const signName = t(`zodiac.${params.sign}`)
  return { ...params, t, signName, title: params.copy.signMetaTitle(params.year, signName), description: params.texts.signs[params.sign].description }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, year, sign, title, description, texts } = await seo(props)
  return pageMetadata({
    locale,
    route: { key: 'yearlyHoroscopeSign', year, sign },
    title,
    description,
    type: 'article',
    publishedTime: texts.published,
    modifiedTime: texts.modified,
    image: astroOgImage('horoscope', title),
  })
}

export default async function YearlyHoroscopeSignPage(props: Props) {
  const { locale, year, sign, copy, texts, t, signName, title, description } = await seo(props)
  const sky = await getYearSky(year)
  const text = texts.signs[sign]
  const data = signData(sign)
  const url = href(locale, { key: 'yearlyHoroscopeSign', year, sign })
  const hub = href(locale, { key: 'yearlyHoroscope', year })
  const h1 = copy.signTitle(year, signName)
  const rows = signRows(sky, sign, copy, intlLocale(locale), zoneOf(locale))
  const prose = 'max-w-3xl space-y-4 text-[1.075rem] leading-[1.8] text-ink/90'

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(locale, { key: 'home' }) },
          { name: t('nav.astrology.horoscopes'), href: href(locale, { key: 'horoscopesOverview' }) },
          { name: copy.hubTitle(year), href: hub },
          { name: signName, href: url },
        ]}
      />

      <article className="pb-6">
        <HoroscopeHeader
          sign={sign}
          eyebrow={copy.eyebrow}
          eyebrowIcon={<CalendarRange aria-hidden />}
          title={h1}
          date={copy.yearPill(year)}
          elementLabel={t(`elements.${data.element}`)}
        />

        <PeriodSwitcher
          label={t('nav.astrology.horoscopes')}
          items={[
            ...periodItems(locale, sign, 'year', { daily: t('nav.astrology.dailyHoroscope'), weekly: t('nav.astrology.weeklyHoroscope') }),
            { href: url, label: copy.yearTab(year), icon: <CalendarRange />, current: true },
          ]}
        />

        <section aria-labelledby="summary-title" className="mt-8 sm:mt-10">
          <h2 id="summary-title" className={h3Class}>
            {copy.summaryTitle(year)}
          </h2>
          <div className="mt-5">
            <TextBox tone="lead">
              <p>{text.summary.join(' ')}</p>
            </TextBox>
          </div>
        </section>

        <PageSection id="love" title={copy.loveTitle(year)} className="pb-0 sm:pb-0">
          <div className={prose}>
            {text.love.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </PageSection>

        <PageSection id="career" title={copy.careerTitle(year)} className="pb-0 sm:pb-0">
          <div className={prose}>
            {text.career.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </PageSection>

        <PageSection id="halves" title={copy.halvesTitle}>
          <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
            <TextBox title={copy.firstHalfTitle} icon={<Sunrise aria-hidden />} tone="violet">
              <div className="space-y-3">
                {text.firstHalf.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </TextBox>
            <TextBox title={copy.secondHalfTitle} icon={<Sunset aria-hidden />} tone="emerald">
              <div className="space-y-3">
                {text.secondHalf.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </TextBox>
          </div>
        </PageSection>

        <PageSection id="periods" tone="tint" title={copy.periodsTitle(year)} intro={copy.periodsIntro}>
          <PeriodList rows={rows} label={copy.periodsTitle(year)} />
          {sky.retrogrades.venus.length === 0 ? <p className="mt-4 text-sm text-ink-muted">{copy.noVenusRetro(year)}</p> : null}
        </PageSection>

        <PageSection id="method" title={copy.methodTitle}>
          <MethodNote paragraphs={copy.method} />
        </PageSection>

        <PageSection id="related" title={copy.relatedTitle} className="pt-0 sm:pt-0">
          <LinkGrid
            className="lg:grid-cols-3"
            items={[
              { href: hub, title: copy.backToHub(year), description: copy.hubMetaTitle(year) },
              { href: href(locale, { key: 'westernSign', sign }), title: copy.related.profile(signName)[0], description: copy.related.profile(signName)[1] },
              { href: href(locale, { key: 'retrogradesYear', year }), title: copy.related.retrogrades(year)[0], description: copy.related.retrogrades(year)[1] },
            ]}
          />
        </PageSection>

        <SignQuickNav
          title={copy.otherSigns(year)}
          current={sign}
          hrefFor={(s) => href(locale, { key: 'yearlyHoroscopeSign', year, sign: s })}
          nameOf={(s) => t(`zodiac.${s}`)}
        />
      </article>

      <JsonLd
        data={{
          ...article({
            url,
            headline: title,
            description,
            locale,
            image: astroOgImage('horoscope', title).url,
            datePublished: texts.published,
            dateModified: texts.modified,
            section: copy.hubTitle(year),
          }),
          about: { '@type': 'Thing', name: signName },
        }}
      />
    </Container>
  )
}
