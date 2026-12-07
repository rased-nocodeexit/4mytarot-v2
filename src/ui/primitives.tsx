/**
 * Server-safe UI primitives of the Nocturne design system (docs/DESIGN.md). Colours only
 * through semantic tokens (bg-surface, text-ink, text-accent …) so both themes work.
 */
import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from './cn'
import { h2Class, h3Class, overlinePillClass, PageHeader } from './page'

type Variant = 'primary' | 'secondary' | 'ghost' | 'outline' | 'ink'
type Size = 'sm' | 'md' | 'lg'

const VARIANTS: Record<Variant, string> = {
  // The one main action of a view: the aura pill (gold → rose → violet, glow, light sweep).
  primary: 'aura-btn font-semibold',
  // Strong secondary: solid ink (white on the night canvas).
  ink: 'bg-ink text-surface hover:bg-ink/85',
  secondary: 'bg-ink/[0.06] text-ink ring-1 ring-inset ring-line backdrop-blur-md hover:bg-ink/[0.1] hover:ring-ink/30',
  outline: 'text-ink ring-1 ring-inset ring-ink/20 hover:bg-ink/[0.06] hover:ring-ink/45',
  ghost: 'text-ink hover:bg-ink/[0.07]',
}
const SIZES: Record<Size, string> = {
  sm: 'h-9 px-4 text-[0.84rem]',
  md: 'h-11 px-5 text-[0.9rem]',
  lg: 'h-12 px-7 text-[0.95rem]',
}

export function buttonClass(variant: Variant = 'primary', size: Size = 'md', extra?: string) {
  return cn(
    'inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-[-0.005em] no-underline transition duration-200',
    'focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-40',
    VARIANTS[variant],
    SIZES[size],
    extra,
  )
}

export function ButtonLink({
  variant,
  size,
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link className={buttonClass(variant, size, className)} {...props} />
}

export function Button({
  variant,
  size,
  className,
  type = 'button',
  ...props
}: ComponentProps<'button'> & { variant?: Variant; size?: Size }) {
  return <button type={type} className={buttonClass(variant, size, className)} {...props} />
}

/** The one site column. */
export function Container({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12', className)} {...props} />
}

/** Glass card with a lit edge. */
export function Card({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('glass rounded-3xl p-5 sm:p-7', className)} {...props} />
}

/** Small label: category, status, count. */
export function Badge({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      className={cn('inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent ring-1 ring-inset ring-accent/20', className)}
      {...props}
    />
  )
}

/** Overline above a headline: a small glass pill with an aura dot. */
export function Eyebrow({ className, children, ...props }: ComponentProps<'p'>) {
  return (
    <p className={cn(overlinePillClass, className)} {...props}>
      {children}
    </p>
  )
}

/**
 * Page title block: one H1 per page, an intro paragraph, optional actions (children) and
 * optional header art. Delegates to the page kit's PageHeader (src/ui/page.tsx).
 */
export function PageHero({
  eyebrow,
  title,
  intro,
  children,
  art,
  meta,
  align,
  className,
}: {
  eyebrow?: ReactNode
  title: ReactNode
  intro?: ReactNode
  children?: ReactNode
  art?: ReactNode
  meta?: ReactNode
  align?: 'left' | 'center'
  className?: string
}) {
  return <PageHeader eyebrow={eyebrow} title={title} intro={intro} actions={children} art={art} meta={meta} align={align} className={className} />
}

export function SectionHeading({
  title,
  intro,
  id,
  as: Tag = 'h2',
  className,
}: {
  title: ReactNode
  intro?: ReactNode
  id?: string
  as?: 'h2' | 'h3'
  className?: string
}) {
  return (
    <div className={cn('mb-8 max-w-3xl sm:mb-10', className)}>
      <Tag id={id} className={Tag === 'h2' ? h2Class : h3Class}>
        {title}
      </Tag>
      {intro ? <p className="mt-4 text-lg leading-relaxed text-ink-muted">{intro}</p> : null}
    </div>
  )
}

export function Section({ className, ...props }: ComponentProps<'section'>) {
  return <section className={cn('py-12 sm:py-20', className)} {...props} />
}

/** Long-form text with the site typography. `html` must already be escaped/sanitised. */
export function Prose({ html, className, children }: { html?: string; className?: string; children?: ReactNode }) {
  const classes = cn(
    'prose-4m max-w-[68ch] text-[1.05rem] leading-[1.8] text-ink/90',
    '[&_h2]:mt-14 [&_h2]:mb-4 [&_h2]:text-[2.1rem] [&_h2]:text-ink',
    '[&_h3]:mt-10 [&_h3]:mb-3 [&_h3]:text-[1.6rem] [&_h3]:text-ink',
    '[&_p]:my-5 [&_ul]:my-5 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-5 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-2 [&_li::marker]:text-accent',
    '[&_a]:text-link [&_a]:underline [&_a]:decoration-link/40 hover:[&_a]:decoration-link',
    '[&_strong]:font-semibold [&_strong]:text-ink',
    '[&_blockquote]:my-10 [&_blockquote]:rounded-2xl [&_blockquote]:border-l-2 [&_blockquote]:border-accent [&_blockquote]:bg-accent-soft [&_blockquote]:px-6 [&_blockquote]:py-5 [&_blockquote]:font-serif [&_blockquote]:text-[1.6rem] [&_blockquote]:italic [&_blockquote]:leading-snug [&_blockquote]:text-ink',
    '[&_hr]:my-12 [&_hr]:border-line [&_table]:my-6 [&_table]:w-full [&_th]:border-b [&_th]:border-ink/30 [&_th]:py-2.5 [&_th]:text-left [&_th]:font-medium [&_td]:border-b [&_td]:border-line [&_td]:py-2.5',
    className,
  )
  if (html !== undefined) return <div className={classes} dangerouslySetInnerHTML={{ __html: html }} />
  return <div className={classes}>{children}</div>
}

/**
 * FAQ as native <details>: answers are in the HTML whether open or closed, no JS needed.
 * Plain hairline rows, serif questions, a thin plus that turns into a cross. `prefix` is a
 * mark before each question in the accent colour (the FAQ page's "Q:", as in v1).
 */
export function Faq({ items, className, prefix }: { items: { question: string; answer: ReactNode }[]; className?: string; prefix?: string }) {
  return (
    <div className={cn('glass divide-y divide-line overflow-hidden rounded-3xl', className)}>
      {items.map((item) => (
        <details key={item.question} className="group">
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 px-5 py-4 text-ink transition-colors hover:bg-ink/[0.03] sm:px-7 [&::-webkit-details-marker]:hidden">
            <h3 className="flex items-baseline gap-3 font-serif text-[1.3rem] leading-snug sm:text-[1.45rem]">
              {prefix ? <span className="shrink-0 text-accent">{prefix}</span> : null}
              <span>{item.question}</span>
            </h3>
            <span aria-hidden className="relative grid size-9 shrink-0 place-items-center rounded-full text-ink ring-1 ring-line transition duration-300 group-open:rotate-45 group-open:bg-accent group-open:text-accent-ink group-open:ring-accent">
              <span className="absolute h-px w-3.5 bg-current" />
              <span className="absolute h-3.5 w-px bg-current" />
            </span>
          </summary>
          <div className="max-w-3xl px-5 pb-7 leading-relaxed text-ink-muted sm:px-7">{item.answer}</div>
        </details>
      ))}
    </div>
  )
}

/** Grid of link tiles; every tile is a real <a href> for crawlers. */
export function LinkGrid({
  items,
  className,
}: {
  items: { href: string; title: ReactNode; description?: ReactNode; icon?: ReactNode }[]
  className?: string
}) {
  return (
    <ul className={cn('grid gap-3 sm:grid-cols-2 lg:grid-cols-3', className)}>
      {items.map((item) => (
        <li key={item.href} className="flex">
          <Link
            href={item.href}
            className="glass lift group flex w-full items-start gap-4 rounded-3xl p-5 no-underline sm:p-6"
          >
            {item.icon ? <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-accent-soft text-accent ring-1 ring-accent/20">{item.icon}</span> : null}
            <span className="min-w-0 flex-1">
              <span className="block font-serif text-[1.3rem] leading-snug text-ink">{item.title}</span>
              {item.description ? <span className="mt-1 block text-sm leading-relaxed text-ink-muted">{item.description}</span> : null}
            </span>
            <svg
              aria-hidden
              viewBox="0 0 16 16"
              className="mt-1.5 size-4 shrink-0 text-ink-muted transition duration-200 group-hover:translate-x-0.5 group-hover:text-ink"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 8h10M9 4l4 4-4 4" />
            </svg>
          </Link>
        </li>
      ))}
    </ul>
  )
}
