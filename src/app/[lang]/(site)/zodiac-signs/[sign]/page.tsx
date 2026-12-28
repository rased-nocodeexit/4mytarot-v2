/**
 * Western zodiac sign profile (v1 ZodiacSignPage): element, modality, ruler and dates;
 * links to the sign's daily and weekly horoscope; personality, love, career and partner
 * sections (v1 tabs — here a jump nav, every section in the HTML); the ranked partner
 * analysis (premium island); the premium teaser; the other signs and the Git explainer.
 * Built on the page kit (docs/DESIGN.md): astrolabe header with the sign lit in the ring,
 * key facts as stat tiles, a sticky jump nav on desktop and the partners as a chord wheel.
 * H1 = the market's search term (ZODIAC_PROFILE_H1). The long profile below (AstroExplainer,
 * content/pages/<lang>/zodiac-<sign>.md) is an essay in German and a full profile in en/es/fr/it/tr
 * (traits, woman and man, love, friendship, work, all 12 partners, tarot card, rising and moon, FAQ),
 * whose front matter gives those languages their <title> and meta description.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cacheLife } from 'next/cache'
import { ArrowRight, Briefcase, Calendar, Gauge, Heart, Moon, Sparkles, Star, Sun, Users, Zap } from 'lucide-react'
import { ZODIAC_PROFILE_H1, ZODIAC_PROFILE_META } from '@core/data/astroSeoMeta'
import { ZODIAC_SIGNS, getRulerSymbol, getZodiacSign } from '@core/data/zodiacSigns'
import { AstroExplainer } from '@/features/astro/AstroExplainer'
import { CompatWheel, CtaFeatures, FactTiles, Glyph, IconTile, Medallion, SignBadge, cardClass, chipClass, labelCapsClass } from '@/features/astro/lumen'
import { SIGN_PROFILES_MODIFIED, SIGN_PROFILES_PUBLISHED, astroOgImage } from '@/features/astro/shared'
import { CompatibilityAnalysis, HideForPremium } from '@/features/astro/zodiac/CompatibilityAnalysis.client'
import { westernCompatibility } from '@/features/astro/zodiac/server'
import { MonthlyHoroscopeLink } from '@/features/astro/monthly/ui'
import { YearlyHoroscopeLink } from '@/features/astro/yearly/ui'
import { SignNav } from '@/features/astro/zodiac/SignNav'
import { WESTERN_TINTS } from '@/features/astro/zodiac/tints'
import { codeContentModified, newestDate } from '@/features/sitemap/contentDates'
import { ContextLinks } from '@/features/links/ContextLinks'
import { getTranslator } from '@/i18n/server'
import { WESTERN_SIGNS, type WesternSign } from '@/routes/astro'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, article } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { readLongform } from '@/server/markdown'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { CtaPanel, PageHeader, PageSection, SectionTitle } from '@/ui/page'
import { ButtonLink, Container } from '@/ui/primitives'

type Props = { params: Promise<{ lang: string; sign: string }> }

export function generateStaticParams() {
  return WESTERN_SIGNS.map((sign) => ({ sign }))
}

async function resolveParams(props: Props): Promise<{ locale: Locale; sign: WesternSign }> {
  const { lang, sign } = await props.params
  if (!isLocale(lang) || !(WESTERN_SIGNS as readonly string[]).includes(sign)) notFound()
  return { locale: lang, sign: sign as WesternSign }
}

async function load(locale: Locale, sign: WesternSign) {
  'use cache'
  cacheLife('days')
  const { t } = await getTranslator(locale)
  const name = t(`zodiac.${sign}`)
  const summary = t(`zodiac.profile.${sign}.summary`)
  // en/es/fr/it/tr: the long profile (content/pages/<lang>/zodiac-<sign>.md) brings its own
  // title and description. German keeps the template; its Markdown is an essay whose front
  // matter describes the essay, not the page.
  const profile = (await readLongform('pages', locale, `zodiac-${sign}`))?.meta
  const own = profile?.seoTitle && profile.metaDescription ? profile : null
  return {
    name,
    summary,
    title: own?.seoTitle ?? ZODIAC_PROFILE_META[locale].title(name),
    description: own?.metaDescription ?? `${t('zodiac.meta.description')} ${name}: ${summary}. ${ZODIAC_PROFILE_META[locale].tail}`,
  }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, sign } = await resolveParams(props)
  const data = await load(locale, sign)
  return pageMetadata({
    locale,
    route: { key: 'westernSign', sign },
    title: data.title,
    description: data.description,
    type: 'article',
    image: astroOgImage('western', data.name),
  })
}

export default async function ZodiacSignPage(props: Props) {
  const { locale, sign } = await resolveParams(props)
  const zodiac = getZodiacSign(sign)
  if (!zodiac) notFound()
  const translator = await getTranslator(locale)
  const { t } = translator
  const { name, summary, title, description } = await load(locale, sign)
  const tint = WESTERN_TINTS[zodiac.element]
  const url = href(locale, { key: 'westernSign', sign })
  const compat = westernCompatibility(locale, sign, translator)
  const signHref = (key: string) => href(locale, { key: 'westernSign', sign: key as WesternSign })

  const sections = [
    { id: 'personality', icon: Star, label: t('zodiac.tabs.personality') },
    { id: 'love', icon: Heart, label: t('zodiac.tabs.love') },
    { id: 'career', icon: Briefcase, label: t('zodiac.tabs.career') },
    { id: 'compatibility', icon: Users, label: t('zodiac.tabs.compatibility') },
  ]

  const matchGroups = [
    { key: 'best', label: t('zodiac.compatibility.best'), signs: zodiac.compatibility.best, line: 'bg-[hsl(155_55%_40%)]' },
    { key: 'good', label: t('zodiac.compatibility.good'), signs: zodiac.compatibility.good, line: 'bg-uv-500' },
    {
      key: 'challenging',
      label: t('zodiac.compatibility.challenging'),
      signs: zodiac.compatibility.challenging,
      line: 'bg-[repeating-linear-gradient(90deg,var(--color-ember-500)_0_5px,transparent_5px_9px)]',
    },
  ]
  const wheelSigns = ZODIAC_SIGNS.map((s) => ({ key: s.key, symbol: s.symbol, tint: WESTERN_TINTS[s.element] }))

  const bodyText = 'text-[1.075rem] leading-[1.85] text-ink/90'
  const cardTitle = 'mt-5 scroll-mt-28 hyphens-auto text-[1.7rem] font-[450] leading-[1.1] tracking-[-0.015em] text-ink sm:text-[2rem]'
  const softCard = 'relative isolate overflow-hidden rounded-3xl p-6 ring-1 sm:p-7'

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(locale, { key: 'home' }) },
          { name: t('nav.astrology.allZodiacSigns'), href: href(locale, { key: 'westernSigns' }) },
          { name, href: url },
        ]}
      />

      <article className="pb-6">
        <PageHeader
          eyebrow={t('zodiac.overview.badge')}
          title={ZODIAC_PROFILE_H1[locale](name)}
          titleClassName={locale === 'de' ? 'sm:text-[3.6rem] lg:text-[4.4rem]' : 'text-[2.4rem] sm:text-[3.2rem] lg:text-[3.8rem]'}
          intro={<p className="font-serif text-[1.45rem] italic leading-snug text-ink-muted sm:text-[1.75rem]">{summary}</p>}
          actions={
            <>
              <ButtonLink href={href(locale, { key: 'dailyHoroscopeSign', sign })} size="lg">
                <Sun className="size-4" aria-hidden />
                {t('nav.astrology.dailyHoroscope')}
                <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
              <ButtonLink href={href(locale, { key: 'weeklyHoroscopeSign', sign })} variant="secondary" size="lg">
                <Sparkles className="size-4 text-accent" aria-hidden />
                {t('nav.astrology.weeklyHoroscope')}
                <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
            </>
          }
          art={
            <Medallion
              tint={tint}
              symbol={zodiac.symbol}
              ring={wheelSigns.map((s) => ({ ...s, active: s.key === sign }))}
              className="max-w-[19rem] sm:max-w-[24rem] lg:max-w-[26rem]"
            />
          }
        >
          <FactTiles
            className="mt-8"
            items={[
              {
                key: 'element',
                label: t('zodiacComparison.element'),
                value: t(`element.${zodiac.element}`),
                icon: <span className={cn('block size-2 rounded-full', tint.dot)} />,
                tint,
              },
              { key: 'quality', label: t('zodiacComparison.quality'), value: t(`quality.${zodiac.quality}`), icon: <Gauge aria-hidden /> },
              { key: 'ruler', label: t('zodiacComparison.ruler'), value: t(`ruler.${zodiac.ruler}`), icon: <Glyph symbol={getRulerSymbol(zodiac.ruler)} /> },
              { key: 'dates', value: zodiac.dateRange, icon: <Calendar aria-hidden /> },
            ]}
          />
        </PageHeader>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-x-14 lg:grid-cols-[minmax(0,1fr)_15rem]">
          <aside className="min-w-0 lg:order-last lg:pt-14">
            <nav aria-label={name} className="lg:sticky lg:top-28">
              <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:rounded-3xl lg:bg-surface-raised lg:p-2 lg:shadow-[var(--shadow-card)] lg:ring-1 lg:ring-line">
                {sections.map(({ id, icon: Icon, label }) => (
                  <li key={id} className="shrink-0">
                    <a
                      href={`#${id}`}
                      className="group flex min-h-11 items-center gap-2.5 whitespace-nowrap rounded-full bg-surface-raised py-1 pl-1.5 pr-4 text-sm font-semibold text-ink-muted no-underline shadow-[var(--shadow-card)] ring-1 ring-line transition hover:text-ink hover:ring-accent/40 lg:rounded-2xl lg:bg-transparent lg:shadow-none lg:ring-0 lg:hover:bg-surface-sunken"
                    >
                      <span aria-hidden className="grid size-8 place-items-center rounded-full bg-accent-soft text-accent transition group-hover:bg-accent group-hover:text-accent-ink">
                        <Icon className="size-3.5" />
                      </span>
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          <div className="min-w-0">
            <section id="personality" aria-labelledby="personality-title" className="scroll-mt-28 py-10 sm:py-14">
              <SectionTitle id="personality-title" title={t('zodiac.personality.title')} className="mb-6 sm:mb-8" />
              <p className={cn(bodyText, 'max-w-[68ch] sm:text-[1.15rem]')}>{t(`zodiac.profile.${sign}.personality`)}</p>
              <div className="mt-8 grid gap-3 md:grid-cols-2">
                <div className={cn(softCard, 'bg-[hsl(150_45%_95%)] ring-[hsl(150_32%_84%)] dark:bg-[hsl(155_30%_10%)] dark:ring-[hsl(155_28%_20%)]')}>
                  <h3 className="mb-3 flex items-center gap-2.5 font-sans text-base font-bold tracking-normal text-[hsl(155_60%_24%)] dark:text-[hsl(150_55%_72%)]">
                    <span aria-hidden className="grid size-8 place-items-center rounded-full bg-surface-raised/80 shadow-[var(--shadow-card)] dark:bg-white/5">
                      <Zap className="size-4" />
                    </span>
                    {t('zodiac.strengths')}
                  </h3>
                  <p className="leading-relaxed text-ink">{t(`zodiac.profile.${sign}.strengths`)}</p>
                </div>
                <div className={cn(softCard, 'bg-[hsl(18_100%_96%)] ring-[hsl(16_85%_88%)] dark:bg-[hsl(12_38%_12%)] dark:ring-[hsl(12_40%_22%)]')}>
                  <h3 className="mb-3 flex items-center gap-2.5 font-sans text-base font-bold tracking-normal text-[hsl(12_72%_38%)] dark:text-[hsl(16_100%_78%)]">
                    <span aria-hidden className="grid size-8 place-items-center rounded-full bg-surface-raised/80 shadow-[var(--shadow-card)] dark:bg-white/5">
                      <Moon className="size-4" />
                    </span>
                    {t('zodiac.challenges')}
                  </h3>
                  <p className="leading-relaxed text-ink">{t(`zodiac.profile.${sign}.challenges`)}</p>
                </div>
              </div>
            </section>

            <div className="grid gap-3 md:grid-cols-2">
              <section id="love" aria-labelledby="love-title" className={cn(cardClass, 'relative isolate scroll-mt-28 overflow-hidden p-6 sm:p-8')}>
                <div aria-hidden className="absolute -right-16 -top-16 -z-10 size-52 rounded-full bg-[radial-gradient(closest-side,hsl(14_100%_72%/0.32),transparent)] blur-2xl" />
                <IconTile tone="ember">
                  <Heart aria-hidden />
                </IconTile>
                <h2 id="love-title" className={cardTitle}>
                  {t('zodiac.love.title')}
                </h2>
                <p className={cn(bodyText, 'mt-4')}>{t(`zodiac.profile.${sign}.love`)}</p>
              </section>
              <section id="career" aria-labelledby="career-title" className={cn(cardClass, 'relative isolate scroll-mt-28 overflow-hidden p-6 sm:p-8')}>
                <div aria-hidden className="absolute -right-16 -top-16 -z-10 size-52 rounded-full bg-[radial-gradient(closest-side,hsl(205_90%_70%/0.32),transparent)] blur-2xl" />
                <IconTile tone="sky">
                  <Briefcase aria-hidden />
                </IconTile>
                <h2 id="career-title" className={cardTitle}>
                  {t('zodiac.career.title')}
                </h2>
                <p className={cn(bodyText, 'mt-4')}>{t(`zodiac.profile.${sign}.career`)}</p>
              </section>
            </div>

            <MonthlyHoroscopeLink locale={locale} sign={sign} signName={name} className="mt-3" />
            <YearlyHoroscopeLink locale={locale} sign={sign} signName={name} className="mt-3" />

            <PageSection id="compatibility" tone="tint" title={t('zodiac.compatibility.heading', { sign: name })}>
              <p className={cn(bodyText, '-mt-2 max-w-[68ch]')}>{t(`zodiac.profile.${sign}.compatibility`)}</p>
              <div className="mt-8 grid items-center gap-8 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
                <CompatWheel
                  signs={wheelSigns}
                  current={sign}
                  best={zodiac.compatibility.best}
                  good={zodiac.compatibility.good}
                  challenging={zodiac.compatibility.challenging}
                  className="max-w-[16rem] md:max-w-[19rem]"
                />
                <div className="grid gap-3">
                  {matchGroups.map((group) => (
                    <div key={group.key} className={cn(cardClass, 'p-4 sm:p-5')}>
                      <h3 className={cn(labelCapsClass, 'mb-3 flex items-center gap-2.5')}>
                        <span aria-hidden className={cn('h-1 w-6 rounded-full', group.line)} />
                        {group.label}
                      </h3>
                      <ul className="flex flex-wrap gap-2">
                        {group.signs.map((partnerKey) => {
                          const partner = getZodiacSign(partnerKey)
                          return partner ? (
                            <li key={partnerKey}>
                              <Link href={signHref(partnerKey)} className={cn(chipClass, 'py-1 pl-1.5')}>
                                <SignBadge tint={WESTERN_TINTS[partner.element]} symbol={partner.symbol} size="xs" className="size-8 shadow-none" />
                                {t(`zodiac.${partnerKey}`)}
                              </Link>
                            </li>
                          ) : null
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </PageSection>

            <div className="pb-10 sm:pb-14">
              <CompatibilityAnalysis entries={compat.entries} labels={compat.labels} />
            </div>
          </div>
        </div>

        <HideForPremium>
          <CtaPanel
            title={t('zodiac.premium.title')}
            text={t('zodiac.premium.description')}
            action={
              <ButtonLink href={href(locale, { key: 'premium' })} size="lg">
                {t('horoscope.premium.cta')}
                <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
            }
            aside={<CtaFeatures items={[t('zodiac.premium.feature1'), t('zodiac.premium.feature2'), t('zodiac.premium.feature3')]} />}
          />
        </HideForPremium>

        <SignNav
          title={t('zodiac.otherSigns')}
          items={ZODIAC_SIGNS.filter((s) => s.key !== sign).map((s) => ({
            key: s.key,
            href: signHref(s.key),
            name: t(`zodiac.${s.key}`),
            symbol: s.symbol,
            tint: WESTERN_TINTS[s.element],
          }))}
        />
      </article>

      <ContextLinks locale={locale} set="tools" />

      <AstroExplainer locale={locale} page={`zodiac-${sign}`} aside={<Medallion tint={tint} symbol={zodiac.symbol} />} />

      <JsonLd
        data={article({
          url,
          headline: title,
          description,
          locale,
          image: astroOgImage('western', name).url,
          datePublished: SIGN_PROFILES_PUBLISHED,
          dateModified: new Date(newestDate(SIGN_PROFILES_MODIFIED.toISOString(), codeContentModified({ key: 'westernSign' }, locale))!),
          section: t('nav.astrology.westernSigns'),
        })}
      />
    </Container>
  )
}
