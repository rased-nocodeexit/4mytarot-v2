/**
 * Next full moon (/de/vollmond/): the answer first (date, Swiss time, sign, days to go), then the
 * next twelve full moons with supermoons and lunar eclipses, links to the month and year pages
 * and a short explanation. "Today" comes from calendarNow() (short cacheLife) like the moon
 * calendar hub, so the page moves on to the next full moon without a rebuild; the outlook
 * itself is cached per local day (getFullMoonOutlook).
 */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import { Glyph, cardClass, labelCapsClass } from '@/features/astro/lumen'
import { zoneDayKey, zoneParts, type SignKey } from '@/features/calendar/astro'
import { calendarCopy, monthName } from '@/features/calendar/copy'
import { daysBetween } from '@/features/calendar/moonYear'
import { moonYearCopy } from '@/features/calendar/moonYearCopy'
import { calendarNow, getFullMoonOutlook } from '@/features/calendar/server'
import { MoonDisc, RelatedLinks, SIGN_SYMBOL, formatTime } from '@/features/calendar/ui'
import { FullMoonTable, MoonYearLinks, formatKm, zoneLabel, localDate } from '@/features/calendar/yearUi'
import { zoneOf } from '@/features/calendar/zone'
import { getTranslator } from '@/i18n/server'
import { isCalendarYear } from '@/routes/calendar'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, webPage } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { CtaPanel, PageHeader, PageSection, h3Class } from '@/ui/page'
import { ButtonLink, Container } from '@/ui/primitives'

type Props = { params: Promise<{ lang: string }> }

async function resolveLocale(props: Props): Promise<Locale> {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await resolveLocale(props)
  const c = moonYearCopy(locale).next
  return pageMetadata({ locale, route: { key: 'fullMoon' }, title: c.metaTitle, description: c.metaDescription })
}

export default async function FullMoonPage(props: Props) {
  const locale = await resolveLocale(props)
  const zoneId = zoneOf(locale)
  const now = await calendarNow(zoneId)
  const today = zoneDayKey(new Date(now.iso), zoneId)
  const [{ t }, outlook] = await Promise.all([getTranslator(locale), getFullMoonOutlook(today, zoneId)])
  const copy = calendarCopy(locale)
  const k = moonYearCopy(locale)
  const c = k.next
  const signName = (s: SignKey) => t(`zodiac.${s}`)
  const url = href(locale, { key: 'fullMoon' })

  const [next, after] = outlook.fullMoons
  const days = daysBetween(today, zoneDayKey(new Date(next.time), zoneId))
  const isToday = days === 0
  const time = formatTime(next.time, locale)
  const zone = zoneLabel(next.time, locale)
  const longDate = localDate(next.time, locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const answer = isToday ? c.today(time, zone, signName(next.sign)) : c.answer(longDate, time, zone, signName(next.sign))
  const nextMonth = zoneParts(new Date(next.time), zoneId)
  const notes = [next.supermoon ? k.supermoon : null, next.blueMoon ? k.blueMoon : null, next.lunarEclipse ? k.lunarEclipse[next.lunarEclipse] : null].filter(Boolean)

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(locale, { key: 'home' }) },
          { name: copy.navMoonCalendar, href: href(locale, { key: 'moonCalendar' }) },
          { name: k.navFullMoon, href: url },
        ]}
      />

      <PageHeader
        title={c.title}
        intro={<p className="text-ink">{answer}</p>}
        meta={<p>{copy.timeNote}</p>}
        art={
          <div aria-hidden className="relative mx-auto grid aspect-square w-full max-w-[16rem] place-items-center sm:max-w-[22rem]">
            <div className="absolute inset-[8%] rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_66%/0.35),transparent)] blur-2xl" />
            <MoonDisc elongation={180} className="relative size-[72%] drop-shadow-[0_0_40px_hsl(42_80%_60%/0.45)]" />
          </div>
        }
        artOnMobile={false}
      >
        <div className={cn(cardClass, 'aura-ring mt-8 flex max-w-xl flex-wrap items-center gap-5 p-5 sm:p-6')}>
          <MoonDisc elongation={180} className="size-16" />
          <div className="min-w-0 flex-1">
            <p className={cn(labelCapsClass, 'text-accent')}>{c.countdown(days)}</p>
            <p className="mt-1 font-serif text-[1.6rem] leading-tight text-ink sm:text-[1.9rem]">
              <time dateTime={next.time}>{longDate}</time>
            </p>
            <p className="mt-1 text-ink">
              <time dateTime={next.time} className="font-semibold tabular-nums">
                {time}
                {k.oClock} {zone}
              </time>
              {' · '}
              <Glyph symbol={SIGN_SYMBOL[next.sign]} className="text-accent" /> {signName(next.sign)}
              {' · '}
              <span className="tabular-nums text-ink-muted">{formatKm(next.distanceKm, locale)}</span>
            </p>
            {notes.length ? <p className="mt-1 text-sm font-semibold text-accent">{notes.join(' · ')}</p> : null}
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          {isCalendarYear(nextMonth.year) ? (
            <ButtonLink href={href(locale, { key: 'moonCalendarMonth', year: nextMonth.year, month: nextMonth.month })} variant="secondary">
              {c.openMonth(monthName(locale, nextMonth.month), nextMonth.year)}
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          ) : null}
          {isCalendarYear(nextMonth.year) ? (
            <ButtonLink href={href(locale, { key: 'moonCalendarYear', year: nextMonth.year })} variant="ghost">
              {k.yearLabel(nextMonth.year)}
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          ) : null}
        </div>
      </PageHeader>

      {isToday && after ? (
        <section aria-labelledby="after-title" className="py-6">
          <div className="glass max-w-3xl rounded-3xl p-6 sm:p-8">
            <h2 id="after-title" className={h3Class}>
              {c.after}
            </h2>
            <p className="mt-3 text-lg text-ink">
              <time dateTime={after.time}>
                {localDate(after.time, locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}, {formatTime(after.time, locale)}
                {k.oClock} {zoneLabel(after.time, locale)}
              </time>
              {' · '}
              {signName(after.sign)}
            </p>
          </div>
        </section>
      ) : null}

      <PageSection id="next-full-moons" title={c.listTitle}>
        <FullMoonTable locale={locale} rows={outlook.fullMoons} signName={signName} caption={c.listCaption} captionId="next-full-moons-caption" withYear />
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-ink-muted">{k.year.supermoonDefinition}</p>
      </PageSection>

      <PageSection id="what" title={c.whatTitle}>
        <div className="grid gap-3 md:grid-cols-3">
          {c.whatText.map((p) => (
            <p key={p} className={cn(cardClass, 'p-5 leading-relaxed text-ink-muted sm:p-6')}>
              {p}
            </p>
          ))}
        </div>
      </PageSection>

      <PageSection id="time-zone" title={c.zoneTitle}>
        <p className="max-w-3xl text-lg leading-relaxed text-ink-muted">{c.zoneText}</p>
      </PageSection>

      <PageSection id="years" title={c.yearsTitle} intro={<p>{c.yearsIntro}</p>}>
        <MoonYearLinks locale={locale} years={[now.year, now.year + 1]} label={c.yearsTitle} />
      </PageSection>

      <PageSection id="related" title={copy.related.title}>
        <RelatedLinks locale={locale} exclude="retrogradePlanets" />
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

      <JsonLd data={webPage({ url, name: c.title, description: c.metaDescription, locale })} />
    </Container>
  )
}
