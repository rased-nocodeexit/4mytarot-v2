/**
 * Lexicon hub (v1 Lexikon): all 78 cards with search and category filter. The filter is
 * a small client island; its server render already holds every card link, so crawlers
 * see the full list. Below it the closing ink panel explains the lexicon and links the
 * card-group hubs and the yes/no tarot, each with its card.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowUpRight } from 'lucide-react'
import { CARD_COUNT } from '@core/data/tarotCardKeys'
import { TAROT_GROUP_NAMES } from '@core/data/tarotGroupContent'
import { TAROT_GROUPS } from '@core/data/tarotGroups'
import { YES_NO_LABELS } from '@core/data/tarotYesNo'
import { CARD_LINK_LABELS } from '@core/utils/cardLinks'
import { loadCards } from '@/features/cards/server'
import { DeckCredit } from '@/features/tarot-content/DeckCredit'
import { LexiconBrowser, type LexiconItem } from '@/features/tarot-content/LexiconBrowser.client'
import { GROUP_CARD } from '@/features/tarot-content/ui'
import { getTranslator } from '@/i18n/server'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { listLexicon } from '@/server/content'
import { JsonLd, itemList } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { CardArt, CardFan, CtaPanel, PageHeader } from '@/ui/page'
import { Container } from '@/ui/primitives'
import { ContextLinks } from '@/features/links/ContextLinks'

type Props = PageProps<'/[lang]/lexicon'>

async function resolveLocale(props: Props): Promise<Locale> {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await resolveLocale(props)
  const { t } = await getTranslator(locale)
  return pageMetadata({
    locale,
    route: { key: 'lexicon' },
    title: t('lexicon.meta.title'),
    description: t('lexicon.meta.description'),
    image: { url: '/og/lexikon.jpg', width: 1200, height: 630, alt: t('lexicon.title') },
  })
}

export default async function LexiconPage(props: Props) {
  const locale = await resolveLocale(props)
  const [{ t }, entries, cards] = await Promise.all([getTranslator(locale), listLexicon(locale), loadCards(locale)])
  const L = CARD_LINK_LABELS[locale]
  const url = href(locale, { key: 'lexicon' })
  const byCard = new Map(entries.map((e) => [e.cardId, e]))

  // All 78 cards, even those without a published entry yet (v1 shows them as "coming soon").
  const items: LexiconItem[] = Array.from({ length: CARD_COUNT }, (_, cardId) => {
    const entry = byCard.get(cardId)
    return {
      cardId,
      name: cards.name(cardId) || entry?.cardName || '',
      href: entry ? href(locale, { key: 'lexiconEntry', slug: entry.slug }) : null,
      text: entry?.coreMeaning ?? '',
      keywords: cards.card(cardId).keywords.slice(0, 3).join(' · '),
    }
  })

  return (
    // overflow-x-clip: the header aurora bleeds past the viewport edge without causing sideways scroll.
    <div className="overflow-x-clip">
      <Container>
        <Breadcrumbs
          items={[
            { name: L.home, href: href(locale, { key: 'home' }) },
            { name: t('lexicon.title'), href: url },
          ]}
        />

        <PageHeader
          eyebrow={
            <>
              {entries.length} / {CARD_COUNT} {t('lexicon.cardsAvailable')}
            </>
          }
          // Meanings-focused h1 (the gallery is the picture page): "Tarot Card Meanings: All 78 Cards".
          title={t('lexicon.h1')}
          intro={<p>{t('lexicon.subtitle')}</p>}
          art={<CardFan ids={[1, 2, 9]} />}
        />

        <LexiconBrowser
          locale={locale}
          items={items}
          labels={{
            search: t('lexicon.searchPlaceholder'),
            all: t('gallery.all'),
            categories: {
              major: t('gallery.major'),
              wands: t('gallery.wands'),
              cups: t('gallery.cups'),
              swords: t('gallery.swords'),
              pentacles: t('gallery.pentacles'),
            },
            noResults: t('lexicon.noResults'),
            comingSoon: t('lexicon.comingSoon'),
            filter: t('lexicon.title'),
          }}
        />
        <DeckCredit locale={locale} className="mt-8" />

        {/* About the lexicon + the card-group hubs (Major Arcana, suits, court cards) and the yes/no tarot. */}
        <ContextLinks locale={locale} set="tools" exclude={['ascendant', 'lifePath', 'moonYear']} />
        <CtaPanel
          className="mt-16 sm:mt-24"
          title={t('lexicon.infoTitle')}
          text={t('lexicon.infoText')}
          aside={
            <ul className="grid gap-2 sm:grid-cols-2">
              {TAROT_GROUPS.map((group) => (
                <li key={group}>
                  <Link href={href(locale, { key: 'tarotGroup', group })} className={DARK_ROW}>
                    <span aria-hidden className="w-8 shrink-0 transition duration-500 group-hover:-rotate-6">
                      <CardArt cardId={GROUP_CARD[group]} sizes="32px" className="rounded-lg shadow-none ring-white/20" />
                    </span>
                    <span className="flex-1">{TAROT_GROUP_NAMES[locale][group]}</span>
                    <ArrowUpRight className="size-4 shrink-0 text-uv-200 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                  </Link>
                </li>
              ))}
              <li>
                <Link href={href(locale, { key: 'yesNo' })} className={DARK_ROW}>
                  <span aria-hidden className="w-8 shrink-0 transition duration-500 group-hover:-rotate-6">
                    <CardArt cardId={11} sizes="32px" className="rounded-lg shadow-none ring-white/20" />
                  </span>
                  <span className="flex-1">{YES_NO_LABELS[locale].heading}</span>
                  <ArrowUpRight className="size-4 shrink-0 text-uv-200 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                </Link>
              </li>
            </ul>
          }
        />

        <JsonLd
          data={itemList({
            url,
            name: t('lexicon.title'),
            items: items.flatMap((i) => (i.href ? [{ name: i.name, href: i.href }] : [])),
          })}
        />
      </Container>
    </div>
  )
}

const DARK_ROW =
  'group flex min-h-13 items-center gap-3 rounded-2xl bg-white/[0.06] p-2 pr-3.5 text-sm font-semibold text-white no-underline ring-1 ring-white/10 transition duration-200 hover:bg-white/[0.11] hover:ring-white/30'
