/**
 * One spread ("Keltisches Kreuz", "Liebeskreuz", "Neujahrslegung" …): what it is for, the
 * numbered layout diagram, every position with its meaning, when to use it, fitting questions,
 * a worked example (reflection prompts, no predictions), free vs premium and a start button.
 * Tool spreads take names and positions from the reading tool's translations and start the
 * tool with this layout preselected. The New Year spread (12 + 1 cards, no tool layout) brings
 * its own positions, is drawn on the page and adds how to lay it, its limits and related pages.
 * Fully server-rendered apart from that draw. The [spread] param is the English slug (see
 * internalPath()).
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, CalendarDays, Check, Info, Snowflake, type LucideIcon } from 'lucide-react'
import { LAYOUTS, positionDescKey, positionLabelKey } from '@/features/reading/logic'
import { AGE_GATE_KEYS } from '@/features/reading/messages'
import { cardDirectory, currentYearCardYear } from '@/features/reading/server'
import { EntertainmentDisclaimer } from '@/features/reading/ToolContent'
import { ToolStage } from '@/features/reading/ui'
import { AccessBadge } from '@/features/spreads/AccessBadge'
import { SPREAD_CATEGORIES } from '@/features/spreads/catalog'
import { SPREADS_COPY, isSpreadLive, quote, spreadName, type PageSpreadText, type SpreadsCopy } from '@/features/spreads/copy'
import { SPREAD_ORDER, isToolSpread, spreadAccess, spreadCardCount, spreadFromParam, spreadParams, startHref } from '@/features/spreads/logic'
import { NewYearDraw } from '@/features/spreads/NewYearDraw.client'
import { NEW_YEAR_EXAMPLE_CARDS } from '@/features/spreads/newYearCopy'
import { spreadPageMetadata } from '@/features/spreads/seo'
import { SpreadDiagram } from '@/features/spreads/SpreadDiagram'
import { I18nProvider } from '@/i18n/client'
import { getTranslator, pickMessages } from '@/i18n/server'
import type { Spread } from '@/routes/calendar'
import { isLocale, type Locale } from '@/routes/locales'
import { href, hrefOrNull, type Route } from '@/routes/registry'
import { JsonLd, faqPage, webPage } from '@/seo/jsonld'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { CtaPanel, PageHeader, PageSection, h3Class, liftClass, overlineClass, panelClass } from '@/ui/page'
import { ButtonLink, Container, Faq, LinkGrid } from '@/ui/primitives'

type Props = { params: Promise<{ lang: string; spread: string }> }

/** Anchor of the New Year spread's on-page draw. */
const DRAW_ID = 'legen'

export function generateStaticParams() {
  return spreadParams()
}

async function resolveParams(props: Props): Promise<{ locale: Locale; spread: Spread }> {
  const { lang, spread } = await props.params
  const id = isLocale(lang) ? spreadFromParam(spread) : null
  if (!isLocale(lang) || !id) notFound()
  return { locale: lang, spread: id }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, spread } = await resolveParams(props)
  const s = SPREADS_COPY[locale].spreads[spread]
  // The New Year spread's title names the coming year ("… 2027 …", from October on).
  const title = isToolSpread(spread) ? s.metaTitle : s.metaTitle.replace('{year}', String(await currentYearCardYear()))
  // A draft (copy not yet written in this language) answers noindex, follow; hreflang lists the live languages only.
  return spreadPageMetadata(locale, spread, title)
}

export default async function SpreadPage(props: Props) {
  const { locale, spread } = await resolveParams(props)
  const { t } = await getTranslator(locale)
  const copy = SPREADS_COPY[locale]
  const s = copy.spreads[spread]
  const page = isToolSpread(spread) ? null : copy.spreads[spread]
  const access = spreadAccess(spread)
  const name = spreadName(locale, t, spread)
  const url = href(locale, { key: 'spread', spread })
  const hubHref = href(locale, { key: 'tarotSpreads' })
  const pricesHref = href(locale, { key: 'prices' })
  const readingHref = href(locale, { key: 'reading' })
  const positions = isToolSpread(spread)
    ? LAYOUTS[spread].positions.map((pos, i) => ({
        key: pos,
        label: t(positionLabelKey(pos, spread)),
        desc: t(positionDescKey(pos, spread)),
        prompt: s.example.steps[i] ?? '',
      }))
    : copy.spreads[spread].positions.map((p, i) => ({ key: String(i), label: p.label, desc: p.desc, prompt: s.example.steps[i] ?? '' }))
  const cardsLabel = page ? page.cardsLabel : copy.page.cards.replace('{count}', String(spreadCardCount(spread)))
  // Other spreads live in this language: those sharing a category first (most shared first), then the rest.
  const shared = (id: Spread) => SPREAD_CATEGORIES[id].filter((c) => SPREAD_CATEGORIES[spread].includes(c)).length
  const others = SPREAD_ORDER.filter((id) => id !== spread && isSpreadLive(locale, id))
    .map((id, i) => ({ id, i, score: shared(id) }))
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, 8)
    .map(({ id }) => id)
  const accessText = access === 'free' ? copy.access.freeText : access === 'premium' ? copy.access.premiumText : copy.access.subscriptionText
  const startButton = (
    <ButtonLink href={isToolSpread(spread) ? startHref(readingHref, spread) : `#${DRAW_ID}`} size="lg">
      {page ? page.start : copy.page.start}
      <ArrowRight className="size-4" aria-hidden />
    </ButtonLink>
  )
  const pricesButton =
    access === 'free' ? null : (
      <ButtonLink href={pricesHref} variant="secondary" size="lg">
        {copy.access.prices}
      </ButtonLink>
    )

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(locale, { key: 'home' }) },
          { name: copy.navSpreads, href: hubHref },
          { name, href: url },
        ]}
      />

      <PageHeader
        eyebrow={cardsLabel}
        title={s.title}
        intro={<p>{s.purpose}</p>}
        actions={
          <>
            {startButton}
            {pricesButton}
          </>
        }
        meta={
          <>
            <AccessBadge access={access} labels={copy.access} />
            <span>{page ? page.startNote : copy.page.startNote}</span>
          </>
        }
        art={
          <figure>
            <SpreadDiagram id={spread} />
            <figcaption className="mt-3 text-sm leading-relaxed text-ink-muted">{copy.page.diagramNote}</figcaption>
          </figure>
        }
      />

      {page ? <NewYearDrawSection locale={locale} page={page} /> : null}

      <PageSection id="positions" title={copy.page.positionsTitle} intro={page ? page.positionsIntro : copy.page.positionsIntro}>
        <ol className={cn('grid gap-3', positions.length > 3 && 'md:grid-cols-2')}>
          {positions.map((p, i) => (
            <li key={p.key} className="glass flex gap-4 rounded-3xl p-5 sm:p-6">
              <span
                aria-hidden
                className="grid size-11 shrink-0 place-items-center rounded-full bg-accent-soft font-serif text-xl text-accent ring-1 ring-accent/30"
              >
                {i + 1}
              </span>
              <div className="min-w-0">
                <h3 className={h3Class}>
                  <span className="sr-only">{i + 1}. </span>
                  {p.label}
                </h3>
                <p className="mt-1.5 leading-relaxed text-ink-muted">{p.desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </PageSection>

      {s.background ? (
        <PageSection id="background" title={s.background.title} tone="tint">
          <div className="grid max-w-4xl gap-5 text-lg leading-relaxed text-ink-muted">
            {s.background.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </PageSection>
      ) : null}

      {page ? (
        <PageSection id="how" title={page.howTitle} tone="tint">
          <ol className="grid max-w-4xl gap-4">
            {page.howSteps.map((step, i) => (
              <li key={step} className="flex gap-4 text-lg leading-relaxed text-ink">
                <span aria-hidden className="mt-0.5 font-serif text-2xl leading-none text-accent">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </PageSection>
      ) : null}

      {s.whenToUse.length ? (
        <PageSection id="when" title={copy.page.whenTitle}>
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
            <ul className="glass grid gap-3 rounded-3xl p-6 sm:p-8">
              {s.whenToUse.map((item) => (
                <li key={item} className="flex gap-3 leading-relaxed text-ink">
                  <Check className="mt-1 size-4 shrink-0 text-accent" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
            <div className="rounded-3xl bg-surface-sunken/60 p-6 ring-1 ring-inset ring-line sm:p-8">
              <h3 className={cn(h3Class, 'flex items-center gap-2')}>
                <Info className="size-5 shrink-0 text-accent" aria-hidden />
                {copy.page.notForTitle}
              </h3>
              <p className="mt-3 leading-relaxed text-ink-muted">{s.notFor}</p>
            </div>
          </div>
        </PageSection>
      ) : null}

      {page ? (
        <NewYearExample locale={locale} copy={copy} page={page} positions={positions} />
      ) : s.example.steps.length ? (
        <PageSection id="example" title={copy.page.exampleTitle} intro={copy.page.exampleIntro}>
          <div className="glass rounded-3xl p-6 sm:p-9">
            <p className={cn(overlineClass, 'text-accent')}>{copy.page.exampleQuestion}</p>
            <p className="mt-2 font-serif text-[1.5rem] leading-snug text-ink sm:text-[1.8rem]">{quote(locale, s.example.question)}</p>
            <ol className="mt-7 grid gap-4">
              {positions.map((p, i) => (
                <li key={p.key} className="grid gap-1 border-t border-line pt-4 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-6">
                  <p className="font-semibold text-ink">
                    <span className="mr-2 font-serif text-accent">{i + 1}</span>
                    {p.label}
                  </p>
                  <p className="leading-relaxed text-ink-muted">{p.prompt}</p>
                </li>
              ))}
            </ol>
            <p className="mt-7 rounded-2xl bg-surface-sunken/70 p-4 text-sm leading-relaxed text-ink-muted ring-1 ring-line">{copy.page.exampleNote}</p>
          </div>
        </PageSection>
      ) : null}

      {s.tips ? (
        <PageSection id="tips" title={s.tips.title} tone="tint">
          <ul className="grid max-w-4xl gap-3">
            {s.tips.items.map((item) => (
              <li key={item} className="flex gap-3 text-lg leading-relaxed text-ink">
                <Check className="mt-1.5 size-4 shrink-0 text-accent" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </PageSection>
      ) : null}

      {s.questions.length ? (
        <PageSection id="questions" title={copy.page.questionsTitle}>
          <ul className="grid gap-3 md:grid-cols-2">
            {s.questions.map((q) => (
              <li key={q} className="rounded-3xl bg-surface-sunken/60 p-5 font-serif text-[1.2rem] leading-snug text-ink ring-1 ring-inset ring-line sm:p-6">
                {q}
              </li>
            ))}
          </ul>
        </PageSection>
      ) : null}

      {s.faq?.length ? (
        <PageSection id="faq" title={copy.page.faqTitle}>
          <Faq items={s.faq} />
        </PageSection>
      ) : null}

      {page ? (
        <>
          <PageSection id="limits" title={page.limitsTitle} tone="tint">
            <ul className="grid max-w-4xl gap-3">
              {page.limits.map((item) => (
                <li key={item} className="flex gap-3 text-lg leading-relaxed text-ink">
                  <Info className="mt-1.5 size-4 shrink-0 text-accent" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </PageSection>
          <NewYearRelated locale={locale} page={page} />
        </>
      ) : (
        <PageSection id="access" title={copy.page.accessTitle} tone="tint">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <AccessBadge access={access} labels={copy.access} />
              <p className="mt-4 text-lg leading-relaxed text-ink">{accessText}</p>
              {pricesButton ? (
                <Link href={pricesHref} className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-accent underline-offset-4 hover:underline">
                  {copy.access.prices}
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              ) : null}
            </div>
            <div className="shrink-0">{startButton}</div>
          </div>
        </PageSection>
      )}

      <PageSection
        id="more"
        title={copy.page.otherTitle}
        action={
          <ButtonLink href={hubHref} variant="secondary">
            {copy.page.allSpreads}
          </ButtonLink>
        }
      >
        <LinkGrid
          className="lg:grid-cols-2"
          items={others.map((id) => ({
            href: href(locale, { key: 'spread', spread: id }),
            title: spreadName(locale, t, id),
            description: copy.spreads[id].bestFor,
          }))}
        />
      </PageSection>

      {page ? (
        <CtaPanel
          title={page.cta.title}
          text={page.cta.text}
          cards={[17, 10, 21]}
          action={
            <ButtonLink href={readingHref} size="lg">
              {page.cta.button}
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          }
        />
      ) : (
        <CtaPanel title={copy.page.ctaTitle} text={copy.page.ctaText} action={startButton} cards={[2, 1, 10]} />
      )}

      <JsonLd data={[webPage({ url, name: s.title, description: s.metaDescription, locale }), ...(s.faq?.length ? [faqPage(s.faq)] : [])]} />
    </Container>
  )
}

/** The New Year spread's draw (client island; the age check needs its texts). */
async function NewYearDrawSection({ locale, page }: { locale: Locale; page: PageSpreadText }) {
  const [{ names, lexicon }, year, messages] = await Promise.all([cardDirectory(locale), currentYearCardYear(), pickMessages(locale, AGE_GATE_KEYS)])
  return (
    <PageSection id={DRAW_ID} title={page.draw.title} intro={page.draw.intro}>
      <ToolStage aria-label={page.draw.title} footer={<EntertainmentDisclaimer locale={locale} />} bodyClassName="px-3 sm:px-8">
        <I18nProvider locale={locale} messages={messages}>
          <NewYearDraw year={year} months={page.positions.slice(0, 12).map((p) => p.label)} names={names} lexicon={lexicon} copy={page.draw} />
        </I18nProvider>
      </ToolStage>
    </PageSection>
  )
}

/** The worked example with real (made-up) cards, each linked to its lexicon entry. */
async function NewYearExample({
  locale,
  copy,
  page,
  positions,
}: {
  locale: Locale
  copy: SpreadsCopy
  page: PageSpreadText
  positions: { key: string; label: string; prompt: string }[]
}) {
  const { names, lexicon } = await cardDirectory(locale)
  return (
    <PageSection id="example" title={copy.page.exampleTitle} intro={page.exampleIntro}>
      <div className="glass rounded-3xl p-6 sm:p-9">
        <p className={cn(overlineClass, 'text-accent')}>{copy.page.exampleQuestion}</p>
        <p className="mt-2 font-serif text-[1.5rem] leading-snug text-ink sm:text-[1.8rem]">{quote(locale, page.example.question)}</p>
        <ol className="mt-7 grid gap-4">
          {positions.map((p, i) => {
            const card = NEW_YEAR_EXAMPLE_CARDS[i]
            const path = lexicon[card]
            return (
              <li key={p.key} className="grid gap-1 border-t border-line pt-4 sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-6">
                <p className="font-semibold text-ink">
                  <span className="mr-2 font-serif text-accent">{i + 1}</span>
                  {p.label}
                  <span className="mt-0.5 block font-serif text-[1.1rem] font-normal">
                    {path ? (
                      <Link href={path} className="text-ink underline decoration-accent/40 underline-offset-2 hover:text-accent">
                        {names[card]}
                      </Link>
                    ) : (
                      names[card]
                    )}
                  </span>
                </p>
                <p className="leading-relaxed text-ink-muted">{p.prompt}</p>
              </li>
            )
          })}
        </ol>
        <p className="mt-7 rounded-2xl bg-surface-sunken/70 p-4 text-sm leading-relaxed text-ink-muted ring-1 ring-line">{copy.page.exampleNote}</p>
      </div>
    </PageSection>
  )
}

/** Year card everywhere; Rauhnächte only where that page exists (German). */
function NewYearRelated({ locale, page }: { locale: Locale; page: PageSpreadText }) {
  const items: { route: Route; title: string; text: string; icon: LucideIcon }[] = [
    { route: { key: 'yearCard' }, ...page.related.yearCard, icon: CalendarDays },
    ...(page.related.rauhnaechte ? [{ route: { key: 'rauhnaechte' } as Route, ...page.related.rauhnaechte, icon: Snowflake }] : []),
  ]
  const links = items.flatMap((item) => {
    const url = hrefOrNull(locale, item.route)
    return url ? [{ ...item, url }] : []
  })
  if (!links.length) return null
  return (
    <PageSection id="related" title={page.related.title}>
      <ul className="grid gap-3 sm:grid-cols-2">
        {links.map(({ url, title, text, icon: Icon }) => (
          <li key={url} className="flex">
            <Link href={url} className={cn(panelClass, liftClass, 'group flex w-full flex-col p-6 no-underline')}>
              <span aria-hidden className="mb-4 grid size-10 place-items-center rounded-2xl bg-accent-soft text-accent">
                <Icon className="size-5" />
              </span>
              <span className="font-serif text-[1.25rem] leading-tight text-ink transition group-hover:text-accent">{title}</span>
              <span className="mt-2 text-sm leading-relaxed text-ink-muted">{text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </PageSection>
  )
}
