/**
 * Life path number calculator in all six languages (/de/lebenszahl-berechnen/,
 * /en/life-path-number-calculator/ …; keyword research 2026-12, idea 8): calculator island; the
 * method, the twelve number texts with anchors, the difference to the market's other number
 * names (Schicksalszahl, Destiny Number …), the limits of numerology, the tarot links and the
 * FAQ in the HTML. Calculation: src/core/utils/lifePath.ts; copy: src/features/numerology/.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Calculator, ChevronDown, HelpCircle, Info, Scale } from 'lucide-react'
import { notFound } from 'next/navigation'
import { LIFE_PATH_NUMBERS, MASTER_NUMBERS, isMasterNumber, rootNumber, type LifePathNumber } from '@core/utils/lifePath'
import { fillLifePath, lifePathAnchor, lifePathContent, lifePathHeading, lifePathText, type LifePathContent } from '@/features/numerology/content'
import { PersonalYearTool } from '@/features/numerology/PersonalYearTool.client'
import { PERSONAL_YEAR, fillPersonalYear, personalYearCalc, personalYearLookup } from '@/features/numerology/personalYear'
import { LifePathTool, type LifePathSummary } from '@/features/numerology/LifePathTool.client'
import { currentYearCardYear, currentZurichYear } from '@/features/reading/server'
import { EntertainmentDisclaimer, ToolCta, ToolLinks } from '@/features/reading/ToolContent'
import { FaqBlock, ToolStage, keywordChip } from '@/features/reading/ui'
import { getTranslator } from '@/i18n/server'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, faqPage, webApplication } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { CardFan, PageHeader, PageSection, SectionTitle, h3Class, panelClass } from '@/ui/page'
import { buttonClass, Container } from '@/ui/primitives'
import { ContextLinks } from '@/features/links/ContextLinks'

type Props = PageProps<'/[lang]/life-path-number-calculator'>

const PARTS = ['strengths', 'shadows', 'love', 'work'] as const
const BASE_NUMBERS = LIFE_PATH_NUMBERS.filter((n) => !isMasterNumber(n))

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
  const { copy } = lifePathContent(locale)
  return pageMetadata({ locale, route: { key: 'lifePathNumber' }, title: copy.title, description: copy.description })
}

/** One number's section: the big number, its heading (anchor target) and the six parts. */
function NumberSection({ content, number }: { content: LifePathContent; number: LifePathNumber }) {
  const { copy } = content
  const text = lifePathText(content, number)
  const master = isMasterNumber(number)
  const root = rootNumber(number)
  const headingId = `${lifePathAnchor(content, number)}-title`
  return (
    <article
      id={lifePathAnchor(content, number)}
      aria-labelledby={headingId}
      className="grid scroll-mt-28 gap-5 rounded-3xl bg-surface-raised p-5 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-8 md:grid-cols-[7rem_minmax(0,1fr)] md:gap-8"
    >
      <div className="flex items-center gap-4 md:flex-col md:items-start">
        <span
          aria-hidden
          className="grid size-16 shrink-0 place-items-center rounded-full bg-accent-soft font-serif text-[2rem] leading-none tabular-nums text-accent ring-1 ring-accent/20 sm:size-20 sm:text-[2.5rem]"
        >
          {number}
        </span>
        {master ? (
          <a href={`#${lifePathAnchor(content, root)}`} className="text-sm font-semibold text-link underline decoration-accent/40 underline-offset-2 hover:decoration-accent">
            {fillLifePath(copy.labels.root, { root })}
          </a>
        ) : null}
      </div>
      <div className="min-w-0">
        <h3 id={headingId} className={h3Class}>
          {lifePathHeading(content, number)}
        </h3>
        <p className="mt-2 font-serif text-lg text-accent">
          {text.name}
          {master ? <span className="text-ink-muted"> · {fillLifePath(copy.labels.master, { root })}</span> : null}
        </p>
        <ul className="mt-3 flex flex-wrap gap-2" aria-label={fillLifePath(content.keywordsLabel, { n: number })}>
          {text.keywords.map((k) => (
            <li key={k} className={keywordChip}>
              {k}
            </li>
          ))}
        </ul>
        <dl className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <dt className="sr-only">{copy.labels.essence}</dt>
            <dd className="text-lg leading-relaxed text-ink">{text.essence}</dd>
          </div>
          {PARTS.map((part) => (
            <div key={part}>
              <dt className="text-xs font-bold uppercase tracking-[0.14em] text-ink-muted">{copy.labels[part]}</dt>
              <dd className="mt-1.5 leading-relaxed text-ink-muted">{text[part]}</dd>
            </div>
          ))}
          <div className="relative rounded-2xl bg-accent-soft/60 p-4 pl-12 ring-1 ring-accent/10 sm:col-span-2 sm:p-5 sm:pl-14">
            <HelpCircle aria-hidden className="absolute left-4 top-4 size-5 text-accent sm:left-5 sm:top-5" />
            <dt className="text-xs font-bold uppercase tracking-[0.14em] text-ink-muted">{copy.labels.question}</dt>
            <dd className="mt-1 font-serif text-lg leading-snug text-ink">{text.question}</dd>
          </div>
        </dl>
      </div>
    </article>
  )
}

export default async function LifePathNumberPage(props: Props) {
  const locale = await resolveLocale(props)
  const content = lifePathContent(locale)
  const { copy, ids } = content
  const [{ t }, maxYear, year] = await Promise.all([getTranslator(locale), currentZurichYear(), currentYearCardYear()])
  const personal = PERSONAL_YEAR[locale]
  const url = href(locale, { key: 'lifePathNumber' })
  const birthCardUrl = href(locale, { key: 'birthCard' })
  const yearCardUrl = href(locale, { key: 'yearCard' })
  const summaries: Record<number, LifePathSummary> = Object.fromEntries(content.texts.map((x) => [x.number, { name: x.name, keywords: x.keywords }]))
  const faq = copy.faq.map((f) => ({ question: f.question, answer: f.answer }))

  return (
    <div className="overflow-x-clip">
      <Container>
        <Breadcrumbs
          items={[
            { name: copy.home, href: href(locale, { key: 'home' }) },
            { name: copy.h1, href: url },
          ]}
        />
        {/* The Magician (1), The Wheel of Fortune (10 → 1), The Hermit (9): from the first number to the last. */}
        <PageHeader title={copy.h1} intro={copy.lead} art={<CardFan ids={[1, 10, 9]} />} artOnMobile={false} className="pb-8 sm:pb-12" />

        <ToolStage aria-label={copy.h1} footer={<EntertainmentDisclaimer locale={locale} />}>
          <LifePathTool
            maxYear={maxYear}
            monthNames={monthNames(locale)}
            summaries={summaries}
            birthCardHref={birthCardUrl}
            copy={{ form: copy.form, result: copy.result, numberName: content.numberName, colon: content.colon, anchor: content.anchor }}
          />
        </ToolStage>

        <section aria-labelledby={ids.how} className="grid gap-6 pb-10 pt-16 sm:pb-14 sm:pt-20 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-16">
          <SectionTitle id={ids.how} title={copy.howTitle} className="mb-0 lg:sticky lg:top-28 lg:self-start" />
          <div>
            <ol className="space-y-5 text-lg leading-relaxed text-ink-muted">
              {copy.how.map((p, i) => (
                <li key={p} className="flex gap-4">
                  <span aria-hidden className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-accent-soft font-serif text-base text-accent ring-1 ring-accent/10">
                    {i + 1}
                  </span>
                  <span>{p}</span>
                </li>
              ))}
            </ol>
            <p className="mt-7 flex gap-4 rounded-3xl bg-accent-soft/70 p-5 leading-relaxed text-ink ring-1 ring-accent/10 sm:p-6">
              <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-raised text-accent shadow-[var(--shadow-card)]">
                <Calculator className="size-5" />
              </span>
              <span className="min-w-0 pt-1.5">{copy.example}</span>
            </p>
            <div className="mt-5 flex gap-4 rounded-3xl bg-surface-sunken/60 p-5 ring-1 ring-inset ring-line sm:p-6">
              <Info aria-hidden className="mt-1 size-5 shrink-0 text-accent" />
              <div>
                <h3 className="font-serif text-[1.2rem] leading-tight text-ink">{copy.methodTitle}</h3>
                <p className="mt-2 leading-relaxed text-ink-muted">{copy.method}</p>
              </div>
            </div>
          </div>
        </section>

        <PageSection id={ids.overview} title={copy.overviewTitle} tone="tint">
          <ul className="grid gap-2.5 min-[480px]:grid-cols-2 sm:gap-3 lg:grid-cols-3 xl:grid-cols-4">
            {content.texts.map((x) => (
              <li key={x.number}>
                <a
                  href={`#${lifePathAnchor(content, x.number)}`}
                  className="group flex h-full items-center gap-3 rounded-2xl bg-surface-raised p-3 no-underline shadow-[var(--shadow-card)] ring-1 ring-line transition hover:ring-accent/40 sm:p-4"
                >
                  <span
                    aria-hidden
                    className={cn(
                      'grid size-10 shrink-0 place-items-center rounded-full font-serif text-lg tabular-nums ring-1 sm:size-11',
                      'bg-accent-soft text-accent',
                      isMasterNumber(x.number) ? 'ring-2 ring-accent' : 'ring-accent/20',
                    )}
                  >
                    {x.number}
                  </span>
                  <span className="min-w-0 hyphens-auto text-sm leading-snug text-ink transition group-hover:text-accent sm:text-[0.95rem]">
                    <span className="sr-only">{fillLifePath(content.numberName, { n: x.number })}
                      {content.colon}
                    </span>
                    {x.name}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </PageSection>

        <PageSection id={ids.numbers} title={copy.numbersTitle} intro={copy.numbersIntro}>
          <div className="grid gap-4 sm:gap-5">
            {BASE_NUMBERS.map((n) => (
              <NumberSection key={n} content={content} number={n} />
            ))}
          </div>
        </PageSection>

        <PageSection id={ids.masters} title={copy.mastersTitle} intro={copy.mastersIntro}>
          <div className="grid gap-4 sm:gap-5">
            {MASTER_NUMBERS.map((n) => (
              <NumberSection key={n} content={content} number={n} />
            ))}
          </div>
        </PageSection>

        {/* The number that changes every year: same year as the year card (next year's from December). */}
        <PageSection
          id="personal-year"
          title={fillPersonalYear(personal.title, { year })}
          intro={
            <>
              <p>{fillPersonalYear(personal.intro, { year })}</p>
              <p className="mt-3 text-ink">{fillPersonalYear(personal.example, { year, ...personalYearCalc(14, 3, year) })}</p>
            </>
          }
        >
          <PersonalYearTool
            year={year}
            monthNames={monthNames(locale)}
            copy={{
              day: copy.form.day,
              month: copy.form.month,
              submit: personal.submit,
              yours: fillPersonalYear(personal.yours, { year }),
              headings: personal.numbers.map((_, i) => fillPersonalYear(personal.heading, { n: i + 1 })),
              texts: personal.numbers,
            }}
          />
          <ul className="grid items-start gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3">
            {personal.numbers.map((text, i) => (
              <li key={text} className="rounded-3xl bg-surface-raised shadow-[var(--shadow-card)] ring-1 ring-line">
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-center gap-3 rounded-3xl px-5 py-3.5 [&::-webkit-details-marker]:hidden">
                    <span className="min-w-0 flex-1">
                      <h3 className="font-serif text-[1.2rem] leading-tight text-ink">{fillPersonalYear(personal.heading, { n: i + 1 })}</h3>
                      <span className="mt-1 block text-sm leading-snug text-ink-muted">
                        {fillPersonalYear(personal.lookup, { year, n: personalYearLookup(i + 1, year) })}
                      </span>
                    </span>
                    <ChevronDown aria-hidden className="size-4 shrink-0 text-accent transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="px-5 pb-5 text-[0.95rem] leading-relaxed text-ink">{text}</p>
                </details>
              </li>
            ))}
          </ul>
        </PageSection>

        <section aria-labelledby={ids.difference} className="grid gap-6 py-10 sm:py-14 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-16">
          <SectionTitle id={ids.difference} title={copy.difference.title} className="mb-0 lg:sticky lg:top-28 lg:self-start" />
          <div className="space-y-5 text-lg leading-relaxed text-ink-muted">
            {copy.difference.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </section>

        <PageSection id={ids.limits} title={copy.limits.title} tone="tint">
          <div className="flex max-w-4xl gap-4">
            <Scale aria-hidden className="mt-1.5 hidden size-6 shrink-0 text-accent sm:block" />
            <div className="space-y-5 text-lg leading-relaxed text-ink-muted">
              {copy.limits.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
        </PageSection>

        <section aria-labelledby={ids.tarot} className={cn(panelClass, 'my-10 p-6 sm:my-14 sm:p-9')}>
          <h2 id={ids.tarot} className="font-serif text-[1.6rem] leading-tight text-ink sm:text-[2rem]">
            {copy.tarot.title}
          </h2>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-ink-muted">{copy.tarot.text}</p>
          <p className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link href={birthCardUrl} className={buttonClass('primary', 'md', 'group')}>
              {copy.tarot.birthCard}
              <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
            </Link>
            <Link href={yearCardUrl} className={buttonClass('secondary', 'md', 'group')}>
              {copy.tarot.yearCard}
              <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </p>
        </section>

        <FaqBlock title={copy.faqTitle} items={faq} />
        <ContextLinks locale={locale} set="tools" exclude={['lifePath']} />
        <ToolLinks locale={locale} title={t('footer.platform')} />
        <ToolCta locale={locale} />
        <JsonLd data={[webApplication({ url, name: copy.h1, description: copy.description, locale }), faqPage(faq)]} />
      </Container>
    </div>
  )
}
