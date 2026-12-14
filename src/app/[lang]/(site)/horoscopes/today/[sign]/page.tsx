/**
 * Daily horoscope of one sign (v1 DailyHoroscope). The public text, the Moon of the
 * Zurich day and the card of the day are server HTML; the date is read only inside
 * astroToday() ('use cache', short cacheLife), so the page rolls over at midnight without a
 * rebuild. Premium users get their personal AI horoscope in place of the public text.
 */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Lightbulb, Lock, Sun, Target } from 'lucide-react'
import { DAILY_HOROSCOPE_TITLE } from '@core/data/astroSeoMeta'
import { getDailyHoroscope } from '@core/data/horoscopeTexts'
import { MOON_IN, moonSign } from '@core/lib/astroDay'
import { freshCopy, longDate, teaser } from '@/features/astro/fresh/copy'
import { generatedHoroscope } from '@/features/astro/fresh/server'
import { GeneratedReading, SkyFacts, TomorrowTeaser } from '@/features/astro/fresh/ui'
import { AstroDayPanel } from '@/features/astro/horoscope/AstroDayPanel'
import { PERSONAL_MESSAGE_PREFIXES } from '@/features/astro/horoscope/messages'
import { DailyPersonal } from '@/features/astro/horoscope/personal.client'
import { astroToday, formatDay, horoscopeKeywords, noonOf } from '@/features/astro/horoscope/server'
import { BackToOverview, HoroscopeHeader, HoroscopePanel, PeriodSwitcher, PremiumTeaser, SignQuickNav, TextBox, WeekStrip, periodItems, signData } from '@/features/astro/horoscope/ui'
import { astroOgImage, intlLocale } from '@/features/astro/shared'
import { YearlyHoroscopeLink } from '@/features/astro/yearly/ui'
import { DailyHoroscopeSignup } from '@/features/newsletter/Signup'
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
  const shortDate = formatDay(today.day, locale, { day: 'numeric', month: 'long', year: 'numeric' })
  // Today's generated text (src/features/astro/fresh), when it exists and the language is switched on.
  const generated = await generatedHoroscope('daily', today.day, sign, locale)
  return {
    signName,
    today,
    generated,
    title: DAILY_HOROSCOPE_TITLE[locale](signName),
    description: generated
      ? `${shortDate}: ${teaser(generated.sections.overview, 150 - shortDate.length)}`
      : `${t('horoscope.daily.meta')} ${signName} (${shortDate}). ${MOON_IN[locale](t(`zodiac.${moonSign(noonOf(today.day))}`))}`,
  }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, sign } = await resolveParams(props)
  const { title, description } = await seo(locale, sign)
  return pageMetadata({
    locale,
    route: { key: 'dailyHoroscopeSign', sign },
    title,
    description,
    type: 'article',
    image: astroOgImage('horoscope', title),
  })
}

export default async function DailyHoroscopePage(props: Props) {
  const { locale, sign } = await resolveParams(props)
  const [{ t }, { title, description, signName, today, generated }, messages] = await Promise.all([
    getTranslator(locale),
    seo(locale, sign),
    pickMessages(locale, PERSONAL_MESSAGE_PREFIXES),
  ])
  const data = signData(sign)
  const general = getDailyHoroscope(sign, locale)
  const url = href(locale, { key: 'dailyHoroscopeSign', sign })
  const overview = href(locale, { key: 'horoscopesOverview' })
  const dailyLabel = t('nav.astrology.dailyHoroscope')
  const date = noonOf(today.day)
  const fresh = freshCopy(locale)
  const longToday = longDate(locale, today.day)

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(locale, { key: 'home' }) },
          { name: t('nav.astrology.horoscopes'), href: overview },
          { name: `${signName} – ${dailyLabel}`, href: url },
        ]}
      />

      <article className="pb-16">
        <BackToOverview href={overview} label={t('horoscope.backToOverview')} />

        <HoroscopeHeader
          sign={sign}
          eyebrow={dailyLabel}
          eyebrowIcon={<Sun aria-hidden />}
          title={fresh.dailyH1(signName, longToday)}
          date={<time dateTime={today.day}>{formatDay(today.day, intlLocale(locale), { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</time>}
          elementLabel={t(`elements.${data.element}`)}
          strip={<WeekStrip monday={today.monday} active={today.day} intl={intlLocale(locale)} />}
        />

        <PeriodSwitcher label={t('nav.astrology.horoscopes')} items={periodItems(locale, sign, 'day', { daily: dailyLabel, weekly: t('nav.astrology.weeklyHoroscope') })} />

        <div className="mt-6 grid gap-3 sm:gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-start">
          <I18nProvider locale={locale} messages={messages}>
            <DailyPersonal locale={locale} sign={sign}>
              {generated ? (
                <GeneratedReading locale={locale} view="daily" text={generated} title={t('horoscope.general.title')} />
              ) : (
              <HoroscopePanel title={t('horoscope.general.title')}>
                <TextBox tone="lead">
                  <p className="leading-relaxed text-ink/90">{general.theme}</p>
                </TextBox>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                  {general.challenges ? (
                    <TextBox title={t('horoscope.sections.challenges')}>
                      <p className="text-sm text-ink-muted">{general.challenges}</p>
                    </TextBox>
                  ) : null}
                  {general.opportunities ? (
                    <TextBox title={t('horoscope.sections.opportunities')}>
                      <p className="text-sm text-ink-muted">{general.opportunities}</p>
                    </TextBox>
                  ) : null}
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                  <TextBox title={t('horoscope.sections.focus')} icon={<Target aria-hidden />}>
                    <p className="text-sm text-ink-muted">{general.focus}</p>
                  </TextBox>
                  <TextBox title={t('horoscope.sections.advice')} icon={<Lightbulb aria-hidden />}>
                    <p className="text-sm text-ink-muted">{general.advice}</p>
                  </TextBox>
                </div>
              </HoroscopePanel>
              )}
            </DailyPersonal>

            <div className="grid gap-3 sm:gap-4">
              <AstroDayPanel locale={locale} sign={sign} period="day" refKey={today.day} />
              {generated ? <SkyFacts locale={locale} view="daily" text={generated} date={longToday} /> : null}
            </div>

            <PremiumTeaser
              className="lg:col-span-2"
              icon={<Lock aria-hidden />}
              title={t('horoscope.premium.title')}
              description={t('horoscope.premium.description')}
              features={[t('horoscope.premium.feature1'), t('horoscope.premium.feature2'), t('horoscope.premium.feature3')]}
              cta={t('horoscope.premium.cta')}
              href={href(locale, { key: 'prices' })}
            />
          </I18nProvider>
        </div>

        <TomorrowTeaser locale={locale} sign={sign} signName={signName} className="mt-6 sm:mt-8" />

        <DailyHoroscopeSignup locale={locale} sign={sign} source="daily" className="mt-6 sm:mt-8" />

        <YearlyHoroscopeLink locale={locale} sign={sign} signName={signName} className="mt-6 sm:mt-8" />

        <SignQuickNav
          title={t('horoscope.otherSigns')}
          current={sign}
          hrefFor={(s) => href(locale, { key: 'dailyHoroscopeSign', sign: s })}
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
            datePublished: date,
            dateModified: date,
            section: dailyLabel,
          }),
          keywords: horoscopeKeywords(locale, 'daily', signName),
          about: { '@type': 'Thing', name: signName },
        }}
      />
    </Container>
  )
}
