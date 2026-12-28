/**
 * Moon calendar of one year (/de/mondkalender/2027/): every full and new moon with date,
 * local time (Zurich; Istanbul in Turkish) and sign, supermoons, the year's eclipses with their visibility from there, and
 * links to the twelve month pages. All values are computed (./moonYear.ts) and cached per year.
 * Rendered by app/[lang]/(site)/moon-calendar/[month]/page.tsx when the segment is a year.
 */
import type { Metadata } from 'next'
import { ArrowRight } from 'lucide-react'
import { FactTiles } from '@/features/astro/lumen'
import { getTranslator } from '@/i18n/server'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, faqPage, webPage } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { isCalendarYearIndexable } from '@/features/sitemap/policy'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { CtaPanel, PageHeader, PageSection } from '@/ui/page'
import { ButtonLink, Container, Faq } from '@/ui/primitives'
import type { SignKey } from './astro'
import { calendarCopy } from './copy'
import { MOON_DOWNLOAD_COPY } from './downloadCopy'
import { MoonDownloads } from './downloads'
import { HAIR_COPY } from './hairCopy'
import { HairYearTable } from './hairUi'
import { moonYearCopy, type YearFacts } from './moonYearCopy'
import { PrintButton } from './PrintButton.client'
import { calendarNow, getMoonMonth, getMoonYear } from './server'
import { MoonDisc, MonthLinks, RelatedLinks } from './ui'
import { EclipseList, FullMoonTable, MoonYearLinks, NewMoonTable, PrintStyles, dayAndMonth, formatKm, localDate, localMonthName } from './yearUi'
import { zoneOf } from './zone'

/** Year pages are indexable from last year to two years ahead (src/features/sitemap/policy.ts), else noindex, follow. */
export async function moonYearMetadata(locale: Locale, year: number): Promise<Metadata> {
  const c = moonYearCopy(locale).year
  const { year: currentYear } = await calendarNow(zoneOf(locale))
  return pageMetadata({
    locale,
    route: { key: 'moonCalendarYear', year },
    title: c.metaTitle(year),
    description: c.metaDescription(year),
    indexable: isCalendarYearIndexable(year, currentYear),
  })
}

export async function MoonYearPage({ locale, year }: { locale: Locale; year: number }) {
  const zone = zoneOf(locale)
  const [{ t }, data, months] = await Promise.all([
    getTranslator(locale),
    getMoonYear(year, zone),
    Promise.all(Array.from({ length: 12 }, (_, i) => getMoonMonth(year, i + 1, zone))),
  ])
  const copy = calendarCopy(locale)
  const k = moonYearCopy(locale)
  const c = k.year
  const signName = (s: SignKey) => t(`zodiac.${s}`)
  const url = href(locale, { key: 'moonCalendarYear', year })
  const title = c.title(year)

  const supermoons = data.fullMoons.filter((f) => f.supermoon)
  const byDistance = [...data.fullMoons].sort((a, b) => a.distanceKm - b.distanceKm)
  const nearest = byDistance[0]
  const farthest = byDistance[byDistance.length - 1]
  const facts: YearFacts = {
    year,
    fullMoons: data.fullMoons.length,
    newMoons: data.newMoons.length,
    blueMoonMonths: data.fullMoons.filter((f) => f.blueMoon).map((f) => localMonthName(f.time, locale)),
    visibleEclipses: [
      ...data.lunarEclipses.filter((e) => e.visibility !== 'none').map((e) => ({ time: e.peak, name: k.lunarEclipse[e.kind] })),
      ...data.solarEclipses
        .filter((e) => e.local)
        .map((e) => ({ time: e.local!.peak, name: `${k.solarEclipse[e.kind]}, ${c.localCoverage(e.local!.obscurationPercent)}` })),
    ]
      .sort((a, b) => a.time.localeCompare(b.time))
      .map((e) => `${dayAndMonth(e.time, locale)} (${e.name})`),
    supermoonDates: supermoons.map((f) => dayAndMonth(f.time, locale)),
  }
  const faq = c.faq(facts)

  return (
    <Container>
      <PrintStyles />
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(locale, { key: 'home' }) },
          { name: copy.navMoonCalendar, href: href(locale, { key: 'moonCalendar' }) },
          { name: String(year), href: url },
        ]}
      />

      <PageHeader
        title={title}
        intro={<p>{c.intro(year)}</p>}
        meta={<p>{copy.timeNote}</p>}
        actions={<MoonDownloads locale={locale} year={year} />}
        art={
          <div aria-hidden className="relative mx-auto grid aspect-square w-full max-w-[16rem] place-items-center sm:max-w-[20rem]">
            <div className="absolute inset-[8%] rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_66%/0.35),transparent)] blur-2xl" />
            <MoonDisc elongation={180} className="relative size-[70%] drop-shadow-[0_0_40px_hsl(42_80%_60%/0.45)]" />
          </div>
        }
        artOnMobile={false}
      >
        <FactTiles
          className="mt-8"
          items={[
            { key: 'full', label: c.facts.fullMoons, value: facts.fullMoons, icon: <MoonDisc elongation={180} className="size-3.5" /> },
            { key: 'new', label: c.facts.newMoons, value: facts.newMoons, icon: <MoonDisc elongation={0} className="size-3.5" /> },
            {
              key: 'eclipses',
              label: c.facts.eclipses,
              value: data.lunarEclipses.length + data.solarEclipses.length,
              icon: <MoonDisc elongation={160} className="size-3.5" />,
            },
            { key: 'super', label: c.facts.supermoons, value: supermoons.length, icon: <MoonDisc elongation={180} className="size-3.5" /> },
          ]}
        />
      </PageHeader>

      <PageSection
        id="full-moons"
        title={c.fullTitle(year)}
        intro={<p>{c.fullIntro}</p>}
        action={
          <ButtonLink href={href(locale, { key: 'fullMoon' })} variant="secondary" data-print-hide>
            {k.navFullMoon}
            <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        }
      >
        <FullMoonTable
          locale={locale}
          rows={data.fullMoons}
          signName={signName}
          caption={c.fullCaption(year)}
          captionId="full-moons-caption"
          lunarEclipses={data.lunarEclipses}
        />
      </PageSection>

      <PageSection id="new-moons" title={c.newTitle(year)} intro={<p>{c.newIntro}</p>}>
        <NewMoonTable
          locale={locale}
          rows={data.newMoons}
          signName={signName}
          caption={c.newCaption(year)}
          captionId="new-moons-caption"
          solarEclipses={data.solarEclipses}
        />
      </PageSection>

      <PageSection id="hair" title={HAIR_COPY[locale].yearTitle(year)} intro={<p>{HAIR_COPY[locale].intro}</p>}>
        <HairYearTable locale={locale} months={months} />
      </PageSection>

      <PageSection id="eclipses" title={c.eclipsesTitle(year)} intro={<p>{c.eclipsesIntro}</p>}>
        <EclipseList locale={locale} lunar={data.lunarEclipses} solar={data.solarEclipses} />
      </PageSection>

      <PageSection id="supermoon" title={c.supermoonTitle(year)}>
        <div className="glass max-w-3xl rounded-3xl p-6 sm:p-8">
          <p className="leading-relaxed text-ink-muted">{c.supermoonDefinition}</p>
          <p className="mt-4 text-lg leading-relaxed text-ink">
            {supermoons.length
              ? c.supermoonList(
                  year,
                  supermoons.map((f) => `${localDate(f.time, locale, { day: 'numeric', month: 'long' })} (${formatKm(f.distanceKm, locale)})`).join(', '),
                )
              : c.supermoonNone(year)}
          </p>
          {nearest && farthest ? (
            <p className="mt-2 leading-relaxed text-ink-muted">
              {c.nearFar(`${dayAndMonth(nearest.time, locale)} (${formatKm(nearest.distanceKm, locale)})`, `${dayAndMonth(farthest.time, locale)} (${formatKm(farthest.distanceKm, locale)})`)}
            </p>
          ) : null}
        </div>
      </PageSection>

      <div data-print-hide>
        <PageSection id="download" title={MOON_DOWNLOAD_COPY[locale].title(year)}>
          <p className="max-w-3xl text-lg leading-relaxed text-ink-muted">{MOON_DOWNLOAD_COPY[locale].text}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <MoonDownloads locale={locale} year={year} />
            <PrintButton label={c.print} />
          </div>
        </PageSection>
      </div>

      <PageSection id="months" title={c.monthsTitle(year)} intro={<p>{c.monthsIntro}</p>}>
        <MonthLinks locale={locale} year={year} month={1} />
        <div className="mt-6" data-print-hide>
          <MoonYearLinks locale={locale} years={[year - 1, year, year + 1]} current={year} label={c.otherYears} />
        </div>
      </PageSection>

      <PageSection id="method" title={c.methodTitle}>
        <p className="max-w-3xl text-lg leading-relaxed text-ink-muted">{c.methodText}</p>
      </PageSection>

      <PageSection id="faq" title={c.faqTitle(year)}>
        <Faq items={faq} />
      </PageSection>

      <div data-print-hide>
        <PageSection id="related" title={copy.related.title}>
          <RelatedLinks locale={locale} exclude="moonCalendar" />
        </PageSection>

        <CtaPanel
          title={copy.moon.ctaTitle}
          text={copy.moon.ctaText}
          cards={[18, 2, 21]}
          action={
            <ButtonLink href={href(locale, { key: 'reading' })} size="lg">
              {copy.moon.ctaButton}
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          }
        />
      </div>

      <JsonLd data={[webPage({ url, name: title, description: c.metaDescription(year), locale }), faqPage(faq)]} />
    </Container>
  )
}
