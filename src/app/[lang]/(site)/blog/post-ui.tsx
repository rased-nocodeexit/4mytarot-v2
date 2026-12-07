/**
 * Small Lumen pieces shared by the blog index and the post page: the meta row
 * (category · date · reading time), the post card of the lists and the cover used when a
 * post has no featured image (the site's own card artwork on a lilac stage).
 */
import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { Clock } from 'lucide-react'
import { cn } from '@/ui/cn'
import { OrbitArt } from '@/ui/decor'
import { CardArt } from '@/ui/page'

export function PostMeta({
  category,
  published,
  iso,
  minutes,
  className,
}: {
  category: string | null
  published: string
  iso: Date
  minutes: string
  className?: string
}) {
  return (
    <p className={cn('flex flex-wrap items-center gap-x-3 gap-y-2 text-sm font-medium text-ink-muted', className)}>
      {category ? (
        <span className="inline-flex items-center rounded-full bg-accent-soft px-3 py-1 text-[0.7rem] font-bold uppercase tracking-[0.14em] text-accent">
          {category}
        </span>
      ) : null}
      <time dateTime={iso.toISOString()}>{published}</time>
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
        <Clock className="size-3.5" aria-hidden />
        {minutes}
      </span>
    </p>
  )
}

/** Cards of the cover art, picked by the post's position (the Star, the Moon, the Sun, the High Priestess, the Hermit). */
const COVER_CARDS = [10, 18, 19, 2, 9]

/** The cover of a post without a featured image: one card, tilted, on an orbit and a glow. */
export function CoverArt({ className, seed = 0 }: { className?: string; seed?: number }) {
  const cardId = COVER_CARDS[seed % COVER_CARDS.length]
  return (
    <div
      aria-hidden
      className={cn(
        'relative isolate grid place-items-center overflow-hidden bg-[linear-gradient(160deg,hsl(42_80%_97%),hsl(42_80%_92%)_60%,hsl(28_80%_94%))] dark:bg-[linear-gradient(160deg,hsl(42_80%_13%),hsl(42_80%_8%))]',
        className,
      )}
    >
      <div className="absolute left-1/2 top-1/2 -z-10 size-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_72%/0.45),transparent)] blur-2xl dark:bg-[radial-gradient(closest-side,hsl(42_80%_55%/0.45),transparent)]" />
      <OrbitArt bare rings={3} className="absolute left-1/2 top-1/2 -z-10 w-[130%] -translate-x-1/2 -translate-y-1/2 text-ink/[0.08] dark:text-white/[0.09]" />
      <span className="h-[78%] -rotate-6 transition duration-700 group-hover:-rotate-3 group-hover:scale-[1.03] motion-reduce:group-hover:rotate-[-6deg] motion-reduce:group-hover:scale-100">
        <CardArt cardId={cardId} sizes="200px" className="h-full w-auto rounded-xl" />
      </span>
    </div>
  )
}

/** One post in a list: cover (featured image or card art), meta, title (h2 or h3 link) and excerpt. */
export function PostCard({
  href,
  title,
  titleAs: Title = 'h2',
  image,
  seed,
  meta,
  excerpt,
}: {
  href: string
  title: string
  titleAs?: 'h2' | 'p'
  image: string | null
  seed: number
  meta: ReactNode
  excerpt?: string | null
}) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl bg-surface-raised shadow-[var(--shadow-card)] ring-1 ring-line transition duration-300 focus-within:ring-accent/40 hover:-translate-y-0.5 hover:shadow-[var(--shadow-float)] hover:ring-accent/40 motion-reduce:hover:translate-y-0">
      <div className="relative aspect-[16/10] overflow-hidden">
        {image ? (
          <Image
            src={image}
            alt=""
            fill
            unoptimized
            sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition duration-700 group-hover:scale-[1.04] motion-reduce:group-hover:scale-100"
          />
        ) : (
          <CoverArt className="absolute inset-0" seed={seed} />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
        {meta}
        <Title className="hyphens-auto font-serif text-[1.45rem] font-[450] leading-tight tracking-[-0.01em] text-ink">
          <Link href={href} className="text-ink no-underline after:absolute after:inset-0 after:rounded-3xl group-hover:text-accent">
            {title}
          </Link>
        </Title>
        {excerpt ? <p className="line-clamp-3 leading-relaxed text-ink-muted">{excerpt}</p> : null}
      </div>
    </article>
  )
}
