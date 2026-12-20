'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Coins,
  Droplets,
  Flame,
  Heart,
  Moon,
  Sparkles,
  Star,
  Swords,
  X,
} from 'lucide-react'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { buttonClass } from '@/ui/primitives'
import { TarotCardImage } from '@/ui/TarotCardImage'

type Suit = 'major' | 'wands' | 'cups' | 'swords' | 'pentacles'

export interface GalleryCard {
  cardId: number
  name: string
  suit: Suit
  suitName: string
  element: string
  keywords: string[]
  upright: string
  reversed: string
  love: string
  career: string
  spiritual: string
  advice: string
  lexicon: { href: string; label: string } | null
  /** v1 RelatedContentSection for a card: topics, related guides, moon-sign link. */
  topics: string[]
  articles: { href: string; title: string }[]
  /** Element badge on the moon-sign link (water and spirit cards only). */
  moonElement: string | null
}

export interface GalleryDialogLabels {
  close: string
  element: string
  keywords: string
  upright: string
  reversed: string
  love: string
  career: string
  spiritual: string
  advice: string
  related: string
  topic: string
  startReading: string
  articles: string
  moonSigns: string
}

const SUIT_ICON: Record<Suit, typeof Sparkles> = { major: Sparkles, wands: Flame, cups: Droplets, swords: Swords, pentacles: Coins }

/** Icon chips in the meaning tiles (DESIGN status colours: upright = success, reversed = danger). */
const TONE = {
  success: 'bg-[hsl(152_60%_94%)] text-[hsl(152_60%_26%)] dark:bg-[hsl(152_60%_40%/0.18)] dark:text-[hsl(152_55%_70%)]',
  danger: 'bg-[hsl(4_90%_95%)] text-[hsl(4_70%_40%)] dark:bg-[hsl(4_80%_50%/0.18)] dark:text-[hsl(4_90%_75%)]',
  accent: 'bg-accent-soft text-accent',
} as const

/**
 * The gallery's card detail dialog (v1 Galerie CardDetail) as a Lumen modal. Tiles are
 * server-rendered links to the lexicon entry carrying `data-card-dialog="<id>"`; a plain
 * click opens this modal instead (modifier clicks and no-JS visits still follow the link).
 */
export function CardDialogs({
  cards,
  labels,
  readingHref,
  moonHref,
}: {
  cards: GalleryCard[]
  labels: GalleryDialogLabels
  readingHref: string
  moonHref: string
}) {
  const [openId, setOpenId] = useState<number | null>(null)
  const ref = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const tile = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-card-dialog]')
      if (!tile) return
      event.preventDefault()
      trigger.current = tile
      setOpenId(Number(tile.dataset.cardDialog))
    }
    // Capture phase: runs before React's own listener on the document, so next/link sees the
    // prevented default and does not navigate (a bubbling listener came too late).
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [])

  useEffect(() => {
    const dialog = ref.current
    if (openId !== null && dialog && !dialog.open) dialog.showModal()
  }, [openId])

  const { t } = useI18n()
  const index = openId === null ? -1 : cards.findIndex((c) => c.cardId === openId)
  const card = index >= 0 ? cards[index] : null
  const SuitIcon = card ? SUIT_ICON[card.suit] : Sparkles

  /** Browse the deck inside the dialog (buttons, ← / →); the scroll position starts at the top. */
  const step = (delta: number) => {
    if (index < 0 || cards.length < 2) return
    setOpenId(cards[(index + delta + cards.length) % cards.length].cardId)
    ref.current?.scrollTo({ top: 0 })
  }
  const navButton =
    'grid size-11 shrink-0 place-items-center rounded-full bg-surface-raised text-ink-muted shadow-[var(--shadow-card)] ring-1 ring-line transition hover:text-ink hover:ring-accent/40'

  return (
    <dialog
      ref={ref}
      aria-labelledby="gallery-dialog-title"
      onClose={() => {
        setOpenId(null)
        trigger.current?.focus()
      }}
      // A click whose target is the dialog itself (it has no padding) landed on the backdrop.
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close()
      }}
      onKeyDown={(e) => {
        if (e.target instanceof HTMLElement && e.target.closest('a, input, textarea')) return
        if (e.key === 'ArrowRight') step(1)
        else if (e.key === 'ArrowLeft') step(-1)
      }}
      // The site's dialog surface (src/ui/dialog): a bottom sheet on phones, a 24 px panel from sm.
      className={cn(
        'dlg-native mx-0 mt-auto mb-0 max-h-[92dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-4xl bg-surface-raised p-0 text-ink shadow-[var(--shadow-float)] ring-1 ring-line',
        'backdrop:bg-ink-950/55 backdrop:backdrop-blur-md dark:backdrop:bg-black/65',
        'sm:m-auto sm:max-h-[90dvh] sm:w-[min(56rem,calc(100%-3rem))] sm:rounded-4xl',
      )}
    >
      {card ? (
        <div className="relative isolate">
          <div aria-hidden className="pointer-events-none absolute -top-28 left-1/2 -z-10 h-64 w-[36rem] max-w-full -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,hsl(42_85%_60%/0.3),transparent)] blur-2xl" />
          <div className="sticky top-0 z-10 flex items-start justify-between gap-4 bg-surface-raised/85 px-5 pt-3 pb-4 backdrop-blur-md sm:px-8 sm:pt-8">
            <div aria-hidden className="absolute top-2 left-1/2 h-1.5 w-10 -translate-x-1/2 rounded-full bg-ink/15 sm:hidden" />
            <h2 id="gallery-dialog-title" className="mt-4 flex min-w-0 items-center gap-3 pt-1 text-[1.9rem] leading-tight text-ink sm:mt-0 sm:text-[2.6rem]">
              <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent">
                <SuitIcon className="size-5" />
              </span>
              {card.name}
            </h2>
            <div className="mt-4 flex shrink-0 items-center gap-2 sm:mt-0">
              {cards.length > 1 ? (
                <>
                  <button type="button" onClick={() => step(-1)} aria-label={t('dialog.card.previous')} className={cn(navButton, 'max-sm:hidden')}>
                    <ChevronLeft className="size-5" aria-hidden />
                  </button>
                  <button type="button" onClick={() => step(1)} aria-label={t('dialog.card.next')} className={cn(navButton, 'max-sm:hidden')}>
                    <ChevronRight className="size-5" aria-hidden />
                  </button>
                </>
              ) : null}
            <form method="dialog">
              <button
                type="submit"
                aria-label={labels.close}
                className="grid size-11 shrink-0 place-items-center rounded-full bg-surface-raised text-ink-muted shadow-[var(--shadow-card)] ring-1 ring-line transition hover:text-ink hover:ring-accent/40"
              >
                <X className="size-5" aria-hidden />
              </button>
            </form>
            </div>
          </div>

          <div className="grid gap-8 px-6 pb-8 sm:px-8 md:grid-cols-[220px_1fr]">
            <div className="md:sticky md:top-32 md:self-start">
              <div className="mx-auto w-full max-w-[200px] md:max-w-none">
                <TarotCardImage cardId={card.cardId} alt={card.name} sizes="220px" />
              </div>
              <p className="mt-5 flex flex-wrap items-center justify-center gap-2 text-sm text-ink-muted md:justify-start">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-sunken px-3 py-1 font-semibold text-ink ring-1 ring-line">
                  <SuitIcon className="size-4 text-accent" aria-hidden />
                  {card.suitName}
                </span>
                <span className="rounded-full bg-surface-sunken px-3 py-1 ring-1 ring-line">
                  {labels.element}: {card.element}
                </span>
              </p>
            </div>

            <div className="min-w-0 space-y-3">
              <ul className="mb-5 flex flex-wrap gap-2" aria-label={labels.keywords}>
                {card.keywords.map((k) => (
                  <li key={k} className="rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent ring-1 ring-accent/15">
                    {k}
                  </li>
                ))}
              </ul>

              <div className="grid gap-3 sm:grid-cols-2">
                <Meaning tone={TONE.success} icon={<ArrowUp className="size-4" aria-hidden />} title={labels.upright}>
                  {card.upright}
                </Meaning>
                <Meaning tone={TONE.danger} icon={<ArrowDown className="size-4" aria-hidden />} title={labels.reversed}>
                  {card.reversed}
                </Meaning>
              </div>
              <Meaning tone={TONE.accent} icon={<Heart className="size-4" aria-hidden />} title={labels.love}>
                {card.love}
              </Meaning>
              <Meaning tone={TONE.accent} icon={<Briefcase className="size-4" aria-hidden />} title={labels.career}>
                {card.career}
              </Meaning>
              <Meaning tone={TONE.accent} icon={<Star className="size-4" aria-hidden />} title={labels.spiritual}>
                {card.spiritual}
              </Meaning>
              <section className="relative isolate overflow-hidden rounded-2xl bg-ink-950 p-5 text-white ring-1 ring-white/10">
                <div
                  aria-hidden
                  className="pointer-events-none absolute -right-10 -top-16 -z-10 size-48 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.5),transparent)] blur-xl"
                />
                <h3 className="flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-[0.18em] text-uv-200">
                  <Sparkles className="size-4" aria-hidden />
                  {labels.advice}
                </h3>
                <p className="mt-2 font-serif text-lg leading-snug text-white">{card.advice}</p>
              </section>

              {card.lexicon ? (
                <Link href={card.lexicon.href} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-link no-underline hover:underline">
                  {card.lexicon.label}
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              ) : null}

              {card.topics.length || card.articles.length ? (
                <section className="mt-2 border-t border-line pt-6">
                  <h3 className="flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-[0.2em] text-accent">
                    <Sparkles className="size-4" aria-hidden />
                    {labels.related}
                  </h3>
                  <div className="mt-4 space-y-4">
                    {card.topics.length ? (
                      <div className="rounded-2xl bg-surface-sunken p-4 ring-1 ring-line">
                        <p className="text-xs font-semibold text-ink-muted">{labels.topic}</p>
                        <ul className="mt-2 flex flex-wrap gap-2">
                          {card.topics.map((topic) => (
                            <li key={topic} className="rounded-full bg-surface-raised px-3 py-1 text-xs font-semibold text-ink ring-1 ring-line">
                              {topic}
                            </li>
                          ))}
                        </ul>
                        <Link href={readingHref} className={buttonClass('primary', 'md', 'mt-4 w-full')}>
                          {labels.startReading}
                          <ArrowRight className="size-4" aria-hidden />
                        </Link>
                      </div>
                    ) : null}

                    {card.articles.length ? (
                      <div>
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
                          <BookOpen className="size-3.5" aria-hidden />
                          {labels.articles}
                        </p>
                        <ul className="mt-2 divide-y divide-line overflow-hidden rounded-2xl ring-1 ring-line">
                          {card.articles.map((a) => (
                            <li key={a.href}>
                              <Link
                                href={a.href}
                                className="flex min-h-11 items-center gap-3 px-4 py-2.5 text-sm font-medium text-ink no-underline transition hover:bg-accent-soft hover:text-accent"
                              >
                                <span className="flex-1">{a.title}</span>
                                <ArrowRight className="size-4 shrink-0 text-ink-muted" aria-hidden />
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    {card.moonElement ? (
                      <Link
                        href={moonHref}
                        className="flex min-h-11 items-center gap-3 rounded-2xl bg-accent-soft px-4 py-3 text-sm font-semibold text-accent no-underline ring-1 ring-accent/15 transition hover:ring-accent/40"
                      >
                        <Moon className="size-4" aria-hidden />
                        <span>{labels.moonSigns}</span>
                        <span className="ml-auto rounded-full bg-surface-raised px-2.5 py-0.5 text-xs text-ink ring-1 ring-line">{card.moonElement}</span>
                      </Link>
                    ) : null}
                  </div>
                </section>
              ) : null}
            </div>
          </div>
          {cards.length > 1 ? (
            <div className="sticky bottom-0 z-10 flex items-center justify-between gap-3 border-t border-line bg-surface-raised/90 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md sm:hidden">
              <button type="button" onClick={() => step(-1)} aria-label={t('dialog.card.previous')} className={navButton}>
                <ChevronLeft className="size-5" aria-hidden />
              </button>
              <p className="text-sm text-ink-muted" aria-live="polite">
                {t('dialog.card.count', { index: index + 1, total: cards.length })}
              </p>
              <button type="button" onClick={() => step(1)} aria-label={t('dialog.card.next')} className={navButton}>
                <ChevronRight className="size-5" aria-hidden />
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </dialog>
  )
}

function Meaning({ tone, icon, title, children }: { tone: string; icon?: ReactNode; title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl bg-surface-raised p-4 ring-1 ring-line">
      <h3 className="flex items-center gap-2.5 font-sans text-sm font-bold tracking-normal text-ink">
        {icon ? <span className={cn('grid size-7 place-items-center rounded-lg', tone)}>{icon}</span> : null}
        {title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">{children}</p>
    </section>
  )
}
