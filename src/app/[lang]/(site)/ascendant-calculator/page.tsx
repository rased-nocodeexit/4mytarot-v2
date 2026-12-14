/**
 * Standalone ascendant calculator ("Aszendent berechnen"). The calculator is a small island
 * (birth date, time, place, time zone → rising, Sun and Moon sign); everything else is
 * server HTML so it can be indexed: what the ascendant is, why the birth time matters,
 * Sun / Moon / rising, the twelve ascendants with a paragraph each, FAQ and the CTA.
 */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ArrowRight, ArrowUpRight, Check, Clock, Moon, Sun, Sunrise } from 'lucide-react'
import { ZODIAC_SIGNS } from '@core/data/zodiacSigns'
import { AscendantCalculator, type SignInfo } from '@/features/ascendant/AscendantCalculator.client'
import { ASCENDANT_COPY } from '@/features/ascendant/copy'
import { ASCENDANT_SIGNS, type AscendantSign } from '@/features/ascendant/logic'
import { Glyph, IconTile, SignBadge, ZodiacWheel, cardClass } from '@/features/astro/lumen'
import { WESTERN_TINTS } from '@/features/astro/zodiac/tints'
import { getTranslator } from '@/i18n/server'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, faqPage, webApplication } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { CtaPanel, PageHeader, PageSection, h3Class, panelClass } from '@/ui/page'
import { ButtonLink, Container, Faq } from '@/ui/primitives'
import Link from 'next/link'
import { ContextLinks } from '@/features/links/ContextLinks'
import { astroOgImage } from '@/features/astro/shared'

type Props = { params: Promise<{ lang: string }> }

/** The calculator's time zone before hydration (then the visitor's device zone). */
const DEFAULT_TIME_ZONE: Record<Locale, string> = {
  de: 'Europe/Berlin',
  en: 'Europe/London',
  es: 'Europe/Madrid',
  it: 'Europe/Rome',
  fr: 'Europe/Paris',
  tr: 'Europe/Istanbul',
}

const TRIO_ICONS = [Sun, Moon, Sunrise]

async function resolveLocale(props: Props): Promise<Locale> {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await resolveLocale(props)
  const c = ASCENDANT_COPY[locale]
  return pageMetadata({
    locale,
    route: { key: 'ascendantCalculator' },
    title: c.meta.title,
    description: c.meta.description,
    image: astroOgImage('western', c.title),
  })
}

export default async function AscendantCalculatorPage(props: Props) {
  const locale = await resolveLocale(props)
  const { t } = await getTranslator(locale)
  const c = ASCENDANT_COPY[locale]
  const url = href(locale, { key: 'ascendantCalculator' })
  const links = { astro: href(locale, { key: 'astroProfile' }), reading: href(locale, { key: 'reading' }) }
  const meta = Object.fromEntries(ZODIAC_SIGNS.map((s) => [s.key, s]))
  const signs = Object.fromEntries(
    ASCENDANT_SIGNS.map((sign) => [
      sign,
      { name: t(`zodiac.${sign}`), symbol: meta[sign].symbol, href: href(locale, { key: 'westernSign', sign }), text: c.signs.items[sign] } satisfies SignInfo,
    ]),
  ) as Record<AscendantSign, SignInfo>
  const wheel = (
    <ZodiacWheel
      signs={ZODIAC_SIGNS.map((s) => ({ key: s.key, symbol: s.symbol, tint: WESTERN_TINTS[s.element] }))}
      className="max-w-[19rem] sm:max-w-[24rem] lg:max-w-[26rem]"
    />
  )

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(locale, { key: 'home' }) },
          { name: t('nav.astrology.westernSigns'), href: href(locale, { key: 'westernSigns' }) },
          { name: c.navAscendant, href: url },
        ]}
      />

      <PageHeader
        title={c.title}
        intro={<p>{c.intro}</p>}
        meta={c.facts.map((fact) => (
          <span key={fact} className="inline-flex items-center gap-1.5">
            <Check className="size-4 text-accent" aria-hidden />
            {fact}
          </span>
        ))}
        art={wheel}
        artOnMobile={false}
        className="min-h-[38svh] pb-10 sm:pb-14"
      />

      <section aria-label={c.form.title} className={cn(panelClass, 'mt-10 p-5 shadow-[var(--shadow-float)] sm:mt-14 sm:p-9 lg:p-12')}>
        <AscendantCalculator copy={{ form: c.form, result: c.result }} signs={signs} links={links} defaultTimeZone={DEFAULT_TIME_ZONE[locale]} />
      </section>

      <PageSection id="what" title={c.what.title}>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-14">
          <div className="grid content-start gap-5 text-lg leading-relaxed text-ink-muted">
            {c.what.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <div className="grid content-start gap-3">
            <h3 className={h3Class}>{c.trio.title}</h3>
            <ul className="grid gap-3">
              {c.trio.items.map((item, i) => {
                const Icon = TRIO_ICONS[i] ?? Sunrise
                return (
                  <li key={item.label} className={cn(cardClass, 'flex gap-4 p-5')}>
                    <IconTile>
                      <Icon aria-hidden />
                    </IconTile>
                    <p className="leading-relaxed text-ink-muted">
                      <strong className="block font-serif text-[1.25rem] font-normal text-ink">{item.label}</strong>
                      {item.text}
                    </p>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </PageSection>

      <PageSection id="birth-time" title={c.birthTime.title} tone="tint">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="grid content-start gap-5 text-lg leading-relaxed text-ink-muted">
            {c.birthTime.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <ul className="grid content-start gap-3">
            {c.birthTime.tips.map((tip) => (
              <li key={tip} className="flex gap-3 rounded-2xl bg-surface-raised p-4 leading-relaxed text-ink ring-1 ring-line">
                <Clock className="mt-1 size-4 shrink-0 text-accent" aria-hidden />
                {tip}
              </li>
            ))}
          </ul>
        </div>
      </PageSection>

      <PageSection id="signs" title={c.signs.title} intro={c.signs.intro}>
        <ul className="grid gap-3 md:grid-cols-2">
          {ASCENDANT_SIGNS.map((sign) => {
            const tint = WESTERN_TINTS[meta[sign].element]
            return (
              <li key={sign} className={cn(cardClass, 'relative isolate overflow-hidden p-5 sm:p-7')}>
                <Glyph
                  symbol={meta[sign].symbol}
                  className={cn('pointer-events-none absolute -bottom-5 right-2 -z-10 text-[7rem] opacity-[0.06] dark:opacity-[0.09]', tint.text)}
                />
                <article className="flex gap-4 sm:gap-5">
                  <SignBadge tint={tint} symbol={meta[sign].symbol} size="md" />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-serif text-[1.5rem] leading-tight text-ink">{c.signs.heading.replace('{sign}', signs[sign].name)}</h3>
                    <p className="mt-2 leading-relaxed text-ink-muted">{c.signs.items[sign]}</p>
                    <Link
                      href={signs[sign].href}
                      className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-accent underline-offset-4 hover:underline"
                    >
                      {c.signs.more}
                      <span className="sr-only">: {signs[sign].name}</span>
                      <ArrowUpRight className="size-4" aria-hidden />
                    </Link>
                  </div>
                </article>
              </li>
            )
          })}
        </ul>
      </PageSection>

      <PageSection id="faq" title={c.faq.title}>
        <Faq items={c.faq.items} />
      </PageSection>

      <ContextLinks locale={locale} set="tools" exclude={['ascendant']} />
      <CtaPanel
        title={c.cta.title}
        text={c.cta.text}
        action={
          <>
            <ButtonLink href={links.astro} size="lg">
              {c.cta.astro}
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
            <ButtonLink href={links.reading} variant="secondary" size="lg">
              {c.cta.reading}
            </ButtonLink>
          </>
        }
        cards={[18, 19, 21]}
      />

      <JsonLd data={[webApplication({ url, name: c.title, description: c.meta.description, locale }), faqPage(c.faq.items)]} />
    </Container>
  )
}
