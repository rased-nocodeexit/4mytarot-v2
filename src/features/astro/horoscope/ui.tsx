/**
 * Server building blocks shared by the daily, weekly and life-area horoscope pages
 * (v1 used the same header, teaser and sign navigation on all three), on the page kit:
 * PageHeader with the sign's astrolabe, a reading panel set for long-form comfort, the ink
 * CtaPanel for the premium teaser and the sign switcher as chips.
 */
import Link from 'next/link'
import type { ReactNode } from 'react'
import { Activity, ArrowLeft, ArrowRight, Briefcase, Calendar, CalendarDays, Coins, Heart, Sparkles, Sun, Sunrise } from 'lucide-react'
import { LIFE_AREAS as LIFE_AREA_LIST, getLifeAreaName } from '@core/data/lifeAreaHoroscopeTexts'
import { ZODIAC_SIGNS, type ZodiacSign } from '@core/data/zodiacSigns'
import type { LifeArea, WesternSign } from '@/routes/astro'
import type { Locale } from '@/routes/locales'
import { href, hrefOrNull } from '@/routes/registry'
import { cn } from '@/ui/cn'
import { CtaPanel, PageHeader, h2Class, h3Class, panelClass } from '@/ui/page'
import { ButtonLink } from '@/ui/primitives'
import { CtaFeatures, Medallion, MetaPill, SignBadge, SignChip } from '../lumen'
import { freshCopy } from '../fresh/copy'
import { monthlyCopy } from '../monthly/copy'
import { WESTERN_TINTS } from '../zodiac/tints'
import { HideForPremium } from './personal.client'
import { formatDay, noonOf } from './server'

export const signData = (sign: WesternSign) => ZODIAC_SIGNS.find((s) => s.key === sign) as ZodiacSign

export function BackToOverview({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full py-1 pl-1.5 pr-4 text-sm font-semibold text-ink-muted no-underline transition hover:text-accent"
    >
      <span aria-hidden className="grid size-8 place-items-center rounded-full bg-surface-raised shadow-[var(--shadow-card)] ring-1 ring-line">
        <ArrowLeft className="size-4" />
      </span>
      {label}
    </Link>
  )
}

/**
 * Sign hero on the page kit: overline pill, the page's h1, date and element pills, the
 * decorative week strip; the sign's astrolabe (its glyph lit in the ring) on desktop.
 */
export function HoroscopeHeader({
  sign,
  eyebrow,
  eyebrowIcon,
  title,
  date,
  elementLabel,
  strip,
}: {
  sign: WesternSign
  eyebrow: ReactNode
  eyebrowIcon?: ReactNode
  title: ReactNode
  date: ReactNode
  elementLabel?: string
  /** Decorative weekday strip under the date. */
  strip?: ReactNode
}) {
  const data = signData(sign)
  const tint = WESTERN_TINTS[data.element]
  return (
    <PageHeader
      className="pb-8 pt-6 sm:pb-10 sm:pt-8"
      eyebrow={
        <>
          <span aria-hidden className="[&_svg]:size-3.5">
            {eyebrowIcon ?? <Sparkles />}
          </span>
          {eyebrow}
        </>
      }
      title={title}
      artOnMobile={false}
      art={
        <Medallion
          tint={tint}
          symbol={data.symbol}
          ring={ZODIAC_SIGNS.map((s) => ({ key: s.key, symbol: s.symbol, tint: WESTERN_TINTS[s.element], active: s.key === sign }))}
          className="max-w-[21rem]"
        />
      }
    >
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <SignBadge tint={tint} symbol={data.symbol} size="sm" className="lg:hidden" />
        <MetaPill>
          <Calendar className="size-4 text-accent" aria-hidden />
          {date}
        </MetaPill>
        {elementLabel ? <MetaPill className={cn(tint.panel, tint.text)}>{elementLabel}</MetaPill> : null}
      </div>
      {strip}
    </PageHeader>
  )
}

/** The reading panel for the public horoscope text: generous measure and leading. */
export function HoroscopePanel({ title, icon, children }: { title: ReactNode; icon?: ReactNode; children: ReactNode }) {
  return (
    <section className={cn(panelClass, 'relative isolate overflow-hidden p-5 sm:p-8 lg:p-10')}>
      <div aria-hidden className="lumen-aurora pointer-events-none absolute -right-32 -top-40 -z-10 h-72 w-[30rem] opacity-40 blur-3xl" />
      <div className="flex items-center gap-3.5">
        <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(135deg,var(--color-uv-500),var(--color-uv-700))] text-white shadow-[var(--shadow-glow)] [&_svg]:size-5">
          {icon ?? <Sparkles />}
        </span>
        <h2 className={h3Class}>{title}</h2>
      </div>
      <div className="mt-7 space-y-3">{children}</div>
    </section>
  )
}

const BOX_TONES = {
  muted: 'bg-surface-sunken/70 ring-line',
  lead: '',
  violet: 'bg-accent-soft ring-accent/20',
  emerald: 'bg-[hsl(150_45%_95%)] ring-[hsl(150_32%_84%)] dark:bg-[hsl(155_30%_10%)] dark:ring-[hsl(155_28%_20%)]',
  rose: 'bg-[hsl(18_100%_96%)] ring-[hsl(16_85%_88%)] dark:bg-[hsl(12_38%_12%)] dark:ring-[hsl(12_40%_22%)]',
} as const
const ICON_TONES: Record<keyof typeof BOX_TONES, string> = {
  muted: 'text-accent',
  lead: 'text-accent',
  violet: 'text-accent',
  emerald: 'text-[hsl(155_60%_26%)] dark:text-[hsl(150_55%_72%)]',
  rose: 'text-[hsl(12_72%_40%)] dark:text-[hsl(16_100%_78%)]',
}

/**
 * One block of the reading. `lead` is the opening theme, set large in the serif with a
 * gradient rule; the other tones are soft cards with an icon and a sans heading.
 */
export function TextBox({
  title,
  icon,
  tone = 'muted',
  children,
}: {
  title?: ReactNode
  icon?: ReactNode
  tone?: keyof typeof BOX_TONES
  children: ReactNode
}) {
  if (tone === 'lead') {
    return (
      <div className="relative pb-4 pl-5 sm:pl-7 [&_p]:font-serif [&_p]:text-[1.3rem] [&_p]:leading-[1.55] [&_p]:tracking-[-0.005em] [&_p]:text-ink sm:[&_p]:text-[1.5rem]">
        <span aria-hidden className="absolute inset-y-1 left-0 w-1 rounded-full bg-[linear-gradient(var(--color-uv-500),var(--color-ember-500))]" />
        {title ? <h3 className="mb-2 font-sans text-base font-bold tracking-normal text-ink">{title}</h3> : null}
        {children}
      </div>
    )
  }
  return (
    <div className={cn('relative rounded-3xl p-5 ring-1 sm:p-6 [&_p]:text-[1rem] [&_p]:leading-[1.75] [&_p]:text-ink/85', BOX_TONES[tone])}>
      <div className="flex items-start gap-3.5">
        {icon ? (
          <span className={cn('grid size-9 shrink-0 place-items-center rounded-full bg-surface-raised shadow-[var(--shadow-card)] ring-1 ring-line [&_svg]:size-[1.05rem]', ICON_TONES[tone])}>
            {icon}
          </span>
        ) : null}
        <div className="min-w-0 self-center">
          {title ? <h3 className="mb-1.5 font-sans text-[1.02rem] font-bold tracking-normal text-ink">{title}</h3> : null}
          {children}
        </div>
      </div>
    </div>
  )
}

/** v1 premium teaser as the page kit's ink CtaPanel (hidden for premium users after hydration). */
export function PremiumTeaser({
  title,
  description,
  features,
  cta,
  href,
  className,
}: {
  title: string
  description: string
  features?: string[]
  cta: string
  href: string
  /** Kept for callers; the CtaPanel carries the Lumen star. */
  icon?: ReactNode
  className?: string
}) {
  return (
    <HideForPremium>
      <CtaPanel
        className={cn('my-0 sm:my-0', className)}
        title={title}
        text={description}
        action={
          <ButtonLink href={href} size="lg">
            {cta}
            <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        }
        aside={features?.length ? <CtaFeatures items={features} /> : undefined}
      />
    </HideForPremium>
  )
}

/** Sign switcher: every sign as a chip (orb + name), the current sign as an ink chip. */
export function SignQuickNav({
  title,
  ariaLabel,
  current,
  hrefFor,
  nameOf,
  includeCurrent = false,
}: {
  title?: string
  ariaLabel?: string
  current: WesternSign
  hrefFor: (sign: WesternSign) => string
  nameOf: (sign: WesternSign) => string
  includeCurrent?: boolean
  /** Kept for callers; chips always show the full name. */
  showAbbreviation?: boolean
}) {
  const signs = ZODIAC_SIGNS.filter((s) => includeCurrent || s.key !== current)
  return (
    <nav aria-label={ariaLabel ?? title} className="py-10 sm:py-14">
      {title ? <h2 className={cn(h2Class, 'mb-8 sm:mb-10')}>{title}</h2> : null}
      <ul className="grid grid-cols-2 gap-2 min-[520px]:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {signs.map((s) => {
          const key = s.key as WesternSign
          return (
            <li key={s.key}>
              <SignChip href={hrefFor(key)} tint={WESTERN_TINTS[s.element]} symbol={s.symbol} name={nameOf(key)} current={key === current} />
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

/**
 * Period switcher under the sign hero: today, this week and the four life areas of the
 * same sign, as a segmented control of real links (the track scrolls sideways on phones).
 */
export function PeriodSwitcher({ label, items }: { label: string; items: { href: string; label: string; icon?: ReactNode; current?: boolean }[] }) {
  return (
    <nav aria-label={label} className="-mx-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:px-0">
      <ul className="inline-flex min-w-max gap-1 rounded-full bg-surface-raised p-1.5 shadow-[var(--shadow-card)] ring-1 ring-line">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={item.current ? 'page' : undefined}
              className={cn(
                'inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-semibold no-underline transition',
                item.current ? 'bg-ink text-surface shadow-[var(--shadow-card)]' : 'text-ink-muted hover:bg-surface-sunken hover:text-ink',
              )}
            >
              {item.icon ? (
                <span aria-hidden className={cn('text-base leading-none [&_svg]:size-4', !item.current && 'text-accent')}>
                  {item.icon}
                </span>
              ) : null}
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

const AREA_ICON = { love: Heart, career: Briefcase, finance: Coins, health: Activity } as const

/**
 * Items of the period switcher for one sign; `current` is 'day', 'tomorrow', 'week', 'month' or a life area
 * ('year': none of these, the yearly page adds its own item). The monthly tab appears only in
 * languages with monthly pages (src/routes/monthly.ts).
 */
export function periodItems(locale: Locale, sign: WesternSign, current: 'day' | 'tomorrow' | 'week' | 'month' | 'year' | LifeArea, labels: { daily: string; weekly: string }) {
  const monthly = hrefOrNull(locale, { key: 'monthlyHoroscopeSign', sign })
  const monthlyLabel = monthlyCopy(locale)?.tab
  return [
    { href: href(locale, { key: 'dailyHoroscopeSign', sign }), label: labels.daily, icon: <Sun />, current: current === 'day' },
    { href: href(locale, { key: 'tomorrowHoroscopeSign', sign }), label: freshCopy(locale).tomorrowLabel, icon: <Sunrise />, current: current === 'tomorrow' },
    { href: href(locale, { key: 'weeklyHoroscopeSign', sign }), label: labels.weekly, icon: <Calendar />, current: current === 'week' },
    ...(monthly && monthlyLabel ? [{ href: monthly, label: monthlyLabel, icon: <CalendarDays />, current: current === 'month' }] : []),
    ...LIFE_AREA_LIST.map((a) => {
      const Icon = AREA_ICON[a.key]
      return {
        href: href(locale, { key: 'lifeAreaHoroscope', area: a.key, sign }),
        label: getLifeAreaName(a.key, locale),
        icon: <Icon />,
        current: current === a.key,
      }
    }),
  ]
}

/**
 * Weekday pills for the horoscope hero (decorative, aria-hidden): Monday to Sunday of the
 * current week, the active day(s) filled. Labels come from Intl, no new copy.
 */
export function WeekStrip({ monday, active, intl }: { monday: string; active: 'week' | string; intl: string }) {
  const start = noonOf(monday).getTime()
  const days = Array.from({ length: 7 }, (_, i) => new Date(start + i * 86_400_000).toISOString().slice(0, 10))
  return (
    <ol aria-hidden className="mt-6 flex max-w-md gap-1.5">
      {days.map((day) => {
        const on = active === 'week' || active === day
        return (
          <li
            key={day}
            className={cn(
              'grid min-w-0 flex-1 basis-0 place-items-center rounded-2xl px-1 py-2 text-center transition',
              on
                ? active === 'week'
                  ? 'bg-accent text-accent-ink shadow-[var(--shadow-card)]'
                  : 'bg-ink text-surface shadow-[var(--shadow-float)]'
                : 'bg-surface-raised/80 text-ink-muted ring-1 ring-line backdrop-blur',
            )}
          >
            <span className="text-[0.6rem] font-bold uppercase tracking-[0.12em] opacity-80">{formatDay(day, intl, { weekday: 'short' }).replace(/\.$/, '')}</span>
            <span className="font-serif text-lg leading-tight tabular-nums">{formatDay(day, intl, { day: 'numeric' }).replace(/\.$/, '')}</span>
          </li>
        )
      })}
    </ol>
  )
}
