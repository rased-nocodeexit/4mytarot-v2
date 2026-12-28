/**
 * Tarot spreads library hub ("Legesysteme"): every reading on the site in one catalogue – the
 * reading tool's layouts, the New Year spread and the tarot tools with pages of their own (daily
 * card, yes/no, love tarot, Rauhnächte, birth card, year card) – with a category filter (love,
 * career, decisions, personal growth, spirituality, year ahead) that only hides tiles (no
 * filtered URLs). Then the spreads compared (cards, best for, free / premium), how spreads work,
 * which spread fits which question, FAQ and the way into the tool. Fully server-rendered apart
 * from the filter buttons; a spread whose page is still a draft in this language links the tool
 * with the spread preselected instead.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, CalendarDays, Cake, CircleHelp, Heart, Snowflake, Sun, type LucideIcon } from 'lucide-react'
import { AccessBadge } from '@/features/spreads/AccessBadge'
import { READING_TOOLS, SPREAD_CATEGORIES, TOOL_CATEGORIES, type ReadingTool } from '@/features/spreads/catalog'
import { CATALOG_COPY } from '@/features/spreads/catalogCopy'
import { SPREADS_COPY, isSpreadLive, spreadLink, spreadName, spreadSummary } from '@/features/spreads/copy'
import { SPREAD_ORDER, isToolSpread, spreadAccess, spreadCardCount } from '@/features/spreads/logic'
import { SpreadCatalog, type CatalogItem } from '@/features/spreads/SpreadCatalog'
import { ContextLinks } from '@/features/links/ContextLinks'
import { getTranslator } from '@/i18n/server'
import { isLocale, type Locale } from '@/routes/locales'
import { href, hrefOrNull } from '@/routes/registry'
import { JsonLd, faqPage, itemList } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { CardFan, CtaPanel, PageHeader, PageSection } from '@/ui/page'
import { ButtonLink, Container, Faq } from '@/ui/primitives'

type Props = { params: Promise<{ lang: string }> }

const TOOL_ICON: Record<ReadingTool, LucideIcon> = {
  dailyCard: Sun,
  yesNo: CircleHelp,
  loveTarot: Heart,
  rauhnaechte: Snowflake,
  birthCard: Cake,
  yearCard: CalendarDays,
}

async function resolveLocale(props: Props): Promise<Locale> {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await resolveLocale(props)
  const c = SPREADS_COPY[locale].hub
  return pageMetadata({ locale, route: { key: 'tarotSpreads' }, title: c.metaTitle, description: c.metaDescription })
}

export default async function TarotSpreadsPage(props: Props) {
  const locale = await resolveLocale(props)
  const { t } = await getTranslator(locale)
  const copy = SPREADS_COPY[locale]
  const c = copy.hub
  const url = href(locale, { key: 'tarotSpreads' })
  const readingHref = href(locale, { key: 'reading' })
  const catalog = CATALOG_COPY[locale]
  const spreads = SPREAD_ORDER.map((id) => ({
    id,
    name: spreadName(locale, t, id),
    summary: spreadSummary(locale, t, id),
    // A draft page is never linked: the tile opens the tool with the spread preselected.
    href: spreadLink(locale, id),
    live: isSpreadLive(locale, id),
    count: isToolSpread(id) ? String(spreadCardCount(id)) : copy.spreads[id].cardsShort,
    cards: isToolSpread(id) ? copy.page.cards.replace('{count}', String(spreadCardCount(id))) : copy.spreads[id].cardsLabel,
    access: spreadAccess(id),
  }))
  const byId = Object.fromEntries(spreads.map((s) => [s.id, s]))
  const tools = READING_TOOLS.flatMap((id) => {
    const url = hrefOrNull(locale, { key: id })
    return url ? [{ id, href: url, ...catalog.tools[id] }] : []
  })
  const items: CatalogItem[] = [
    ...spreads.map((s) => ({ key: s.id, href: s.href, name: s.name, summary: s.summary, cards: s.cards, access: s.access, categories: SPREAD_CATEGORIES[s.id], spread: s.id })),
    ...tools.map((tool) => ({
      key: tool.id,
      href: tool.href,
      name: tool.name,
      summary: tool.summary,
      cards: tool.cards,
      access: 'free' as const,
      categories: TOOL_CATEGORIES[tool.id],
      icon: TOOL_ICON[tool.id],
    })),
  ]
  // The hub's "which spread fits" list: the written rows, then one per added spread live in this language.
  const choose = [
    ...c.choose,
    ...spreads.flatMap((s) => {
      const situation = copy.spreads[s.id].situation
      return s.live && situation && !c.choose.some((row) => row.spread === s.id) ? [{ situation, spread: s.id }] : []
    }),
  ]

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(locale, { key: 'home' }) },
          { name: copy.navSpreads, href: url },
        ]}
      />

      {/* The High Priestess, The Wheel of Fortune, The World: intuition, the turning wheel, the whole picture. */}
      <PageHeader
        title={c.title}
        intro={<p>{c.intro}</p>}
        actions={
          <ButtonLink href={readingHref} size="lg">
            {c.ctaButton}
            <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        }
        art={<CardFan ids={[2, 10, 21]} />}
        artOnMobile={false}
      />

      <PageSection id="all" title={catalog.title} intro={catalog.intro}>
        <SpreadCatalog items={items} copy={catalog} accessLabels={copy.access} />
      </PageSection>

      <PageSection id="compare" title={c.compareTitle} intro={c.compareIntro} tone="tint">
        <div className="glass overflow-x-auto rounded-3xl">
          <table className="w-full min-w-[34rem] border-collapse text-left text-sm sm:text-base">
            <thead>
              <tr className="border-b border-line text-ink-muted">
                <th scope="col" className="px-5 py-4 font-semibold sm:px-7">
                  {c.colSpread}
                </th>
                <th scope="col" className="px-3 py-4 font-semibold">
                  {c.colCards}
                </th>
                <th scope="col" className="px-3 py-4 font-semibold">
                  {c.colBestFor}
                </th>
                <th scope="col" className="px-5 py-4 font-semibold sm:px-7">
                  {c.colAccess}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {spreads.map((s) => (
                <tr key={s.id}>
                  <th scope="row" className="px-5 py-3 font-normal sm:px-7">
                    <Link
                      href={s.href}
                      className="inline-flex min-h-11 items-center font-serif text-[1.15rem] leading-snug text-ink underline-offset-4 hover:text-accent hover:underline sm:text-[1.25rem]"
                    >
                      {s.name}
                    </Link>
                  </th>
                  <td className="px-3 py-3 tabular-nums text-ink">{s.count}</td>
                  <td className="px-3 py-3 text-ink-muted">{copy.spreads[s.id].bestFor}</td>
                  <td className="px-5 py-3 sm:px-7">
                    <AccessBadge access={s.access} labels={copy.access} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </PageSection>

      <PageSection id="how" title={c.howTitle}>
        <div className="grid max-w-4xl gap-5 text-lg leading-relaxed text-ink-muted">
          {c.howParagraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </PageSection>

      <PageSection id="choose" title={c.chooseTitle} tone="tint">
        <ul className="grid gap-3 md:grid-cols-2">
          {choose.map((row) => (
            <li key={row.spread} className="glass flex flex-col gap-3 rounded-3xl p-5 sm:p-6">
              <p className="leading-relaxed text-ink">{row.situation}</p>
              <Link
                href={byId[row.spread].href}
                className="mt-auto inline-flex min-h-11 w-fit items-center gap-2 font-semibold text-accent underline-offset-4 hover:underline"
              >
                {byId[row.spread].name}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </PageSection>

      <PageSection id="faq" title={c.faqTitle}>
        <Faq items={c.faq} />
      </PageSection>

      <ContextLinks locale={locale} set="free" />

      <CtaPanel
        title={c.ctaTitle}
        text={c.ctaText}
        action={
          <ButtonLink href={readingHref} size="lg">
            {c.ctaButton}
            <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        }
        cards={[6, 1, 7]}
      />

      <JsonLd
        data={[
          itemList({
            url,
            name: c.title,
            // Indexable pages only: live spread pages and the tool pages.
            items: [...spreads.filter((s) => s.live).map((s) => ({ name: s.name, href: s.href })), ...tools.map((tool) => ({ name: tool.name, href: tool.href }))],
          }),
          faqPage(c.faq),
        ]}
      />
    </Container>
  )
}
