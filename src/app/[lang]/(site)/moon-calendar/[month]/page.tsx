/**
 * Moon calendar of one month (/de/mondkalender/dezember-2026/): the four main phases with
 * their exact time and a journaling question, the day-by-day table (phase, illumination,
 * sign, sign changes, void-of-course Moon) and links to the neighbouring months. All values
 * are computed (src/features/calendar/astro.ts), cached per month for good.
 *
 * The same dynamic segment serves the year page (/de/mondkalender/2027/): a sibling dynamic
 * folder is not possible, so a four-digit segment renders MoonYearPage instead.
 */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import { calendarCopy, monthName } from '@/features/calendar/copy'
import { MoonDownloads } from '@/features/calendar/downloads'
import { HAIR_COPY } from '@/features/calendar/hairCopy'
import { HairMonth } from '@/features/calendar/hairUi'
import { MoonYearPage, moonYearMetadata } from '@/features/calendar/MoonYearPage'
import { calendarNow, getMoonMonth } from '@/features/calendar/server'
import { isCalendarMonthIndexable } from '@/features/sitemap/policy'
import { MainPhases, MonthNav, MoonDisc, MoonTable, RelatedLinks, formatDateTime } from '@/features/calendar/ui'
import { zoneOf } from '@/features/calendar/zone'
import { getTranslator } from '@/i18n/server'
import { featuredCalendarYears, isCalendarYear, monthSlug, parseMonthSlug } from '@/routes/calendar'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, webPage } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { CtaPanel, PageHeader, PageSection, h3Class } from '@/ui/page'
import { ButtonLink, Container } from '@/ui/primitives'

/**
 * The whole page must be static output (SEO audit 2026-12-14, H3): years outside
 * generateStaticParams used to render per request on their first visit and went out as
 * `private, no-store`, so nginx never cached them. With 'navigation' the first request for such a
 * year waits for the static render, which is then cached and served with s-maxage like every
 * prerendered page. Content and robots tag are unchanged.
 */
export const ensureStatic = 'navigation'

type Props = { params: Promise<{ lang: string; month: string }> }

/** The featured years and their months are prerendered; other calendar years render on first request. */
export function generateStaticParams() {
  return featuredCalendarYears().flatMap((year) => [
    { month: String(year) },
    ...Array.from({ length: 12 }, (_, i) => ({ month: monthSlug('en', year, i + 1) })),
  ])
}

type Resolved = { locale: Locale; year: number; month: number | null }

async function resolveParams(props: Props): Promise<Resolved> {
  const { lang, month } = await props.params
  if (!isLocale(lang)) notFound()
  if (/^\d{4}$/.test(month)) {
    const year = Number(month)
    if (!isCalendarYear(year)) notFound()
    return { locale: lang, year, month: null }
  }
  // The proxy rewrites the localised slug to the English app folder slug.
  const parsed = parseMonthSlug('en', month)
  if (!parsed) notFound()
  return { locale: lang, ...parsed }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, year, month } = await resolveParams(props)
  if (month === null) return moonYearMetadata(locale, year)
  const c = calendarCopy(locale).moon
  const name = monthName(locale, month)
  // Same rule as the sitemap: months from last year to three years ahead are indexable, the
  // others noindex, follow (calendarNow is cached briefly, so the robots tag moves with the year).
  const { year: currentYear } = await calendarNow(zoneOf(locale))
  return pageMetadata({
    locale,
    route: { key: 'moonCalendarMonth', year, month },
    title: c.monthMetaTitle(name, year),
    description: c.monthMetaDescription(name, year),
    indexable: isCalendarMonthIndexable(year, currentYear),
  })
}

export default async function MoonCalendarMonthPage(props: Props) {
  const { locale, year, month } = await resolveParams(props)
  if (month === null) return <MoonYearPage locale={locale} year={year} />
  const [{ t }, data] = await Promise.all([getTranslator(locale), getMoonMonth(year, month, zoneOf(locale))])
  const copy = calendarCopy(locale)
  const c = copy.moon
  const name = monthName(locale, month)
  const signName = (s: string) => t(`zodiac.${s}`)
  const url = href(locale, { key: 'moonCalendarMonth', year, month })
  const title = c.monthTitle(name, year)
  const full = data.quarters.find((q) => q.phase === 'fullMoon')

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(locale, { key: 'home' }) },
          { name: copy.navMoonCalendar, href: href(locale, { key: 'moonCalendar' }) },
          { name: String(year), href: href(locale, { key: 'moonCalendarYear', year }) },
          { name: `${name} ${year}`, href: url },
        ]}
      />

      <PageHeader
        title={title}
        intro={<p>{c.monthIntro(name, year)}</p>}
        meta={<p>{copy.timeNote}</p>}
        art={
          <div aria-hidden className="relative mx-auto grid aspect-square w-full max-w-[18rem] place-items-center sm:max-w-[22rem]">
            <div className="absolute inset-[8%] rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_66%/0.35),transparent)] blur-2xl" />
            <MoonDisc elongation={180} className="relative size-[70%] drop-shadow-[0_0_40px_hsl(42_80%_60%/0.45)]" />
            {full ? (
              <p className="absolute bottom-[4%] rounded-full bg-surface-raised/85 px-4 py-1.5 text-sm text-ink ring-1 ring-line backdrop-blur">
                {c.phases.fullMoon.name} · {formatDateTime(full.time, locale, false)}
              </p>
            ) : null}
          </div>
        }
        artOnMobile={false}
      />

      <PageSection id="phases" title={c.mainPhasesTitle(name, year)}>
        <MainPhases locale={locale} data={data} signName={signName} />
      </PageSection>

      <PageSection id="days" title={c.tableTitle(name, year)} intro={<p>{copy.timeNote}</p>}>
        <MoonTable locale={locale} data={data} signName={signName} captionId="moon-days-caption" />
        <div className="mt-8">
          <MonthNav locale={locale} year={year} month={month} />
        </div>
        <MoonDownloads locale={locale} year={year} named className="mt-6" />
      </PageSection>

      <PageSection id="hair" title={HAIR_COPY[locale].monthTitle(name, year)} intro={<p>{HAIR_COPY[locale].intro}</p>}>
        <HairMonth locale={locale} data={data} signName={signName} />
      </PageSection>

      <section aria-labelledby="void-title" className="reveal grid gap-3 py-6 sm:gap-4 md:grid-cols-2">
        <div className="glass rounded-3xl p-6 sm:p-8">
          <h2 id="void-title" className={h3Class}>
            {c.voidTitle}
          </h2>
          <p className="mt-3 leading-relaxed text-ink-muted">{c.voidText}</p>
        </div>
        <div className="glass rounded-3xl p-6 sm:p-8">
          <h2 className={h3Class}>{c.phasesTitle}</h2>
          <p className="mt-3 leading-relaxed text-ink-muted">{c.phasesIntro}</p>
          <ButtonLink href={href(locale, { key: 'moonCalendar' })} variant="secondary" className="mt-5">
            {copy.navMoonCalendar}
            <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        </div>
      </section>

      <PageSection id="related" title={copy.related.title}>
        <RelatedLinks locale={locale} exclude="moonCalendar" />
      </PageSection>

      <CtaPanel
        title={c.ctaTitle}
        text={c.ctaText}
        cards={[18, 2, 21]}
        action={
          <ButtonLink href={href(locale, { key: 'reading' })} size="lg">
            {c.ctaButton}
            <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        }
      />

      <JsonLd data={webPage({ url, name: title, description: c.monthMetaDescription(name, year), locale })} />
    </Container>
  )
}
