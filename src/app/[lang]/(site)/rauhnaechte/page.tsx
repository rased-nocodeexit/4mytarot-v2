/**
 * Rauhnächte (v1 pages/Rauhnaechte.tsx), German only: a custom of the Alpine and
 * German-speaking regions. The season label follows the Zurich date (recomputed hourly);
 * the twelve nights with their questions are in the HTML, the drawn cards in the browser.
 * Around them: when the nights begin under the three common counts, the long-form background,
 * the ritual of the 13 wishes with a printable sheet, Switzerland, FAQ and the New Year spread.
 */
import type { Metadata } from 'next'
import { ArrowRight, Check, Flame, Info, Moon } from 'lucide-react'
import { notFound } from 'next/navigation'
import { seasonLabel } from '@core/utils/rauhnaechte'
import { RAUHNAECHTE_COPY } from '@/features/reading/content'
import { AGE_GATE_KEYS } from '@/features/reading/messages'
import { PrintSheetButton } from '@/features/reading/PrintSheetButton.client'
import { RAUHNAECHTE_GUIDE, nightCounts } from '@/features/reading/rauhnaechteGuide'
import { RauhnaechteTool } from '@/features/reading/RauhnaechteTool.client'
import { cardDirectory, currentRauhnachtSeason } from '@/features/reading/server'
import { EntertainmentDisclaimer, ToolCta, ToolExplainer, ToolLinks } from '@/features/reading/ToolContent'
import { FaqBlock, ToolStage } from '@/features/reading/ui'
import { SpreadLinks } from '@/features/spreads/SpreadLinks'
import { I18nProvider } from '@/i18n/client'
import { getTranslator, pickMessages } from '@/i18n/server'
import { href } from '@/routes/registry'
import { JsonLd, faqPage, webApplication } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { CardFan, PageHeader, PageSection, h3Class, panelClass } from '@/ui/page'
import { ButtonLink, Container } from '@/ui/primitives'

type Props = PageProps<'/[lang]/rauhnaechte'>

/** Print rules: with this class on <html> (set by the print button) only the wish sheet prints. */
const PRINT_CLASS = 'print-wish-sheet'
const SHEET_ID = 'wunschzettel-vorlage'
const PRINT_CSS = `@media print {
  html.${PRINT_CLASS} body *:not(:has(#${SHEET_ID})):not(#${SHEET_ID}):not(#${SHEET_ID} *) { display: none !important; }
  html.${PRINT_CLASS}, html.${PRINT_CLASS} body { background: #fff !important; }
  html.${PRINT_CLASS} body * { background: transparent !important; box-shadow: none !important; }
  html.${PRINT_CLASS} #${SHEET_ID} { margin: 0 !important; padding: 0 !important; border: 0 !important; }
  html.${PRINT_CLASS} #${SHEET_ID}, html.${PRINT_CLASS} #${SHEET_ID} * { color: #000 !important; border-color: #777 !important; }
  @page { margin: 12mm; }
}`

async function resolveLocale(props: Props) {
  const { lang } = await props.params
  if (lang !== 'de') notFound()
  return 'de' as const
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await resolveLocale(props)
  const label = seasonLabel(await currentRauhnachtSeason())
  return pageMetadata({
    locale,
    route: { key: 'rauhnaechte' },
    title: RAUHNAECHTE_COPY.title(label),
    description: RAUHNAECHTE_COPY.description(label),
  })
}

export default async function RauhnaechtePage(props: Props) {
  const locale = await resolveLocale(props)
  const [{ t }, { names, lexicon }, season, messages] = await Promise.all([
    getTranslator(locale),
    cardDirectory(locale),
    currentRauhnachtSeason(),
    pickMessages(locale, AGE_GATE_KEYS),
  ])
  const label = seasonLabel(season)
  const url = href(locale, { key: 'rauhnaechte' })
  const newYearHref = href(locale, { key: 'spread', spread: 'newYear' })
  const { start, wishes, switzerland, newYear } = RAUHNAECHTE_GUIDE
  const counts = nightCounts(season)
  const faq = RAUHNAECHTE_GUIDE.faq.map((f) => ({ question: f.question, answer: f.answer }))

  return (
    <div className="overflow-x-clip">
      <Container>
        <Breadcrumbs
          items={[
            { name: RAUHNAECHTE_COPY.home, href: href(locale, { key: 'home' }) },
            { name: RAUHNAECHTE_COPY.h1(label), href: url },
          ]}
        />
        {/* The Star, The Moon, Temperance: the long nights between the years. */}
        <PageHeader
          title={RAUHNAECHTE_COPY.pageTitle(label)}
          intro={RAUHNAECHTE_COPY.lead}
          art={<CardFan ids={[10, 18, 14]} />}
          artOnMobile={false}
          className="pb-8 sm:pb-12"
        />
        <ToolStage aria-label={RAUHNAECHTE_COPY.h1(label)} footer={<EntertainmentDisclaimer locale={locale} />} bodyClassName="px-3 sm:px-8">
          <I18nProvider locale={locale} messages={messages}>
            <RauhnaechteTool season={season} names={names} lexicon={lexicon} />
          </I18nProvider>
        </ToolStage>

        <PageSection id="beginn" title={start.title} intro={start.lead}>
          <ul className="grid gap-3 md:grid-cols-3">
            {counts.map((c, i) => (
              <li key={c.label} className={cn('flex flex-col rounded-3xl p-5 ring-1 sm:p-6', i === 0 ? 'bg-accent-soft/50 ring-accent/25' : 'glass ring-line')}>
                <h3 className={cn(h3Class, 'text-[1.25rem] sm:text-[1.35rem]')}>{c.label}</h3>
                <dl className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
                  <dt className="text-ink-muted">{start.from}</dt>
                  <dd className="font-semibold text-ink">{c.first}</dd>
                  <dt className="text-ink-muted">{start.firstEvening}</dt>
                  <dd className="text-ink">{c.firstEvening}</dd>
                  <dt className="text-ink-muted">{start.to}</dt>
                  <dd className="font-semibold text-ink">{c.last}</dd>
                  <dt className="text-ink-muted">{start.nights}</dt>
                  <dd className="tabular-nums text-ink">{c.nights}</dd>
                </dl>
                <p className="mt-4 border-t border-line pt-4 text-sm leading-relaxed text-ink-muted">{c.note}</p>
              </li>
            ))}
          </ul>
          <div className="mt-8 grid max-w-4xl gap-5 text-lg leading-relaxed text-ink-muted">
            {start.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </PageSection>

        <ToolExplainer locale={locale} page="rauhnaechte" />

        <PageSection id="dreizehn-wuensche" title={wishes.title} intro={wishes.lead}>
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
            <div className="grid content-start gap-4">
              <section aria-labelledby="wishes-need" className="glass rounded-3xl p-6 sm:p-8">
                <h3 id="wishes-need" className={h3Class}>
                  {wishes.needTitle}
                </h3>
                <ul className="mt-4 grid gap-2.5">
                  {wishes.need.map((item) => (
                    <li key={item} className="flex gap-3 leading-relaxed text-ink">
                      <Check className="mt-1 size-4 shrink-0 text-accent" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
              <section aria-labelledby="wishes-trouble" className="rounded-3xl bg-surface-sunken/60 p-6 ring-1 ring-inset ring-line sm:p-8">
                <h3 id="wishes-trouble" className={h3Class}>
                  {wishes.troubleTitle}
                </h3>
                <ul className="mt-4 grid gap-3">
                  {wishes.trouble.map((item) => (
                    <li key={item} className="flex gap-3 leading-relaxed text-ink-muted">
                      <Flame className="mt-1 size-4 shrink-0 text-accent" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
            </div>
            <section aria-labelledby="wishes-steps" className="glass rounded-3xl p-6 sm:p-9">
              <h3 id="wishes-steps" className={h3Class}>
                {wishes.stepsTitle}
              </h3>
              <ol className="mt-5 grid gap-5">
                {wishes.steps.map((step, i) => (
                  <li key={step} className="flex gap-4 leading-relaxed text-ink">
                    <span
                      aria-hidden
                      className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-soft font-serif text-lg text-accent ring-1 ring-accent/30"
                    >
                      {i + 1}
                    </span>
                    <span className="pt-1">{step}</span>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <section aria-labelledby="wishes-honest" className="mt-4 flex gap-4 rounded-3xl bg-surface-sunken/60 p-6 ring-1 ring-inset ring-line sm:p-8">
            <Info className="mt-1 size-5 shrink-0 text-accent" aria-hidden />
            <div>
              <h3 id="wishes-honest" className={h3Class}>
                {wishes.honestTitle}
              </h3>
              <p className="mt-3 max-w-3xl leading-relaxed text-ink-muted">{wishes.honest}</p>
            </div>
          </section>

          <section aria-labelledby="wishes-print" className="mt-10">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <h3 id="wishes-print" className={h3Class}>
                  {wishes.printTitle}
                </h3>
                <p className="mt-2 leading-relaxed text-ink-muted">{wishes.printIntro}</p>
              </div>
              <div className="shrink-0">
                <PrintSheetButton label={wishes.printButton} printClass={PRINT_CLASS} />
              </div>
            </div>
            <div id={SHEET_ID} className="mt-6 rounded-3xl bg-surface-raised p-5 ring-1 ring-line sm:p-8">
              <p className="font-serif text-[1.5rem] leading-tight text-ink sm:text-[1.8rem]">{wishes.sheetTitle(season + 1)}</p>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{wishes.sheetNote}</p>
              <ol className="mt-5 grid gap-x-8 sm:grid-cols-2">
                {Array.from({ length: 13 }, (_, i) => (
                  <li key={i} className="flex min-h-14 break-inside-avoid items-end gap-3 border-b border-dashed border-ink/25 pb-1.5">
                    <span className="font-serif text-lg text-accent">{i + 1}.</span>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        </PageSection>

        <PageSection id="schweiz" title={switzerland.title} tone="tint">
          <div className="grid max-w-4xl gap-5 text-lg leading-relaxed text-ink-muted">
            {switzerland.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </PageSection>

        <FaqBlock title={RAUHNAECHTE_GUIDE.faqTitle} items={faq} />

        <section aria-labelledby="neujahrslegung" className={cn(panelClass, 'mb-6 flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-9')}>
          <div className="flex gap-4">
            <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent">
              <Moon className="size-5" />
            </span>
            <div>
              <h2 id="neujahrslegung" className="font-serif text-[1.5rem] leading-tight text-ink sm:text-[1.75rem]">
                {newYear.title}
              </h2>
              <p className="mt-2 max-w-xl leading-relaxed text-ink-muted">{newYear.text}</p>
            </div>
          </div>
          <ButtonLink href={newYearHref} variant="secondary" className="shrink-0">
            {newYear.link}
            <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        </section>

        <SpreadLinks locale={locale} tool="rauhnaechte" />
        <ToolLinks locale={locale} title={t('footer.platform')} />
        <ToolCta locale={locale} />
        <JsonLd
          data={[
            webApplication({ url, name: RAUHNAECHTE_COPY.h1(label), description: RAUHNAECHTE_COPY.description(label), locale }),
            faqPage(faq),
          ]}
        />
        <style>{PRINT_CSS}</style>
      </Container>
    </div>
  )
}
