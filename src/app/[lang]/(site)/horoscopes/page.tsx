/**
 * Horoscope hub (v1 HoroscopeOverview): entry cards for daily, weekly, Chinese and
 * life-area horoscopes, both sign grids, the astrology basics, the premium upsell and
 * the Git explainer. Today's date and the year in the title come from astroToday()
 * ('use cache', short cacheLife). Page kit: Star–Moon–Sun card fan header, a bento of
 * entry tiles (the daily one is the ink tile), sign tiles, basics, ink CTA, explainer.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { Activity, ArrowRight, Briefcase, Calendar, Coins, Heart, Moon, Sun } from 'lucide-react'
import { CHINESE_ZODIAC_SIGNS } from '@core/data/chineseZodiacSigns'
import { ZODIAC_SIGNS } from '@core/data/zodiacSigns'
import { AstroExplainer } from '@/features/astro/AstroExplainer'
import { TomorrowTeaser } from '@/features/astro/fresh/ui'
import { AstrologyBasics } from '@/features/astro/horoscope/AstrologyBasics'
import { HideForPremium } from '@/features/astro/horoscope/personal.client'
import { astroToday, formatDay, horoscopeKeywords } from '@/features/astro/horoscope/server'
import { CtaFeatures, GLYPH_CLASS, IconTile, SignChip, SignMedallion, ZodiacWheel, cardClass, textGlyph, type IconTone } from '@/features/astro/lumen'
import { astroOgImage, intlLocale } from '@/features/astro/shared'
import { monthlyCopy } from '@/features/astro/monthly/copy'
import { yearlyCopy } from '@/features/astro/yearly/copy'
import { DailyHoroscopeSignup } from '@/features/newsletter/Signup'
import { CHINESE_TINTS, WESTERN_TINTS } from '@/features/astro/zodiac/tints'
import { getTranslator } from '@/i18n/server'
import type { ChineseSign, LifeArea, WesternSign } from '@/routes/astro'
import { isLocale, type Locale } from '@/routes/locales'
import { href, hrefOrNull } from '@/routes/registry'
import { latestYearlyHoroscopeYear } from '@/routes/yearly'
import { JsonLd, itemList } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { OrbitArt } from '@/ui/decor'
import { CardFan, CtaPanel, PageHeader, PageSection } from '@/ui/page'
import { ButtonLink, Container } from '@/ui/primitives'
import { ContextLinks } from '@/features/links/ContextLinks'

type Props = { params: Promise<{ lang: string }> }

async function resolveLocale(props: Props): Promise<Locale> {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

async function seo(locale: Locale) {
  const [{ t }, today] = await Promise.all([getTranslator(locale), astroToday()])
  // {yearlyYear}: the newest year with yearly horoscope pages (German title and description only).
  const fill = (text: string) =>
    text.replace('{year}', String(today.year)).replace('{yearlyYear}', String(latestYearlyHoroscopeYear(locale) ?? today.year))
  return {
    today,
    title: fill(t('horoscope.overview.meta.title')),
    description: fill(t('horoscope.overview.meta.description')),
  }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await resolveLocale(props)
  const { title, description } = await seo(locale)
  return pageMetadata({ locale, route: { key: 'horoscopesOverview' }, title, description, image: astroOgImage('horoscope', title) })
}

/** Bento entry tile; `ink` is the one deep-ink tile of the grid (same in both themes). */
function EntryCard({
  icon,
  tone = 'accent',
  ink = false,
  title,
  teaser,
  children,
  cta,
  className,
}: {
  icon: ReactNode
  tone?: IconTone
  ink?: boolean
  title: string
  teaser: string
  children: ReactNode
  cta: ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        'relative isolate flex h-full flex-col overflow-hidden rounded-3xl p-6 sm:p-8',
        ink ? 'bg-ink-950 text-white shadow-[var(--shadow-float)] ring-1 ring-white/10 dark:bg-ink-900' : cardClass,
        className,
      )}
    >
      {ink ? (
        <>
          <div aria-hidden className="absolute -right-24 -top-24 -z-10 size-[26rem] rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.55),transparent)] blur-2xl" />
          <div aria-hidden className="lumen-aurora absolute inset-0 -z-10 opacity-25 blur-2xl" />
          <OrbitArt rings={3} className="absolute -right-40 -top-44 -z-10 w-[34rem] text-white/[0.1]" />
        </>
      ) : (
        <div aria-hidden className="lumen-aurora pointer-events-none absolute -right-40 -top-40 -z-10 h-72 w-[28rem] opacity-30 blur-3xl" />
      )}
      <IconTile tone={ink ? 'glass' : tone} className="mb-5">
        {icon}
      </IconTile>
      <h2 className={cn('hyphens-auto text-[1.9rem] font-[450] leading-[1.06] tracking-[-0.02em] sm:text-[2.2rem]', ink ? 'text-white' : 'text-ink')}>{title}</h2>
      <p className={cn('mt-2 max-w-md leading-relaxed', ink ? 'text-white/75' : 'text-ink-muted')}>{teaser}</p>
      <div className="mt-6 flex-1">{children}</div>
      <div className="mt-6">{cta}</div>
    </section>
  )
}

function SymbolGrid({ items, ink = false, emoji = false }: { items: { key: string; href: string; label: string; symbol: string }[]; ink?: boolean; emoji?: boolean }) {
  return (
    <ul className="grid grid-cols-6 gap-1.5 sm:gap-2">
      {items.map((item) => (
        <li key={item.key}>
          <Link
            href={item.href}
            title={item.label}
            aria-label={item.label}
            className={cn(
              'grid aspect-square min-h-11 place-items-center rounded-2xl text-xl no-underline transition duration-200 hover:-translate-y-0.5 motion-reduce:transform-none sm:text-2xl',
              ink
                ? 'bg-white/[0.07] text-white ring-1 ring-white/10 hover:bg-white hover:text-ink-950'
                : 'bg-surface-sunken text-accent ring-1 ring-line hover:bg-accent-soft hover:ring-accent/30',
            )}
          >
            <span aria-hidden className={emoji ? 'leading-none' : GLYPH_CLASS}>
              {emoji ? item.symbol : textGlyph(item.symbol)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export default async function HoroscopesOverviewPage(props: Props) {
  const locale = await resolveLocale(props)
  const [{ t }, { title, description, today }] = await Promise.all([getTranslator(locale), seo(locale)])
  const url = href(locale, { key: 'horoscopesOverview' })
  const daily = (sign: WesternSign) => href(locale, { key: 'dailyHoroscopeSign', sign })
  const weekly = (sign: WesternSign) => href(locale, { key: 'weeklyHoroscopeSign', sign })
  const western = (sign: WesternSign) => href(locale, { key: 'westernSign', sign })
  const chinese = (sign: ChineseSign) => href(locale, { key: 'chineseSign', sign })
  const lifeArea = (area: LifeArea, sign: WesternSign = 'aries') => href(locale, { key: 'lifeAreaHoroscope', area, sign })
  const signs = ZODIAC_SIGNS.map((s) => ({ ...s, key: s.key as WesternSign, name: t(`zodiac.${s.key}`) }))
  const animals = CHINESE_ZODIAC_SIGNS.map((a) => ({ ...a, key: a.key as ChineseSign, name: t(`chineseZodiac.${a.key}`) }))
  const yearlyYear = latestYearlyHoroscopeYear(locale)
  const yearlyText = yearlyYear ? yearlyCopy(locale) : null
  const monthlyText = monthlyCopy(locale)
  const monthlyHub = hrefOrNull(locale, { key: 'monthlyHoroscope' })
  const monthly = monthlyText && monthlyHub ? { copy: monthlyText, hub: monthlyHub } : null
  const yearly = yearlyYear && yearlyText ? { year: yearlyYear, copy: yearlyText, hub: href(locale, { key: 'yearlyHoroscope', year: yearlyYear }) } : null

  const areas: { key: LifeArea; icon: ReactNode; tone: IconTone }[] = [
    { key: 'love', icon: <Heart aria-hidden />, tone: 'ember' },
    { key: 'career', icon: <Briefcase aria-hidden />, tone: 'sky' },
    { key: 'finance', icon: <Coins aria-hidden />, tone: 'sun' },
    { key: 'health', icon: <Activity aria-hidden />, tone: 'sage' },
  ]

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(locale, { key: 'home' }) },
          { name: t('nav.astrology.horoscopes'), href: url },
        ]}
      />

      <PageHeader
        eyebrow={<time dateTime={today.day}>{formatDay(today.day, intlLocale(locale), { weekday: 'long', day: 'numeric', month: 'long' })}</time>}
        title={t('horoscope.overview.title')}
        intro={<p>{t('horoscope.overview.description')}</p>}
        art={<CardFan ids={[10, 18, 19]} />}
      />

      <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
        <EntryCard
          ink
          icon={<Sun aria-hidden />}
          title={t('nav.astrology.dailyHoroscope')}
          teaser={t('horoscope.daily.teaser')}
          cta={
            <ButtonLink href={daily('aries')} size="lg" className="w-full bg-white bg-none text-ink-950 shadow-none hover:bg-white/90 sm:w-auto dark:bg-white dark:bg-none dark:text-ink-950">
              {t('horoscope.selectSign')} <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          }
        >
          <SymbolGrid ink items={signs.map((s) => ({ key: s.key, href: daily(s.key), label: `${t('nav.astrology.dailyHoroscope')} ${s.name}`, symbol: s.symbol }))} />
        </EntryCard>

        <EntryCard
          icon={<Calendar aria-hidden />}
          title={t('nav.astrology.weeklyHoroscope')}
          teaser={t('horoscope.weekly.teaser')}
          cta={
            <ButtonLink href={weekly('aries')} variant="ink" size="lg" className="w-full sm:w-auto">
              {t('horoscope.selectSign')} <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          }
        >
          <SymbolGrid items={signs.map((s) => ({ key: s.key, href: weekly(s.key), label: `${s.name} – ${t('nav.astrology.weeklyHoroscope')}`, symbol: s.symbol }))} />
        </EntryCard>

        <EntryCard
          icon={<Moon aria-hidden />}
          tone="ember"
          title={t('nav.astrology.chineseHoroscope')}
          teaser={t('horoscope.chinese.teaser')}
          cta={
            <ButtonLink href={href(locale, { key: 'chineseHoroscope' })} variant="secondary" size="lg" className="w-full sm:w-auto">
              {t('common.learnMore')} <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          }
        >
          <SymbolGrid emoji items={animals.map((a) => ({ key: a.key, href: chinese(a.key), label: a.name, symbol: a.emoji }))} />
        </EntryCard>

        <EntryCard
          icon={<Activity aria-hidden />}
          tone="sage"
          title={t('horoscope.lifeAreas.title')}
          teaser={t('horoscope.lifeAreas.teaser')}
          cta={
            <ButtonLink href={lifeArea('love')} variant="secondary" size="lg" className="w-full sm:w-auto">
              {t('horoscope.selectSign')} <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          }
        >
          <ul className="grid grid-cols-2 gap-2">
            {areas.map((a) => (
              <li key={a.key}>
                <Link
                  href={lifeArea(a.key)}
                  className="group flex min-h-16 items-center gap-2.5 rounded-2xl bg-surface-sunken p-2 pr-2.5 sm:gap-3 sm:p-2.5 sm:pr-3 text-ink no-underline ring-1 ring-line transition hover:-translate-y-0.5 hover:bg-surface-raised hover:shadow-[var(--shadow-card)] hover:ring-accent/30 motion-reduce:transform-none"
                >
                  <IconTile tone={a.tone} className="size-9 rounded-xl sm:size-11">
                    {a.icon}
                  </IconTile>
                  <span className="min-w-0 text-sm font-semibold sm:text-[0.95rem]">{t(`horoscope.lifeAreas.${a.key}`)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </EntryCard>
      </div>

      <TomorrowTeaser locale={locale} className="mt-3 sm:mt-4" />

      {monthly ? (
        <PageSection
          id="monthly"
          title={monthly.copy.hubLinkLabel}
          intro={monthly.copy.hubLinkTeaser}
          action={
            <ButtonLink href={monthly.hub} variant="secondary" size="lg">
              {monthly.copy.hubCta}
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          }
        >
          <ul className="grid grid-cols-2 gap-2 min-[520px]:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {signs.map((s) => (
              <li key={s.key}>
                <SignChip
                  href={href(locale, { key: 'monthlyHoroscopeSign', sign: s.key })}
                  tint={WESTERN_TINTS[s.element]}
                  symbol={s.symbol}
                  name={s.name}
                  label={monthly.copy.linkLabel(s.name)}
                />
              </li>
            ))}
          </ul>
        </PageSection>
      ) : null}

      {yearly ? (
        <PageSection
          id="yearly"
          title={yearly.copy.hubTitle(yearly.year)}
          intro={yearly.copy.linkTeaser(yearly.year)}
          action={
            <ButtonLink href={yearly.hub} variant="secondary" size="lg">
              {yearly.copy.hubCta(yearly.year)}
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          }
        >
          <ul className="grid grid-cols-2 gap-2 min-[520px]:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {signs.map((s) => (
              <li key={s.key}>
                <SignChip
                  href={href(locale, { key: 'yearlyHoroscopeSign', year: yearly.year, sign: s.key })}
                  tint={WESTERN_TINTS[s.element]}
                  symbol={s.symbol}
                  name={s.name}
                  label={yearly.copy.linkLabel(yearly.year, s.name)}
                />
              </li>
            ))}
          </ul>
        </PageSection>
      ) : null}

      <PageSection id="western-signs" title={t('nav.astrology.westernSigns')} intro={t('horoscope.westernSigns.subtitle')}>
        <ul className="grid grid-cols-3 gap-2.5 min-[480px]:grid-cols-4 sm:gap-3 md:grid-cols-6">
          {signs.map((s) => {
            const tint = WESTERN_TINTS[s.element]
            return (
              <li key={s.key}>
                <SignMedallion
                  href={western(s.key)}
                  tint={tint}
                  symbol={s.symbol}
                  name={s.name}
                  meta={<span className={cn('font-semibold', tint.text)}>{t(`elements.${s.element}`)}</span>}
                />
              </li>
            )
          })}
        </ul>
      </PageSection>

      <PageSection id="chinese-signs" tone="tint" title={t('nav.astrology.chineseSigns')} intro={t('horoscope.chineseSigns.subtitle')} className="pt-0 sm:pt-0">
        <ul className="grid grid-cols-3 gap-2.5 min-[480px]:grid-cols-4 sm:gap-3 md:grid-cols-6">
          {animals.map((a) => (
            <li key={a.key}>
              <SignMedallion href={chinese(a.key)} tint={CHINESE_TINTS[a.element]} symbol={a.emoji} emoji name={a.name} />
            </li>
          ))}
        </ul>
      </PageSection>

      <DailyHoroscopeSignup locale={locale} source="overview" />

      <AstrologyBasics locale={locale} />

      <HideForPremium>
        <ContextLinks locale={locale} set="tools" />
        <CtaPanel
          title={t('horoscope.premium.title')}
          text={t('horoscope.premium.description')}
          action={
            <ButtonLink href={href(locale, { key: 'prices' })} size="lg">
              {t('horoscope.premium.cta')}
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          }
          aside={<CtaFeatures items={(['feature1', 'feature2', 'feature3'] as const).map((f) => t(`horoscope.premium.${f}`))} />}
        />
      </HideForPremium>

      <AstroExplainer locale={locale} page="horoscopes-overview" aside={<ZodiacWheel signs={signs.map((s) => ({ key: s.key, symbol: s.symbol, tint: WESTERN_TINTS[s.element] }))} />} />

      <JsonLd
        data={{
          ...itemList({
            url,
            name: title,
            items: signs.map((s) => ({ name: `${t('nav.astrology.dailyHoroscope')} ${s.name}`, href: daily(s.key) })),
          }),
          description,
          inLanguage: locale,
          keywords: horoscopeKeywords(locale, 'overview'),
        }}
      />
    </Container>
  )
}
