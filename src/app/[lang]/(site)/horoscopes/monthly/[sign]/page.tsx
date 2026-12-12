/**
 * Monthly horoscope of one sign (/de/horoskope/monat/widder/, /en/horoscopes/monthly/aries/, …):
 * the current issue's overview, love, career and money, wellbeing and the key days of the month for this sign. The URL has no
 * month; the issue is the one of the current Zurich month (or the nearest written one, see
 * @core/data/monthlyHoroscope), read through currentMonthlyIssue() with a short cacheLife.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, Briefcase, CalendarDays, Heart, Leaf } from 'lucide-react'
import { HoroscopeHeader, PeriodSwitcher, SignQuickNav, TextBox, periodItems, signData } from '@/features/astro/horoscope/ui'
import { monthlyCopy } from '@/features/astro/monthly/copy'
import { currentMonthlyIssue } from '@/features/astro/monthly/server'
import { IssueNote, KeyDayList } from '@/features/astro/monthly/ui'
import { MethodNote } from '@/features/astro/yearly/ui'
import { astroOgImage, intlLocale } from '@/features/astro/shared'
import { getTranslator } from '@/i18n/server'
import { WESTERN_SIGNS, type WesternSign } from '@/routes/astro'
import { isLocale } from '@/routes/locales'
import { href, hrefOrNull } from '@/routes/registry'
import { latestYearlyHoroscopeYear } from '@/routes/yearly'
import { JsonLd, article } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { PageSection, h3Class } from '@/ui/page'
import { Container, LinkGrid } from '@/ui/primitives'

type Props = { params: Promise<{ lang: string; sign: string }> }

export function generateStaticParams() {
  return WESTERN_SIGNS.map((sign) => ({ sign }))
}

async function resolve(props: Props) {
  const { lang, sign } = await props.params
  if (!isLocale(lang) || !(WESTERN_SIGNS as readonly string[]).includes(sign)) notFound()
  const copy = monthlyCopy(lang)
  const found = copy && hrefOrNull(lang, { key: 'monthlyHoroscopeSign', sign: sign as WesternSign }) ? await currentMonthlyIssue(lang) : null
  if (!copy || !found) notFound()
  const { t } = await getTranslator(lang)
  const signName = t(`zodiac.${sign}`)
  const { issue } = found
  return {
    ...found,
    locale: lang,
    sign: sign as WesternSign,
    copy,
    t,
    signName,
    text: issue.signs[sign as WesternSign],
    title: copy.signMetaTitle(issue.year, issue.month, signName),
  }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, sign, title, text, issue, modified } = await resolve(props)
  return pageMetadata({
    locale,
    route: { key: 'monthlyHoroscopeSign', sign },
    title,
    description: text.description,
    type: 'article',
    publishedTime: issue.published,
    modifiedTime: modified,
    image: astroOgImage('horoscope', title),
  })
}

export default async function MonthlyHoroscopeSignPage(props: Props) {
  const { locale, sign, copy, t, signName, text, title, issue, modified, current } = await resolve(props)
  const data = signData(sign)
  const url = href(locale, { key: 'monthlyHoroscopeSign', sign })
  const hub = href(locale, { key: 'monthlyHoroscope' })
  const h1 = copy.signTitle(issue.year, issue.month, signName)
  const issueIndex = issue.year * 12 + issue.month
  const currentIndex = current.year * 12 + current.month
  const note =
    issueIndex > currentIndex ? copy.earlyNote(issue.year, issue.month) : issueIndex < currentIndex ? copy.lateNote(issue.year, issue.month, current.year, current.month) : null
  const yearlyYear = latestYearlyHoroscopeYear(locale)
  const yearly = yearlyYear ? hrefOrNull(locale, { key: 'yearlyHoroscopeSign', year: yearlyYear, sign }) : null
  const prose = 'max-w-3xl space-y-4 text-[1.075rem] leading-[1.8] text-ink/90'

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(locale, { key: 'home' }) },
          { name: t('nav.astrology.horoscopes'), href: href(locale, { key: 'horoscopesOverview' }) },
          { name: copy.hubTitle(issue.year, issue.month), href: hub },
          { name: signName, href: url },
        ]}
      />

      <article className="pb-6">
        <HoroscopeHeader
          sign={sign}
          eyebrow={copy.eyebrow}
          eyebrowIcon={<CalendarDays aria-hidden />}
          title={h1}
          date={copy.monthPill(issue.year, issue.month)}
          elementLabel={t(`elements.${data.element}`)}
          strip={note ? <IssueNote text={note} /> : undefined}
        />

        <PeriodSwitcher
          label={t('nav.astrology.horoscopes')}
          items={periodItems(locale, sign, 'month', { daily: t('nav.astrology.dailyHoroscope'), weekly: t('nav.astrology.weeklyHoroscope') })}
        />

        <section aria-labelledby="overview-title" className="mt-8 sm:mt-10">
          <h2 id="overview-title" className={h3Class}>
            {copy.overviewTitle(issue.month)}
          </h2>
          <div className="mt-5 space-y-4">
            <TextBox tone="lead">
              <p>{text.overview[0]}</p>
            </TextBox>
            {text.overview.length > 1 ? (
              <div className={prose}>
                {text.overview.slice(1).map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            ) : null}
          </div>
        </section>

        <div className="mt-10 grid gap-3 sm:mt-12 sm:gap-4 lg:grid-cols-2">
          <TextBox title={copy.loveTitle} icon={<Heart aria-hidden />} tone="rose">
            <div className="space-y-3">
              {text.love.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </TextBox>
          <TextBox title={copy.careerTitle} icon={<Briefcase aria-hidden />} tone="violet">
            <div className="space-y-3">
              {text.career.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </TextBox>
          <div className="lg:col-span-2">
            <TextBox title={copy.wellbeingTitle} icon={<Leaf aria-hidden />} tone="emerald">
              <div className="space-y-3">
                {text.wellbeing.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </TextBox>
          </div>
        </div>

        <PageSection id="key-days" tone="tint" title={copy.keyDaysTitle(issue.month)} intro={copy.keyDaysIntro}>
          <KeyDayList days={text.keyDays} label={copy.keyDaysTitle(issue.month)} intl={intlLocale(locale)} />
          <Link href={`${hub}#sky`} className="mt-5 inline-flex min-h-11 items-center gap-1.5 font-semibold text-accent no-underline hover:underline">
            {copy.skyLink(issue.month)}
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </PageSection>

        <PageSection id="method" title={copy.methodTitle}>
          <MethodNote paragraphs={copy.method} />
        </PageSection>

        <PageSection id="related" title={copy.relatedTitle} className="pt-0 sm:pt-0">
          <LinkGrid
            className="lg:grid-cols-3"
            items={[
              { href: hub, title: copy.backToHub, description: copy.hubTitle(issue.year, issue.month) },
              ...(yearly && yearlyYear ? [{ href: yearly, title: `${copy.related.yearly(yearlyYear)[0]} ${signName}`, description: copy.related.yearly(yearlyYear)[1] }] : []),
              { href: href(locale, { key: 'westernSign', sign }), title: copy.related.profile(signName)[0], description: copy.related.profile(signName)[1] },
            ]}
          />
        </PageSection>

        <SignQuickNav title={copy.otherSigns} current={sign} hrefFor={(s) => href(locale, { key: 'monthlyHoroscopeSign', sign: s })} nameOf={(s) => t(`zodiac.${s}`)} />
      </article>

      <JsonLd
        data={{
          ...article({
            url,
            headline: title,
            description: text.description,
            locale,
            image: astroOgImage('horoscope', title).url,
            datePublished: issue.published,
            dateModified: modified,
            section: copy.hubTitle(issue.year, issue.month),
          }),
          about: { '@type': 'Thing', name: signName },
        }}
      />
    </Container>
  )
}
