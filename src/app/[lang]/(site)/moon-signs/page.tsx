/**
 * The 12 Moon signs (v1 MondzeichenPage): intro, Sun vs. Moon, one panel per sign with
 * its emotional profile and keywords, CTA to the reading. Fully server-rendered (v1 had
 * no interactive part; its tooltip is a native <details> here so the text is in the HTML).
 * Explainer: content/pages/<lang>/moon-overview.md.
 */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ArrowRight, Info, Moon, Sparkles, Sun } from 'lucide-react'
import { ZODIAC_SIGNS } from '@core/data/zodiacSigns'
import { AstroExplainer } from '@/features/astro/AstroExplainer'
import { v1Title } from '@/features/astro/compat/logic'
import { Glyph, IconTile, MoonWheel, SignBadge, cardClass } from '@/features/astro/lumen'
import { WESTERN_TINTS } from '@/features/astro/zodiac/tints'
import { getTranslator } from '@/i18n/server'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, webPage } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { CardFan, CtaPanel, PageHeader, PageSection, h3Class } from '@/ui/page'
import { ButtonLink, Container } from '@/ui/primitives'
import { ContextLinks } from '@/features/links/ContextLinks'
import { astroOgImage } from '@/features/astro/shared'

type Props = { params: Promise<{ lang: string }> }

async function resolveLocale(props: Props): Promise<Locale> {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await resolveLocale(props)
  const { t } = await getTranslator(locale)
  // v1 used the site default share image here (no og image for this route).
  return pageMetadata({
    locale,
    route: { key: 'moonSigns' },
    title: v1Title(t('moonSignsPage.meta.title')),
    description: t('moonSignsPage.meta.description'),
    image: astroOgImage('western', t('moonSignsPage.title')),
  })
}

export default async function MoonSignsPage(props: Props) {
  const locale = await resolveLocale(props)
  const { t } = await getTranslator(locale)
  const url = href(locale, { key: 'moonSigns' })
  const wheel = (
    <MoonWheel signs={ZODIAC_SIGNS.map((s) => ({ key: s.key, symbol: s.symbol, tint: WESTERN_TINTS[s.element] }))} className="max-w-[19rem] sm:max-w-[24rem] lg:max-w-[26rem]" />
  )

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(locale, { key: 'home' }) },
          { name: t('nav.astrology.horoscopes'), href: href(locale, { key: 'horoscopesOverview' }) },
          { name: t('nav.moonSigns'), href: url },
        ]}
      />

      <PageHeader title={t('moonSignsPage.title')} intro={<p>{t('moonSignsPage.subtitle')}</p>} art={wheel}>
        <details className="group mt-7 max-w-md">
          <summary className="inline-flex min-h-11 cursor-help list-none items-center gap-2 rounded-full bg-surface-raised/85 px-4 text-sm font-semibold text-ink-muted shadow-[var(--shadow-card)] ring-1 ring-line backdrop-blur transition hover:text-ink group-open:text-ink [&::-webkit-details-marker]:hidden">
            <Info className="size-4 text-accent" aria-hidden />
            {t('moonSignsPage.symbolicNote')}
          </summary>
          <p className="mt-3 rounded-2xl bg-surface-raised p-4 text-sm leading-relaxed text-ink-muted shadow-[var(--shadow-card)] ring-1 ring-line">{t('moonSignsPage.symbolicTooltip')}</p>
        </details>
      </PageHeader>

      <div className="grid gap-3 sm:gap-4 lg:grid-cols-3">
        <section className={cn(cardClass, 'relative isolate overflow-hidden rounded-3xl p-6 sm:p-9 lg:row-span-2')}>
          <div aria-hidden className="lumen-aurora pointer-events-none absolute -left-40 -top-40 -z-10 h-80 w-[30rem] opacity-40 blur-3xl" />
          <IconTile className="mb-5">
            <Sparkles aria-hidden />
          </IconTile>
          <h2 className="mb-4 hyphens-auto text-[1.9rem] font-[450] leading-[1.06] tracking-[-0.02em] text-ink sm:text-[2.3rem]">{t('moonSignsPage.introTitle')}</h2>
          <p className="text-lg leading-[1.8] text-ink-muted">{t('moonSignsPage.introText')}</p>
        </section>
        <section className="relative isolate overflow-hidden rounded-3xl bg-[hsl(40_100%_95%)] p-6 ring-1 ring-[hsl(38_80%_84%)] dark:bg-[hsl(34_40%_11%)] dark:ring-[hsl(34_40%_22%)] sm:p-8 lg:col-span-2">
          <Sun aria-hidden className="absolute -right-8 -top-8 -z-10 size-44 text-[hsl(30_85%_40%)] opacity-[0.08] dark:text-sun-300" />
          <div className="mb-4 flex items-center gap-3">
            <IconTile tone="sun" className="bg-surface-raised/80 shadow-[var(--shadow-card)] dark:bg-white/5">
              <Sun aria-hidden />
            </IconTile>
            <h3 className={h3Class}>{t('moonSignsPage.sunSignTitle')}</h3>
          </div>
          <p className="leading-relaxed text-ink">{t('moonSignsPage.sunSignDesc')}</p>
        </section>
        <section className="relative isolate overflow-hidden rounded-3xl bg-ink-950 p-6 text-white shadow-[var(--shadow-float)] ring-1 ring-white/10 dark:bg-ink-900 sm:p-8 lg:col-span-2">
          <div aria-hidden className="absolute -right-24 -top-28 -z-10 size-80 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.5),transparent)] blur-2xl" />
          <div
            aria-hidden
            className="absolute -right-16 top-1/2 -z-10 size-36 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_34%_28%,white,var(--color-uv-100)_42%,var(--color-uv-300))] opacity-20"
          />
          <div className="mb-4 flex items-center gap-3">
            <IconTile tone="glass">
              <Moon aria-hidden />
            </IconTile>
            <h3 className={cn(h3Class, 'text-white')}>{t('moonSignsPage.moonSignTitle')}</h3>
          </div>
          <p className="leading-relaxed text-white/80">{t('moonSignsPage.moonSignDesc')}</p>
        </section>
      </div>

      <PageSection id="moon-all" title={t('moonSignsPage.allSignsTitle')}>
        <ul className="grid gap-3 md:grid-cols-2">
          {ZODIAC_SIGNS.map((sign) => {
            const tint = WESTERN_TINTS[sign.element]
            const keywords = t(`moonSignsPage.sign.${sign.key}.keywords`).split(', ')
            return (
              <li
                key={sign.key}
                className={cn(cardClass, 'group relative isolate overflow-hidden p-5 transition duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-float)] motion-reduce:transform-none sm:p-7')}
              >
                <span aria-hidden className={cn('absolute -right-14 -top-14 -z-10 size-44 rounded-full opacity-50 blur-2xl dark:opacity-30', tint.orb)} />
                <Glyph symbol={sign.symbol} className={cn('pointer-events-none absolute -bottom-5 right-2 -z-10 text-[7rem] opacity-[0.06] dark:opacity-[0.09]', tint.text)} />
                <article className="flex gap-4 sm:gap-5">
                  <SignBadge tint={tint} symbol={sign.symbol} size="lg" />
                  <div className="min-w-0 flex-1">
                    <div className="mb-2.5 flex flex-wrap items-center gap-2">
                      <h3 className="font-serif text-[1.55rem] font-[450] leading-tight text-ink">{t(`zodiac.${sign.key}`)}</h3>
                      <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-bold ring-1', tint.panel, tint.text)}>{t(`moonSignsPage.element.${sign.element}`)}</span>
                    </div>
                    <p className="mb-4 leading-relaxed text-ink/85">{t(`moonSignsPage.sign.${sign.key}.emotional`)}</p>
                    <ul className="flex flex-wrap gap-1.5" aria-label={t(`zodiac.${sign.key}`)}>
                      {keywords.map((k) => (
                        <li key={k} className="rounded-full bg-surface-sunken px-2.5 py-1 text-xs font-semibold text-ink-muted ring-1 ring-line">
                          {k}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              </li>
            )
          })}
        </ul>
      </PageSection>

      <ContextLinks locale={locale} set="tools" />
      <CtaPanel
        title={t('moonSignsPage.ctaTitle')}
        text={t('moonSignsPage.ctaText')}
        action={
          <ButtonLink href={href(locale, { key: 'reading' })} size="lg">
            {t('moonSignsPage.ctaButton')}
            <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        }
        aside={<CardFan ids={[18, 2, 10]} className="max-w-[20rem]" />}
      />

      <AstroExplainer locale={locale} page="moon-overview" aside={wheel} />

      <JsonLd data={webPage({ url, name: t('moonSignsPage.title'), description: t('moonSignsPage.meta.description'), locale })} />
    </Container>
  )
}
