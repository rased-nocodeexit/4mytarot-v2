/**
 * Chinese zodiac overview (v1 ChineseZodiacOverview): the five-element legend, the twelve
 * animals with element and yin/yang, the info note and the Git explainer.
 * Page kit composition: animal astrolabe header, animal tiles, tinted info panel, explainer.
 */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Sparkles, Star } from 'lucide-react'
import { CHINESE_ZODIAC_SIGNS } from '@core/data/chineseZodiacSigns'
import { AstroExplainer } from '@/features/astro/AstroExplainer'
import { AnimalRing, IconTile, SignTile, TileMore } from '@/features/astro/lumen'
import { astroOgImage } from '@/features/astro/shared'
import { CHINESE_TINTS } from '@/features/astro/zodiac/tints'
import { getTranslator } from '@/i18n/server'
import type { ChineseSign } from '@/routes/astro'
import { isLocale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, itemList } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { PageHeader, PageSection } from '@/ui/page'
import { Container } from '@/ui/primitives'

type Props = { params: Promise<{ lang: string }> }

async function resolveLocale(props: Props) {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await resolveLocale(props)
  const { t } = await getTranslator(locale)
  const title = t('chineseZodiac.overview.meta.title')
  return pageMetadata({
    locale,
    route: { key: 'chineseSigns' },
    title,
    description: t('chineseZodiac.overview.meta.description'),
    image: astroOgImage('chinese', title),
  })
}

export default async function ChineseZodiacOverviewPage(props: Props) {
  const locale = await resolveLocale(props)
  const { t } = await getTranslator(locale)
  const url = href(locale, { key: 'chineseSigns' })
  const signs = CHINESE_ZODIAC_SIGNS.map((s) => ({
    ...s,
    name: t(`chineseZodiac.${s.key}`),
    href: href(locale, { key: 'chineseSign', sign: s.key as ChineseSign }),
  }))
  const ring = <AnimalRing className="max-w-[19rem] sm:max-w-[24rem] lg:max-w-[26rem]" signs={signs.map((s) => ({ key: s.key, emoji: s.emoji, tint: CHINESE_TINTS[s.element] }))} />

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(locale, { key: 'home' }) },
          { name: t('nav.astrology.chineseHoroscope'), href: href(locale, { key: 'chineseHoroscope' }) },
          { name: t('nav.astrology.allChineseSigns'), href: url },
        ]}
      />

      <PageHeader
        eyebrow={
          <>
            <Sparkles className="size-3.5" aria-hidden />
            {t('chineseZodiac.overview.badge')}
          </>
        }
        title={t('chineseZodiac.overview.title')}
        intro={<p>{t('chineseZodiac.overview.subtitle')}</p>}
        art={ring}
      >
        <ul className="mt-8 flex flex-wrap gap-2" aria-label={t('nav.astrology.chineseSigns')}>
          {(['wood', 'fire', 'earth', 'metal', 'water'] as const).map((element) => (
            <li
              key={element}
              className={cn('inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-sm font-bold shadow-[var(--shadow-card)] ring-1', CHINESE_TINTS[element].panel, CHINESE_TINTS[element].text)}
            >
              <span aria-hidden className={cn('size-2 rounded-full', CHINESE_TINTS[element].dot)} />
              {t(`chineseElement.${element}`)}
            </li>
          ))}
        </ul>
      </PageHeader>

      <ul className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
        {signs.map((sign) => {
          const tint = CHINESE_TINTS[sign.element]
          return (
            <li key={sign.key}>
              <SignTile
                href={sign.href}
                tint={tint}
                symbol={sign.emoji}
                emoji
                nameAs="h2"
                name={sign.name}
                meta={
                  <span className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
                    <span className={cn('rounded-full px-2.5 py-1 font-bold ring-1', tint.panel, tint.text)}>{t(`chineseElement.${sign.element}`)}</span>
                    <span className="rounded-full bg-surface-sunken px-2.5 py-1 font-semibold text-ink-muted ring-1 ring-line">{t(`yinYang.${sign.yinYang}`)}</span>
                  </span>
                }
                footer={<TileMore>{t('chineseZodiac.overview.learnMore')}</TileMore>}
              />
            </li>
          )
        })}
      </ul>

      <PageSection tone="tint" id="your-animal">
        <div aria-hidden className="lumen-dots pointer-events-none absolute inset-y-0 right-0 -z-10 w-1/2 opacity-60" />
        <div className="grid gap-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-8">
          <IconTile className="size-16 rounded-3xl bg-surface-raised shadow-[var(--shadow-card)] [&_svg]:size-7">
            <Star aria-hidden />
          </IconTile>
          <div className="max-w-3xl">
            <h2 className="hyphens-auto text-[2rem] font-[450] leading-[1.06] tracking-[-0.02em] text-ink sm:text-[2.6rem]">{t('chineseZodiac.overview.info.title')}</h2>
            <p className="mt-4 text-lg leading-relaxed text-ink-muted">{t('chineseZodiac.overview.info.description')}</p>
          </div>
        </div>
      </PageSection>

      <AstroExplainer locale={locale} page="chinese-overview" aside={ring} />

      <JsonLd data={itemList({ url, name: t('chineseZodiac.overview.title'), items: signs.map((s) => ({ name: s.name, href: s.href })) })} />
    </Container>
  )
}
