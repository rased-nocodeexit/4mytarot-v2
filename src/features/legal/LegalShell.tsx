import Link from 'next/link'
import type { ReactNode } from 'react'
import { CalendarCheck } from 'lucide-react'
import { getTranslator } from '@/i18n/server'
import type { Locale } from '@/routes/locales'
import { href, type Route } from '@/routes/registry'
import { JsonLd, webPage } from '@/seo/jsonld'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { overlineClass, PageHeader, panelClass } from '@/ui/page'
import { Container, Prose } from '@/ui/primitives'
import type { TocItem } from './toc'

type LegalKey = 'imprint' | 'privacy' | 'accountDeletion' | 'terms' | 'affiliateTerms' | 'disclaimer' | 'adsDisclaimer'

const LEGAL_LINKS: { key: LegalKey; label: string }[] = [
  { key: 'imprint', label: 'footer.imprint' },
  { key: 'privacy', label: 'footer.privacy' },
  { key: 'accountDeletion', label: 'footer.accountDeletion' },
  { key: 'terms', label: 'footer.terms' },
  { key: 'affiliateTerms', label: 'legal.affiliateTerms.footerLink' },
  { key: 'disclaimer', label: 'footer.disclaimer' },
  { key: 'adsDisclaimer', label: 'footer.adsDisclaimer' },
]

/** "Stand: Januar 2025" of the v1 fallback texts. */
export async function fallbackAsOf(locale: Locale) {
  const { t } = await getTranslator(locale)
  // The legal texts in the code were last revised on LEGAL_TEXTS_MODIFIED (Dec 2026).
  const month = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date('2026-12-13T12:00:00Z'))
  return `${t('common.asOf')} ${month}`
}

/**
 * Calm reading frame of the legal pages (page kit, docs/DESIGN.md): breadcrumb, a quiet
 * PageHeader (overline, the page's one h1, intro, the "as of" date as meta), the text in
 * one raised reading panel, and beside it (lg+) a sticky aside with the page's sections
 * and the legal navigation. The aside follows the text in the HTML, so the heading order
 * is unchanged; below lg the section list is left out and the legal links follow the
 * text. WebPage JSON-LD.
 */
export async function LegalShell({
  locale,
  route,
  crumb,
  title,
  intro,
  eyebrow,
  description,
  pageType,
  asOf,
  toc = [],
  children,
}: {
  locale: Locale
  route: { key: LegalKey }
  crumb: string
  title: string
  intro?: ReactNode
  eyebrow?: ReactNode
  description: string
  pageType?: string
  /** "Stand: …" line shown as header meta. */
  asOf?: string | null
  /** Sections of the text for the sticky list (lg+). */
  toc?: TocItem[]
  children: ReactNode
}) {
  const { t } = await getTranslator(locale)
  const url = href(locale, route as Route)

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(locale, { key: 'home' }) },
          { name: crumb, href: url },
        ]}
      />

      <PageHeader
        eyebrow={eyebrow ?? t('footer.legal')}
        title={title}
        titleClassName="break-words text-[clamp(1.9rem,8.6vw,2.5rem)] sm:hyphens-manual sm:text-[3.4rem] lg:text-[4rem]"
        intro={intro}
        meta={
          asOf ? (
            <span className="inline-flex min-h-10 items-center gap-2 rounded-full bg-surface-raised/80 px-4 shadow-[var(--shadow-card)] ring-1 ring-line backdrop-blur">
              <CalendarCheck aria-hidden className="size-4 text-accent" />
              {asOf}
            </span>
          ) : null
        }
        className="pb-8 sm:pb-12"
      />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 pb-16 sm:pb-24 lg:grid-cols-[minmax(0,1fr)_16.5rem] lg:gap-12">
        <article className={cn(panelClass, 'min-w-0 px-5 py-8 sm:p-10 lg:px-14 lg:py-12')}>{children}</article>

        <aside className="min-w-0 lg:sticky lg:top-28 lg:self-start">
          {toc.length > 0 ? (
            <nav aria-label={crumb} className="mb-6 hidden lg:block">
              <p className={cn(overlineClass, 'mb-3 px-1 text-ink-muted')}>{crumb}</p>
              <ol className="relative max-h-[calc(100dvh-22rem)] space-y-0.5 overflow-y-auto border-l border-line [scrollbar-width:thin]">
                {toc.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="-ml-px flex min-h-9 items-center border-l-2 border-transparent py-1.5 pl-4 pr-2 text-[0.88rem] font-medium leading-snug text-ink-muted no-underline transition hover:border-accent hover:text-ink focus-visible:border-accent"
                    >
                      {item.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          ) : null}

          <nav aria-labelledby="legal-nav" className="rounded-3xl bg-surface-sunken p-2 ring-1 ring-line">
            <h2 id="legal-nav" className={cn(overlineClass, 'px-4 pb-2 pt-3 font-sans text-ink-muted')}>
              {t('footer.legal')}
            </h2>
            <ul className="grid gap-0.5 sm:grid-cols-2 lg:grid-cols-1">
              {[
                ...LEGAL_LINKS.map((l) => ({ key: l.key as LegalKey | 'contact', label: t(l.label) })),
                { key: 'contact' as const, label: t('nav.contact') },
              ].map(({ key, label }) => (
                <li key={key}>
                  <Link
                    href={href(locale, { key })}
                    aria-current={key === route.key ? 'page' : undefined}
                    className={cn(
                      'group flex min-h-11 items-center gap-3 rounded-2xl px-4 text-sm font-semibold text-ink-muted no-underline transition hover:bg-surface-raised/70 hover:text-ink',
                      'aria-[current=page]:bg-surface-raised aria-[current=page]:text-ink aria-[current=page]:shadow-[var(--shadow-card)] aria-[current=page]:ring-1 aria-[current=page]:ring-line',
                    )}
                  >
                    <span
                      aria-hidden
                      className="size-1.5 shrink-0 rounded-full bg-ink/15 transition group-hover:bg-accent group-aria-[current=page]:bg-highlight"
                    />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
      </div>

      <JsonLd data={webPage({ url, name: title, description, locale, type: pageType })} />
    </Container>
  )
}

/** Prose tuned for legal / long reading texts inside the reading panel. */
export const readingProseClass = cn(
  'max-w-[68ch] hyphens-auto break-words sm:hyphens-manual',
  '[&>h2:first-child]:mt-0 [&_h2]:scroll-mt-28 [&_h2]:font-[450] [&_h2]:tracking-[-0.015em] [&_h2]:text-[clamp(1.5rem,6vw,2rem)]',
  '[&_h3]:scroll-mt-28 [&_h3]:mt-12 [&_h3]:border-t [&_h3]:border-line [&_h3]:pt-10 [&_h3]:font-[450] [&_h3]:tracking-[-0.01em] [&_h3]:text-[1.45rem] sm:[&_h3]:text-[1.6rem]',
  '[&_h4]:mt-7 [&_h4]:mb-2 [&_h4]:font-sans [&_h4]:text-[1rem] [&_h4]:font-bold [&_h4]:tracking-normal [&_h4]:text-ink',
  '[&_p]:text-ink/85 [&_li]:text-ink/85',
)

/** Admin-maintained rich text (already sanitised), set for reading. */
export function CmsPanel({ html, className }: { html: string; className?: string }) {
  return <Prose html={html} className={cn(readingProseClass, className)} />
}

type Tone = 'default' | 'accent' | 'warn' | 'ok'
const TONES: Record<Tone, string> = {
  default: 'border-t border-line pt-9 first:border-t-0 first:pt-0',
  accent: 'rounded-3xl bg-accent-soft p-6 ring-1 ring-accent/15 sm:p-8',
  warn: 'rounded-3xl bg-[hsl(40_100%_96%)] p-6 ring-1 ring-[hsl(38_80%_82%)] dark:bg-[hsl(40_100%_55%/0.07)] dark:ring-[hsl(40_90%_60%/0.22)] sm:p-8',
  ok: 'rounded-3xl bg-[hsl(152_55%_96%)] p-6 ring-1 ring-[hsl(152_40%_82%)] dark:bg-[hsl(152_60%_45%/0.07)] dark:ring-[hsl(152_50%_50%/0.22)] sm:p-8',
}
const ICON_TONES: Record<Tone, string> = {
  default: 'bg-accent-soft text-accent',
  accent: 'bg-surface-raised text-accent shadow-[var(--shadow-card)]',
  warn: 'bg-[hsl(40_100%_90%)] text-[hsl(30_80%_30%)] dark:bg-[hsl(40_100%_55%/0.15)] dark:text-[hsl(40_95%_72%)]',
  ok: 'bg-[hsl(152_60%_90%)] text-[hsl(152_60%_24%)] dark:bg-[hsl(152_60%_45%/0.15)] dark:text-[hsl(152_60%_72%)]',
}

/** One section of a v1 fallback text inside the reading panel: hairline-separated, tones as soft callouts. */
export function LegalSection({
  title,
  icon,
  tone = 'default',
  id,
  children,
  className,
  headingSize = 'lg',
}: {
  title?: ReactNode
  icon?: ReactNode
  tone?: Tone
  id?: string
  children: ReactNode
  className?: string
  headingSize?: 'md' | 'lg'
}) {
  return (
    <section id={id} className={cn('scroll-mt-28', TONES[tone], className)}>
      {title ? (
        <div className="mb-4 flex items-center gap-3.5">
          {icon ? (
            <span aria-hidden className={cn('grid size-10 shrink-0 place-items-center rounded-xl [&_svg]:size-[1.1rem]', ICON_TONES[tone])}>
              {icon}
            </span>
          ) : null}
          <h2
            className={cn(
              'hyphens-auto break-words font-[450] tracking-[-0.01em] text-ink',
              headingSize === 'lg' ? 'text-[clamp(1.4rem,6vw,1.6rem)] sm:text-[1.75rem]' : 'text-[1.35rem]',
            )}
          >
            {title}
          </h2>
        </div>
      ) : null}
      <div className="min-w-0 space-y-4 text-[1.02rem] leading-[1.8] text-ink/80 [&_a]:font-semibold [&_a]:text-link">{children}</div>
    </section>
  )
}

export function SubHeading({ children }: { children: ReactNode }) {
  return <h3 className="pt-2 font-sans text-[1.02rem] font-bold tracking-[-0.005em] text-ink">{children}</h3>
}

export function Bullets({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn('space-y-2.5', className)}>
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <span aria-hidden className="mt-[0.72em] size-1.5 shrink-0 rounded-full bg-accent" />
          <span className="min-w-0">{item}</span>
        </li>
      ))}
    </ul>
  )
}
