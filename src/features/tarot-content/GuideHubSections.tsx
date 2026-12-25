import Link from 'next/link'
import { ArrowRight, BookOpen, Layers, Sparkles } from 'lucide-react'
import { cardArticleRel } from '@core/utils/cardArticleIndexShared'
import { loadCards } from '@/features/cards/server'
import type { Translator } from '@/i18n/server'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { cn } from '@/ui/cn'
import { CardArt, PageSection, h3Class } from '@/ui/page'
import { ButtonLink, buttonClass } from '@/ui/primitives'
import { listCardArticles } from '@/server/content'
import { ArtTile } from './ui'

/**
 * v1 components/ratgeber/BeginnersSection: the "Tarot for beginners" block of the guide hub, as a
 * page-kit panel. Each of the three steps shows the card that fits it (the Fool sets out, the
 * Wheel lays the spread, the Star lights the reading).
 */
export function BeginnersSection({ locale, t }: { locale: Locale; t: Translator['t'] }) {
  const steps = [
    { icon: BookOpen, cardId: 0, title: t('guide.beginners.step1.title'), desc: t('guide.beginners.step1.desc') },
    { icon: Layers, cardId: 10, title: t('guide.beginners.step2.title'), desc: t('guide.beginners.step2.desc') },
    { icon: Sparkles, cardId: 10, title: t('guide.beginners.step3.title'), desc: t('guide.beginners.step3.desc') },
  ]
  return (
    <PageSection
      id="beginners"
      tone="panel"
      eyebrow={t('guide.beginners.badge')}
      title={t('guide.beginners.title')}
      intro={t('guide.beginners.subtitle')}
      action={
        <div className="max-w-sm">
          <p className="leading-relaxed text-ink-muted">{t('guide.beginners.intro')}</p>
          <Link
            href={href(locale, { key: 'guideArticle', slug: 'tarot-fuer-anfaenger' })}
            className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-accent-soft px-5 text-sm font-semibold text-accent no-underline ring-1 ring-accent/15 transition hover:-translate-y-px hover:ring-accent/40"
          >
            <BookOpen className="size-4" aria-hidden />
            {t('guide.beginners.fullArticleLink')}
          </Link>
        </div>
      }
    >
      <div aria-hidden className="lumen-aurora pointer-events-none absolute -inset-x-20 -top-48 -z-10 h-96 opacity-40 blur-3xl" />
      <ol className="relative grid gap-4 md:grid-cols-3">
        {steps.map((step, i) => (
          <li key={step.title} className="relative flex gap-5 overflow-hidden rounded-3xl bg-surface-sunken p-5 ring-1 ring-line md:flex-col md:p-6">
            <span aria-hidden className="w-16 shrink-0 -rotate-3 md:absolute md:right-5 md:top-5 md:w-[4.5rem] md:rotate-6">
              <CardArt cardId={step.cardId} sizes="72px" className="rounded-lg" />
            </span>
            <span className="min-w-0">
              <span className="flex items-center gap-3">
                <span
                  aria-hidden
                  className="grid size-10 place-items-center rounded-full bg-surface-raised text-accent shadow-[var(--shadow-card)] ring-1 ring-line"
                >
                  <step.icon className="size-[1.1rem]" />
                </span>
                <span className="font-serif text-lg leading-none text-ink-muted tabular-nums">{i + 1}/3</span>
              </span>
              <h3 className={cn(h3Class, 'mt-5 md:mt-8 md:max-w-[75%]')}>{step.title}</h3>
              <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-muted">{step.desc}</p>
            </span>
          </li>
        ))}
      </ol>

      <div className="mt-8 flex justify-center sm:mt-10">
        <ButtonLink href={href(locale, { key: 'reading' })} size="lg">
          {t('guide.beginners.cta')}
          <ArrowRight className="size-5" aria-hidden />
        </ButtonLink>
      </div>
    </PageSection>
  )
}

/** v1 components/ratgeber/CardArticlesPreview: six Major Arcana love articles as card-art tiles + "view all". */
export async function CardArticlesPreview({ locale, t }: { locale: Locale; t: Translator['t'] }) {
  const [articles, cards] = await Promise.all([listCardArticles(locale), loadCards(locale)])
  const preview = articles.filter((a) => a.context === 'love' && a.cardId <= 21).slice(0, 6)
  if (!preview.length) return null
  return (
    <PageSection
      id="card-articles"
      title={t('guide.cardArticles.title')}
      intro={t('guide.cardArticles.subtitle')}
      action={
        <Link href={href(locale, { key: 'guideCards' })} className={buttonClass('secondary')}>
          {t('guide.cardArticles.viewAll')}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      }
    >
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
        {preview.map((a) => {
          const name = cards.name(a.cardId) || a.cardName
          return (
            <li key={a.id}>
              <ArtTile
                href={href(locale, { key: 'cardArticle', slug: a.slug })}
                rel={cardArticleRel(a)}
                cardId={a.cardId}
                alt={name}
                title={name}
                titleAs="h3"
                text={a.title}
                className="aspect-[2/3]"
                sizes="(min-width: 1024px) 180px, (min-width: 640px) 30vw, 45vw"
              />
            </li>
          )
        })}
      </ul>
    </PageSection>
  )
}
