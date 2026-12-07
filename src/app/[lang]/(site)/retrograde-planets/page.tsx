/**
 * Retrograde planets hub (/de/ruecklaeufige-planeten/): which planets are retrograde right
 * now, this year's periods (timeline + table), what a retrograde is, a note per planet,
 * links to every year and the FAQ. "Now" comes from calendarNow() (short cacheLife).
 */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import { Glyph, cardClass } from '@/features/astro/lumen'
import { PLANETS } from '@/features/calendar/astro'
import { calendarCopy } from '@/features/calendar/copy'
import { calendarNow, getRetrogrades, getSkyNow } from '@/features/calendar/server'
import { PLANET_SYMBOL, RelatedLinks, RetroTable, RetroTimeline, YearLinks, formatDateTime } from '@/features/calendar/ui'
import { getTranslator } from '@/i18n/server'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, faqPage, webPage } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { CardFan, CtaPanel, PageHeader, PageSection } from '@/ui/page'
import { ButtonLink, Container, Faq } from '@/ui/primitives'

type Props = { params: Promise<{ lang: string }> }

async function resolveLocale(props: Props): Promise<Locale> {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await resolveLocale(props)
  const { year } = await calendarNow()
  const c = calendarCopy(locale).retro
  return pageMetadata({ locale, route: { key: 'retrogradePlanets' }, title: c.hubMetaTitle(year), description: c.hubMetaDescription })
}

export default async function RetrogradePlanetsPage(props: Props) {
  const locale = await resolveLocale(props)
  const now = await calendarNow()
  const [{ t }, periods, sky] = await Promise.all([getTranslator(locale), getRetrogrades(now.year), getSkyNow(now.iso)])
  const copy = calendarCopy(locale)
  const c = copy.retro
  const signName = (s: string) => t(`zodiac.${s}`)
  const url = href(locale, { key: 'retrogradePlanets' })

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(locale, { key: 'home' }) },
          { name: copy.navRetrogrades, href: url },
        ]}
      />

      <PageHeader title={c.hubTitle} intro={<p>{c.hubIntro}</p>} meta={<p>{copy.timeNote}</p>} art={<CardFan ids={[12, 9, 20]} />} />

      <PageSection id="now" title={c.nowTitle}>
        {sky.retrograde.length ? (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {sky.retrograde.map((p) => (
              <li key={p.planet} className={cn(cardClass, 'flex items-center gap-4 p-5')}>
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-accent-soft text-accent ring-1 ring-line">
                  <Glyph symbol={PLANET_SYMBOL[p.planet]} className="text-2xl" />
                </span>
                <div>
                  <p className="font-serif text-[1.4rem] leading-tight text-ink">{c.planets[p.planet].name}</p>
                  <p className="text-sm text-ink-muted">
                    {c.until} <time dateTime={p.end.time}>{formatDateTime(p.end.time, locale)}</time>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-lg text-ink-muted">{c.nowNone}</p>
        )}
      </PageSection>

      <PageSection
        id="overview"
        title={c.overviewTitle(now.year)}
        action={
          <ButtonLink href={href(locale, { key: 'retrogradesYear', year: now.year })} variant="secondary">
            {c.openYear(now.year)}
            <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        }
      >
        <RetroTimeline locale={locale} year={now.year} periods={periods} />
        <div className="mt-6">
          <RetroTable locale={locale} year={now.year} periods={periods} signName={signName} captionId="retro-year-caption" />
        </div>
      </PageSection>

      <PageSection id="what" title={c.whatTitle} tone="tint">
        <div className="max-w-3xl space-y-4 text-lg leading-relaxed text-ink-muted">
          {c.whatText.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </PageSection>

      <PageSection id="planets" title={c.planetsTitle}>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PLANETS.map((planet) => (
            <li key={planet} className={cn(cardClass, 'p-5')}>
              <article>
                <span className="grid size-11 place-items-center rounded-full bg-accent-soft text-accent ring-1 ring-line">
                  <Glyph symbol={PLANET_SYMBOL[planet]} className="text-xl" />
                </span>
                <h3 className="mt-3 font-serif text-[1.35rem] leading-tight text-ink">{c.planets[planet].name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{c.planets[planet].note}</p>
              </article>
            </li>
          ))}
        </ul>
      </PageSection>

      <PageSection id="years" title={c.yearsTitle}>
        <YearLinks locale={locale} label={c.yearsTitle} />
      </PageSection>

      <PageSection id="faq" title={c.faqTitle}>
        <Faq items={c.faq} />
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

      <JsonLd data={[webPage({ url, name: c.hubTitle, description: c.hubMetaDescription, locale }), faqPage(c.faq)]} />
    </Container>
  )
}
