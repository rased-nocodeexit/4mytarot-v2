/**
 * Guide hub (v1 Ratgeber): featured article, beginners block, card-article preview, the
 * combinations and moon-sign boxes, all guide articles and the reading CTA. Guide titles
 * and excerpts are translation keys stored on the guide records. Built from the page kit;
 * every block shows the site's own card artwork.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { ArrowRight, Clock, Layers, Moon } from 'lucide-react'
import { CARD_LINK_LABELS } from '@core/utils/cardLinks'
import { BeginnersSection, CardArticlesPreview } from '@/features/tarot-content/GuideHubSections'
import { CtaSpread, IconTile } from '@/features/tarot-content/ui'
import { getTranslator } from '@/i18n/server'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { listGuides } from '@/server/content'
import { JsonLd, itemList } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { OrbitArt } from '@/ui/decor'
import { CardArt, CardFan, CtaPanel, PageHeader, PageSection, h2Class, h3Class, panelClass } from '@/ui/page'
import { Badge, ButtonLink, Container } from '@/ui/primitives'
import { ContextLinks } from '@/features/links/ContextLinks'

type Props = PageProps<'/[lang]/guide'>

const FEATURED_SLUG = 'was-ist-tarot'
const BEGINNERS_SLUG = 'tarot-fuer-anfaenger'

/** Card art of the article tiles when a guide has no related card (Major Arcana, by position). */
const TILE_FALLBACK = [2, 9, 10, 18, 5, 20, 14, 1]

async function resolveLocale(props: Props): Promise<Locale> {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await resolveLocale(props)
  const { t } = await getTranslator(locale)
  return pageMetadata({
    locale,
    route: { key: 'guide' },
    title: t('guide.meta.title'),
    description: t('guide.meta.description'),
    image: { url: '/og/ratgeber.jpg', width: 1200, height: 630, alt: t('guide.title') },
  })
}

export default async function GuidePage(props: Props) {
  const locale = await resolveLocale(props)
  const [{ t }, guides] = await Promise.all([getTranslator(locale), listGuides()])
  const L = CARD_LINK_LABELS[locale]
  const url = href(locale, { key: 'guide' })
  // The beginners article has its own section above the grid.
  const gridGuides = guides.filter((g) => g.slug !== BEGINNERS_SLUG)
  const featured = guides.find((g) => g.slug === FEATURED_SLUG)
  const guideHref = (slug: string) => href(locale, { key: 'guideArticle', slug })
  // Each article tile shows a different card: its first related card not used by an earlier tile.
  const used = new Set<number>()
  const tileCard = gridGuides.map((g, i) => {
    const id = [...g.relatedCardIds, ...TILE_FALLBACK].find((c) => !used.has(c)) ?? TILE_FALLBACK[i % TILE_FALLBACK.length]
    used.add(id)
    return id
  })
  const featuredFan: [number, number, number] =
    featured && featured.relatedCardIds.length >= 3 ? (featured.relatedCardIds.slice(0, 3) as [number, number, number]) : [1, 0, 2]

  return (
    // overflow-x-clip: the header aurora bleeds past the viewport edge without causing sideways scroll.
    <div className="overflow-x-clip">
      <Container>
        <Breadcrumbs
          items={[
            { name: L.home, href: href(locale, { key: 'home' }) },
            { name: t('nav.guide'), href: url },
          ]}
        />

        <PageHeader title={t('guide.title')} intro={<p>{t('guide.subtitle')}</p>} art={<CardFan ids={[2, 5, 9]} />} artOnMobile={false} />

        {/* Featured article: text left, its cards on a lilac stage right. */}
        <section
          aria-labelledby="featured-title"
          className={cn(panelClass, 'relative isolate grid overflow-hidden lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]')}
        >
          <div className="p-6 sm:p-10 lg:p-12">
            <div className="flex flex-wrap items-center gap-3">
              <Badge>{t('guide.featured')}</Badge>
              <span className="flex items-center gap-1.5 text-sm font-medium text-ink-muted">
                <Clock className="size-4" aria-hidden />
                {featured?.readTimeMinutes ?? 5} {t('guide.readTime')}
              </span>
            </div>
            <h2 id="featured-title" className={cn(h2Class, 'mt-6')}>
              {t('guide.featured.title')}
            </h2>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-muted">{t('guide.featured.excerpt')}</p>
            <ButtonLink href={guideHref(FEATURED_SLUG)} size="lg" className="mt-8">
              {t('guide.readMore')}
              <ArrowRight className="size-5" aria-hidden />
            </ButtonLink>
          </div>
          <div className="relative isolate flex items-center justify-center overflow-hidden bg-[linear-gradient(160deg,hsl(42_80%_97%),hsl(42_80%_92%)_60%,hsl(28_80%_94%))] px-6 py-10 dark:bg-[linear-gradient(160deg,hsl(42_80%_12%),hsl(42_80%_8%))] max-lg:border-t max-lg:border-line lg:border-l lg:border-line">
            <OrbitArt
              bare
              rings={4}
              className="absolute left-1/2 top-1/2 -z-10 w-[36rem] -translate-x-1/2 -translate-y-1/2 text-ink/[0.08] dark:text-white/[0.08]"
            />
            <CardFan ids={featuredFan} className="max-w-[22rem]" />
          </div>
        </section>

        <BeginnersSection locale={locale} t={t} />

        <CardArticlesPreview locale={locale} t={t} />

        <div className="grid gap-4 md:grid-cols-2">
          <FeatureBox
            icon={<Layers />}
            cardId={14}
            title={t('nav.combinations')}
            text={t('combinations.subtitle')}
            href={href(locale, { key: 'guideCombinations' })}
            cta={t('guide.readMore')}
          />
          <FeatureBox
            icon={<Moon />}
            cardId={18}
            title={t('nav.moonSigns')}
            text={t('moonSignsPage.subtitle')}
            href={href(locale, { key: 'moonSigns' })}
            cta={t('guide.readMore')}
          />
        </div>

        <PageSection id="all-articles" title={t('guide.allArticles')}>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {gridGuides.map((g, i) => (
              <li key={g.slug}>
                <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl bg-surface-raised shadow-[var(--shadow-card)] ring-1 ring-line transition duration-300 focus-within:ring-accent/40 hover:-translate-y-0.5 hover:shadow-[var(--shadow-float)] hover:ring-accent/40 motion-reduce:hover:translate-y-0">
                  <div aria-hidden className="relative isolate aspect-[16/7] overflow-hidden bg-ink-950">
                    <CardArt
                      cardId={tileCard[i]}
                      sizes="(min-width: 1024px) 340px, (min-width: 640px) 50vw, 100vw"
                      className="absolute inset-0 -z-10 aspect-auto size-full rounded-none object-cover object-[50%_28%] shadow-none ring-0 transition duration-700 group-hover:scale-105 motion-reduce:group-hover:scale-100"
                    />
                    <span className="absolute inset-0 bg-[linear-gradient(to_top,hsl(42_80%_7%/0.5),transparent_60%)]" />
                  </div>
                  <div className="flex flex-1 flex-col p-6 sm:p-7">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge>{t(g.categoryKey)}</Badge>
                      <span className="flex items-center gap-1 text-xs font-medium text-ink-muted">
                        <Clock className="size-3.5" aria-hidden />
                        {g.readTimeMinutes} {t('guide.readTime')}
                      </span>
                    </div>
                    <h3 className={cn(h3Class, 'mt-4')}>{t(g.titleKey)}</h3>
                    <p className="mt-3 line-clamp-3 flex-1 text-[0.95rem] leading-relaxed text-ink-muted">{t(g.excerptKey)}</p>
                    <Link
                      href={guideHref(g.slug)}
                      className="mt-5 inline-flex min-h-11 items-center gap-1.5 self-start text-sm font-semibold text-link no-underline after:absolute after:inset-0 after:rounded-3xl hover:underline"
                    >
                      {t('guide.readMore')}
                      <span className="sr-only">: {t(g.titleKey)}</span>
                      <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
                    </Link>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </PageSection>

        <ContextLinks locale={locale} set="tools" />
        <CtaPanel
          title={t('guide.cta.title')}
          text={t('guide.cta.subtitle')}
          action={
            <ButtonLink href={href(locale, { key: 'reading' })} size="lg">
              {t('guide.cta.button')}
              <ArrowRight className="size-5" aria-hidden />
            </ButtonLink>
          }
          aside={<CtaSpread ids={[19, 21, 10]} />}
        />

        <JsonLd
          data={itemList({
            url,
            name: t('guide.title'),
            items: guides.map((g) => ({ name: t(g.titleKey), href: guideHref(g.slug) })),
          })}
        />
      </Container>
    </div>
  )
}

/** Link box with its card (combinations → Temperance, moon signs → the Moon). */
function FeatureBox(props: { icon: ReactNode; cardId: number; title: string; text: string; href: string; cta: string }) {
  return (
    <section
      className={cn(
        panelClass,
        'group relative isolate flex gap-6 overflow-hidden p-6 transition duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-float)] hover:ring-accent/40 motion-reduce:hover:translate-y-0 sm:p-8',
      )}
    >
      <div aria-hidden className="lumen-aurora pointer-events-none absolute -right-24 -top-24 -z-10 size-72 opacity-50 blur-2xl" />
      <div className="flex min-w-0 flex-1 flex-col">
        <IconTile>{props.icon}</IconTile>
        <h2 className={cn(h3Class, 'mt-6 text-[1.75rem] sm:text-[2rem]')}>{props.title}</h2>
        <p className="mt-3 flex-1 leading-relaxed text-ink-muted">{props.text}</p>
        <ButtonLink href={props.href} variant="secondary" className="mt-6 self-start">
          {props.cta}
          <ArrowRight className="size-4" aria-hidden />
        </ButtonLink>
      </div>
      <span aria-hidden className="hidden w-28 shrink-0 rotate-6 self-center transition duration-500 group-hover:rotate-3 sm:block lg:w-32">
        <CardArt cardId={props.cardId} sizes="128px" className="rounded-xl" />
      </span>
    </section>
  )
}
