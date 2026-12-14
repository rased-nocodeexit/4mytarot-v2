/**
 * Server building blocks for the generated horoscopes: the reading panel (overview, love,
 * career, money, wellbeing, tip), the computed sky of the period as a list, and the
 * "tomorrow" teaser on the daily pages and the horoscope hub.
 */
import Link from 'next/link'
import { ArrowRight, Briefcase, Coins, Heart, Leaf, Lightbulb, Orbit, Sunrise } from 'lucide-react'
import type { WesternSign } from '@/routes/astro'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { cn } from '@/ui/cn'
import { panelClass } from '@/ui/page'
import { HoroscopePanel, TextBox } from '../horoscope/ui'
import { PanelHeading } from '../lumen'
import { factLines, freshCopy, skyTitleFor } from './copy'
import type { GeneratedHoroscope } from './server'

export function GeneratedReading({
  locale,
  view,
  text,
  title,
}: {
  locale: Locale
  view: 'daily' | 'weekly' | 'tomorrow'
  text: GeneratedHoroscope
  title: string
}) {
  const c = freshCopy(locale)
  const labels = view === 'weekly' ? c.weeklySections : c.sections
  const s = text.sections
  return (
    <HoroscopePanel title={title}>
      <TextBox tone="lead">
        <p className="leading-relaxed text-ink/90">{s.overview}</p>
      </TextBox>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <TextBox tone="rose" title={labels.love} icon={<Heart aria-hidden />}>
          <p>{s.love}</p>
        </TextBox>
        <TextBox tone="emerald" title={labels.career} icon={<Briefcase aria-hidden />}>
          <p>{s.career}</p>
        </TextBox>
        <TextBox title={labels.money} icon={<Coins aria-hidden />}>
          <p>{s.money}</p>
        </TextBox>
        <TextBox title={labels.wellbeing} icon={<Leaf aria-hidden />}>
          <p>{s.wellbeing}</p>
        </TextBox>
      </div>
      <TextBox tone="violet" title={labels.tip} icon={<Lightbulb aria-hidden />}>
        <p className="italic text-ink/90">{s.tip}</p>
      </TextBox>
      <p className="pt-1 text-xs leading-relaxed text-ink-muted">{c.method}</p>
    </HoroscopePanel>
  )
}

/** The computed sky the text was written from, as plain lines. */
export function SkyFacts({ locale, view, text, date, className }: { locale: Locale; view: 'daily' | 'weekly' | 'tomorrow'; text: GeneratedHoroscope; date: string; className?: string }) {
  const c = freshCopy(locale)
  return (
    <section className={cn(panelClass, 'p-6 sm:p-8', className)}>
      <PanelHeading icon={<Orbit aria-hidden />} title={skyTitleFor(locale, view, date)} />
      <ul className="mt-5 space-y-2.5 text-[0.95rem] leading-relaxed text-ink/85">
        {factLines(locale, text.facts).map((line) => (
          <li key={line} className="border-l-2 border-accent/30 pl-3">
            {line}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-ink-muted">{c.skyNote}</p>
    </section>
  )
}

/** Link to tomorrow's page of the same sign (daily pages) or to the tomorrow hub. */
export function TomorrowTeaser({ locale, sign, signName, className }: { locale: Locale; sign?: WesternSign; signName?: string; className?: string }) {
  const c = freshCopy(locale)
  const target = sign ? href(locale, { key: 'tomorrowHoroscopeSign', sign }) : href(locale, { key: 'tomorrowHoroscope' })
  const label = sign && signName ? c.toTomorrow(signName) : c.tomorrowHubCta
  return (
    <section className={cn(panelClass, 'flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8', className)}>
      <div className="flex items-start gap-3.5">
        <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent ring-1 ring-accent/20 [&_svg]:size-5">
          <Sunrise />
        </span>
        <div>
          <h2 className="text-[1.25rem] font-[450] leading-tight text-ink">{c.tomorrowTeaserTitle}</h2>
          <p className="mt-1 text-ink-muted">{c.tomorrowTeaser}</p>
        </div>
      </div>
      <Link
        href={target}
        className="group inline-flex min-h-11 shrink-0 items-center gap-1.5 self-start rounded-full bg-ink px-5 text-sm font-semibold text-surface no-underline shadow-[var(--shadow-card)] transition hover:bg-ink/90 sm:self-center"
      >
        {label}
        <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
      </Link>
    </section>
  )
}
