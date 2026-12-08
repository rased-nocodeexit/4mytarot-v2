/**
 * Tarot spreads library hub ("Legesysteme"): every layout of the reading tool and the New Year
 * spread compared (cards, best for, free / premium), a diagram card per spread linking to its
 * page, how spreads work, which spread fits which question, FAQ and the way into the tool.
 * Fully server-rendered; data from the reading tool (LAYOUTS + reading.* translations) and
 * the spreads copy for the page-only spreads.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { AccessBadge } from '@/features/spreads/AccessBadge'
import { SPREADS_COPY, spreadName, spreadSummary } from '@/features/spreads/copy'
import { SPREAD_ORDER, isToolSpread, spreadAccess, spreadCardCount } from '@/features/spreads/logic'
import { SpreadDiagram } from '@/features/spreads/SpreadDiagram'
import { getTranslator } from '@/i18n/server'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, faqPage, itemList } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { CardFan, CtaPanel, PageHeader, PageSection, h3Class } from '@/ui/page'
import { ButtonLink, Container, Faq } from '@/ui/primitives'

type Props = { params: Promise<{ lang: string }> }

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
  const spreads = SPREAD_ORDER.map((id) => ({
    id,
    name: spreadName(locale, t, id),
    summary: spreadSummary(locale, t, id),
    href: href(locale, { key: 'spread', spread: id }),
    count: isToolSpread(id) ? String(spreadCardCount(id)) : copy.spreads[id].cardsShort,
    cards: isToolSpread(id) ? copy.page.cards.replace('{count}', String(spreadCardCount(id))) : copy.spreads[id].cardsLabel,
    access: spreadAccess(id),
  }))
  const byId = Object.fromEntries(spreads.map((s) => [s.id, s]))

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

      <PageSection id="compare" title={c.compareTitle} intro={c.compareIntro}>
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

        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {spreads.map((s) => (
            <li key={s.id} className="flex">
              <Link href={s.href} className="glass lift group flex w-full flex-col rounded-3xl p-4 no-underline sm:p-5">
                <SpreadDiagram id={s.id} size="sm" />
                <span className="mt-4 flex flex-wrap items-center gap-2">
                  <AccessBadge access={s.access} labels={copy.access} />
                  <span className="text-sm text-ink-muted">{s.cards}</span>
                </span>
                <span className="mt-3 flex items-start justify-between gap-3">
                  <span className={cn(h3Class, 'block font-serif')}>{s.name}</span>
                  <ArrowUpRight className="mt-1 size-5 shrink-0 text-ink-muted transition group-hover:text-accent" aria-hidden />
                </span>
                <span className="mt-2 block text-sm leading-relaxed text-ink-muted">{s.summary}</span>
              </Link>
            </li>
          ))}
        </ul>
      </PageSection>

      <PageSection id="how" title={c.howTitle} tone="tint">
        <div className="grid max-w-4xl gap-5 text-lg leading-relaxed text-ink-muted">
          {c.howParagraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </PageSection>

      <PageSection id="choose" title={c.chooseTitle}>
        <ul className="grid gap-3 md:grid-cols-2">
          {c.choose.map((row) => (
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

      <JsonLd data={[itemList({ url, name: c.title, items: spreads.map((s) => ({ name: s.name, href: s.href })) }), faqPage(c.faq)]} />
    </Container>
  )
}
