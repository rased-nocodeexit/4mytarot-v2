/**
 * Moon calendar hub (/de/mondkalender/): the Moon today (phase, sign, next full and new
 * moon), the current month's table, links to the next twelve months, the eight phases and
 * the Moon in the twelve signs as reflection prompts, and the FAQ. "Today" comes from
 * calendarNow() (short cacheLife), so the page rolls over without a rebuild.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import { Glyph, cardClass, labelCapsClass } from '@/features/astro/lumen'
import { intlLocale } from '@/features/astro/shared'
import { PHASES, SIGNS, shiftMonth, zoneDayKey } from '@/features/calendar/astro'
import { calendarCopy, monthName } from '@/features/calendar/copy'
import { MoonDownloads } from '@/features/calendar/downloads'
import { HAIR_COPY } from '@/features/calendar/hairCopy'
import { nextHairDays } from '@/features/calendar/hairDays'
import { HairNextDays } from '@/features/calendar/hairUi'
import { moonYearCopy } from '@/features/calendar/moonYearCopy'
import { calendarNow, getMoonMonth, getSkyNow } from '@/features/calendar/server'
import { MainPhases, MonthLinks, MoonDisc, MoonTable, RelatedLinks, SIGN_SYMBOL, formatDateTime } from '@/features/calendar/ui'
import { MoonYearLinks } from '@/features/calendar/yearUi'
import { zoneOf } from '@/features/calendar/zone'
import { getTranslator } from '@/i18n/server'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, faqPage, webPage } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { CtaPanel, PageHeader, PageSection } from '@/ui/page'
import { ButtonLink, Container, Faq } from '@/ui/primitives'
import { ContextLinks } from '@/features/links/ContextLinks'

type Props = { params: Promise<{ lang: string }> }

async function resolveLocale(props: Props): Promise<Locale> {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await resolveLocale(props)
  const { year } = await calendarNow(zoneOf(locale))
  const c = calendarCopy(locale).moon
  return pageMetadata({ locale, route: { key: 'moonCalendar' }, title: c.hubMetaTitle(year), description: c.hubMetaDescription })
}

export default async function MoonCalendarPage(props: Props) {
  const locale = await resolveLocale(props)
  const zone = zoneOf(locale)
  const now = await calendarNow(zone)
  const following = shiftMonth(now.year, now.month, 1)
  const [{ t }, data, nextData, sky] = await Promise.all([
    getTranslator(locale),
    getMoonMonth(now.year, now.month, zone),
    getMoonMonth(following.year, following.month, zone),
    getSkyNow(now.iso, zone),
  ])
  const copy = calendarCopy(locale)
  const c = copy.moon
  const yc = moonYearCopy(locale)
  const signName = (s: string) => t(`zodiac.${s}`)
  const url = href(locale, { key: 'moonCalendar' })
  const name = monthName(locale, now.month)
  const { moon } = sky
  const phase = moon.day.phase
  const hair = HAIR_COPY[locale]
  const hairDays = nextHairDays([...data.days, ...nextData.days], zoneDayKey(new Date(now.iso), zone), 6, zone)
  const faq = [...c.faq, ...hair.faq]

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(locale, { key: 'home' }) },
          { name: copy.navMoonCalendar, href: url },
        ]}
      />

      <PageHeader
        title={c.hubTitle}
        intro={<p>{c.hubIntro}</p>}
        meta={<p>{copy.timeNote}</p>}
        art={
          <div aria-hidden className="relative mx-auto grid aspect-square w-full max-w-[16rem] place-items-center sm:max-w-[22rem]">
            <div className="absolute inset-[8%] rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_66%/0.35),transparent)] blur-2xl" />
            <MoonDisc elongation={moon.elongation} className="relative size-[72%] drop-shadow-[0_0_40px_hsl(42_80%_60%/0.45)]" />
          </div>
        }
      />

      <PageSection id="today" title={c.todayTitle}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className={cn(cardClass, 'aura-ring flex items-center gap-4 p-5')}>
            <MoonDisc elongation={moon.elongation} className="size-14" />
            <div>
              <p className={labelCapsClass}>{c.phase}</p>
              <p className="mt-1 font-serif text-[1.45rem] leading-tight text-ink">{c.phases[phase].name}</p>
              <p className="text-sm text-ink-muted">
                {new Intl.NumberFormat(intlLocale(locale), { style: 'percent' }).format(moon.illumination / 100)} {c.illumination}
              </p>
            </div>
          </div>
          <div className={cn(cardClass, 'flex items-center gap-4 p-5')}>
            <span className="grid size-14 shrink-0 place-items-center rounded-full bg-accent-soft text-accent ring-1 ring-line">
              <Glyph symbol={SIGN_SYMBOL[moon.sign]} className="text-2xl" />
            </span>
            <div>
              <p className={labelCapsClass}>{c.sign}</p>
              <p className="mt-1 font-serif text-[1.45rem] leading-tight text-ink">{signName(moon.sign)}</p>
            </div>
          </div>
          {[
            { label: c.nextFull, event: moon.nextFull, elongation: 180, link: href(locale, { key: 'fullMoon' }) },
            { label: c.nextNew, event: moon.nextNew, elongation: 0, link: null },
          ].map((item) => (
            <div key={item.label} className={cn(cardClass, 'flex items-center gap-4 p-5')}>
              <MoonDisc elongation={item.elongation} className="size-14" />
              <div>
                <p className={labelCapsClass}>{item.label}</p>
                <p className="mt-1 text-ink">
                  <time dateTime={item.event.time} className="font-semibold">
                    {formatDateTime(item.event.time, locale)}
                  </time>
                </p>
                <p className="text-sm text-ink-muted">{signName(item.event.sign)}</p>
                {item.link ? (
                  <Link href={item.link} className="mt-1 inline-block text-sm font-semibold text-ink underline decoration-line underline-offset-4 hover:decoration-accent">
                    {yc.next.listTitle}
                  </Link>
                ) : null}
              </div>
            </div>
          ))}
        </div>
        <div className="glass mt-3 rounded-3xl p-6 sm:p-8">
          <p className={cn(labelCapsClass, 'text-accent')}>{c.question}</p>
          <p className="mt-2 max-w-3xl font-serif text-[1.45rem] leading-snug text-ink sm:text-[1.65rem]">
            {c.phases[phase].question} {c.signs[moon.sign].question}
          </p>
          <p className="mt-3 max-w-3xl leading-relaxed text-ink-muted">
            {c.phases[phase].text} {c.signs[moon.sign].text}
          </p>
        </div>
      </PageSection>

      <PageSection
        id="month"
        title={c.currentMonthTitle(name, now.year)}
        action={
          <ButtonLink href={href(locale, { key: 'moonCalendarMonth', year: now.year, month: now.month })} variant="secondary">
            {c.openMonth(name, now.year)}
            <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        }
      >
        <MainPhases locale={locale} data={data} signName={signName} />
        <div className="mt-6">
          <MoonTable locale={locale} data={data} signName={signName} captionId="moon-month-caption" />
        </div>
      </PageSection>

      <PageSection id="hair" title={hair.nextTitle} intro={<p>{hair.intro}</p>}>
        <HairNextDays locale={locale} days={hairDays} signName={signName} />
      </PageSection>

      <PageSection id="months" title={c.nextMonthsTitle}>
        <MonthLinks locale={locale} year={now.year} month={now.month} />
        <div className="mt-6">
          <MoonYearLinks locale={locale} years={[now.year, now.year + 1]} label={yc.next.yearsTitle} />
        </div>
        {/* From October on people look for the coming year's calendar. */}
        <MoonDownloads locale={locale} year={now.month >= 10 ? now.year + 1 : now.year} named className="mt-6" />
      </PageSection>

      <PageSection id="moon-phases" title={c.phasesTitle} intro={<p>{c.phasesIntro}</p>}>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PHASES.map((p, i) => (
            <li key={p} className={cn(cardClass, 'p-5')}>
              <article>
                <MoonDisc elongation={i * 45} className="size-12" />
                <h3 className="mt-3 font-serif text-[1.35rem] leading-tight text-ink">{c.phases[p].name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{c.phases[p].text}</p>
                <p className="mt-3 text-sm italic leading-relaxed text-ink">{c.phases[p].question}</p>
              </article>
            </li>
          ))}
        </ul>
      </PageSection>

      <PageSection id="moon-signs" title={c.signsTitle} intro={<p>{c.signsIntro}</p>}>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SIGNS.map((s) => (
            <li key={s} className={cn(cardClass, 'flex gap-4 p-5')}>
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent-soft text-accent ring-1 ring-line">
                <Glyph symbol={SIGN_SYMBOL[s]} className="text-xl" />
              </span>
              <article className="min-w-0">
                <h3 className="font-serif text-[1.3rem] leading-tight text-ink">{signName(s)}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{c.signs[s].text}</p>
                <p className="mt-2 text-sm italic leading-relaxed text-ink">{c.signs[s].question}</p>
              </article>
            </li>
          ))}
        </ul>
      </PageSection>

      <PageSection id="void" title={c.voidTitle}>
        <p className="max-w-3xl text-lg leading-relaxed text-ink-muted">{c.voidText}</p>
      </PageSection>

      <PageSection id="faq" title={c.faqTitle}>
        <Faq items={faq} />
      </PageSection>

      <ContextLinks locale={locale} set="tools" />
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

      <JsonLd data={[webPage({ url, name: c.hubTitle, description: c.hubMetaDescription, locale }), faqPage(faq)]} />
    </Container>
  )
}
