/**
 * Chinese zodiac animal (v1 ChineseZodiacPage): element and yin/yang, the animal's years
 * (current one marked, from a daily cache), personality, lucky numbers and colours, best
 * and challenging partners, the ranked partner analysis (premium island), the other
 * animals and the Git explainer. In German, from November 2026, the animal's reading of the
 * Year of the Fire Goat 2027 follows the personality. Page kit composition: astrolabe header with the animal
 * lit in the ring of twelve, key facts as stat tiles, a sticky years card on desktop.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cacheLife } from 'next/cache'
import { Calendar, Heart, Moon, Sparkles, Zap } from 'lucide-react'
import { yearOfSign } from '@core/data/chineseSignGrammar'
import { CHINESE_ZODIAC_SIGNS, getChineseZodiacSign } from '@core/data/chineseZodiacSigns'
import { AstroExplainer } from '@/features/astro/AstroExplainer'
import { FactTiles, IconTile, Medallion, SignBadge, cardClass, chipClass, labelCapsClass } from '@/features/astro/lumen'
import { SIGN_PROFILES_MODIFIED, SIGN_PROFILES_PUBLISHED, astroOgImage } from '@/features/astro/shared'
import { CompatibilityAnalysis } from '@/features/astro/zodiac/CompatibilityAnalysis.client'
import { chinese2027Texts, chineseSignMeta, chineseSignYears } from '@/features/astro/zodiac/data'
import { chineseCompatibility } from '@/features/astro/zodiac/server'
import { SignNav } from '@/features/astro/zodiac/SignNav'
import { CHINESE_TINTS } from '@/features/astro/zodiac/tints'
import { Animal2027Section } from '@/features/astro/zodiac/year2027'
import { getTranslator } from '@/i18n/server'
import { CHINESE_SIGNS, type ChineseSign } from '@/routes/astro'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, article } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { PageHeader, SectionTitle } from '@/ui/page'
import { Container } from '@/ui/primitives'

type Props = { params: Promise<{ lang: string; animal: string }> }

/** Decorative swatches of the lucky colour keys (the name is always written next to it). */
const SWATCH: Record<string, string> = {
  black: 'bg-[hsl(42_80%_12%)]',
  blue: 'bg-[hsl(218_80%_52%)]',
  brown: 'bg-[hsl(25_45%_36%)]',
  gold: 'bg-[linear-gradient(135deg,hsl(45_95%_66%),hsl(36_80%_44%))]',
  gray: 'bg-[hsl(225_8%_58%)]',
  green: 'bg-[hsl(150_55%_38%)]',
  orange: 'bg-[hsl(26_95%_55%)]',
  pink: 'bg-[hsl(42_80%_70%)]',
  purple: 'bg-[hsl(42_80%_52%)]',
  red: 'bg-[hsl(2_75%_50%)]',
  silver: 'bg-[linear-gradient(135deg,hsl(220_15%_92%),hsl(222_10%_64%))]',
  white: 'bg-white',
  yellow: 'bg-[hsl(50_95%_58%)]',
}

export function generateStaticParams() {
  return CHINESE_SIGNS.map((animal) => ({ animal }))
}

async function resolveParams(props: Props): Promise<{ locale: Locale; animal: ChineseSign }> {
  const { lang, animal } = await props.params
  if (!isLocale(lang) || !(CHINESE_SIGNS as readonly string[]).includes(animal)) notFound()
  return { locale: lang, animal: animal as ChineseSign }
}

async function load(locale: Locale, animal: ChineseSign) {
  'use cache'
  cacheLife('days')
  const { t } = await getTranslator(locale)
  const name = t(`chineseZodiac.${animal}`)
  const [meta, years] = await Promise.all([chineseSignMeta(locale, animal, name), chineseSignYears(animal)])
  return { name, ...meta, ...years }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, animal } = await resolveParams(props)
  const data = await load(locale, animal)
  return pageMetadata({
    locale,
    route: { key: 'chineseSign', sign: animal },
    title: data.title,
    description: data.description,
    type: 'article',
    image: astroOgImage('chinese', data.name),
  })
}

export default async function ChineseZodiacAnimalPage(props: Props) {
  const { locale, animal } = await resolveParams(props)
  const sign = getChineseZodiacSign(animal)
  if (!sign) notFound()
  const translator = await getTranslator(locale)
  const { t } = translator
  const [{ name, title, description, years, currentYear }, texts2027] = await Promise.all([load(locale, animal), chinese2027Texts(locale)])
  const tint = CHINESE_TINTS[sign.element]
  const url = href(locale, { key: 'chineseSign', sign: animal })
  const signHref = (key: string) => href(locale, { key: 'chineseSign', sign: key as ChineseSign })
  const compat = chineseCompatibility(locale, animal, translator)

  const partnerGroups = [
    { key: 'best', label: t('chineseZodiac.compatibility.best'), signs: sign.compatibleSigns, line: 'bg-[hsl(155_55%_40%)]' },
    {
      key: 'challenging',
      label: t('chineseZodiac.compatibility.challenging'),
      signs: sign.incompatibleSigns,
      line: 'bg-[repeating-linear-gradient(90deg,var(--color-ember-500)_0_5px,transparent_5px_9px)]',
    },
  ]
  const sectionTitle = 'flex items-center gap-4'

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(locale, { key: 'home' }) },
          { name: t('nav.astrology.chineseHoroscope'), href: href(locale, { key: 'chineseHoroscope' }) },
          { name: t('nav.astrology.allChineseSigns'), href: href(locale, { key: 'chineseSigns' }) },
          { name, href: url },
        ]}
      />

      <article className="pb-6">
        <PageHeader
          eyebrow={
            <>
              <Moon className="size-3.5" aria-hidden />
              {t('nav.astrology.chineseHoroscope')}
            </>
          }
          title={locale === 'de' ? `Chinesisches Sternzeichen ${name}` : name}
          titleClassName={locale === 'de' ? 'sm:text-[3.4rem] lg:text-[4.2rem]' : 'sm:text-[4.4rem] lg:text-[5.4rem]'}
          art={
            <Medallion
              tint={tint}
              symbol={sign.emoji}
              emoji
              ring={CHINESE_ZODIAC_SIGNS.map((s) => ({ key: s.key, symbol: s.emoji, emoji: true, tint: CHINESE_TINTS[s.element], active: s.key === animal }))}
              className="max-w-[19rem] sm:max-w-[24rem] lg:max-w-[26rem]"
            />
          }
        >
          <FactTiles
            className="mt-8"
            items={[
              {
                key: 'element',
                label: t('common.element'),
                value: t(`chineseElements.${sign.element}`),
                icon: <span className={cn('block size-2 rounded-full', tint.dot)} />,
                tint,
              },
              { key: 'yinyang', value: t(`chineseZodiac.${sign.yinYang}`), icon: <span className="text-[0.95rem] leading-none">☯</span> },
            ]}
          />
        </PageHeader>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1fr)_16rem]">
          <aside className="min-w-0 lg:order-last lg:pt-14">
            <section className={cn(cardClass, 'relative isolate overflow-hidden p-5 sm:p-6 lg:sticky lg:top-28')}>
              <div aria-hidden className={cn('absolute -right-14 -top-14 -z-10 size-40 rounded-full opacity-60 blur-2xl dark:opacity-30', tint.orb)} />
              <h2 className={cn(labelCapsClass, 'flex items-center gap-2.5')}>
                <Calendar className="size-4 text-accent" aria-hidden />
                {yearOfSign(locale, animal, t('chineseZodiac.years.title'), name, true)}
              </h2>
              <ul className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-2">
                {years.map((year) => (
                  <li
                    key={year}
                    className={cn(
                      'flex min-h-11 flex-col items-center justify-center rounded-2xl px-2 py-2 font-serif text-[1.15rem] tabular-nums',
                      year === currentYear ? cn('col-span-full py-3 text-[1.6rem] shadow-[var(--shadow-float)]', tint.solid) : 'bg-surface-sunken text-ink ring-1 ring-line',
                    )}
                  >
                    {year}
                    {year === currentYear ? <span className="font-sans text-xs font-semibold opacity-90">({t('common.now')})</span> : null}
                  </li>
                ))}
              </ul>
            </section>
          </aside>

          <div className="min-w-0">
            <section className="py-10 sm:py-14">
              <SectionTitle
                title={
                  <span className={sectionTitle}>
                    <IconTile>
                      <Zap aria-hidden />
                    </IconTile>
                    {t('chineseZodiac.personality.title')}
                  </span>
                }
                className="mb-6 sm:mb-8"
              />
              <p className="max-w-[68ch] text-[1.075rem] leading-[1.85] text-ink/90 sm:text-[1.15rem]">{t(`chineseZodiac.profile.${animal}.personality`)}</p>
            </section>

            {texts2027 ? <Animal2027Section texts={texts2027} animal={animal} name={name} hubHref={href(locale, { key: 'chineseHoroscope' })} /> : null}

            <section className="pb-10 sm:pb-14">
              <SectionTitle
                title={
                  <span className={sectionTitle}>
                    <IconTile tone="sun">
                      <Sparkles aria-hidden />
                    </IconTile>
                    {t('chineseZodiac.lucky.title')}
                  </span>
                }
                className="mb-6 sm:mb-8"
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <div className={cn(cardClass, 'p-5 sm:p-6')}>
                  <h3 className={cn(labelCapsClass, 'mb-4')}>{t('chineseZodiac.lucky.numbers')}</h3>
                  <ul className="flex flex-wrap gap-2.5">
                    {sign.luckyNumbers.map((num) => (
                      <li
                        key={num}
                        className="grid size-14 place-items-center rounded-full bg-[radial-gradient(circle_at_32%_24%,var(--color-uv-100),var(--color-uv-300)_70%)] font-serif text-[1.7rem] text-uv-800 shadow-[var(--shadow-card)] ring-1 ring-accent/15 dark:bg-[radial-gradient(circle_at_32%_24%,var(--color-uv-600),var(--color-uv-900)_75%)] dark:text-uv-100"
                      >
                        {num}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className={cn(cardClass, 'p-5 sm:p-6')}>
                  <h3 className={cn(labelCapsClass, 'mb-4')}>{t('chineseZodiac.lucky.colors')}</h3>
                  <ul className="flex flex-wrap gap-2">
                    {sign.luckyColors.map((color) => (
                      <li key={color} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-surface-sunken py-1 pl-1.5 pr-4 text-sm font-semibold text-ink ring-1 ring-line">
                        <span aria-hidden className={cn('size-7 rounded-full shadow-[inset_0_0_0_1px_hsl(0_0%_0%/0.12)]', SWATCH[color] ?? 'bg-surface-raised')} />
                        {t(`colors.${color}`)}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            <section className="rounded-3xl bg-surface-sunken p-5 ring-1 ring-line sm:p-8">
              <SectionTitle
                title={
                  <span className={sectionTitle}>
                    <IconTile tone="ember">
                      <Heart aria-hidden />
                    </IconTile>
                    {t('chineseZodiac.compatibility.title')}
                  </span>
                }
                className="mb-6 sm:mb-8"
              />
              <div className="grid gap-3 sm:grid-cols-2">
                {partnerGroups.map((group) => (
                  <div key={group.key} className={cn(cardClass, 'p-4 sm:p-5')}>
                    <h3 className={cn(labelCapsClass, 'mb-3 flex items-center gap-2.5')}>
                      <span aria-hidden className={cn('h-1 w-6 rounded-full', group.line)} />
                      {group.label}
                    </h3>
                    <ul className="flex flex-wrap gap-2">
                      {group.signs.map((key) => {
                        const partner = getChineseZodiacSign(key)
                        return partner ? (
                          <li key={key}>
                            <Link href={signHref(key)} className={cn(chipClass, 'py-1 pl-1.5')}>
                              <SignBadge tint={CHINESE_TINTS[partner.element]} symbol={partner.emoji} emoji size="xs" className="size-8 shadow-none" />
                              {t(`chineseZodiac.${key}`)}
                            </Link>
                          </li>
                        ) : null
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            <div className="py-10 sm:py-14">
              <CompatibilityAnalysis entries={compat.entries} labels={compat.labels} lowTone="rose" />
            </div>
          </div>
        </div>

        <SignNav
          title={t('chineseZodiac.otherSigns')}
          emoji
          items={CHINESE_ZODIAC_SIGNS.filter((s) => s.key !== animal).map((s) => ({
            key: s.key,
            href: signHref(s.key),
            name: t(`chineseZodiac.${s.key}`),
            symbol: s.emoji,
            tint: CHINESE_TINTS[s.element],
          }))}
        />
      </article>

      <AstroExplainer locale={locale} page={`chinese-${animal}`} aside={<Medallion tint={tint} symbol={sign.emoji} emoji />} />

      <JsonLd
        data={article({
          url,
          headline: title,
          description,
          locale,
          image: astroOgImage('chinese', name).url,
          datePublished: SIGN_PROFILES_PUBLISHED,
          dateModified: texts2027 && texts2027.modified > SIGN_PROFILES_MODIFIED ? texts2027.modified : SIGN_PROFILES_MODIFIED,
          section: t('nav.astrology.chineseSigns'),
        })}
      />
    </Container>
  )
}
