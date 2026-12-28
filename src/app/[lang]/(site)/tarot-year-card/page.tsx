/**
 * Tarot year card (v1 pages/YearCard.tsx): calculator island; the method, the card of the
 * year, all 22 themes and the FAQ in the HTML. The result adds the calculation path, questions and
 * an example per card; the method section says how we count and why other calculators can differ. The year shown follows the Zurich date
 * (coming year from October on), recomputed hourly.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Calculator, Check, ChevronDown, Globe2, Scale } from 'lucide-react'
import { notFound } from 'next/navigation'
import { GROUP_PAGE_LABELS } from '@core/data/tarotGroupContent'
import { YEAR_CARD_DEPTH } from '@core/data/yearCardDepth'
import { YEAR_CARD_COPY, fillYearCard } from '@core/data/yearCardContent'
import { YEAR_CARD_REFLECTION, fillReflection, methodExample } from '@core/data/yearCardReflection'
import { YEAR_CARD_UNFOLD } from '@core/data/yearCardUnfold'
import { CARD_LINK_LABELS } from '@core/utils/cardLinks'
import { possibleYearCards, universalYearCard, yearCard, yearCardSteps } from '@core/utils/yearCard'
import { cardDirectory, currentYearCardYear } from '@/features/reading/server'
import { EntertainmentDisclaimer, ToolCta, ToolLinks } from '@/features/reading/ToolContent'
import { FaqBlock, ToolStage } from '@/features/reading/ui'
import { YearCardTool } from '@/features/reading/YearCardTool.client'
import { getTranslator } from '@/i18n/server'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, faqPage, webApplication } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { CardArt, CardFan, PageHeader, PageSection, SectionTitle, h2Class, h3Class, liftClass, panelClass } from '@/ui/page'
import { Container, buttonClass } from '@/ui/primitives'
import { ContextLinks } from '@/features/links/ContextLinks'
import { SpreadLinks } from '@/features/spreads/SpreadLinks'

type Props = PageProps<'/[lang]/tarot-year-card'>

const MAJOR_IDS = Array.from({ length: 22 }, (_, id) => id)

async function resolveLocale(props: Props) {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

function monthNames(locale: Locale): string[] {
  const format = new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' })
  return Array.from({ length: 12 }, (_, m) => format.format(new Date(Date.UTC(2000, m, 1))))
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await resolveLocale(props)
  const year = await currentYearCardYear()
  const copy = YEAR_CARD_COPY[locale]
  return pageMetadata({
    locale,
    route: { key: 'yearCard' },
    title: fillYearCard(copy.title, { year }),
    description: fillYearCard(copy.description, { year }),
  })
}

export default async function YearCardPage(props: Props) {
  const locale = await resolveLocale(props)
  const [{ t }, { names, lexicon }, year] = await Promise.all([getTranslator(locale), cardDirectory(locale), currentYearCardYear()])
  const copy = YEAR_CARD_COPY[locale]
  const reflection = YEAR_CARD_REFLECTION[locale]
  const depth = YEAR_CARD_DEPTH[locale]
  const unfold = YEAR_CARD_UNFOLD[locale]
  /** The texts of one card in reading order: picture, course of the year, chance, then the areas of life. */
  const cardTexts = (id: number) => [
    ...(['symbol', 'course', 'chance'] as const).map((k) => ({ key: k, label: unfold.labels[k], text: unfold.cards[id][k] })),
    ...(['love', 'work', 'challenge'] as const).map((k) => ({ key: k, label: depth.labels[k], text: depth.cards[id][k] })),
    { key: 'example', label: reflection.labels.example, text: reflection.cards[id].example },
  ]
  const example = methodExample(names)
  const fill = (text: string, card?: string) => fillYearCard(text, { year, card })
  const universal = universalYearCard(year)
  const possible = possibleYearCards(year)
  // The worked example (birthday on 14 March) and the facts of the year, all computed.
  const facts = {
    year,
    steps: yearCardSteps(14, 3, year),
    card: names[yearCard(14, 3, year)],
    count: possible.size,
    cards: new Intl.ListFormat(locale, { type: 'conjunction' }).format([...possible.keys()].sort((a, b) => a - b).map((id) => names[id])),
    min: year + 2,
    max: year + 43,
  }
  const anyOf = new Intl.ListFormat(locale, { type: 'disjunction' })
  const url = href(locale, { key: 'yearCard' })
  /** "Jahreskarte 16: Der Turm"; The Fool is the 22 of the calculation and the 0 of the deck. */
  const cardHeading = (id: number) => fillYearCard(copy.cardHeading, { year, n: id === 0 ? '22 (0)' : id, card: names[id] })
  const faq = copy.faq.map((f) => ({ question: fillYearCard(f.q, facts), answer: fillYearCard(f.a, facts) }))

  return (
    <div className="overflow-x-clip">
      <Container>
        <Breadcrumbs
          items={[
            { name: CARD_LINK_LABELS[locale].home, href: href(locale, { key: 'home' }) },
            { name: fill(copy.h1), href: url },
          ]}
        />
        {/* The Hermit, The Wheel of Fortune, The World: a year turning full circle. */}
        <PageHeader title={fill(copy.h1)} intro={fill(copy.lead)} art={<CardFan ids={[9, 10, 21]} />} artOnMobile={false} className="min-h-0 pb-5 pt-3 sm:pb-10 sm:pt-8" />

        <ToolStage bodyClassName="px-4 py-5 sm:px-10 sm:py-10" aria-label={fill(copy.h1)} footer={<EntertainmentDisclaimer locale={locale} />}>
          <YearCardTool
            defaultYear={year}
            names={MAJOR_IDS.map((id) => names[id])}
            themes={copy.themes.slice(0, 22)}
            lexicon={MAJOR_IDS.map((id) => lexicon[id])}
            monthNames={monthNames(locale)}
            reflection={{ labels: reflection.labels, cards: reflection.cards }}
            copy={{ form: copy.form, result: copy.result, again: copy.again, readMore: copy.readMore }}
          />
        </ToolStage>

        <section aria-labelledby="year-card-how" className="grid gap-6 pb-10 pt-16 sm:pb-14 sm:pt-20 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-16">
          <SectionTitle id="year-card-how" title={copy.howTitle} className="mb-0 lg:sticky lg:top-28 lg:self-start" />
          <div>
            <div className="space-y-5 text-lg leading-relaxed text-ink-muted">
              {copy.how.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <p className="mt-7 flex gap-4 rounded-3xl bg-accent-soft/70 p-5 leading-relaxed text-ink ring-1 ring-accent/10 sm:p-6">
              <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-raised text-accent shadow-[var(--shadow-card)]">
                <Calculator className="size-5" />
              </span>
              <span className="pt-1.5">{fillYearCard(copy.example, facts)}</span>
            </p>
          </div>
        </section>

        {/* How we count (Rider-Waite-Smith numbering) and why other calculators can give another card. */}
        <section aria-labelledby="year-card-method" className="grid gap-6 py-10 sm:py-14 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-16">
          <SectionTitle id="year-card-method" title={reflection.method.title} className="mb-0 lg:sticky lg:top-28 lg:self-start" />
          <div>
            <div className="space-y-5 text-lg leading-relaxed text-ink-muted">
              {reflection.method.ours.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <h3 className={cn(h3Class, 'mb-5 mt-10 flex items-center gap-3')}>
              <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent">
                <Scale className="size-5" />
              </span>
              {reflection.method.differTitle}
            </h3>
            <ul className={cn(panelClass, 'divide-y divide-line px-5 sm:px-7')}>
              {reflection.method.differ.map((d) => (
                <li key={d.title} className="py-4 leading-relaxed sm:py-5">
                  <span className="block font-semibold text-ink">{d.title}</span>
                  <span className="mt-1 block text-ink-muted">{fillReflection(d.text, example)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 leading-relaxed text-ink">{reflection.method.note}</p>
          </div>
        </section>

        {/* The card of the year for everyone: the real card beside its text. */}
        <section aria-labelledby="year-card-universal" className="py-10 sm:py-14">
          <div
            className={cn(
              panelClass,
              'relative isolate grid items-center gap-8 overflow-hidden p-6 sm:p-10 md:grid-cols-[minmax(0,13rem)_minmax(0,1fr)] md:gap-12 lg:p-14',
            )}
          >
            <div aria-hidden className="lumen-aurora pointer-events-none absolute -left-32 -top-32 -z-10 h-96 w-[34rem] opacity-50 blur-3xl" />
            <div className="relative mx-auto w-40 sm:w-48 md:w-full">
              <span
                aria-hidden
                className="absolute -inset-10 -z-10 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.35),transparent)] blur-2xl"
              />
              <CardArt cardId={universal} sizes="(min-width: 768px) 208px, 192px" className="-rotate-3 shadow-[0_40px_80px_-30px_hsl(42_80%_30%/0.6)]" />
            </div>
            <div>
              <span aria-hidden className="mb-5 grid size-11 place-items-center rounded-2xl bg-accent-soft text-accent">
                <Globe2 className="size-5" />
              </span>
              <h2 id="year-card-universal" className={h2Class}>
                {fill(copy.universalTitle, names[universal])}
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-ink-muted">{fill(copy.universalText, names[universal])}</p>
            </div>
          </div>
        </section>

        <PageSection
          id="year-card-themes"
          title={copy.listTitle}
          intro={
            <>
              <p>{copy.listIntro}</p>
              <p className="mt-3">{fillYearCard(copy.listYear, facts)}</p>
            </>
          }
        >
          {/* An open card takes the full row, so its texts get a readable width; dense fills the gap it leaves. */}
          <ul className="grid grid-flow-row-dense gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {MAJOR_IDS.map((id) => (
              <li
                key={id}
                id={`${id}`}
                className={cn(
                  'group relative flex scroll-mt-28 gap-4 rounded-3xl bg-surface-raised p-3 pr-5 shadow-[var(--shadow-card)] ring-1 ring-line has-[details[open]]:col-span-full',
                  liftClass,
                  id === universal && 'bg-accent-soft/60 ring-2 ring-accent',
                  // 22 tiles: the last one sits centred under the three columns.
                  id === 21 && 'lg:not-has-[details[open]]:col-start-2',
                )}
              >
                <span aria-hidden className="w-14 shrink-0 transition duration-500 group-hover:-rotate-3">
                  <CardArt cardId={id} sizes="56px" className="rounded-lg shadow-[var(--shadow-card)]" />
                </span>
                <div className="min-w-0 flex-1 py-1">
                  <h3 className="mb-1 font-serif text-[1.15rem] font-[450] leading-tight text-ink">
                    {lexicon[id] ? (
                      <Link href={lexicon[id]!} className="text-ink no-underline after:absolute after:inset-0 after:rounded-3xl group-hover:text-accent">
                        {cardHeading(id)}
                      </Link>
                    ) : (
                      cardHeading(id)
                    )}
                  </h3>
                  <p className="text-sm leading-relaxed text-ink-muted">{copy.themes[id]}</p>
                  <p className={cn('mt-1.5 text-xs font-semibold leading-relaxed', possible.has(id) ? 'text-accent' : 'text-ink-muted')}>
                    {possible.has(id) ? fillYearCard(copy.sums, { year, sums: anyOf.format(possible.get(id)!.map(String)) }) : fill(copy.notInYear)}
                  </p>
                  {/* Above the tile's full-size link (z-10), so it opens without leaving the page. */}
                  <details className="group/depth relative z-10 mt-2.5">
                    <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-sm font-medium text-link marker:hidden hover:text-ink [&::-webkit-details-marker]:hidden">
                      {unfold.labels.summary}
                      <ChevronDown aria-hidden className="size-4 transition-transform group-open/depth:rotate-180" />
                    </summary>
                    <dl className="mt-1 grid gap-x-10 gap-y-4 pb-2 text-sm leading-relaxed md:grid-cols-2">
                      {cardTexts(id).map((item) => (
                        <div key={item.key}>
                          <dt className="font-semibold text-ink">{item.label}</dt>
                          <dd className="mt-0.5 text-ink-muted">{item.text}</dd>
                        </div>
                      ))}
                      <div>
                        <dt className="font-semibold text-ink">{reflection.labels.questions}</dt>
                        <dd className="mt-0.5 text-ink-muted">
                          <ul className="list-disc space-y-1 pl-4">
                            {reflection.cards[id].questions.map((q) => (
                              <li key={q}>{q}</li>
                            ))}
                          </ul>
                        </dd>
                      </div>
                    </dl>
                  </details>
                </div>
              </li>
            ))}
          </ul>
        </PageSection>

        <section aria-labelledby="year-card-work" className="grid gap-6 py-10 sm:py-14 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-16">
          <SectionTitle id="year-card-work" title={copy.workTitle} className="mb-0 lg:sticky lg:top-28 lg:self-start" />
          <div>
            <ul className={cn(panelClass, 'divide-y divide-line px-5 sm:px-7')}>
              {copy.work.map((w) => (
                <li key={w} className="flex gap-3.5 py-4 leading-relaxed text-ink sm:py-5">
                  <span aria-hidden className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-accent-soft text-accent">
                    <Check className="size-3.5" />
                  </span>
                  {w}
                </li>
              ))}
            </ul>
            <p className="mt-6">
              <Link href={href(locale, { key: 'dailyCard' })} className={buttonClass('secondary', 'md', 'group')}>
                {t('nav.dailyCard')}
                <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
              </Link>
            </p>
          </div>
        </section>

        <FaqBlock title={GROUP_PAGE_LABELS[locale].faq} items={faq} />
        <ContextLinks locale={locale} set="tools" exclude={['yearCard']} />
        <SpreadLinks locale={locale} tool="yearCard" />
        <ToolLinks locale={locale} exclude="yearCard" title={t('footer.platform')} />
        <ToolCta locale={locale} />
        <JsonLd data={[webApplication({ url, name: fill(copy.h1), description: fill(copy.description), locale }), faqPage(faq)]} />
      </Container>
    </div>
  )
}
