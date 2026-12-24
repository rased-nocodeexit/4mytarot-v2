/** Yes/no tarot (v1 pages/YesNoTarot.tsx): draw island, then method, the full 78-card table and FAQ in the HTML. */
import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Check, HelpCircle, RotateCcw, ThumbsUp, X, type LucideIcon } from 'lucide-react'
import { notFound } from 'next/navigation'
import { GROUP_PAGE_LABELS } from '@core/data/tarotGroupContent'
import { TAROT_YES_NO, YES_NO_LABELS, type YesNo } from '@core/data/tarotYesNo'
import { YES_NO_COPY } from '@core/data/yesNoContent'
import { YES_NO_REASONS } from '@core/data/yesNoReasons'
import { CARD_LINK_LABELS } from '@core/utils/cardLinks'
import { cardDirectory } from '@/features/reading/server'
import { EntertainmentDisclaimer, ToolLinks } from '@/features/reading/ToolContent'
import { FaqBlock, TONE, ToolStage, type Tone } from '@/features/reading/ui'
import { YesNoTool } from '@/features/reading/YesNoTool.client'
import { getTranslator } from '@/i18n/server'
import { isLocale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, faqPage, webApplication } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { CardFan, CtaPanel, PageHeader, PageSection, SectionTitle, h3Class, panelClass } from '@/ui/page'
import { ButtonLink, Container } from '@/ui/primitives'
import { ContextLinks } from '@/features/links/ContextLinks'
import { SpreadLinks } from '@/features/spreads/SpreadLinks'

/** First sentence of a reason (they are two: the card's theme, then what its answer asks of you). */
const firstSentence = (text: string) => text.split(/(?<=[.!?])\s+/)[0] ?? text

type Props = PageProps<'/[lang]/yes-no-tarot'>

const ANSWERS: YesNo[] = ['yes', 'maybe', 'no']
const ANSWER_STYLE: Record<YesNo, { tone: Tone; icon: LucideIcon; bar: string }> = {
  yes: { tone: 'success', icon: Check, bar: 'bg-[hsl(152_60%_38%)] dark:bg-[hsl(152_55%_60%)]' },
  maybe: { tone: 'warning', icon: HelpCircle, bar: 'bg-sun-500' },
  no: { tone: 'danger', icon: X, bar: 'bg-[hsl(4_70%_50%)] dark:bg-[hsl(4_90%_70%)]' },
}

async function resolveLocale(props: Props) {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await resolveLocale(props)
  const copy = YES_NO_COPY[locale]
  return pageMetadata({ locale, route: { key: 'yesNo' }, title: copy.title, description: copy.description })
}

export default async function YesNoPage(props: Props) {
  const locale = await resolveLocale(props)
  const [{ t }, { names, lexicon }] = await Promise.all([getTranslator(locale), cardDirectory(locale)])
  const copy = YES_NO_COPY[locale]
  const yn = YES_NO_LABELS[locale]
  const url = href(locale, { key: 'yesNo' })
  const faq = copy.faq.map((f) => ({ question: f.q, answer: f.a }))

  return (
    <div className="overflow-x-clip">
      <Container>
        <Breadcrumbs
          items={[
            { name: CARD_LINK_LABELS[locale].home, href: href(locale, { key: 'home' }) },
            { name: yn.heading, href: url },
          ]}
        />
        {/* The Sun (yes), Justice (the scales), The Tower (no). */}
        <PageHeader title={copy.h1} intro={copy.lead} art={<CardFan ids={[19, 11, 16]} />} artOnMobile={false} className="pb-8 sm:pb-12" />

        <ToolStage aria-label={yn.heading} footer={<EntertainmentDisclaimer locale={locale} />}>
          <YesNoTool
            locale={locale}
            names={names}
            lexicon={lexicon}
            reasons={YES_NO_REASONS[locale]}
            copy={{ questionPlaceholder: copy.questionPlaceholder, draw: copy.draw, again: copy.again, yourCard: copy.yourCard }}
          />
        </ToolStage>

        <section aria-labelledby="yes-no-how" className="grid gap-6 pb-10 pt-16 sm:pb-14 sm:pt-20 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-16">
          <SectionTitle id="yes-no-how" title={copy.howTitle} className="mb-0 lg:sticky lg:top-28 lg:self-start" />
          <div className="space-y-5 text-lg leading-relaxed text-ink-muted [&>p:first-child]:font-serif [&>p:first-child]:text-[1.35rem] [&>p:first-child]:leading-snug [&>p:first-child]:text-ink">
            {copy.how.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </section>

        <PageSection id="yes-no-table" title={copy.tableTitle} intro={copy.tableIntro} tone="tint">
          <div className="grid gap-3 md:grid-cols-2 md:gap-4">
            {ANSWERS.map((answer) => {
              const { tone, icon: Icon, bar } = ANSWER_STYLE[answer]
              return (
                <div
                  key={answer}
                  className={cn(
                    'relative overflow-hidden rounded-3xl bg-surface-raised p-5 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-6',
                    answer === 'yes' && 'md:col-span-2',
                  )}
                >
                  <span aria-hidden className={cn('absolute inset-x-0 top-0 h-1', bar)} />
                  <h3 className={cn(h3Class, 'mb-4 flex items-center gap-3 border-b border-line pb-4')}>
                    <span aria-hidden className={cn('grid size-10 place-items-center rounded-2xl', TONE[tone])}>
                      <Icon className="size-5" />
                    </span>
                    {yn[answer]}
                  </h3>
                  {/* Name plus the first sentence of why the card stands for this answer (@core/data/yesNoReasons). */}
                  <ul className={cn('grid gap-x-6 gap-y-3 text-sm', answer === 'yes' ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2')}>
                    {TAROT_YES_NO.map((value, id) => (value === answer ? id : -1))
                      .filter((id) => id >= 0)
                      .map((id) => (
                        <li key={id} className="leading-snug">
                          {lexicon[id] ? (
                            <Link
                              href={lexicon[id]!}
                              className="-mx-1.5 inline-flex min-h-8 items-center rounded-lg px-1.5 font-medium text-ink no-underline transition hover:bg-surface-sunken hover:text-accent"
                            >
                              {names[id]}
                            </Link>
                          ) : (
                            <span className="inline-flex min-h-8 items-center font-medium text-ink">{names[id]}</span>
                          )}
                          <p className="mt-0.5 text-[0.8125rem] leading-relaxed text-ink-muted">{firstSentence(YES_NO_REASONS[locale][id] ?? '')}</p>
                        </li>
                      ))}
                  </ul>
                </div>
              )
            })}
          </div>
        </PageSection>

        <div className="grid gap-4 py-10 sm:py-14 md:grid-cols-2">
          <section aria-labelledby="yes-no-reversed" className={cn(panelClass, 'p-6 sm:p-8')}>
            <span aria-hidden className="mb-5 grid size-11 place-items-center rounded-2xl bg-accent-soft text-accent">
              <RotateCcw className="size-5" />
            </span>
            <h2 id="yes-no-reversed" className={cn(h3Class, 'mb-3')}>
              {copy.reversedTitle}
            </h2>
            <p className="leading-relaxed text-ink-muted">{copy.reversedText}</p>
          </section>
          <section aria-labelledby="yes-no-good" className={cn(panelClass, 'p-6 sm:p-8')}>
            <span aria-hidden className={cn('mb-5 grid size-11 place-items-center rounded-2xl', TONE.success)}>
              <ThumbsUp className="size-5" />
            </span>
            <h2 id="yes-no-good" className={cn(h3Class, 'mb-3')}>
              {copy.goodTitle}
            </h2>
            <ul className="space-y-3">
              {copy.good.map((g) => (
                <li key={g} className="flex gap-3 leading-relaxed text-ink-muted">
                  <span aria-hidden className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-accent-soft text-accent">
                    <Check className="size-3" />
                  </span>
                  {g}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <FaqBlock title={GROUP_PAGE_LABELS[locale].faq} items={faq} />
        <ContextLinks locale={locale} set="tools" exclude={['yesNo']} />
        <SpreadLinks locale={locale} tool="yesNo" />
        <ToolLinks locale={locale} exclude="yesNo" title={t('footer.platform')} />

        <CtaPanel
          title={copy.limitsTitle}
          text={copy.limitsText}
          action={
            <ButtonLink href={href(locale, { key: 'reading' })} size="lg" className="group h-auto min-h-13 py-3 text-left leading-snug">
              {copy.deeperCta}
              <ArrowRight className="size-4 shrink-0 transition group-hover:translate-x-0.5" aria-hidden />
            </ButtonLink>
          }
        />
        <JsonLd data={[webApplication({ url, name: copy.h1, description: copy.description, locale }), faqPage(faq)]} />
      </Container>
    </div>
  )
}
