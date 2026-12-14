/**
 * Chinese horoscope (v1 ChineseHoroscopeOverview): the current Chinese year banner, the
 * birth-year calculator (client island), all twelve animals, the premium teaser and the
 * Git explainer. The current year is computed in a daily cache, never at build time only.
 * Page kit composition: animal astrolabe header, year + calculator bento, animal tiles,
 * ink CTA, explainer. In every language, from November 2026 until the search year moves on,
 * the H1 and banner show the Year of the Fire Goat 2027 and the page adds the New Year 2027
 * section and the year table 1930–2031 (features/astro/zodiac/year2027). Otherwise the
 * banner shows the Chinese year running today (it changes at the Chinese New Year).
 */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ArrowRight, Calculator, Calendar, Moon } from 'lucide-react'
import { chineseYearRow } from '@core/data/chineseNewYear'
import { yearOfSign } from '@core/data/chineseSignGrammar'
import { CHINESE_ZODIAC_SIGNS, getChineseZodiacSign, type ChineseElement } from '@core/data/chineseZodiacSigns'
import { AstroExplainer } from '@/features/astro/AstroExplainer'
import { AnimalRing, CtaFeatures, IconTile, Medallion, SignMedallion, cardClass } from '@/features/astro/lumen'
import { astroOgImage } from '@/features/astro/shared'
import { ChineseYearCalculator } from '@/features/astro/zodiac/ChineseYearCalculator.client'
import { chinese2027Texts, chineseHoroscopeMeta, currentChineseYear } from '@/features/astro/zodiac/data'
import { CHINESE_TINTS } from '@/features/astro/zodiac/tints'
import { ChineseYearTableSection, NewYear2027Section } from '@/features/astro/zodiac/year2027'
import { getTranslator } from '@/i18n/server'
import type { ChineseSign } from '@/routes/astro'
import { isLocale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, itemList, webApplication } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { CtaPanel, PageHeader, PageSection } from '@/ui/page'
import { ButtonLink, Container } from '@/ui/primitives'

type Props = { params: Promise<{ lang: string }> }

const ELEMENTS: ChineseElement[] = ['wood', 'fire', 'earth', 'metal', 'water']

async function resolveLocale(props: Props) {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await resolveLocale(props)
  const meta = await chineseHoroscopeMeta(locale)
  return pageMetadata({
    locale,
    route: { key: 'chineseHoroscope' },
    title: meta.title,
    description: meta.description,
    image: astroOgImage('chinese', meta.title),
  })
}

export default async function ChineseHoroscopePage(props: Props) {
  const locale = await resolveLocale(props)
  const [{ t }, meta, calendarYear, texts2027] = await Promise.all([
    getTranslator(locale),
    chineseHoroscopeMeta(locale),
    currentChineseYear(),
    chinese2027Texts(locale),
  ])
  // From November 2026: the banner shows the Year of the Fire Goat (from 6 February 2027).
  const row2027 = texts2027 ? chineseYearRow(2027)! : null
  const current = row2027
    ? { year: row2027.year, signKey: row2027.sign as ChineseSign, element: row2027.element, yinYang: row2027.yinYang }
    : calendarYear
  const url = href(locale, { key: 'chineseHoroscope' })
  const signHref = (key: string) => href(locale, { key: 'chineseSign', sign: key as ChineseSign })
  const currentSign = getChineseZodiacSign(current.signKey)!
  const currentTint = CHINESE_TINTS[current.element]

  const signs = CHINESE_ZODIAC_SIGNS.map((s) => ({ ...s, name: t(`chineseZodiac.${s.key}`), href: signHref(s.key) }))
  const names = Object.fromEntries(signs.map((s) => [s.key, s.name]))
  const elements = Object.fromEntries(ELEMENTS.map((e) => [e, t(`chineseElements.${e}`)])) as Record<ChineseElement, string>
  const yinYang = { yin: t('chineseZodiac.yin'), yang: t('chineseZodiac.yang') }
  const ring = <AnimalRing className="max-w-[19rem] sm:max-w-[24rem] lg:max-w-[26rem]" signs={signs.map((s) => ({ key: s.key, emoji: s.emoji, tint: CHINESE_TINTS[s.element] }))} />

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(locale, { key: 'home' }) },
          { name: t('nav.astrology.horoscopes'), href: href(locale, { key: 'horoscopesOverview' }) },
          { name: t('nav.astrology.chineseHoroscope'), href: url },
        ]}
      />

      <PageHeader
        eyebrow={
          <>
            <Moon className="size-3.5" aria-hidden />
            {t('nav.astrology.chineseHoroscope')}
          </>
        }
        title={texts2027?.hubH1 ?? t('horoscope.chinese.title')}
        intro={<p>{texts2027?.hubIntro ?? t('horoscope.chinese.description')}</p>}
        art={ring}
      />

      <div className="grid gap-3 sm:gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <section aria-labelledby="current-year" className={cn('relative isolate flex flex-col overflow-hidden rounded-3xl p-6 shadow-[var(--shadow-card)] ring-1 sm:p-9', currentTint.panel)}>
          <div aria-hidden className="lumen-dots pointer-events-none absolute inset-0 -z-10 opacity-40" />
          <div aria-hidden className={cn('absolute -right-20 -top-20 -z-10 size-72 rounded-full opacity-70 blur-3xl dark:opacity-40', currentTint.orb)} />
          <div className="flex items-start justify-between gap-4">
            <p className="inline-flex items-center gap-2 rounded-full bg-surface-raised/80 px-3.5 py-1.5 text-sm font-semibold text-ink shadow-[var(--shadow-card)] ring-1 ring-line backdrop-blur">
              <Calendar className="size-4 text-accent" aria-hidden />
              {row2027 && texts2027 ? `${texts2027.labels.newYearOn}: ${texts2027.formatDate(row2027.start)}` : t('chineseZodiac.currentYear')}
            </p>
            <Medallion tint={currentTint} symbol={currentSign.emoji} emoji className="mx-0 w-28 shrink-0 sm:w-36" />
          </div>
          <h2 id="current-year" className="mt-2 hyphens-auto text-[2.2rem] font-[450] leading-[1.04] tracking-[-0.02em] text-ink sm:text-[3rem]">
            {texts2027
              ? texts2027.bannerTitle
              : `${current.year} – ${yearOfSign(locale, current.signKey, t(`chineseZodiac.${current.signKey}`))}`}
          </h2>
          {texts2027 ? <p className="mt-4 max-w-prose leading-relaxed text-ink/90">{texts2027.bannerText}</p> : null}
          <p className="mt-5 flex flex-wrap gap-2 text-sm">
            <span className={cn('rounded-full px-3.5 py-1.5 font-bold', currentTint.solid)}>{t(`chineseElements.${current.element}`)}</span>
            <span className="rounded-full bg-surface-raised px-3.5 py-1.5 font-semibold text-ink ring-1 ring-line">{t(`chineseZodiac.${current.yinYang}`)}</span>
          </p>
          <div className="mt-auto pt-8">
            <ButtonLink href={signHref(current.signKey)} variant="ink" size="lg">
              {t('common.learnMore')}
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          </div>
        </section>

        <section aria-labelledby="calculator" className={cn(cardClass, 'relative isolate overflow-hidden rounded-3xl p-6 sm:p-9')}>
          <div aria-hidden className="lumen-aurora pointer-events-none absolute -right-40 -top-40 -z-10 h-80 w-[30rem] opacity-40 blur-3xl" />
          <IconTile className="mb-5">
            <Calculator aria-hidden />
          </IconTile>
          <h2 id="calculator" className="hyphens-auto text-[1.9rem] font-[450] leading-[1.06] tracking-[-0.02em] text-ink sm:text-[2.3rem]">
            {t('chineseZodiac.calculator.title')}
          </h2>
          <p className="mb-7 mt-3 leading-relaxed text-ink-muted">{t('chineseZodiac.calculator.description')}</p>
          <ChineseYearCalculator
            labels={{
              placeholder: t('chineseZodiac.calculator.placeholder'),
              calculate: t('chineseZodiac.calculator.calculate'),
              viewProfile: t('chineseZodiac.viewProfile'),
              names,
              hrefs: Object.fromEntries(signs.map((s) => [s.key, s.href])),
              elements,
              yinYang,
            }}
          />
          {texts2027 ? (
            <p className="mt-5 text-sm leading-relaxed text-ink-muted">
              {texts2027.calculatorNote}{' '}
              <a href={`#${texts2027.anchors.table}`} className="font-semibold text-accent underline-offset-4 hover:underline">
                {texts2027.labels.tableLink}
              </a>
            </p>
          ) : null}
        </section>
      </div>

      {texts2027 ? <NewYear2027Section texts={texts2027} names={names} signHref={signHref} /> : null}

      <PageSection id="all-signs" title={t('chineseZodiac.allSigns')}>
        <ul className="grid grid-cols-3 gap-2.5 min-[480px]:grid-cols-4 sm:gap-3 md:grid-cols-6">
          {signs.map((sign) => {
            const tint = CHINESE_TINTS[sign.element]
            return (
              <li key={sign.key}>
                <SignMedallion
                  href={sign.href}
                  tint={tint}
                  symbol={sign.emoji}
                  emoji
                  name={sign.name}
                  meta={<span className={cn('font-bold', tint.text)}>{t(`chineseElements.${sign.element}`)}</span>}
                />
              </li>
            )
          })}
        </ul>
      </PageSection>

      {texts2027 ? <ChineseYearTableSection texts={texts2027} names={names} elements={elements} yinYang={yinYang} signHref={signHref} /> : null}

      <CtaPanel
        title={t('horoscope.premium.title')}
        text={t('horoscope.chinese.premium')}
        action={
          <ButtonLink href={href(locale, { key: 'prices' })} size="lg">
            {t('horoscope.premium.cta')}
            <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        }
        aside={<CtaFeatures items={[1, 2, 3].map((i) => t(`chineseZodiac.premium.feature${i}`))} />}
      />

      <AstroExplainer locale={locale} page="chinesisches-horoskop" aside={ring} />

      <JsonLd
        data={[
          webApplication({ url, name: meta.title, description: meta.description, locale }),
          itemList({ url, name: t('chineseZodiac.allSigns'), items: signs.map((s) => ({ name: s.name, href: s.href })) }),
        ]}
      />
    </Container>
  )
}
