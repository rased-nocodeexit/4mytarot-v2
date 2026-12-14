/**
 * HTML site map (v1 pages/SiteMapPage.tsx): every public page of the locale, linked from
 * the footer of every page, so any page is at most two clicks from any other. Static
 * routes come from the route registry, lexicon/article/guide links from the database.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { cacheLife, cacheTag } from 'next/cache'
import { notFound } from 'next/navigation'
import type { CardContext } from '@core/utils/cardLinks'
import { getCardLinkIndex, loadCards } from '@/features/cards/server'
import { calendarNow } from '@/features/calendar/server'
import { buildSiteMapSections, SITE_MAP_LABELS } from '@/features/sitemap/html'
import { getTranslator } from '@/i18n/server'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { BLOG_COPY } from '@/features/blog/copy'
import { listBlogPosts, listGuides, TAGS } from '@/server/content'
import { JsonLd, webPage } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CalendarRange,
  Compass,
  FileText,
  Info,
  Layers,
  Library,
  Moon,
  Newspaper,
  Shapes,
  Sparkles,
  Sun,
  type LucideIcon,
} from 'lucide-react'
import { CardFan, h3Class, PageHeader, panelClass } from '@/ui/page'
import { cn } from '@/ui/cn'
import { Container } from '@/ui/primitives'

type Props = PageProps<'/[lang]/site-map'>

/** Decorative icon per section id (prefix match for the generated ids). */
const SECTION_ICONS: [prefix: string, icon: LucideIcon][] = [
  ['tarot', Layers],
  ['groups', Shapes],
  ['lexicon', Library],
  ['articles-', FileText],
  ['guides', BookOpen],
  ['blog', Newspaper],
  ['astro', Moon],
  ['signs', Sun],
  ['daily', CalendarDays],
  ['weekly', CalendarRange],
  ['area-', Compass],
  ['chinese', Sparkles],
  ['about', Info],
]
const sectionIcon = (id: string) => SECTION_ICONS.find(([prefix]) => id === prefix || (prefix.endsWith('-') && id.startsWith(prefix)))?.[1] ?? Sparkles

async function resolveLocale(props: Props): Promise<Locale> {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

/** currentYear (Zurich) is an argument, so the cached map changes with the calendar window. */
async function load(locale: Locale, currentYear: number) {
  'use cache'
  cacheLife('days')
  cacheTag(TAGS.lexicon, TAGS.cardArticles, TAGS.guides, TAGS.blogPosts)
  const [{ t }, index, cards, guides, posts] = await Promise.all([
    getTranslator(locale),
    getCardLinkIndex(locale),
    loadCards(locale),
    listGuides(),
    listBlogPosts(locale),
  ])
  return buildSiteMapSections({
    locale,
    t,
    lexicon: [...index.lexicon.entries()].map(([cardId, e]) => ({ cardId, href: e.href, name: e.name })),
    articles: [...index.articles.entries()].map(([key, a]) => {
      const [cardId, context] = key.split(':')
      return { cardId: Number(cardId), context: context as CardContext, href: a.href, indexable: a.indexable }
    }),
    cardName: (id) => cards.name(id),
    guides: guides.map((g) => ({ slug: g.slug, title: t(g.titleKey) })),
    blogPosts: posts.map((p) => ({ slug: p.slug, title: p.title })),
    blogLabel: BLOG_COPY[locale].title,
    currentYear,
  })
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await resolveLocale(props)
  const l = SITE_MAP_LABELS[locale]
  return pageMetadata({ locale, route: { key: 'siteMap' }, title: `${l.title} | 4mytarot.com`, description: l.intro })
}

export default async function SiteMapPage(props: Props) {
  const locale = await resolveLocale(props)
  const { year } = await calendarNow()
  const [{ t }, sections] = await Promise.all([getTranslator(locale), load(locale, year)])
  const l = SITE_MAP_LABELS[locale]
  const url = href(locale, { key: 'siteMap' })

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(locale, { key: 'home' }) },
          { name: l.title, href: url },
        ]}
      />
      <PageHeader
        title={l.title}
        titleClassName="break-words text-[clamp(1.9rem,8.6vw,2.5rem)] sm:hyphens-manual sm:text-[3.4rem] lg:text-[4rem]"
        intro={l.intro}
        art={<CardFan ids={[0, 21, 10]} className="max-w-[22rem]" />}
        artOnMobile={false}
      />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 pb-16 sm:pb-24 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
        <nav aria-label={l.title} className="min-w-0 lg:sticky lg:top-28 lg:self-start">
          <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 lg:max-h-[calc(100dvh-9rem)] lg:flex-col lg:flex-nowrap lg:gap-0.5 lg:overflow-y-auto lg:rounded-3xl lg:bg-surface-sunken lg:p-2 lg:ring-1 lg:ring-line lg:[scrollbar-width:thin]">
            {sections.map((s) => {
              const Icon = sectionIcon(s.id)
              return (
                <li key={s.id} className="shrink-0">
                  <a
                    href={`#${s.id}`}
                    className="group flex min-h-11 items-center gap-2.5 whitespace-nowrap rounded-full bg-surface-raised py-1 pl-1.5 pr-4 text-sm font-semibold text-ink no-underline shadow-[var(--shadow-card)] ring-1 ring-line transition hover:ring-accent/40 lg:whitespace-normal lg:rounded-2xl lg:bg-transparent lg:pr-3 lg:shadow-none lg:ring-0 lg:hover:bg-surface-raised lg:hover:shadow-[var(--shadow-card)]"
                  >
                    <span
                      aria-hidden
                      className="grid size-8 shrink-0 place-items-center rounded-full bg-accent-soft text-accent transition group-hover:bg-accent group-hover:text-accent-ink lg:rounded-xl"
                    >
                      <Icon className="size-4" />
                    </span>
                    <span className="lg:flex-1">{s.title}</span>
                    <span
                      aria-hidden
                      className="hidden min-w-7 rounded-full bg-surface-raised px-2 py-0.5 text-center text-xs font-bold tabular-nums text-ink-muted ring-1 ring-line lg:inline"
                    >
                      {s.items.length}
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="min-w-0 space-y-4 sm:space-y-5">
          {sections.map((section) => {
            const Icon = sectionIcon(section.id)
            return (
              <section key={section.id} id={section.id} aria-labelledby={`${section.id}-h`} className={cn(panelClass, 'scroll-mt-28 p-5 sm:p-8')}>
                <div className="mb-4 flex items-center gap-4 border-b border-line pb-5 sm:mb-5">
                  <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent">
                    <Icon className="size-5" strokeWidth={1.9} />
                  </span>
                  <h2 id={`${section.id}-h`} className={cn(h3Class, 'min-w-0 flex-1 scroll-mt-28')}>
                    {section.title}{' '}
                    <span className="ml-1 inline-grid min-w-8 place-items-center whitespace-nowrap rounded-full bg-surface-sunken px-2.5 py-0.5 align-middle font-sans text-[0.8rem] font-bold tracking-normal text-ink-muted ring-1 ring-line">
                      ({section.items.length})
                    </span>
                  </h2>
                </div>
                <ul className={cn('grid gap-x-6 text-[0.95rem] sm:grid-cols-2', section.columns === 3 && 'xl:grid-cols-3')}>
                  {section.items.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="group -mx-2 flex min-h-11 items-center justify-between gap-3 rounded-xl px-2 py-2 text-ink no-underline transition hover:bg-accent-soft/60 hover:text-accent"
                      >
                        <span className="min-w-0">{item.label}</span>
                        <ArrowRight
                          aria-hidden
                          className="size-4 shrink-0 text-accent opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
      </div>

      <JsonLd data={webPage({ url, name: l.title, description: l.intro, locale })} />
    </Container>
  )
}
