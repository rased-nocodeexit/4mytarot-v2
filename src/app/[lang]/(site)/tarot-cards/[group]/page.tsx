/**
 * Card-group hub (v1 TarotGroupPage): /de/tarotkarten/kelche/, /de/tarotkarten/grosse-arkana/ …
 * Intro, facts and FAQ are hand-written (tarotGroupContent); every card's meaning, reversed
 * meaning, love text and yes/no answer come from the card tables. Each card links to its
 * lexicon entry and its indexable life-area articles, so the hub is both a page people search
 * for ("kelche tarot bedeutung") and a link hub into the card pages.
 *
 * Layout (page kit): header with three of the group's cards → facts → the at-a-glance table
 * (with a thumbnail per card) → one panel per card in two columns → reversed cards → FAQ →
 * other groups as card-art tiles → closing CTA.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, RotateCcw } from 'lucide-react'
import { cardArticleRel } from '@core/utils/cardArticleIndexShared'
import { GROUP_PAGE_LABELS, TAROT_GROUP_COPY, TAROT_GROUP_NAMES } from '@core/data/tarotGroupContent'
import { ogCardImage } from '@core/data/tarotCardImages'
import { TAROT_GROUPS, TAROT_GROUP_SLUGS, cardIdsOfGroup, groupFromSlug, type TarotGroup } from '@core/data/tarotGroups'
import { TAROT_YES_NO, YES_NO_LABELS } from '@core/data/tarotYesNo'
import { YEAR_CARD_LINK } from '@core/data/yearCardContent'
import { BIRTH_CARD_COPY } from '@core/data/birthCardContent'
import { CARD_CONTEXTS, CARD_LINK_LABELS } from '@core/utils/cardLinks'
import { articleLink, getCardLinkIndex, loadCards } from '@/features/cards/server'
import { firstVariant } from '@/features/tarot-content/copy'
import { ANSWER_TONE, ArtRow, CtaSpread, GROUP_CARD, IconTile, QUIET_LINK, TABLE_HEAD, TABLE_WRAP } from '@/features/tarot-content/ui'
import { getTranslator } from '@/i18n/server'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, faqPage, itemList } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { CardArt, CardFan, CtaPanel, PageHeader, PageSection, h3Class, panelClass, tintClass } from '@/ui/page'
import { ButtonLink, Container, Faq, buttonClass } from '@/ui/primitives'
import { TarotCardImage } from '@/ui/TarotCardImage'

type Props = PageProps<'/[lang]/tarot-cards/[group]'>

const SUITS: TarotGroup[] = ['wands', 'cups', 'swords', 'pentacles']

/** The app folder is addressed by the English slug (the proxy rewrites localised URLs). */
export function generateStaticParams() {
  return TAROT_GROUPS.map((group) => ({ group: TAROT_GROUP_SLUGS.en[group] }))
}

async function resolveParams(props: Props): Promise<{ locale: Locale; group: TarotGroup }> {
  const { lang, group: slug } = await props.params
  if (!isLocale(lang)) notFound()
  const group = groupFromSlug('en', slug)
  if (!group) notFound()
  return { locale: lang, group }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, group } = await resolveParams(props)
  const copy = TAROT_GROUP_COPY[locale][group]
  // The group's own card as share image (the card OG route, as on the lexicon entries) instead of the default.
  return pageMetadata({
    locale,
    route: { key: 'tarotGroup', group },
    title: copy.title,
    description: copy.description,
    image: { url: ogCardImage(GROUP_CARD[group]), width: 1200, height: 630, alt: copy.title },
  })
}

/** Header art: three cards of the group (the Minor Arcana: three suits' aces). */
function headerCards(group: TarotGroup, ids: number[]): [number, number, number] {
  if (group === 'minor') return [36, 22, 50]
  return [ids[1], ids[0], ids[ids.length - 1]]
}

export default async function TarotGroupPage(props: Props) {
  const { locale, group } = await resolveParams(props)
  const [index, cards, { t }] = await Promise.all([getCardLinkIndex(locale), loadCards(locale), getTranslator(locale)])
  const copy = TAROT_GROUP_COPY[locale][group]
  const names = TAROT_GROUP_NAMES[locale]
  const G = GROUP_PAGE_LABELS[locale]
  const L = CARD_LINK_LABELS[locale]
  const yn = YES_NO_LABELS[locale]
  const ids = cardIdsOfGroup(group)
  const url = href(locale, { key: 'tarotGroup', group })
  const lexiconHref = (id: number) => index.lexicon.get(id)?.href ?? null

  const yesList = ids.filter((id) => TAROT_YES_NO[id] === 'yes').map((id) => cards.name(id))
  const faq = [
    ...copy.faq.map((f) => ({ question: f.q, answer: f.a })),
    ...(yesList.length ? [{ question: G.yesCards(names[group]), answer: G.yesAnswer(yesList.join(', ')) }] : []),
  ]
  // The Minor Arcana hub summarises its suits instead of repeating 56 card sections.
  const detailIds = group === 'minor' ? [] : ids
  const answerBadge = (id: number, size = 'text-xs') => (
    <span className={cn('inline-flex rounded-full px-2.5 py-0.5 font-bold', size, ANSWER_TONE[TAROT_YES_NO[id]])}>{yn[TAROT_YES_NO[id]]}</span>
  )

  // Other groups, the card-article index, the yes/no tarot (and the year card on the Major Arcana hub), each with its card.
  const more: { href: string; title: string; cardId: number }[] = [
    ...TAROT_GROUPS.filter((g) => g !== group).map((g) => ({ href: href(locale, { key: 'tarotGroup', group: g }), title: names[g], cardId: GROUP_CARD[g] })),
    { href: href(locale, { key: 'guideCards' }), title: L.allCardArticles, cardId: 6 },
    { href: href(locale, { key: 'yesNo' }), title: yn.heading, cardId: 11 },
    ...(group === 'major'
      ? [
          { href: href(locale, { key: 'yearCard' }), title: YEAR_CARD_LINK[locale], cardId: 10 },
          { href: href(locale, { key: 'birthCard' }), title: BIRTH_CARD_COPY[locale].linkLabel, cardId: 17 },
        ]
      : []),
  ]

  return (
    // overflow-x-clip: the header aurora bleeds past the viewport edge without causing sideways scroll.
    <div className="overflow-x-clip">
      <Container>
        <Breadcrumbs
          items={[
            { name: L.home, href: href(locale, { key: 'home' }) },
            { name: L.lexicon, href: href(locale, { key: 'lexicon' }) },
            { name: names[group], href: url },
          ]}
        />

        <article>
          <PageHeader
            title={copy.h1}
            intro={
              <div className="space-y-4 text-[1.05rem] sm:text-lg">
                {copy.intro.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            }
            art={<CardFan ids={headerCards(group, ids)} />}
          />

          {copy.facts ? (
            <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {copy.facts.map((f, i) => (
                <div
                  key={f.label}
                  className={cn(
                    'rounded-3xl p-5 ring-1 sm:p-6',
                    i === 0 ? 'bg-accent-soft ring-accent/15' : 'bg-surface-raised shadow-[var(--shadow-card)] ring-line',
                  )}
                >
                  <dt className={cn('text-xs font-bold uppercase tracking-[0.16em]', i === 0 ? 'text-accent' : 'text-ink-muted')}>{f.label}</dt>
                  <dd className="mt-2 font-serif text-xl leading-snug text-ink">{f.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}

          <section className="py-10 sm:py-14" aria-labelledby="at-a-glance">
            <h2
              id="at-a-glance"
              className="mb-8 scroll-mt-28 hyphens-auto text-[2rem] font-[450] leading-[1.06] tracking-[-0.02em] text-ink sm:mb-10 sm:text-[2.6rem]"
            >
              {G.atAGlance}
            </h2>
            <div className={TABLE_WRAP}>
              <table className="w-full min-w-[38rem] text-sm">
                <thead>
                  <tr className={TABLE_HEAD}>
                    <th scope="col" className="px-5 py-3 font-bold">
                      {G.card}
                    </th>
                    <th scope="col" className="px-5 py-3 font-bold">
                      {G.keywords}
                    </th>
                    <th scope="col" className="px-5 py-3 font-bold">
                      {G.answer}
                    </th>
                    <th scope="col" className="px-5 py-3 font-bold">
                      {G.love}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {ids.map((id) => {
                    const c = cards.card(id)
                    const lex = lexiconHref(id)
                    const love = articleLink(index, id, 'love')
                    return (
                      <tr key={id} className="transition hover:bg-accent-soft/40">
                        <th scope="row" className="px-5 py-2 text-left font-semibold">
                          <span className="flex items-center gap-3">
                            <span aria-hidden className="w-7 shrink-0">
                              <CardArt cardId={id} sizes="28px" className="rounded-lg shadow-none" />
                            </span>
                            {lex ? (
                              <Link href={lex} className="text-ink no-underline transition hover:text-accent">
                                {c.name}
                              </Link>
                            ) : (
                              c.name
                            )}
                          </span>
                        </th>
                        <td className="px-5 py-2 text-ink-muted">{c.keywords.slice(0, 3).join(', ')}</td>
                        <td className="px-5 py-2">{answerBadge(id)}</td>
                        <td className="px-5 py-2">
                          {love ? (
                            <Link href={love.href} rel={cardArticleRel(love)} className={QUIET_LINK}>
                              {L.inContext(c.name, 'love')}
                            </Link>
                          ) : null}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {group === 'minor' ? (
            <section className="grid gap-4 pb-10 sm:pb-14 md:grid-cols-2">
              {SUITS.map((suit) => (
                <div
                  key={suit}
                  className={cn(
                    panelClass,
                    'group relative isolate flex gap-6 overflow-hidden p-6 transition duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-float)] hover:ring-accent/40 motion-reduce:hover:translate-y-0 sm:p-8',
                  )}
                >
                  <div aria-hidden className="lumen-aurora pointer-events-none absolute -right-24 -top-24 -z-10 size-56 opacity-40 blur-2xl" />
                  <div className="min-w-0 flex-1">
                    <h2 className={cn(h3Class, 'text-[1.6rem] sm:text-[1.9rem]')}>
                      <Link
                        href={href(locale, { key: 'tarotGroup', group: suit })}
                        className="text-ink no-underline after:absolute after:inset-0 after:rounded-3xl group-hover:text-accent"
                      >
                        {TAROT_GROUP_COPY[locale][suit].h1}
                      </Link>
                    </h2>
                    <p className="mt-3 leading-relaxed text-ink-muted">{TAROT_GROUP_COPY[locale][suit].intro[0]}</p>
                    <ArrowRight className="mt-5 size-5 text-accent transition group-hover:translate-x-1" aria-hidden />
                  </div>
                  <span aria-hidden className="hidden w-24 shrink-0 rotate-6 self-center transition duration-500 group-hover:rotate-2 sm:block">
                    <CardArt cardId={GROUP_CARD[suit]} sizes="96px" className="rounded-xl" />
                  </span>
                </div>
              ))}
            </section>
          ) : null}

          {detailIds.length ? (
            <div className="grid items-start gap-4 lg:grid-cols-2">
              {detailIds.map((id) => {
                const c = cards.card(id)
                const lex = lexiconHref(id)
                // Only indexable life-area articles: the hubs sent ~1,800 links to noindex ones (SEO audit 2026-12-14, C2).
                const contexts = CARD_CONTEXTS.map((ctx) => ({ ctx, hit: articleLink(index, id, ctx) })).filter((x) => x.hit?.indexable)
                return (
                  <section key={id} id={`card-${id}`} className={cn(panelClass, 'scroll-mt-28 overflow-hidden')}>
                    <div className="flex items-start gap-5 p-5 sm:p-6">
                      <div className="w-20 shrink-0 sm:w-24">
                        <TarotCardImage cardId={id} alt={c.name} sizes="96px" className="rounded-xl" />
                      </div>
                      <div className="min-w-0 flex-1 pt-1">
                        <h2 className={h3Class}>{c.name}</h2>
                        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                          {c.keywords.join(' • ')} · {G.answer}: {answerBadge(id)}
                        </p>
                      </div>
                    </div>
                    <dl className="divide-y divide-line border-y border-line bg-surface-sunken/50">
                      {[
                        { label: G.upright, text: firstVariant(c.upright) },
                        { label: G.reversed, text: firstVariant(c.reversed) },
                        { label: G.love, text: firstVariant(c.loveContext) },
                      ].map((row) => (
                        <div key={row.label} className="grid gap-1 px-5 py-4 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-4 sm:px-6">
                          <dt className="text-[0.72rem] font-bold uppercase tracking-[0.14em] text-accent sm:pt-1">{row.label}:</dt>
                          <dd className="text-[0.95rem] leading-relaxed text-ink/85">{row.text}</dd>
                        </div>
                      ))}
                    </dl>
                    <ul className="flex flex-wrap gap-1.5 p-4 sm:px-5">
                      {lex ? (
                        <li>
                          <Link href={lex} className={buttonClass('secondary', 'sm', 'h-auto min-h-10 py-2 text-left')}>
                            {G.readMore}: {c.name} <ArrowRight className="size-3.5" aria-hidden />
                          </Link>
                        </li>
                      ) : null}
                      {contexts.map(({ ctx, hit }) => (
                        <li key={ctx}>
                          <Link
                            href={hit!.href}
                            className="inline-flex min-h-10 items-center rounded-full px-3 text-sm font-medium text-ink-muted no-underline transition hover:bg-accent-soft hover:text-accent"
                          >
                            {L.inContext(c.name, ctx)}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </section>
                )
              })}
            </div>
          ) : null}

          <section className={cn(tintClass, 'relative isolate mt-10 flex flex-col gap-5 overflow-hidden p-6 sm:mt-14 sm:flex-row sm:items-center sm:p-10')}>
            <IconTile className="bg-surface-raised">
              <RotateCcw />
            </IconTile>
            <div className="flex-1">
              <h2 className={cn(h3Class, 'text-[1.6rem] sm:text-[1.9rem]')}>{G.reversedTitle}</h2>
              <p className="mt-3 max-w-3xl leading-relaxed text-ink-muted">{G.reversedText}</p>
            </div>
            <span aria-hidden className="hidden w-24 shrink-0 rotate-180 opacity-90 md:block">
              <CardArt cardId={headerCards(group, ids)[1]} sizes="96px" className="rounded-xl" />
            </span>
          </section>

          <section className="grid gap-8 py-10 sm:py-14 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.6fr)] lg:gap-12" aria-labelledby="faq">
            <h2 id="faq" className="scroll-mt-28 hyphens-auto text-[2rem] font-[450] leading-[1.06] tracking-[-0.02em] text-ink sm:text-[2.6rem]">
              {G.faq}
            </h2>
            <Faq items={faq} />
          </section>

          <PageSection id="other-groups" title={G.otherGroups} className="pt-0 sm:pt-0">
            <nav aria-labelledby="other-groups-title">
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {more.map((m) => (
                  <li key={m.href}>
                    <ArtRow href={m.href} cardId={m.cardId} title={m.title} />
                  </li>
                ))}
              </ul>
            </nav>
          </PageSection>
        </article>

        <CtaPanel
          title={t('guide.cta.title')}
          titleAs="p"
          text={t('guide.cta.subtitle')}
          action={
            <ButtonLink href={href(locale, { key: 'reading' })} size="lg">
              {t('guide.cta.button')}
              <ArrowRight className="size-5" aria-hidden />
            </ButtonLink>
          }
          aside={<CtaSpread ids={headerCards(group, ids)} />}
        />

        <JsonLd
          data={[
            itemList({
              url,
              name: copy.h1,
              items: ids.flatMap((id) => {
                const lex = lexiconHref(id)
                return lex ? [{ name: cards.name(id), href: lex }] : []
              }),
            }),
            faqPage(faq),
          ]}
        />
      </Container>
    </div>
  )
}
