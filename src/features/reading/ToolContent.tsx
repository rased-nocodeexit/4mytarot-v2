/**
 * Server-rendered pieces shared by the tarot tool pages: the entertainment notice (v1
 * EntertainmentDisclaimer), the long-form explainer (v1 PageExplainer) with a sticky table of
 * contents, the tool links with their card art and the closing call to action. Everything
 * here is in the HTML.
 */
import Link from 'next/link'
import { ArrowRight, Info, Library } from 'lucide-react'
import { getTranslator } from '@/i18n/server'
import type { Locale } from '@/routes/locales'
import { href, hrefOrNull, type Route } from '@/routes/registry'
import { readLongform } from '@/server/markdown'
import { NEW_PAGE_LABELS } from '@/shell/newPageLabels'
import { cn } from '@/ui/cn'
import { CardArt, CtaPanel, PageSection, h2Class, liftClass, panelClass } from '@/ui/page'
import { ButtonLink, Prose } from '@/ui/primitives'
import { FIRST_CARD_META } from './content'
import { withoutBrand } from './server'

/** The entertainment notice: a quiet line (the tool stage's footer or under a header). */
export async function EntertainmentDisclaimer({ locale, className }: { locale: Locale; className?: string }) {
  const { t } = await getTranslator(locale)
  return (
    <p className={cn('flex items-start gap-3 text-sm leading-relaxed text-ink-muted', className)}>
      <span
        aria-hidden
        className="mt-px grid size-6 shrink-0 place-items-center rounded-full bg-[hsl(40_100%_93%)] text-[hsl(30_80%_30%)] dark:bg-sun-500/15 dark:text-sun-300"
      >
        <Info className="size-3.5" />
      </span>
      <span>
        {t('disclaimer.entertainment')}{' '}
        <Link
          href={href(locale, { key: 'disclaimer' })}
          className="font-semibold text-link underline decoration-accent/40 underline-offset-2 hover:decoration-accent"
        >
          {t('disclaimer.learnMore')}
        </Link>
      </span>
    </p>
  )
}

/** Adds ids to the h2/h3 of the explainer HTML and returns them for the table of contents. */
function withHeadingIds(html: string): { html: string; toc: { id: string; label: string; level: 2 | 3 }[] } {
  const toc: { id: string; label: string; level: 2 | 3 }[] = []
  const used = new Set<string>()
  const out = html.replace(/<(h[23])([^>]*)>([\s\S]*?)<\/\1>/g, (match, tag: string, attrs: string, inner: string) => {
    if (/\sid=/.test(attrs)) return match
    const label = inner
      .replace(/<[^>]+>/g, '')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .trim()
    let id = `ex-${label
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/ß/g, 'ss')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60)}`
    while (used.has(id)) id += '-2'
    used.add(id)
    toc.push({ id, label, level: tag === 'h2' ? 2 : 3 })
    return `<${tag}${attrs} id="${id}">${inner}</${tag}>`
  })
  return { html: out, toc }
}

/** v1 PageExplainer: content/pages/<lang>/<page>.md; nothing when the language has no file. */
export async function ToolExplainer({ locale, page }: { locale: Locale; page: string }) {
  const data = await readLongform('pages', locale, page)
  if (!data) return null
  const { html, toc } = withHeadingIds(data.html)
  return (
    <section id="explainer" aria-labelledby={data.meta.title ? 'explainer-title' : undefined} className="scroll-mt-28 py-10 sm:py-14">
      <div
        className={cn(
          panelClass,
          'relative isolate overflow-hidden px-5 py-10 sm:px-10 sm:py-14 lg:grid lg:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] lg:gap-16 lg:px-14',
        )}
      >
        <div aria-hidden className="lumen-aurora pointer-events-none absolute -left-40 -top-40 -z-10 h-80 w-[36rem] opacity-30 blur-3xl" />
        <div className="lg:sticky lg:top-28 lg:self-start">
          <span aria-hidden className="mb-5 grid size-12 place-items-center rounded-2xl bg-accent-soft text-accent ring-1 ring-accent/10">
            <Library className="size-5" />
          </span>
          {data.meta.title ? (
            <h2 id="explainer-title" className={cn(h2Class, 'text-[1.75rem] sm:text-[2rem]')}>
              {data.meta.title}
            </h2>
          ) : null}
          <span aria-hidden className="mt-6 block h-1 w-16 rounded-full bg-[linear-gradient(90deg,var(--color-uv-500),var(--color-ember-400))]" />
          {toc.length > 2 ? (
            <nav aria-label={data.meta.title || undefined} className="mt-8 hidden lg:block">
              <ol className="space-y-0.5 border-l border-line">
                {toc.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className={cn(
                        '-ml-px flex min-h-9 items-center border-l-2 border-transparent py-1 pl-4 text-sm leading-snug text-ink-muted no-underline transition hover:border-accent hover:text-accent',
                        item.level === 3 && 'pl-6',
                      )}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          ) : null}
        </div>
        <Prose html={html} className="mt-8 lg:mt-0 [&>h2:first-child]:mt-0 [&>p:first-child]:mt-0 [&_h2]:scroll-mt-28 [&_h3]:scroll-mt-28" />
      </div>
    </section>
  )
}

type ToolKey = 'reading' | 'dailyCard' | 'firstCard' | 'yesNo' | 'yearCard' | 'birthCard' | 'loveTarot' | 'gallery' | 'lexicon' | 'guide'

/** The Major Arcana card that stands for each tool (same choice as the home tool list). */
const TOOL_CARDS: Record<ToolKey, number> = {
  reading: 1,
  dailyCard: 19,
  firstCard: 0,
  yesNo: 11,
  yearCard: 10,
  birthCard: 17,
  loveTarot: 6,
  gallery: 21,
  lexicon: 5,
  guide: 9,
}

/** Internal links to the other tools (labels are the v1 navigation texts), each with its card. */
export async function ToolLinks({ locale, exclude, title }: { locale: Locale; exclude?: ToolKey; title: string }) {
  const { t } = await getTranslator(locale)
  const labels: Record<ToolKey, string> = {
    reading: t('nav.reading'),
    dailyCard: t('nav.dailyCard'),
    firstCard: withoutBrand(FIRST_CARD_META[locale].title),
    yesNo: t('nav.yesNo'),
    yearCard: t('nav.yearCard'),
    birthCard: NEW_PAGE_LABELS[locale].birthCard,
    loveTarot: NEW_PAGE_LABELS[locale].loveTarot,
    gallery: t('nav.gallery'),
    lexicon: t('nav.lexicon'),
    guide: t('nav.guide'),
  }
  const items = (Object.keys(labels) as ToolKey[])
    .filter((k) => k !== exclude)
    .flatMap((key) => {
      const url = hrefOrNull(locale, { key } as Route)
      return url ? [{ key, href: url, title: labels[key] }] : []
    })
  return (
    <PageSection id="tool-links" title={title}>
      <ul className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
        {items.map((item, i) => {
          // With an odd count the first tile is wide, so the grid closes evenly at 2 and 4 columns.
          const lead = i === 0 && items.length % 2 === 1
          return (
            <li key={item.key} className={cn(lead && 'col-span-2')}>
              <Link
                href={item.href}
                className={cn(
                  'group relative isolate flex h-full items-center gap-3 overflow-hidden rounded-3xl p-2.5 pr-3 no-underline shadow-[var(--shadow-card)] ring-1 sm:gap-4 sm:p-3 sm:pr-4',
                  lead ? 'bg-accent-soft/60 ring-accent/15' : 'bg-surface-raised ring-line',
                  liftClass,
                )}
              >
                {lead ? <span aria-hidden className="lumen-aurora absolute -inset-10 -z-10 opacity-40 blur-2xl" /> : null}
                <span
                  aria-hidden
                  className={cn(
                    'shrink-0 transition duration-500 group-hover:-rotate-3 group-hover:scale-105',
                    lead ? 'w-14 -rotate-3 sm:w-20' : 'w-10 sm:w-14',
                  )}
                >
                  <CardArt cardId={TOOL_CARDS[item.key]} sizes={lead ? '80px' : '56px'} className="rounded-md shadow-[var(--shadow-card)] sm:rounded-lg" />
                </span>
                <span
                  className={cn(
                    'min-w-0 flex-1 hyphens-auto font-serif leading-snug text-ink transition group-hover:text-accent',
                    lead ? 'text-[1.25rem] sm:text-[1.6rem] sm:leading-tight' : 'text-[0.98rem] sm:text-[1.1rem]',
                  )}
                >
                  {item.title}
                </span>
                <ArrowRight
                  aria-hidden
                  className="hidden size-4 shrink-0 text-ink-muted transition group-hover:translate-x-0.5 group-hover:text-accent sm:block"
                />
              </Link>
            </li>
          )
        })}
      </ul>
    </PageSection>
  )
}

/**
 * The closing ink panel of a tool page (existing CTA texts): to the reading, or, on the
 * reading page itself, to premium.
 */
export async function ToolCta({ locale, to = 'reading' }: { locale: Locale; to?: 'reading' | 'premium' }) {
  const { t } = await getTranslator(locale)
  const premium = to === 'premium'
  return (
    <CtaPanel
      titleAs="p"
      title={premium ? t('premium.cta.finalTitle') : t('cta.title')}
      text={premium ? t('premium.cta.finalSubtitle') : t('cta.subtitle')}
      action={
        <ButtonLink href={href(locale, { key: premium ? 'premium' : 'reading' })} size="lg" className="group">
          {premium ? t('premium.cta.startNow') : t('cta.button')}
          <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
        </ButtonLink>
      }
    />
  )
}

/** Small helper: the h2 class for compact section titles inside split layouts. */
export const compactH2 = cn(h2Class, 'text-[1.75rem] sm:text-[2.1rem]')
