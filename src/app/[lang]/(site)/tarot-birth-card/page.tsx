/**
 * Tarot birth card (/de/tarot-geburtskarte/): calculator island; the method with a worked
 * example, the table of every number with its personality and soul card, the 22 texts and
 * the FAQ are in the HTML. Calculation: src/core/utils/birthCard.ts.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Calculator, Check } from 'lucide-react'
import { notFound } from 'next/navigation'
import { BIRTH_CARD_COPY, fillBirthCard } from '@core/data/birthCardContent'
import { GROUP_PAGE_LABELS } from '@core/data/tarotGroupContent'
import { birthCardPair } from '@core/utils/birthCard'
import { CARD_LINK_LABELS } from '@core/utils/cardLinks'
import { BirthCardTool } from '@/features/reading/BirthCardTool.client'
import { cardDirectory, currentZurichYear } from '@/features/reading/server'
import { EntertainmentDisclaimer, ToolCta, ToolLinks } from '@/features/reading/ToolContent'
import { FaqBlock, ToolStage } from '@/features/reading/ui'
import { lifePathContent } from '@/features/numerology/content'
import { TABLE_HEAD, TABLE_WRAP } from '@/features/tarot-content/ui'
import { getTranslator } from '@/i18n/server'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, faqPage, webApplication } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { CardArt, CardFan, PageHeader, PageSection, SectionTitle, h3Class, panelClass } from '@/ui/page'
import { Container, buttonClass } from '@/ui/primitives'
import { ContextLinks } from '@/features/links/ContextLinks'
import { SpreadLinks } from '@/features/spreads/SpreadLinks'

type Props = PageProps<'/[lang]/tarot-birth-card'>

const MAJOR_IDS = Array.from({ length: 22 }, (_, id) => id)
/** Every number a date of birth can give (2-22; the 1 never comes up first), with its cards. */
const PAIRS = Array.from({ length: 21 }, (_, i) => birthCardPair(i + 2))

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
  const copy = BIRTH_CARD_COPY[locale]
  return pageMetadata({ locale, route: { key: 'birthCard' }, title: copy.title, description: copy.description })
}

export default async function BirthCardPage(props: Props) {
  const locale = await resolveLocale(props)
  const [{ t }, { names, lexicon }, maxYear] = await Promise.all([getTranslator(locale), cardDirectory(locale), currentZurichYear()])
  const copy = BIRTH_CARD_COPY[locale]
  const fill = (text: string) => fillBirthCard(text, names)
  const url = href(locale, { key: 'birthCard' })
  const yearCardUrl = href(locale, { key: 'yearCard' })
  const readingUrl = href(locale, { key: 'reading' })
  /** The life path number calculator: same date, the numerology view. */
  const lifePathUrl = href(locale, { key: 'lifePathNumber' })
  const texts = copy.cards.slice(0, 22).map(fill)
  const faq = copy.faq.map((f) => ({ question: fill(f.q), answer: fill(f.a) }))

  /** A card in the table: thumbnail and name, linked to its text further down the page. */
  const tableCard = (id: number) => (
    <a href={`#birth-card-${id}`} className="flex items-center gap-3 text-ink no-underline transition hover:text-accent">
      <span aria-hidden className="hidden w-7 shrink-0 sm:block">
        <CardArt cardId={id} sizes="28px" className="rounded-lg shadow-none" />
      </span>
      {names[id]}
    </a>
  )

  return (
    <div className="overflow-x-clip">
      <Container>
        <Breadcrumbs
          items={[
            { name: CARD_LINK_LABELS[locale].home, href: href(locale, { key: 'home' }) },
            { name: copy.h1, href: url },
          ]}
        />
        {/* The High Priestess, The Star, The Sun: the inner card, the guiding card, the visible one. */}
        <PageHeader title={copy.h1} intro={copy.lead} art={<CardFan ids={[2, 17, 19]} />} artOnMobile={false} className="pb-8 sm:pb-12" />

        <ToolStage aria-label={copy.h1} footer={<EntertainmentDisclaimer locale={locale} />}>
          <BirthCardTool
            maxYear={maxYear}
            names={MAJOR_IDS.map((id) => names[id])}
            texts={texts}
            lexicon={MAJOR_IDS.map((id) => lexicon[id])}
            monthNames={monthNames(locale)}
            links={{ yearCard: yearCardUrl, reading: readingUrl }}
            copy={{ form: copy.form, result: copy.result }}
          />
        </ToolStage>

        <section aria-labelledby="birth-card-how" className="grid gap-6 pb-10 pt-16 sm:pb-14 sm:pt-20 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-16">
          <SectionTitle id="birth-card-how" title={copy.howTitle} className="mb-0 lg:sticky lg:top-28 lg:self-start" />
          <div>
            <ol className="space-y-5 text-lg leading-relaxed text-ink-muted">
              {copy.how.map((p, i) => (
                <li key={i} className="flex gap-4">
                  <span aria-hidden className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-accent-soft font-serif text-base text-accent ring-1 ring-accent/10">
                    {i + 1}
                  </span>
                  <span>{fill(p)}</span>
                </li>
              ))}
            </ol>
            <p className="mt-7 flex gap-4 rounded-3xl bg-accent-soft/70 p-5 leading-relaxed text-ink ring-1 ring-accent/10 sm:p-6">
              <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-raised text-accent shadow-[var(--shadow-card)]">
                <Calculator className="size-5" />
              </span>
              <span className="pt-1.5">{fill(copy.example)}</span>
            </p>
          </div>
        </section>

        <PageSection id="birth-card-terms" title={copy.termsTitle}>
          <dl className="grid gap-3 sm:grid-cols-2 sm:gap-4">
            {copy.terms.map((term) => (
              <div key={term.term} className={cn(panelClass, 'p-6 sm:p-8')}>
                <dt className={cn(h3Class, 'mb-3')}>{term.term}</dt>
                <dd className="leading-relaxed text-ink-muted">{fill(term.text)}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6">
            <Link href={yearCardUrl} className={buttonClass('secondary', 'md', 'group')}>
              {copy.result.yearCard}
              <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </p>
        </PageSection>

        <PageSection id="birth-card-table" title={copy.tableTitle} intro={copy.tableIntro} tone="tint">
          <div className={TABLE_WRAP}>
            <table className="w-full table-fixed text-sm sm:table-auto">
              <thead>
                <tr className={TABLE_HEAD}>
                  <th scope="col" className="w-[5.5rem] px-3 py-3 font-bold sm:w-auto sm:px-5">
                    {copy.tableHead.number}
                  </th>
                  <th scope="col" className="hyphens-auto px-2.5 py-3 font-bold [overflow-wrap:break-word] max-sm:text-[0.65rem] max-sm:tracking-normal sm:px-5">
                    {copy.tableHead.personality}
                  </th>
                  <th scope="col" className="hyphens-auto px-2.5 py-3 font-bold [overflow-wrap:break-word] max-sm:text-[0.65rem] max-sm:tracking-normal sm:px-5">
                    {copy.tableHead.soul}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {PAIRS.map((pair) => (
                  <tr key={pair.number} className="transition hover:bg-accent-soft/40">
                    <th scope="row" className="whitespace-nowrap px-3 py-2.5 text-left font-serif text-base font-normal tabular-nums text-ink sm:px-5 sm:text-lg">
                      {pair.path.join(' → ')}
                    </th>
                    <td className="hyphens-auto px-2.5 py-2.5 font-semibold max-sm:text-[0.8rem] [overflow-wrap:break-word] sm:px-5">{tableCard(pair.personality)}</td>
                    <td className="hyphens-auto px-2.5 py-2.5 font-semibold max-sm:text-[0.8rem] [overflow-wrap:break-word] sm:px-5">
                      <span className="flex flex-col gap-1.5">
                        {pair.middle !== null ? tableCard(pair.middle) : null}
                        {tableCard(pair.soul)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-5 max-w-3xl text-sm leading-relaxed text-ink-muted">{fill(copy.tableNote)}</p>
        </PageSection>

        <PageSection id="birth-card-list" title={copy.listTitle} intro={copy.listIntro}>
          <ul className="grid gap-3 lg:grid-cols-2 lg:gap-4">
            {MAJOR_IDS.map((id) => (
              <li
                key={id}
                id={`birth-card-${id}`}
                className="flex scroll-mt-28 gap-4 rounded-3xl bg-surface-raised p-4 shadow-[var(--shadow-card)] ring-1 ring-line sm:gap-5 sm:p-6"
              >
                <span aria-hidden className="w-16 shrink-0 sm:w-20">
                  <CardArt cardId={id} sizes="80px" className="rounded-lg shadow-[var(--shadow-card)]" />
                </span>
                <div className="min-w-0">
                  <h3 className="mb-2 flex flex-wrap items-baseline gap-x-2.5 font-serif text-[1.3rem] font-[450] leading-tight text-ink sm:text-[1.45rem]">
                    <span className="text-base tabular-nums text-accent">{id === 0 ? '22 / 0' : id}</span>
                    {lexicon[id] ? (
                      <Link href={lexicon[id]!} className="text-ink no-underline decoration-accent/40 underline-offset-4 transition hover:text-accent hover:underline">
                        {names[id]}
                      </Link>
                    ) : (
                      names[id]
                    )}
                  </h3>
                  <p className="text-[0.95rem] leading-relaxed text-ink-muted">{texts[id]}</p>
                </div>
              </li>
            ))}
          </ul>
        </PageSection>

        <section aria-labelledby="birth-card-use" className="grid gap-6 py-10 sm:py-14 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-16">
          <SectionTitle id="birth-card-use" title={copy.useTitle} className="mb-0 lg:sticky lg:top-28 lg:self-start" />
          <div>
            <ul className={cn(panelClass, 'divide-y divide-line px-5 sm:px-7')}>
              {copy.use.map((u) => (
                <li key={u} className="flex gap-3.5 py-4 leading-relaxed text-ink sm:py-5">
                  <span aria-hidden className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-accent-soft text-accent">
                    <Check className="size-3.5" />
                  </span>
                  {u}
                </li>
              ))}
            </ul>
            <p className="mt-6 flex flex-wrap gap-3">
              <Link href={readingUrl} className={buttonClass('primary', 'md', 'group')}>
                {copy.result.reading}
                <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
              </Link>
              <Link href={yearCardUrl} className={buttonClass('secondary', 'md', 'group')}>
                {copy.result.yearCard}
                <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
              </Link>
              <Link href={lifePathUrl} className={buttonClass('secondary', 'md', 'group')}>
                {lifePathContent(locale).copy.linkLabel}
                <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
              </Link>
            </p>
          </div>
        </section>

        <FaqBlock title={GROUP_PAGE_LABELS[locale].faq} items={faq} />
        <ContextLinks locale={locale} set="tools" exclude={['birthCard']} />
        <SpreadLinks locale={locale} tool="birthCard" />
        <ToolLinks locale={locale} exclude="birthCard" title={t('footer.platform')} />
        <ToolCta locale={locale} />
        <JsonLd data={[webApplication({ url, name: copy.h1, description: copy.description, locale }), faqPage(faq)]} />
      </Container>
    </div>
  )
}
