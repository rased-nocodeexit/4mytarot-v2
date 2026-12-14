/**
 * Weekly horoscope of one sign (v1 WeeklyHoroscope). Public text, this week's Moon runs
 * and the card of the week are server HTML; the week is the Zurich week from astroToday()
 * (short cacheLife). Premium users get their personal weekly horoscope (with PDF export).
 */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { AlertTriangle, Calendar, Crown, Lightbulb, TrendingUp } from 'lucide-react'
import { getWeeklyHoroscope } from '@core/data/horoscopeTexts'
import { freshCopy, teaser, weekRange } from '@/features/astro/fresh/copy'
import { generatedHoroscope } from '@/features/astro/fresh/server'
import { GeneratedReading, SkyFacts } from '@/features/astro/fresh/ui'
import { AstroDayPanel } from '@/features/astro/horoscope/AstroDayPanel'
import { PERSONAL_MESSAGE_PREFIXES } from '@/features/astro/horoscope/messages'
import { WeeklyPersonal } from '@/features/astro/horoscope/personal.client'
import { WEEKLY_SECTION, astroToday, formatDay, horoscopeKeywords, noonOf } from '@/features/astro/horoscope/server'
import { BackToOverview, HoroscopeHeader, HoroscopePanel, PeriodSwitcher, PremiumTeaser, SignQuickNav, TextBox, WeekStrip, periodItems, signData } from '@/features/astro/horoscope/ui'
import { astroOgImage, intlLocale } from '@/features/astro/shared'
import { YearlyHoroscopeLink } from '@/features/astro/yearly/ui'
import { I18nProvider } from '@/i18n/client'
import { getTranslator, pickMessages } from '@/i18n/server'
import { WESTERN_SIGNS, type WesternSign } from '@/routes/astro'
import { isLocale, type Locale } from '@/routes/locales'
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

async function seo(locale: Locale, sign: WesternSign) {
  const [{ t }, today] = await Promise.all([getTranslator(locale), astroToday()])
  const signName = t(`zodiac.${sign}`)
  // This week's generated text (src/features/astro/fresh), when it exists and the language is switched on.
  const generated = await generatedHoroscope('weekly', today.monday, sign, locale)
  const range = weekRange(locale, today.monday, today.sunday)
  return {
    signName,
    generated,
    range,
    title: t('horoscope.weekly.meta.title').replace('{sign}', signName),
    description: generated
      ? `${range}: ${teaser(generated.sections.overview, 150 - range.length)}`
      : t('horoscope.weekly.meta.description').replace('{sign}', signName),
  }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, sign } = await resolveParams(props)
  const [{ title, description }, today] = await Promise.all([seo(locale, sign), astroToday()])
  return pageMetadata({
    locale,
    route: { key: 'weeklyHoroscopeSign', sign },
    title,
    description,
    type: 'article',
    publishedTime: noonOf(today.monday),
    modifiedTime: noonOf(today.monday),
    image: astroOgImage('weekly', title),
  })
}

export default async function WeeklyHoroscopePage(props: Props) {
  const { locale, sign } = await resolveParams(props)
  const [{ t }, { title, description, signName, generated, range }, today, messages] = await Promise.all([
    getTranslator(locale),
    seo(locale, sign),
    astroToday(),
    pickMessages(locale, PERSONAL_MESSAGE_PREFIXES),
  ])
  const data = signData(sign)
  const general = getWeeklyHoroscope(sign, locale)
  const url = href(locale, { key: 'weeklyHoroscopeSign', sign })
  const overview = href(locale, { key: 'horoscopesOverview' })
  const weeklyLabel = t('nav.astrology.weeklyHoroscope')
  const fmt = (key: string) => formatDay(key, intlLocale(locale), { day: 'numeric', month: 'short' })
  const monday = noonOf(today.monday)

  return (
    <Container>
      {/* No weekly index page exists, so the section joins the sign in the last crumb (v1). */}
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(locale, { key: 'home' }) },
          { name: t('nav.astrology.horoscopes'), href: overview },
          { name: `${signName} – ${weeklyLabel}`, href: url },
        ]}
      />

      <article className="pb-16">
        <BackToOverview href={overview} label={t('horoscope.backToOverview')} />

        <HoroscopeHeader
          sign={sign}
          eyebrow={weeklyLabel}
          eyebrowIcon={<Calendar aria-hidden />}
          title={freshCopy(locale).weeklyH1(signName, range)}
          date={
            <>
              <time dateTime={today.monday}>{fmt(today.monday)}</time> – <time dateTime={today.sunday}>{fmt(today.sunday)}</time>
            </>
          }
          elementLabel={t(`elements.${data.element}`)}
          strip={<WeekStrip monday={today.monday} active="week" intl={intlLocale(locale)} />}
        />

        <PeriodSwitcher label={t('nav.astrology.horoscopes')} items={periodItems(locale, sign, 'week', { daily: t('nav.astrology.dailyHoroscope'), weekly: weeklyLabel })} />

        <div className="mt-6 grid gap-3 sm:gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-start">
          <I18nProvider locale={locale} messages={messages}>
            <WeeklyPersonal locale={locale} sign={sign}>
              {generated ? (
                <GeneratedReading locale={locale} view="weekly" text={generated} title={t('horoscope.weekly.overview')} />
              ) : (
              <HoroscopePanel title={t('horoscope.weekly.overview')}>
                <TextBox tone="lead">
                  <p className="leading-relaxed text-ink/90">{general.overview}</p>
                </TextBox>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                  <TextBox tone="emerald" title={t('horoscope.sections.opportunities')} icon={<TrendingUp aria-hidden />}>
                    <p className="text-sm text-ink-muted">{general.opportunities}</p>
                  </TextBox>
                  <TextBox tone="rose" title={t('horoscope.sections.challenges')} icon={<AlertTriangle aria-hidden />}>
                    <p className="text-sm text-ink-muted">{general.challenges}</p>
                  </TextBox>
                </div>
                <TextBox tone="violet" title={t('horoscope.sections.weeklyAdvice')} icon={<Lightbulb aria-hidden />}>
                  <p className="italic text-ink/90">&ldquo;{general.advice}&rdquo;</p>
                </TextBox>
              </HoroscopePanel>
              )}
            </WeeklyPersonal>

            <div className="grid gap-3 sm:gap-4">
              <AstroDayPanel locale={locale} sign={sign} period="week" refKey={today.monday} />
              {generated ? <SkyFacts locale={locale} view="weekly" text={generated} date={range} /> : null}
            </div>

            <PremiumTeaser
              className="lg:col-span-2"
              icon={<Crown aria-hidden />}
              title={t('horoscope.premium.weeklyTitle')}
              description={t('horoscope.premium.weeklyDescription')}
              features={[t('horoscope.premium.weeklyFeature1'), t('horoscope.premium.weeklyFeature2'), t('horoscope.premium.weeklyFeature3')]}
              cta={t('horoscope.premium.cta')}
              href={href(locale, { key: 'prices' })}
            />
          </I18nProvider>
        </div>

        <YearlyHoroscopeLink locale={locale} sign={sign} signName={signName} className="mt-6 sm:mt-8" />

        <SignQuickNav
          title={t('horoscope.otherSigns')}
          current={sign}
          hrefFor={(s) => href(locale, { key: 'weeklyHoroscopeSign', sign: s })}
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
            image: astroOgImage('weekly', title).url,
            datePublished: monday,
            dateModified: monday,
            section: WEEKLY_SECTION[locale],
          }),
          keywords: horoscopeKeywords(locale, 'weekly', signName),
          about: { '@type': 'Thing', name: signName },
        }}
      />
    </Container>
  )
}
