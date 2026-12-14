/**
 * Retrograde planets of one year (/de/ruecklaeufige-planeten/2027/): a year timeline and, per
 * planet, every retrograde period touching the year (also those that start the year before
 * or end the year after) with both stations, sign and degree. Computed from the planets'
 * geocentric longitude (src/features/calendar/astro.ts), cached per year for good.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { chipClass } from '@/features/astro/lumen'
import { calendarCopy } from '@/features/calendar/copy'
import { calendarNow, getRetrogrades } from '@/features/calendar/server'
import { isCalendarYearIndexable } from '@/features/sitemap/policy'
import { RelatedLinks, RetroPlanetList, RetroTimeline, YearLinks } from '@/features/calendar/ui'
import { getTranslator } from '@/i18n/server'
import { isCalendarYear, featuredCalendarYears } from '@/routes/calendar'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, webPage } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { CardFan, CtaPanel, PageHeader, PageSection } from '@/ui/page'
import { ButtonLink, Container } from '@/ui/primitives'

/**
 * The whole page must be static output (SEO audit 2026-12-14, H3): years outside
 * generateStaticParams used to render per request on their first visit and went out as
 * `private, no-store`, so nginx never cached them. With 'navigation' the first request for such a
 * year waits for the static render, which is then cached and served with s-maxage like every
 * prerendered page. Content and robots tag are unchanged.
 */
export const ensureStatic = 'navigation'

type Props = { params: Promise<{ lang: string; year: string }> }

/** The sitemap years are prerendered; other calendar years render on first request. */
export function generateStaticParams() {
  return featuredCalendarYears().map((year) => ({ year: String(year) }))
}

async function resolveParams(props: Props): Promise<{ locale: Locale; year: number }> {
  const { lang, year } = await props.params
  if (!isLocale(lang) || !/^\d{4}$/.test(year) || !isCalendarYear(Number(year))) notFound()
  return { locale: lang, year: Number(year) }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, year } = await resolveParams(props)
  const c = calendarCopy(locale).retro
  // Indexable from last year to two years ahead, like the moon calendar years (src/features/sitemap/policy.ts).
  const { year: currentYear } = await calendarNow()
  return pageMetadata({
    locale,
    route: { key: 'retrogradesYear', year },
    title: c.yearMetaTitle(year),
    description: c.yearMetaDescription(year),
    indexable: isCalendarYearIndexable(year, currentYear),
  })
}

export default async function RetrogradesYearPage(props: Props) {
  const { locale, year } = await resolveParams(props)
  const [{ t }, periods] = await Promise.all([getTranslator(locale), getRetrogrades(year)])
  const copy = calendarCopy(locale)
  const c = copy.retro
  const signName = (s: string) => t(`zodiac.${s}`)
  const url = href(locale, { key: 'retrogradesYear', year })
  const title = c.yearTitle(year)

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(locale, { key: 'home' }) },
          { name: copy.navRetrogrades, href: href(locale, { key: 'retrogradePlanets' }) },
          { name: String(year), href: url },
        ]}
      />

      <PageHeader title={title} intro={<p>{c.yearIntro(year)}</p>} meta={<p>{copy.timeNote}</p>} art={<CardFan ids={[12, 9, 20]} />} artOnMobile={false} />

      <PageSection id="overview" title={c.overviewTitle(year)}>
        <RetroTimeline locale={locale} year={year} periods={periods} />
      </PageSection>

      <PageSection id="planets" title={c.planetsTitle}>
        <RetroPlanetList locale={locale} year={year} periods={periods} signName={signName} />
        <div className="mt-8 flex flex-wrap justify-between gap-3">
          {isCalendarYear(year - 1) ? (
            <Link href={href(locale, { key: 'retrogradesYear', year: year - 1 })} rel="prev" className={cn(chipClass, 'gap-1.5')}>
              <ArrowLeft className="size-4" aria-hidden />
              <span className="sr-only">{c.prevYear}: </span>
              {year - 1}
            </Link>
          ) : (
            <span />
          )}
          {isCalendarYear(year + 1) ? (
            <Link href={href(locale, { key: 'retrogradesYear', year: year + 1 })} rel="next" className={cn(chipClass, 'gap-1.5')}>
              <span className="sr-only">{c.nextYear}: </span>
              {year + 1}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          ) : null}
        </div>
      </PageSection>

      <PageSection id="what" title={c.whatTitle} tone="tint">
        <div className="max-w-3xl space-y-4 text-lg leading-relaxed text-ink-muted">
          {c.whatText.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </PageSection>

      <PageSection id="years" title={c.yearsTitle}>
        <YearLinks locale={locale} current={year} label={c.yearsTitle} />
      </PageSection>

      <PageSection id="related" title={copy.related.title}>
        <RelatedLinks locale={locale} exclude="retrogradePlanets" />
      </PageSection>

      <CtaPanel
        title={c.ctaTitle}
        text={c.ctaText}
        action={
          <ButtonLink href={href(locale, { key: 'reading' })} size="lg">
            {c.ctaButton}
            <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        }
      />

      <JsonLd data={webPage({ url, name: title, description: c.yearMetaDescription(year), locale })} />
    </Container>
  )
}
