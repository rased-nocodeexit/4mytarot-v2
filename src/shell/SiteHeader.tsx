import Link from 'next/link'
import { ArrowRight, ChevronDown, Crown } from 'lucide-react'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { Logo } from '@/ui/Logo'
import { CardArt, overlineClass } from '@/ui/page'
import { buttonClass } from '@/ui/primitives'
import { AccountButton } from './AccountButton'
import { LanguageSwitcher } from './LanguageSwitcher'
import { MenuDismiss } from './MenuDismiss.client'
import { MobileMenu } from './MobileMenu'
import type { NavGroup, NavModel } from './navigation'
import { ThemeToggle } from './ThemeToggle'

type Menu = NavModel['menus'][number]

/** The artwork shown in a menu's panel. */
const MENU_CARDS: Record<Menu['id'], [number, number, number] | null> = {
  tarot: [1, 10, 2],
  astrology: [18, 19, 21],
  more: null,
}

const navItem =
  'relative flex h-full items-center gap-1 px-3.5 text-[0.9rem] text-ink-muted no-underline transition-colors duration-200 hover:text-ink'

/**
 * Site header (Nocturne): a floating glass bar over the page's aurora light.
 * Logo left, text navigation, controls and the one ink button right. Tarot / Astrologie /
 * Mehr open a glass sheet under the bar: artwork and the entry point on the left, plain
 * link columns on the right. Server-rendered: every link is an <a href> in the HTML; sheets
 * open on hover and keyboard focus with CSS only; the mobile menu is a small client island.
 */
export function SiteHeader({ locale, nav }: { locale: Locale; nav: NavModel }) {
  const prices = nav.menus[2].groups[0].links[0]
  return (
    <header className="site-header sticky top-0 z-40 border-b border-line bg-surface/70 backdrop-blur-xl">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-surface"
      >
        {nav.labels.skip}
      </a>
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-8 px-5 sm:px-8 lg:px-12">
        <Link href={nav.home} className="flex shrink-0 items-center no-underline" aria-label="4mytarot.com">
          <Logo eager className="h-8" />
        </Link>

        <nav aria-label="Main" data-site-nav className="group/nav hidden h-full items-center lg:flex">
          <MenuDismiss />
          {nav.menus.map((menu) => (
            <div key={menu.id} className="group flex h-full items-center">
              <button
                type="button"
                aria-haspopup="true"
                className={cn(
                  navItem,
                  'after:absolute after:inset-x-3.5 after:bottom-[-1px] after:h-px after:origin-left after:scale-x-0 after:bg-accent after:transition-transform after:duration-300 group-hover:text-ink group-hover:after:scale-x-100 group-has-[:focus-visible]:text-ink group-has-[:focus-visible]:after:scale-x-100',
                )}
              >
                {menu.label}
                <ChevronDown aria-hidden className="size-3.5 opacity-50 transition duration-300 group-hover:rotate-180 group-has-[:focus-visible]:rotate-180" />
              </button>
              <Sheet menu={menu} nav={nav} />
            </div>
          ))}
          <Link href={prices.href} className={navItem}>
            {prices.label}
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-0.5">
          <LanguageSwitcher locale={locale} label={nav.labels.language} />
          <ThemeToggle
            label={nav.labels.themeToggle}
            options={{
              light: nav.labels.themeLight,
              dark: nav.labels.themeDark,
              system: nav.labels.themeSystem,
              lightEnabled: nav.labels.themeLightEnabled,
              darkEnabled: nav.labels.themeDarkEnabled,
              systemEnabled: nav.labels.themeSystemEnabled,
            }}
          />
          <AccountButton
            locale={locale}
            labels={{
              login: nav.labels.login,
              myAccount: nav.labels.myAccount,
              logout: nav.labels.logout,
              profile: nav.labels.profile,
              partner: nav.labels.partner,
              newWeeklyImpulse: nav.labels.newWeeklyImpulse,
              newMonthlyMessage: nav.labels.newMonthlyMessage,
            }}
            links={nav.account}
          />
          <Link href={nav.readingCta.href} className={buttonClass('primary', 'sm', 'ml-2 hidden h-10 px-5 sm:inline-flex')}>
            {nav.readingCta.label}
          </Link>
          <MobileMenu nav={nav} locale={locale} />
        </div>
      </div>
    </header>
  )
}

/** Full-width sheet under the bar. */
function Sheet({ menu, nav }: { menu: Menu; nav: NavModel }) {
  const cards = MENU_CARDS[menu.id]
  const lead = menu.id === 'tarot' ? nav.readingCta : menu.groups[0].links[0]
  return (
    <div className="invisible absolute inset-x-0 top-full opacity-0 transition duration-300 group-hover:visible group-hover:opacity-100 group-has-[:focus-visible]:visible group-has-[:focus-visible]:opacity-100 group-data-[menu-closed]/nav:invisible! group-data-[menu-closed]/nav:opacity-0!">
      <div className="relative isolate overflow-hidden border-b border-line bg-surface/95 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.9)] backdrop-blur-xl">
        <span aria-hidden className="aurora pointer-events-none absolute inset-0 -z-10 opacity-70 blur-3xl" />
        <div className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 lg:px-12">
          {cards ? (
            <div className="grid grid-cols-[15rem_1fr] gap-14">
              <Link href={lead.href} className="group/feat flex flex-col no-underline">
                <span aria-hidden className="grid grid-cols-3 items-end gap-2.5 pt-3">
                  {cards.map((id, i) => (
                    <span key={id} className={cn('block transition-transform duration-500', i === 1 && '-translate-y-3 group-hover/feat:-translate-y-4')}>
                      <CardArt cardId={id} sizes="80px" />
                    </span>
                  ))}
                </span>
                <span className="mt-6 font-serif text-[1.7rem] leading-tight text-ink">{menu.id === 'tarot' ? menu.groups[0].title : lead.label}</span>
                <span className="mt-2 inline-flex items-center gap-1.5 text-sm text-ink-muted transition-colors group-hover/feat:text-ink">
                  {menu.id === 'tarot' ? lead.label : menu.label}
                  <ArrowRight className="size-4 transition-transform group-hover/feat:translate-x-1" aria-hidden />
                </span>
              </Link>
              <div className="grid grid-cols-3 gap-10">
                {menu.groups.map((group) => (
                  <Column key={group.title} group={group} />
                ))}
              </div>
              {menu.id === 'astrology' ? <PremiumStrip premium={nav.astrologyPremium} /> : null}
            </div>
          ) : (
            <ul className="grid grid-cols-5 gap-10">
              {menu.groups[0].links.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="group/link flex items-center justify-between border-t border-line pt-4 font-serif text-[1.4rem] text-ink no-underline transition-colors hover:border-accent">
                    {item.label}
                    <ArrowRight className="size-4 text-ink-muted transition group-hover/link:translate-x-1 group-hover/link:text-ink" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}

/** v1 astrology mega menu: the gold Premium box along the bottom of the sheet. */
function PremiumStrip({ premium }: { premium: NavModel['astrologyPremium'] }) {
  return (
    <div className="col-span-2 flex items-center gap-5 rounded-2xl bg-[linear-gradient(90deg,color-mix(in_oklab,var(--aura-1)_14%,transparent),color-mix(in_oklab,var(--aura-1)_4%,transparent))] px-5 py-4 ring-1 ring-inset ring-[color-mix(in_oklab,var(--aura-1)_35%,transparent)]">
      <span className="flex shrink-0 items-center gap-2 font-semibold text-accent">
        <Crown className="size-5" aria-hidden />
        {premium.title}
      </span>
      <p className="flex-1 text-sm text-ink-muted">{premium.description}</p>
      <Link href={premium.cta.href} className={buttonClass('primary', 'sm', 'h-10 shrink-0 px-5')}>
        {premium.cta.label}
      </Link>
    </div>
  )
}

const sheetLink = '-mx-2.5 block rounded-lg px-2.5 py-1.5 text-[0.92rem] text-ink/85 no-underline transition-colors hover:bg-ink/[0.06] hover:text-ink'

/** A link of a sheet column, with v1's one-line description under it where there is one. */
function SheetLink({ item }: { item: NavGroup['links'][number] }) {
  return (
    <Link href={item.href} className={sheetLink}>
      {item.label}
      {item.description ? <span className="mt-0.5 block text-[0.78rem] leading-snug text-ink-muted">{item.description}</span> : null}
    </Link>
  )
}

/** One column: the pages first, then a compact grid for the twelve signs, then the rest. */
function Column({ group }: { group: NavGroup }) {
  const firstSign = group.links.findIndex((l) => !l.icon)
  const split = firstSign < 0 ? group.links.length : firstSign
  const before = group.links.slice(0, split)
  const signs = group.links.filter((l) => !l.icon)
  const after = group.links.slice(split).filter((l) => l.icon)
  return (
    <div>
      <p className={cn(overlineClass, 'mb-3 border-b border-line pb-3 text-accent')}>{group.title}</p>
      <ul>
        {before.map((item) => (
          <li key={item.href}>
            <SheetLink item={item} />
          </li>
        ))}
      </ul>
      {signs.length ? (
        <ul className="my-2 grid grid-cols-2 gap-x-4 border-y border-line py-2">
          {signs.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="flex items-center gap-2 py-1 text-[0.84rem] text-ink-muted no-underline transition-colors hover:text-ink">
                {item.glyph ? (
                  <span aria-hidden className="w-4 text-highlight">
                    {item.glyph}
                  </span>
                ) : null}
                <span className="truncate">{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
      {after.length ? (
        <ul>
          {after.map((item) => (
            <li key={item.href}>
              <SheetLink item={item} />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
