/**
 * Love tarot (/de/liebestarot/): a free one- or three-card love draw (island, reusing the
 * deck's love meanings), then the method, the sections for singles, couples and "what does
 * he / she feel", the most important love cards, related tools and the FAQ in the HTML.
 * Everything is framed as reflection; nothing on this page predicts.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Heart, HelpCircle, LayoutGrid, Scale, ToggleRight, User, Users, type LucideIcon } from 'lucide-react'
import { notFound } from 'next/navigation'
import { LOVE_CARD_IDS, LOVE_TAROT_COPY, fillCardNames } from '@core/data/loveTarotContent'
import { GROUP_PAGE_LABELS } from '@core/data/tarotGroupContent'
import { CARD_LINK_LABELS } from '@core/utils/cardLinks'
import { articleLink, getCardLinkIndex } from '@/features/cards/server'
import { DECK_SIZE } from '@/features/reading/logic'
import { LoveTarotTool } from '@/features/reading/LoveTarotTool.client'
import { AGE_GATE_KEYS } from '@/features/reading/messages'
import { cardDirectory } from '@/features/reading/server'
import { EntertainmentDisclaimer, ToolLinks } from '@/features/reading/ToolContent'
import { FaqBlock, ToolStage } from '@/features/reading/ui'
import { SpreadLinks } from '@/features/spreads/SpreadLinks'
import { I18nProvider } from '@/i18n/client'
import { getTranslator, pickMessages } from '@/i18n/server'
import { isLocale } from '@/routes/locales'
import { href, type Route } from '@/routes/registry'
import { JsonLd, faqPage, webApplication } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { CardArt, CardFan, CtaPanel, PageHeader, PageSection, SectionTitle, h3Class, liftClass, panelClass } from '@/ui/page'
import { ButtonLink, Container } from '@/ui/primitives'

type Props = PageProps<'/[lang]/love-tarot'>

/** Singles, couples, "what does he / she feel": the order of `copy.situations`. */
const SITUATION_ICONS: LucideIcon[] = [User, Users, HelpCircle]

const MORE: { key: 'yesNo' | 'loveCross' | 'zodiac' | 'compatibility'; route: Route; icon: LucideIcon }[] = [
  { key: 'yesNo', route: { key: 'yesNo' }, icon: ToggleRight },
  { key: 'loveCross', route: { key: 'spread', spread: 'loveCross' }, icon: LayoutGrid },
  { key: 'zodiac', route: { key: 'zodiacComparison' }, icon: Scale },
  { key: 'compatibility', route: { key: 'combinedCompatibility' }, icon: Heart },
]

async function resolveLocale(props: Props) {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await resolveLocale(props)
  const copy = LOVE_TAROT_COPY[locale]
  return pageMetadata({ locale, route: { key: 'loveTarot' }, title: copy.title, description: copy.description })
}

export default async function LoveTarotPage(props: Props) {
  const locale = await resolveLocale(props)
  const [{ t }, { names, lexicon }, index, messages] = await Promise.all([
    getTranslator(locale),
    cardDirectory(locale),
    getCardLinkIndex(locale),
    pickMessages(locale, AGE_GATE_KEYS),
  ])
  const copy = LOVE_TAROT_COPY[locale]
  const L = CARD_LINK_LABELS[locale]
  const fill = (text: string) => fillCardNames(text, names)
  const url = href(locale, { key: 'loveTarot' })
  const readingUrl = href(locale, { key: 'reading' })
  const faq = copy.faq.map((f) => ({ question: fill(f.q), answer: fill(f.a) }))

  /**
   * Where a card's name leads: its love article where that article is indexable (German, see
   * cardArticleIndexShared.ts), otherwise its lexicon entry.
   */
  const cardLinks = Array.from({ length: DECK_SIZE }, (_, id) => {
    const article = articleLink(index, id, 'love')
    if (article?.indexable) return { href: article.href, article: true }
    return lexicon[id] ? { href: lexicon[id]!, article: false } : null
  })

  return (
    <div className="overflow-x-clip">
      <Container>
        <Breadcrumbs
          items={[
            { name: L.home, href: href(locale, { key: 'home' }) },
            { name: copy.h1, href: url },
          ]}
        />
        {/* Two of Cups, The Lovers, The Star: meeting, choosing, trusting. */}
        <PageHeader title={copy.h1} intro={copy.lead} art={<CardFan ids={[37, 6, 17]} />} artOnMobile={false} className="pb-8 sm:pb-12" />

        <ToolStage aria-label={copy.h1} footer={<EntertainmentDisclaimer locale={locale} />}>
          <I18nProvider locale={locale} messages={messages}>
            <LoveTarotTool locale={locale} links={cardLinks} readingHref={readingUrl} copy={{ ...copy.tool, error: t('common.error') }} />
          </I18nProvider>
        </ToolStage>

        <section aria-labelledby="love-tarot-how" className="grid gap-6 pb-10 pt-16 sm:pb-14 sm:pt-20 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-16">
          <SectionTitle id="love-tarot-how" title={copy.howTitle} className="mb-0 lg:sticky lg:top-28 lg:self-start" />
          <div className="space-y-5 text-lg leading-relaxed text-ink-muted [&>p:first-child]:font-serif [&>p:first-child]:text-[1.35rem] [&>p:first-child]:leading-snug [&>p:first-child]:text-ink">
            {copy.how.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </section>

        <PageSection id="love-tarot-situations" title={copy.situationsTitle}>
          <div className="grid gap-4 lg:grid-cols-3">
            {copy.situations.map((s, i) => {
              const Icon = SITUATION_ICONS[i] ?? Heart
              return (
                <section key={s.title} aria-labelledby={`love-tarot-situation-${i}`} className={cn(panelClass, 'flex flex-col p-6 sm:p-8')}>
                  <span aria-hidden className="mb-5 grid size-11 place-items-center rounded-2xl bg-accent-soft text-accent">
                    <Icon className="size-5" />
                  </span>
                  <h3 id={`love-tarot-situation-${i}`} className={cn(h3Class, 'mb-3')}>
                    {s.title}
                  </h3>
                  <div className="space-y-3 leading-relaxed text-ink-muted">
                    {s.text.map((p, n) => (
                      <p key={n}>{fill(p)}</p>
                    ))}
                  </div>
                  <div className="mt-6 border-t border-line pt-5">
                    <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-ink-muted">{copy.questionsLabel}</h4>
                    <ul className="mt-3 space-y-2.5">
                      {s.questions.map((q) => (
                        <li key={q} className="flex gap-3 font-serif text-[1.05rem] leading-snug text-ink">
                          <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                          {q}
                        </li>
                      ))}
                    </ul>
                  </div>
                </section>
              )
            })}
          </div>
        </PageSection>

        <PageSection id="love-tarot-cards" title={copy.cardsTitle} intro={copy.cardsIntro} tone="tint">
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {LOVE_CARD_IDS.map((id, i) => {
              const link = cardLinks[id]
              return (
                <li key={id} className={cn('group relative flex gap-4 rounded-3xl bg-surface-raised p-3 pr-5 shadow-[var(--shadow-card)] ring-1 ring-line', liftClass)}>
                  <span aria-hidden className="w-14 shrink-0 transition duration-500 group-hover:-rotate-3">
                    <CardArt cardId={id} sizes="56px" className="rounded-lg shadow-[var(--shadow-card)]" />
                  </span>
                  <span className="min-w-0 py-1">
                    <h3 className="mb-1 font-serif text-[1.15rem] font-[450] leading-tight text-ink">
                      {link ? (
                        <Link href={link.href} className="text-ink no-underline after:absolute after:inset-0 after:rounded-3xl group-hover:text-accent">
                          {link.article ? L.inContext(names[id], 'love') : names[id]}
                        </Link>
                      ) : (
                        names[id]
                      )}
                    </h3>
                    <p className="text-sm leading-relaxed text-ink-muted">{copy.cardNotes[i]}</p>
                  </span>
                </li>
              )
            })}
          </ul>
          <p className="mt-6">
            <Link href={href(locale, { key: 'guideCards' })} className="group inline-flex min-h-11 items-center gap-2 font-semibold text-link no-underline transition hover:text-accent">
              {L.allCardArticles}
              <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </p>
        </PageSection>

        <PageSection id="love-tarot-more" title={copy.moreTitle}>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {MORE.map(({ key, route, icon: Icon }) => (
              <li key={key} className="flex">
                <Link href={href(locale, route)} className={cn(panelClass, liftClass, 'group flex w-full flex-col p-6 no-underline')}>
                  <span aria-hidden className="mb-4 grid size-10 place-items-center rounded-2xl bg-accent-soft text-accent">
                    <Icon className="size-5" />
                  </span>
                  <span className="font-serif text-[1.25rem] leading-tight text-ink transition group-hover:text-accent">{copy.more[key].title}</span>
                  <span className="mt-2 text-sm leading-relaxed text-ink-muted">{copy.more[key].text}</span>
                </Link>
              </li>
            ))}
          </ul>
        </PageSection>

        <FaqBlock title={GROUP_PAGE_LABELS[locale].faq} items={faq} />
        <SpreadLinks locale={locale} tool="loveTarot" />
        <ToolLinks locale={locale} exclude="loveTarot" title={t('footer.platform')} />

        <CtaPanel
          title={copy.limitsTitle}
          text={copy.limitsText}
          cards={[37, 6, 17]}
          action={
            <ButtonLink href={readingUrl} size="lg" className="group h-auto min-h-13 py-3 text-left leading-snug">
              {copy.cta}
              <ArrowRight className="size-4 shrink-0 transition group-hover:translate-x-0.5" aria-hidden />
            </ButtonLink>
          }
        />
        <JsonLd data={[webApplication({ url, name: copy.h1, description: copy.description, locale }), faqPage(faq)]} />
      </Container>
    </div>
  )
}
