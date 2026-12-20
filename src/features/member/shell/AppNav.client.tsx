'use client'

/**
 * App navigation of the logged-in areas (member area and partner portal), one component for
 * both so they read as one product:
 *  - lg+: a sticky sidebar panel — user card, grouped links with small overline labels,
 *    icon tiles and an ultraviolet active state, optional upsell card, sign-out.
 *  - phones/tablets: a floating dark glass tab bar (same recipe as the header pill) with
 *    the primary links + "more", which opens the full grouped navigation as a bottom sheet.
 * Section links (`#daily` …) jump to the dashboard's feature tabs: plain anchors while the
 * dashboard is open (native hashchange), router links from every other page.
 */
import * as Dialog from '@radix-ui/react-dialog'
import {
  BarChart3,
  Bookmark,
  CalendarDays,
  CalendarRange,
  Coins,
  CreditCard,
  FileText,
  Handshake,
  History,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Megaphone,
  Orbit,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  UserRound,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { useState, type MouseEvent, type ReactNode } from 'react'
import { useSignOutSubmit } from '@/shell/signOut.client'
import { cn } from '@/ui/cn'
import { announceSection, useHash } from './hash.client'

export type AppNavIcon =
  | 'overview'
  | 'readings'
  | 'recent'
  | 'newReading'
  | 'payments'
  | 'settings'
  | 'profile'
  | 'partner'
  | 'admin'
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'year'
  | 'astro'
  | 'stats'
  | 'promote'
  | 'referrals'
  | 'commissions'
  | 'statements'
  | 'account'

const ICONS: Record<AppNavIcon, LucideIcon> = {
  overview: LayoutDashboard,
  readings: Bookmark,
  recent: History,
  newReading: Sparkles,
  payments: CreditCard,
  settings: Settings,
  profile: UserRound,
  partner: Handshake,
  admin: ShieldCheck,
  daily: Sun,
  weekly: CalendarRange,
  monthly: CalendarDays,
  year: Sparkles,
  astro: Orbit,
  stats: BarChart3,
  promote: Megaphone,
  referrals: Users,
  commissions: Coins,
  statements: FileText,
  account: UserRound,
}

export interface AppNavItem {
  id: string
  label: string
  href: string
  icon: AppNavIcon
  /** Outside the [lang] app (plain <a>). */
  external?: boolean
  /** Active only on exactly this path without a ?tab (dashboard roots). */
  exact?: boolean
}

export interface AppNavGroup {
  label: string
  items: AppNavItem[]
}

function split(href: string) {
  const [rest, hash = ''] = href.split('#')
  const [path, query = ''] = rest.split('?')
  return { path, tab: new URLSearchParams(query).get('tab'), hash }
}

function useNavState() {
  const pathname = usePathname()
  const tab = useSearchParams().get('tab')
  const hash = useHash()
  /** 'page' for the current page, 'location' for the current dashboard section. */
  const current = (item: AppNavItem): 'page' | 'location' | undefined => {
    if (item.external) return undefined
    const h = split(item.href)
    if (h.hash) return pathname === h.path && !tab && hash === h.hash ? 'location' : undefined
    if (h.tab) return pathname === h.path && tab === h.tab ? 'page' : undefined
    if (item.exact) return pathname === h.path && !tab ? 'page' : undefined
    return pathname.startsWith(h.path) ? 'page' : undefined
  }
  /** Section anchors stay plain anchors while their page is open (native hash jump). */
  const plainAnchor = (item: AppNavItem) => {
    const h = split(item.href)
    return Boolean(h.hash) && pathname === h.path && !tab
  }
  /** The dashboard root while one of its sections is open: the link only closes the section. */
  const closesSection = (item: AppNavItem) => Boolean(item.exact) && !item.external && pathname === split(item.href).path && !tab && hash !== ''
  return { current, plainAnchor, closesSection }
}

/** Overline label of a nav group. */
const groupLabel = 'px-3 pb-2 text-[0.7rem] font-medium uppercase tracking-[0.16em] text-ink-muted'

export function AppNav({
  label,
  groups,
  primary,
  moreLabel,
  closeLabel,
  header,
  aside,
  footer,
}: {
  /** aria-label of the navigation (an existing string, e.g. "Mein Bereich"). */
  label: string
  groups: AppNavGroup[]
  /** Item ids shown in the phone tab bar (max. 4). */
  primary: string[]
  moreLabel: string
  closeLabel: string
  /** User card on top of the sidebar / sheet. */
  header?: ReactNode
  /** Upsell or info card under the links. */
  aside?: ReactNode
  /** Sign-out form at the bottom. */
  footer?: ReactNode
}) {
  const { current, plainAnchor, closesSection } = useNavState()
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  // Close the sheet on navigation: adjust state while rendering instead of in an effect.
  const [shownFor, setShownFor] = useState(pathname)
  if (shownFor !== pathname) {
    setShownFor(pathname)
    setOpen(false)
  }

  const linkFor = (item: AppNavItem, className: string, children: ReactNode, onClick?: () => void) => {
    const state = current(item)
    const props = {
      href: item.href,
      className: cn(className, state === 'page' && 'is-active', state === 'location' && 'is-section'),
      'aria-current': state,
      onClick: closesSection(item)
        ? (event: MouseEvent) => {
            event.preventDefault()
            announceSection('')
            window.scrollTo({ top: 0, behavior: 'auto' })
            onClick?.()
          }
        : onClick,
    }
    return item.external || plainAnchor(item) ? <a {...props}>{children}</a> : <Link {...props}>{children}</Link>
  }

  const list = (onNavigate?: () => void) => (
    <div className="space-y-7">
      {groups.map((group) => (
        <div key={group.label}>
          <p className={groupLabel}>{group.label}</p>
          <ul className="space-y-px">
            {group.items.map((item) => {
              const Icon = ICONS[item.icon]
              return (
                <li key={item.id}>
                  {linkFor(
                    item,
                    'group/item relative flex min-h-10 items-center gap-3 rounded-lg px-3 text-[0.9rem] text-ink-muted no-underline transition-colors duration-200 hover:text-ink [&.is-active]:bg-surface-sunken [&.is-active]:font-medium [&.is-active]:text-ink [&.is-section]:bg-surface-sunken [&.is-section]:font-medium [&.is-section]:text-ink',
                    <>
                      <Icon className="size-4 shrink-0" strokeWidth={1.6} aria-hidden />
                      <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    </>,
                    onNavigate,
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </div>
  )

  const primaryItems = primary.map((id) => groups.flatMap((g) => g.items).find((i) => i.id === id)).filter((i): i is AppNavItem => Boolean(i))
  const tab =
    'group/tab flex min-h-[3.75rem] flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[0.66rem] font-medium leading-tight text-ink-muted no-underline transition-colors hover:text-ink'
  /** Icon capsule of a tab: filled with the accent while its page is open (app tab bar). */
  const tabIcon =
    'grid h-8 w-14 place-items-center rounded-full transition-colors duration-200 group-[.is-active]/tab:bg-accent-soft group-[.is-active]/tab:text-accent group-data-[state=open]/tab:bg-accent-soft group-data-[state=open]/tab:text-accent'

  return (
    <>
      {/* Desktop sidebar. The aside stretches over the whole row (the layouts' grids align
          items to the start), so the sticky panel inside it stays put on screen while the
          content scrolls; on its own height it had no room to stick and scrolled away. */}
      <aside className="hidden lg:block lg:self-stretch">
        <div className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto [scrollbar-width:thin]">
          <nav aria-label={label}>
            {header ? <div className="mb-7">{header}</div> : null}
            <div>{list()}</div>
            {aside ? <div className="mt-7">{aside}</div> : null}
            {footer ? <div className="mt-6 border-t border-line pt-3">{footer}</div> : null}
          </nav>
        </div>
      </aside>

      {/* Phone / tablet: floating tab bar + bottom sheet */}
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <nav aria-label={label} className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
          <div className="mx-auto max-w-lg rounded-[1.75rem] bg-surface-raised/90 px-1.5 shadow-[var(--shadow-float)] ring-1 ring-line backdrop-blur-xl">
            <ul className="flex">
              {primaryItems.map((item) => {
                const Icon = ICONS[item.icon]
                return (
                  <li key={item.id} className="min-w-0 flex-1">
                    {linkFor(
                      item,
                      cn(tab, '[&.is-active]:font-semibold [&.is-active]:text-ink'),
                      <>
                        <span className={tabIcon}>
                          <Icon className="size-5" strokeWidth={1.7} aria-hidden />
                        </span>
                        <span className="w-full truncate text-center">{item.label}</span>
                      </>,
                    )}
                  </li>
                )
              })}
              <li className="min-w-0 flex-1">
                <Dialog.Trigger className={cn(tab, 'w-full data-[state=open]:text-ink')}>
                  <span className={tabIcon}>
                    <LayoutGrid className="size-5" strokeWidth={1.7} aria-hidden />
                  </span>
                  <span className="w-full truncate text-center">{moreLabel}</span>
                </Dialog.Trigger>
              </li>
            </ul>
          </div>
        </nav>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/30 lg:hidden" />
          <Dialog.Content className="fixed inset-x-0 bottom-0 z-50 flex max-h-[88dvh] flex-col overflow-hidden rounded-t-3xl bg-surface shadow-[var(--shadow-float)] ring-1 ring-line data-[state=open]:animate-fade-up motion-reduce:data-[state=open]:animate-none sm:inset-x-auto sm:left-1/2 sm:w-[30rem] sm:-translate-x-1/2 lg:hidden">
            <div aria-hidden className="lumen-aurora pointer-events-none absolute inset-x-0 top-0 h-40 opacity-50 blur-2xl" />
            <div className="relative flex shrink-0 items-center justify-between gap-3 px-5 pb-2 pt-3">
              <span aria-hidden className="absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-ink/15 dark:bg-white/20" />
              <Dialog.Title className="pt-3 font-serif text-2xl text-ink">{label}</Dialog.Title>
              <Dialog.Close
                className="mt-3 grid size-11 shrink-0 place-items-center rounded-full bg-surface-raised text-ink ring-1 ring-line transition hover:ring-accent/40"
                aria-label={closeLabel}
              >
                <X className="size-5" aria-hidden />
              </Dialog.Close>
            </div>
            <Dialog.Description className="sr-only">{moreLabel}</Dialog.Description>
            <nav aria-label={label} className="relative flex-1 overflow-y-auto px-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-2">
              {header ? <div className="mb-4">{header}</div> : null}
              <div>{list(() => setOpen(false))}</div>
              {aside ? <div className="mt-4">{aside}</div> : null}
              {footer ? <div className="mt-5 border-t border-line pt-3">{footer}</div> : null}
            </nav>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  )
}

/** Sign-out row (POST /api/auth/signout), shared by both areas. */
export function SignOutButton({ label }: { label: string }) {
  const signOut = useSignOutSubmit(label)
  return (
    <form action="/api/auth/signout" method="post" onSubmit={signOut}>
      <button
        type="submit"
        className="group flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-left text-[0.9rem] text-ink-muted transition-colors hover:text-ink"
      >
        <LogOut className="size-4 shrink-0" strokeWidth={1.6} aria-hidden />
        {label}
      </button>
    </form>
  )
}
