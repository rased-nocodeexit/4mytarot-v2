/**
 * One spread of the reading tool ("Keltisches Kreuz", "Liebeskreuz" …): what it is for, the
 * numbered layout diagram, every position with its meaning (the tool's own translations),
 * when to use it, fitting questions, a worked example (reflection prompts, no predictions),
 * free vs premium and a start button into the tool with this layout preselected.
 * Fully server-rendered. The [spread] param is the English slug (see internalPath()).
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, Check, Info } from 'lucide-react'
import { LAYOUTS, positionDescKey, positionLabelKey } from '@/features/reading/logic'
import { AccessBadge } from '@/features/spreads/AccessBadge'
import { SPREADS_COPY, quote } from '@/features/spreads/copy'
import { SPREAD_ORDER, spreadAccess, spreadFromParam, spreadParams, startHref } from '@/features/spreads/logic'
import { SpreadDiagram } from '@/features/spreads/SpreadDiagram'
import { getTranslator } from '@/i18n/server'
import type { Spread } from '@/routes/calendar'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, webPage } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { CtaPanel, PageHeader, PageSection, h3Class, overlineClass } from '@/ui/page'
import { ButtonLink, Container, LinkGrid } from '@/ui/primitives'

type Props = { params: Promise<{ lang: string; spread: string }> }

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
  return pageMetadata({ locale, route: { key: 'spread', spread }, title: s.metaTitle, description: s.metaDescription })
}

export default async function SpreadPage(props: Props) {
  const { locale, spread } = await resolveParams(props)
  const { t } = await getTranslator(locale)
  const copy = SPREADS_COPY[locale]
  const s = copy.spreads[spread]
  const layout = LAYOUTS[spread]
  const access = spreadAccess(spread)
  const name = t(`reading.layout.${spread}`)
  const url = href(locale, { key: 'spread', spread })
  const hubHref = href(locale, { key: 'tarotSpreads' })
  const pricesHref = href(locale, { key: 'prices' })
  const start = startHref(href(locale, { key: 'reading' }), spread)
  const positions = layout.positions.map((pos, i) => ({
    pos,
    label: t(positionLabelKey(pos)),
    desc: t(positionDescKey(pos)),
    prompt: s.example.steps[i] ?? '',
  }))
  const accessText = access === 'free' ? copy.access.freeText : access === 'premium' ? copy.access.premiumText : copy.access.subscriptionText
  const startButton = (
    <ButtonLink href={start} size="lg">
      {copy.page.start}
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
        eyebrow={copy.page.cards.replace('{count}', String(layout.cardCount))}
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
            <span>{copy.page.startNote}</span>
          </>
        }
        art={
          <figure>
            <SpreadDiagram id={spread} />
            <figcaption className="mt-3 text-sm leading-relaxed text-ink-muted">{copy.page.diagramNote}</figcaption>
          </figure>
        }
      />

      <PageSection id="positions" title={copy.page.positionsTitle} intro={copy.page.positionsIntro}>
        <ol className={cn('grid gap-3', positions.length > 3 && 'md:grid-cols-2')}>
          {positions.map((p, i) => (
            <li key={p.pos} className="glass flex gap-4 rounded-3xl p-5 sm:p-6">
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

      <PageSection id="example" title={copy.page.exampleTitle} intro={copy.page.exampleIntro}>
        <div className="glass rounded-3xl p-6 sm:p-9">
          <p className={cn(overlineClass, 'text-accent')}>{copy.page.exampleQuestion}</p>
          <p className="mt-2 font-serif text-[1.5rem] leading-snug text-ink sm:text-[1.8rem]">{quote(locale, s.example.question)}</p>
          <ol className="mt-7 grid gap-4">
            {positions.map((p, i) => (
              <li key={p.pos} className="grid gap-1 border-t border-line pt-4 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-6">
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

      <PageSection id="questions" title={copy.page.questionsTitle}>
        <ul className="grid gap-3 md:grid-cols-2">
          {s.questions.map((q) => (
            <li key={q} className="rounded-3xl bg-surface-sunken/60 p-5 font-serif text-[1.2rem] leading-snug text-ink ring-1 ring-inset ring-line sm:p-6">
              {q}
            </li>
          ))}
        </ul>
      </PageSection>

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
          items={SPREAD_ORDER.filter((id) => id !== spread).map((id) => ({
            href: href(locale, { key: 'spread', spread: id }),
            title: t(`reading.layout.${id}`),
            description: copy.spreads[id].bestFor,
          }))}
        />
      </PageSection>

      <CtaPanel title={copy.page.ctaTitle} text={copy.page.ctaText} action={startButton} cards={[2, 1, 10]} />

      <JsonLd data={webPage({ url, name: s.title, description: s.metaDescription, locale })} />
    </Container>
  )
}
