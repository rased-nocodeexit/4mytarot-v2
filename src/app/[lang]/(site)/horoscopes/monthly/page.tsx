/**
 * Monthly horoscope hub (/de/horoskope/monat/, /en/horoscopes/monthly/ and the other languages
 * of src/routes/monthly.ts): the current issue for all 12 signs. The URL has no month; the issue is the one of the current Zurich month (or the nearest written one, see
 * @core/data/monthlyHoroscope), read through currentMonthlyIssue() with a short cacheLife.
 * Shows the editorial reading of the month, the computed sky of the month, the twelve signs with
 * their teaser and the method note.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, CalendarDays } from 'lucide-react'
import { ZODIAC_SIGNS } from '@core/data/zodiacSigns'
import { GLYPH_CLASS, SignBadge, ZodiacWheel, cardClass, textGlyph } from '@/features/astro/lumen'
import { monthlyCopy } from '@/features/astro/monthly/copy'
import { backgroundRows, skyRows } from '@/features/astro/monthly/rows'
import { zoneOf } from '@/features/calendar/zone'
import { currentMonthlyIssue, getMonthSky } from '@/features/astro/monthly/server'
import { IssueNote, SkyList } from '@/features/astro/monthly/ui'
import { MethodNote } from '@/features/astro/yearly/ui'
import { astroOgImage, intlLocale } from '@/features/astro/shared'
import { WESTERN_TINTS } from '@/features/astro/zodiac/tints'
import { getTranslator } from '@/i18n/server'
import type { WesternSign } from '@/routes/astro'
import { isLocale } from '@/routes/locales'
import { href, hrefOrNull } from '@/routes/registry'
import { latestYearlyHoroscopeYear } from '@/routes/yearly'
import { JsonLd, itemList } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { PageHeader, PageSection } from '@/ui/page'
import { Container, LinkGrid } from '@/ui/primitives'

type Props = { params: Promise<{ lang: string }> }

async function resolve(props: Props) {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  const copy = monthlyCopy(lang)
  const found = copy && hrefOrNull(lang, { key: 'monthlyHoroscope' }) ? await currentMonthlyIssue(lang) : null
  if (!copy || !found) notFound()
  return { locale: lang, copy, ...found }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, copy, issue } = await resolve(props)
  const title = copy.hubMetaTitle(issue.year, issue.month)
  return pageMetadata({
    locale,
    route: { key: 'monthlyHoroscope' },
    title,
    description: copy.hubMetaDescription(issue.year, issue.month),
    image: astroOgImage('horoscope', title),
  })
}

export default async function MonthlyHoroscopeHubPage(props: Props) {
  const { locale, copy, issue, modified, current } = await resolve(props)
  const [{ t }, sky] = await Promise.all([getTranslator(locale), getMonthSky(issue.year, issue.month)])
  const intl = intlLocale(locale)
  const url = href(locale, { key: 'monthlyHoroscope' })
  const signHref = (sign: WesternSign) => href(locale, { key: 'monthlyHoroscopeSign', sign })
  const signs = ZODIAC_SIGNS.map((s) => ({ ...s, key: s.key as WesternSign, name: t(`zodiac.${s.key}`), tint: WESTERN_TINTS[s.element] }))
  const title = copy.hubTitle(issue.year, issue.month)
  const issueIndex = issue.year * 12 + issue.month
  const currentIndex = current.year * 12 + current.month
  const note =
    issueIndex > currentIndex ? copy.earlyNote(issue.year, issue.month) : issueIndex < currentIndex ? copy.lateNote(issue.year, issue.month, current.year, current.month) : null
  const yearlyYear = latestYearlyHoroscopeYear(locale)
  const yearlyHub = yearlyYear ? hrefOrNull(locale, { key: 'yearlyHoroscope', year: yearlyYear }) : null
  const moonMonth = hrefOrNull(locale, { key: 'moonCalendarMonth', year: issue.year, month: issue.month })

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(locale, { key: 'home' }) },
          { name: t('nav.astrology.horoscopes'), href: href(locale, { key: 'horoscopesOverview' }) },
          { name: title, href: url },
        ]}
      />

      <PageHeader
        eyebrow={
          <>
            <CalendarDays aria-hidden className="size-3.5" />
            {copy.monthPill(issue.year, issue.month)}
          </>
        }
        title={title}
        intro={
          <>
            <p>{issue.hubIntro}</p>
            {note ? <IssueNote text={note} /> : null}
          </>
        }
        art={<ZodiacWheel signs={signs.map((s) => ({ key: s.key, symbol: s.symbol, tint: s.tint }))} className="mx-auto max-w-[22rem]" />}
        artOnMobile={false}
      />

      <PageSection id="signs" title={copy.signsTitle(issue.month)} intro={copy.signsIntro}>
        <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {signs.map((s) => (
            <li key={s.key} className="flex">
              <article className={cn(cardClass, 'relative isolate flex w-full flex-col overflow-hidden p-5 sm:p-6')}>
                <span aria-hidden className={cn('pointer-events-none absolute -bottom-6 -right-2 -z-10 text-[7rem] leading-none opacity-[0.07] dark:opacity-[0.1]', GLYPH_CLASS, s.tint.text)}>
                  {textGlyph(s.symbol)}
                </span>
                <div className="flex items-center gap-3.5">
                  <SignBadge tint={s.tint} symbol={s.symbol} size="sm" />
                  <div className="min-w-0">
                    <h3 className="font-serif text-[1.4rem] leading-tight text-ink">{s.name}</h3>
                    <p className="text-sm text-ink-muted">{s.dateRange}</p>
                  </div>
                </div>
                <p className="mt-4 flex-1 leading-relaxed text-ink/85">{issue.signs[s.key].teaser}</p>
                <Link href={signHref(s.key)} className="mt-5 inline-flex min-h-11 items-center gap-1.5 self-start font-semibold text-accent no-underline hover:underline">
                  {copy.readMore(s.name)}
                  <span className="sr-only">: {copy.signTitle(issue.year, issue.month, s.name)}</span>
                  <ArrowRight aria-hidden className="size-4" />
                </Link>
              </article>
            </li>
          ))}
        </ul>
      </PageSection>

      <PageSection id="sky" tone="tint" title={copy.skyTitle(issue.year, issue.month)} intro={copy.skyIntro}>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-12">
          <div className="max-w-2xl space-y-4 text-[1.05rem] leading-relaxed text-ink/85">
            {issue.hubOverview.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <SkyList
            rows={skyRows(sky, copy, intl, zoneOf(locale))}
            background={backgroundRows(sky, copy, intl, zoneOf(locale))}
            backgroundTitle={copy.backgroundTitle}
            label={copy.skyTitle(issue.year, issue.month)}
          />
        </div>
      </PageSection>

      <PageSection id="method" title={copy.methodTitle}>
        <MethodNote paragraphs={copy.method} />
      </PageSection>

      <PageSection id="related" title={copy.relatedTitle} className="pt-0 sm:pt-0">
        <LinkGrid
          className="lg:grid-cols-3"
          items={[
            ...(moonMonth ? [{ href: moonMonth, title: copy.related.moonMonth(issue.year, issue.month)[0], description: copy.related.moonMonth(issue.year, issue.month)[1] }] : []),
            ...(yearlyHub && yearlyYear ? [{ href: yearlyHub, title: copy.related.yearly(yearlyYear)[0], description: copy.related.yearly(yearlyYear)[1] }] : []),
            { href: href(locale, { key: 'weeklyHoroscopeSign', sign: 'aries' }), title: copy.related.weekly[0], description: copy.related.weekly[1] },
          ]}
        />
      </PageSection>

      <JsonLd
        data={{
          ...itemList({
            url,
            name: copy.hubMetaTitle(issue.year, issue.month),
            items: signs.map((s) => ({ name: copy.signTitle(issue.year, issue.month, s.name), href: signHref(s.key) })),
          }),
          description: copy.hubMetaDescription(issue.year, issue.month),
          inLanguage: locale,
          datePublished: issue.published.toISOString(),
          dateModified: modified.toISOString(),
        }}
      />
    </Container>
  )
}
