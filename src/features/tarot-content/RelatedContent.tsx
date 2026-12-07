import Link from 'next/link'
import { ArrowRight, BookOpen, Layers, Moon, Sparkles } from 'lucide-react'
import { getCardLinkIndex, loadCards } from '@/features/cards/server'
import { getTranslator } from '@/i18n/server'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { listGuides, type GuideView } from '@/server/content'
import { cn } from '@/ui/cn'
import { h3Class, tintClass } from '@/ui/page'
import { ArtTile, META_LABEL } from './ui'

/**
 * "Discover more" below a guide article (v1 RelatedContentSection type="article"): up to
 * four related cards, related guide articles and the moon-sign link, all from the guide's
 * database record. (The gallery's card variant lives in CardDialogs.client.tsx.)
 */
export async function RelatedContent({ locale, guide }: { locale: Locale; guide: Pick<GuideView, 'relatedSlugs' | 'relatedCardIds' | 'showMoonLink'> }) {
  const relatedCardIds = guide.relatedCardIds.slice(0, 4)
  if (!guide.relatedSlugs.length && !relatedCardIds.length) return null

  const [{ t }, guides, index, cards] = await Promise.all([getTranslator(locale), listGuides(), getCardLinkIndex(locale), loadCards(locale)])
  const articles = guide.relatedSlugs.flatMap((slug) => {
    const related = guides.find((g) => g.slug === slug)
    return related ? [{ slug, title: t(related.titleKey) }] : []
  })
  const gallery = href(locale, { key: 'gallery' })

  return (
    <section aria-labelledby="related-title" className="py-10 sm:py-14">
      <div className={cn(tintClass, 'relative isolate overflow-hidden p-6 sm:p-8 lg:p-10')}>
        <div aria-hidden className="lumen-aurora pointer-events-none absolute -right-40 -top-40 -z-10 size-[30rem] opacity-40 blur-3xl" />
        <h2 id="related-title" className={cn(h3Class, 'flex items-center gap-3.5 text-[1.6rem] sm:text-[2rem]')}>
          <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-2xl bg-surface-raised text-accent ring-1 ring-line">
            <Sparkles className="size-5" />
          </span>
          {t('content.related.title')}
        </h2>

        <div
          className={cn(
            'mt-8 grid gap-8',
            relatedCardIds.length && (articles.length || guide.showMoonLink) && 'lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-10',
          )}
        >
          {relatedCardIds.length ? (
            <div>
              <p className={cn(META_LABEL, 'flex items-center gap-2')}>
                <Layers className="size-4 text-accent" aria-hidden />
                {t('content.related.cards')}
              </p>
              <ul className="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                {relatedCardIds.map((id) => {
                  const name = cards.name(id)
                  return (
                    <li key={id}>
                      <ArtTile
                        href={index.lexicon.get(id)?.href ?? gallery}
                        cardId={id}
                        alt={name}
                        title={<span aria-hidden>{name}</span>}
                        className="aspect-[2/3]"
                        compact
                        sizes="(min-width: 1024px) 110px, 30vw"
                      />
                    </li>
                  )
                })}
                <li>
                  <Link
                    href={gallery}
                    aria-label={t('content.related.viewGallery')}
                    className="group grid aspect-[2/3] place-items-center rounded-2xl border border-dashed border-ink/20 bg-surface-raised/60 text-ink-muted transition hover:border-accent/60 hover:bg-surface-raised hover:text-accent dark:border-white/20"
                  >
                    <span className="grid size-11 place-items-center rounded-full bg-surface-sunken ring-1 ring-line transition group-hover:bg-accent group-hover:text-accent-ink group-hover:ring-accent">
                      <ArrowRight className="size-5" aria-hidden />
                    </span>
                  </Link>
                </li>
              </ul>
            </div>
          ) : null}

          <div className="min-w-0 space-y-4">
            {articles.length ? (
              <div>
                <p className={cn(META_LABEL, 'flex items-center gap-2')}>
                  <BookOpen className="size-4 text-accent" aria-hidden />
                  {t('content.related.articles')}
                </p>
                <ul className="mt-4 divide-y divide-line overflow-hidden rounded-3xl bg-surface-raised shadow-[var(--shadow-card)] ring-1 ring-line">
                  {articles.map((a) => (
                    <li key={a.slug}>
                      <Link
                        href={href(locale, { key: 'guideArticle', slug: a.slug })}
                        className="group flex min-h-13 items-center gap-3 px-5 py-3.5 font-serif text-[1.05rem] text-ink no-underline transition hover:bg-accent-soft/60 hover:text-accent"
                      >
                        <span className="flex-1">{a.title}</span>
                        <ArrowRight className="size-4 shrink-0 text-ink-muted transition group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {guide.showMoonLink ? (
              <Link
                href={href(locale, { key: 'moonSigns' })}
                className="group flex min-h-13 items-center gap-3 rounded-3xl bg-ink-950 px-4 py-3 text-sm font-semibold text-white no-underline ring-1 ring-white/10 transition hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 dark:bg-ink-900"
              >
                <span aria-hidden className="grid size-9 place-items-center rounded-full bg-white/10 text-uv-200 ring-1 ring-white/15">
                  <Moon className="size-4" />
                </span>
                <span className="flex-1">{t('content.related.moonSigns')}</span>
                <ArrowRight className="size-4 shrink-0 text-uv-200 transition group-hover:translate-x-0.5" aria-hidden />
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}
