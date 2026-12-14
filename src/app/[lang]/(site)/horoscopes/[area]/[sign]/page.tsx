/**
 * Life-area horoscope (love, career, finance, health) of one sign (v1 LifeAreaHoroscope).
 * Public text, this week's Moon and the card of the week read for the area are server
 * HTML; dates come from astroToday() (short cacheLife). Premium users get their personal
 * area horoscope with refresh and PDF export.
 */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Activity, Briefcase, DollarSign, Heart, Lightbulb, Lock, Target } from 'lucide-react'
import { getLifeAreaHoroscope, getLifeAreaName } from '@core/data/lifeAreaHoroscopeTexts'
import { freshCopy, type SectionKey } from '@/features/astro/fresh/copy'
import { generatedHoroscope } from '@/features/astro/fresh/server'
import { AstroDayPanel } from '@/features/astro/horoscope/AstroDayPanel'
import { PERSONAL_MESSAGE_PREFIXES } from '@/features/astro/horoscope/messages'
import { LifeAreaPersonal } from '@/features/astro/horoscope/personal.client'
import { LIFE_AREA_SECTION, astroToday, formatDay, horoscopeKeywords, noonOf } from '@/features/astro/horoscope/server'
import { BackToOverview, HoroscopeHeader, HoroscopePanel, PeriodSwitcher, PremiumTeaser, SignQuickNav, TextBox, WeekStrip, periodItems, signData } from '@/features/astro/horoscope/ui'
import { astroOgImage, intlLocale } from '@/features/astro/shared'
import { I18nProvider } from '@/i18n/client'
import { getTranslator, pickMessages } from '@/i18n/server'
import { LIFE_AREAS, WESTERN_SIGNS, type LifeArea, type WesternSign } from '@/routes/astro'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, article } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { Container } from '@/ui/primitives'

type Props = { params: Promise<{ lang: string; area: string; sign: string }> }

const AREA_ICONS: Record<LifeArea, typeof Heart> = { love: Heart, career: Briefcase, finance: DollarSign, health: Activity }

/** The section of today's generated daily text each area shows (health reads the wellbeing part: no health advice). */
const AREA_SECTION: Record<LifeArea, SectionKey> = { love: 'love', career: 'career', finance: 'money', health: 'wellbeing' }

export function generateStaticParams() {
  return LIFE_AREAS.flatMap((area) => WESTERN_SIGNS.map((sign) => ({ area, sign })))
}

async function resolveParams(props: Props): Promise<{ locale: Locale; area: LifeArea; sign: WesternSign }> {
  const { lang, area, sign } = await props.params
  if (!isLocale(lang) || !(LIFE_AREAS as readonly string[]).includes(area) || !(WESTERN_SIGNS as readonly string[]).includes(sign)) notFound()
  return { locale: lang, area: area as LifeArea, sign: sign as WesternSign }
}

async function seo(locale: Locale, area: LifeArea, sign: WesternSign) {
  const { t } = await getTranslator(locale)
  const signName = t(`zodiac.${sign}`)
  return {
    signName,
    areaName: getLifeAreaName(area, locale),
    title: t(`horoscope.lifeArea.${area}.meta.title`).replace('{sign}', signName),
    description: t(`horoscope.lifeArea.${area}.meta.description`).replace('{sign}', signName),
  }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, area, sign } = await resolveParams(props)
  const [{ title, description }, today] = await Promise.all([seo(locale, area, sign), astroToday()])
  const generated = await generatedHoroscope('daily', today.day, sign, locale)
  return pageMetadata({
    locale,
    route: { key: 'lifeAreaHoroscope', area, sign },
    title,
    description,
    type: 'article',
    publishedTime: noonOf(today.monday),
    modifiedTime: noonOf(generated ? today.day : today.monday),
    image: astroOgImage('horoscope', title),
  })
}

export default async function LifeAreaHoroscopePage(props: Props) {
  const { locale, area, sign } = await resolveParams(props)
  const [{ t }, { title, description, signName, areaName }, today, messages] = await Promise.all([
    getTranslator(locale),
    seo(locale, area, sign),
    astroToday(),
    pickMessages(locale, PERSONAL_MESSAGE_PREFIXES),
  ])
  const data = signData(sign)
  const general = getLifeAreaHoroscope(area, sign, locale)
  // Today's generated daily text: its section for this area replaces the static lead (fallback static).
  const generated = await generatedHoroscope('daily', today.day, sign, locale)
  const todayText = generated?.sections[AREA_SECTION[area]] ?? null
  const url = href(locale, { key: 'lifeAreaHoroscope', area, sign })
  const overview = href(locale, { key: 'horoscopesOverview' })
  const AreaIcon = AREA_ICONS[area]
  const monday = noonOf(today.monday)

  return (
    <Container>
      {/* No life-area index page exists, so the area joins the sign in the last crumb (v1). */}
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(locale, { key: 'home' }) },
          { name: t('nav.astrology.horoscopes'), href: overview },
          { name: `${signName} – ${areaName}`, href: url },
        ]}
      />

      <article className="pb-16">
        <BackToOverview href={overview} label={t('horoscope.backToOverview')} />

        <HoroscopeHeader
          sign={sign}
          eyebrow={areaName}
          eyebrowIcon={<AreaIcon aria-hidden />}
          title={
            <>
              {signName}
              {/* The area is already in the label above; repeated so a sign's four area pages do not share one h1. */}
              <span className="sr-only"> – {areaName}</span>
            </>
          }
          date={<time dateTime={today.day}>{formatDay(today.day, intlLocale(locale), { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</time>}
          strip={<WeekStrip monday={today.monday} active={today.day} intl={intlLocale(locale)} />}
        />

        <PeriodSwitcher label={t('horoscope.lifeAreas.title')} items={periodItems(locale, sign, area, { daily: t('nav.astrology.dailyHoroscope'), weekly: t('nav.astrology.weeklyHoroscope') })} />

        <div className="mt-6 grid gap-3 sm:gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-start">
          <I18nProvider locale={locale} messages={messages}>
            <LifeAreaPersonal locale={locale} sign={sign} area={area} areaName={areaName} symbol={data.symbol}>
              <HoroscopePanel title={areaName}>
                {todayText ? (
                  <TextBox tone="lead" title={freshCopy(locale).sections[AREA_SECTION[area]]}>
                    <p className="leading-relaxed text-ink/90">{todayText}</p>
                  </TextBox>
                ) : (
                  <>
                    <TextBox tone="lead">
                      <p className="leading-relaxed text-ink/90">{general.theme}</p>
                    </TextBox>
                    <TextBox>
                      <p className="text-ink/90">{general.currentEnergy}</p>
                    </TextBox>
                  </>
                )}
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                  <TextBox title={t('horoscope.sections.opportunities')} icon={<Heart aria-hidden />}>
                    <p className="text-sm text-ink-muted">{general.opportunities}</p>
                  </TextBox>
                  <TextBox title={t('horoscope.sections.challenges')} icon={<Target aria-hidden />}>
                    <p className="text-sm text-ink-muted">{general.challenges}</p>
                  </TextBox>
                </div>
                <TextBox tone="violet" title={t('horoscope.sections.advice')} icon={<Lightbulb aria-hidden />}>
                  <p className="text-sm text-ink-muted">{general.advice}</p>
                </TextBox>
              </HoroscopePanel>
            </LifeAreaPersonal>

            <AstroDayPanel locale={locale} sign={sign} period="week" refKey={today.monday} area={area} />

            <PremiumTeaser
              className="lg:col-span-2"
              icon={<Lock aria-hidden />}
              title={t('horoscope.premium.title')}
              description={t('horoscope.premium.description')}
              cta={t('horoscope.premium.cta')}
              href={href(locale, { key: 'prices' })}
            />
          </I18nProvider>
        </div>

        <SignQuickNav
          ariaLabel={`${areaName} – ${t('horoscope.otherSigns')}`}
          current={sign}
          includeCurrent
          showAbbreviation={false}
          hrefFor={(s) => href(locale, { key: 'lifeAreaHoroscope', area, sign: s })}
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
            datePublished: monday,
            dateModified: todayText ? noonOf(today.day) : monday,
            section: LIFE_AREA_SECTION[area][locale],
          }),
          keywords: horoscopeKeywords(locale, 'lifeArea', signName, area),
          about: { '@type': 'Thing', name: signName },
        }}
      />
    </Container>
  )
}
