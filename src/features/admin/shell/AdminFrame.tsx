'use client'

import * as Collapsible from '@radix-ui/react-collapsible'
import * as RD from '@radix-ui/react-dialog'
import * as DM from '@radix-ui/react-dropdown-menu'
import * as Tooltip from '@radix-ui/react-tooltip'
import {
  Book,
  BookOpen,
  Bug,
  ChartColumn,
  ChevronRight,
  ChevronsUpDown,
  Code2,
  ExternalLink,
  FileText,
  Grid3X3,
  Handshake,
  History,
  Image as ImageIcon,
  Inbox,
  Languages,
  LayoutDashboard,
  Layers,
  LogOut,
  Mail,
  Megaphone,
  MapPin,
  Menu,
  PanelLeft,
  Search,
  Share2,
  Shield,
  Sparkles,
  TrendingUp,
  Ticket,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState, useTransition, type ReactNode } from 'react'
import { useI18n } from '@/i18n/client'
import { LOCALES, LOCALE_NAMES, type Locale } from '@/routes/locales'
import { ThemeToggle } from '@/shell/ThemeToggle'
import { cn } from '@/ui/cn'
import { setAdminLanguage } from '../actions/core'
import { ADMIN_NAV, activeNavId, type AdminNavGroup, type AdminNavItem } from '../nav'
import { ConfirmProvider } from '../ui/dialog'
import { Toaster } from '../ui/toast'

const ICONS: Record<string, LucideIcon> = {
  dashboard: LayoutDashboard,
  chart: ChartColumn,
  file: FileText,
  image: ImageIcon,
  book: Book,
  bookOpen: BookOpen,
  users: Users,
  ticket: Ticket,
  handshake: Handshake,
  mail: Mail,
  inbox: Inbox,
  grid: Grid3X3,
  layers: Layers,
  sparkles: Sparkles,
  trending: TrendingUp,
  bug: Bug,
  search: Search,
  map: MapPin,
  share: Share2,
  code: Code2,
  megaphone: Megaphone,
  languages: Languages,
  history: History,
  shield: Shield,
}

const RAIL_KEY = '4m-admin-rail'
const GROUPS_KEY = '4m-admin-groups'

function initials(email: string) {
  return email.slice(0, 2).toUpperCase()
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}
function writeJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {}
}

const iconButton =
  'grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-ink-muted transition-colors hover:bg-ink/[0.06] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1'

// ---------------------------------------------------------------------------
// Navigation
// ---------------------------------------------------------------------------

function itemClass(current: boolean, touch?: boolean) {
  return cn(
    'group/item relative flex items-center gap-2.5 rounded-lg px-2 text-[0.8125rem] leading-5 no-underline transition-colors duration-150 focus-visible:outline-2 focus-visible:-outline-offset-1',
    touch ? 'h-10' : 'h-8',
    current
      ? 'bg-surface-raised font-medium text-ink shadow-[var(--sh-pop)] ring-1 ring-line'
      : 'text-ink-muted hover:bg-ink/[0.055] hover:text-ink',
  )
}

function NavLinkItem({ item, current, touch, onNavigate }: { item: AdminNavItem; current: boolean; touch?: boolean; onNavigate?: () => void }) {
  const { t } = useI18n()
  const Icon = ICONS[item.icon] ?? FileText
  return (
    <Link href={item.href} onClick={onNavigate} aria-current={current ? 'page' : undefined} className={itemClass(current, touch)}>
      <Icon className={cn('size-4 shrink-0 transition-colors', current ? 'text-accent' : 'text-ink-muted/80 group-hover/item:text-ink')} strokeWidth={1.75} aria-hidden />
      <span className="min-w-0 flex-1 truncate">{t(item.labelKey)}</span>
      {current ? <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-accent" /> : null}
    </Link>
  )
}

/** One collapsible group (Radix Collapsible): label row with a chevron, the links below. */
function NavGroup({
  group,
  active,
  open,
  onOpenChange,
  touch,
  onNavigate,
}: {
  group: AdminNavGroup
  active: string
  open: boolean
  onOpenChange: (open: boolean) => void
  touch?: boolean
  onNavigate?: () => void
}) {
  const { t } = useI18n()
  // A single-link group (the dashboard) needs no header.
  if (group.items.length === 1) {
    return (
      <ul>
        <li>
          <NavLinkItem item={group.items[0]} current={group.items[0].id === active} touch={touch} onNavigate={onNavigate} />
        </li>
      </ul>
    )
  }
  return (
    <Collapsible.Root open={open} onOpenChange={onOpenChange}>
      <Collapsible.Trigger
        className={cn(
          'group/trigger flex w-full cursor-pointer items-center gap-1 rounded-lg px-2 text-left text-[0.6875rem] font-medium tracking-[0.06em] text-ink-muted uppercase transition-colors hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-1',
          touch ? 'h-9' : 'h-7',
        )}
      >
        <span className="flex-1 truncate">{t(group.labelKey)}</span>
        <ChevronRight
          className="size-3 opacity-60 transition-[transform,opacity] duration-200 group-hover/trigger:opacity-100 group-data-[state=open]/trigger:rotate-90"
          aria-hidden
        />
      </Collapsible.Trigger>
      <Collapsible.Content className="overflow-hidden data-[state=closed]:animate-[admin-collapse_180ms_ease-out] data-[state=open]:animate-[admin-expand_180ms_ease-out]">
        <ul className="flex flex-col gap-0.5 pt-0.5 pb-1">
          {group.items.map((item) => (
            <li key={item.id}>
              <NavLinkItem item={item} current={item.id === active} touch={touch} onNavigate={onNavigate} />
            </li>
          ))}
        </ul>
      </Collapsible.Content>
    </Collapsible.Root>
  )
}

/** Full navigation: collapsible groups; the group of the current page is always open. */
function NavList({ onNavigate, touch }: { onNavigate?: () => void; touch?: boolean }) {
  const { t } = useI18n()
  const pathname = usePathname()
  const active = activeNavId(pathname)
  const activeGroup = ADMIN_NAV.find((g) => g.items.some((i) => i.id === active))?.id
  const [closed, setClosed] = useState<string[]>([])
  useEffect(() => {
    // The stored choice exists only in the browser, so it is read after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setClosed(readJson<string[]>(GROUPS_KEY, []))
  }, [])
  const toggle = (id: string, open: boolean) => {
    const next = open ? closed.filter((g) => g !== id) : [...closed.filter((g) => g !== id), id]
    setClosed(next)
    writeJson(GROUPS_KEY, next)
  }
  return (
    <nav aria-label={t('adminv2.mainNav')} className="flex flex-col gap-4 px-3 py-3">
      {ADMIN_NAV.map((group) => (
        <NavGroup
          key={group.id}
          group={group}
          active={active}
          open={group.id === activeGroup || !closed.includes(group.id)}
          onOpenChange={(open) => toggle(group.id, open)}
          touch={touch}
          onNavigate={onNavigate}
        />
      ))}
    </nav>
  )
}

/** Icon rail (collapsed sidebar): every page as an icon with a tooltip, groups split by hairlines. */
function NavRail() {
  const { t } = useI18n()
  const pathname = usePathname()
  const active = activeNavId(pathname)
  return (
    <nav aria-label={t('adminv2.mainNav')} className="flex flex-col items-center px-2 py-3">
      {ADMIN_NAV.map((group, gi) => (
        <ul key={group.id} className={cn('flex flex-col gap-0.5', gi > 0 && 'mt-2.5 border-t border-line pt-2.5')}>
          {group.items.map((item) => {
            const Icon = ICONS[item.icon] ?? FileText
            const current = item.id === active
            return (
              <li key={item.id}>
                <Tooltip.Root>
                  <Tooltip.Trigger asChild>
                    <Link
                      href={item.href}
                      aria-label={t(item.labelKey)}
                      aria-current={current ? 'page' : undefined}
                      className={cn(
                        'grid size-9 place-items-center rounded-lg no-underline transition-colors focus-visible:outline-2 focus-visible:-outline-offset-1',
                        current ? 'bg-surface-raised text-accent shadow-[var(--sh-pop)] ring-1 ring-line' : 'text-ink-muted hover:bg-ink/[0.055] hover:text-ink',
                      )}
                    >
                      <Icon className="size-4" strokeWidth={1.75} aria-hidden />
                    </Link>
                  </Tooltip.Trigger>
                  <Tooltip.Portal>
                    <Tooltip.Content
                      side="right"
                      sideOffset={8}
                      className="z-50 rounded-md bg-ink px-2 py-1 text-xs font-medium text-surface shadow-[var(--shadow-float)] data-[state=delayed-open]:animate-[admin-fade_120ms_ease-out]"
                    >
                      {t(item.labelKey)}
                    </Tooltip.Content>
                  </Tooltip.Portal>
                </Tooltip.Root>
              </li>
            )
          })}
        </ul>
      ))}
    </nav>
  )
}

function Brand({ compact }: { compact?: boolean }) {
  const { t } = useI18n()
  return (
    <Link href="/admin/" className="flex min-w-0 items-center gap-2.5 no-underline" aria-label={`4mytarot ${t('admin.chrome.admin')}`}>
      <span
        aria-hidden
        className="grid size-8 shrink-0 place-items-center rounded-[0.625rem] bg-[linear-gradient(135deg,hsl(46_88%_84%),hsl(40_66%_56%)_55%,hsl(45_84%_78%))] text-[1.15rem] leading-none text-[hsl(40_8%_9%)] shadow-[inset_0_1px_0_hsl(0_0%_100%/0.5),var(--sh-pop)] [font-family:var(--font-display-stack)]"
      >
        4
      </span>
      {compact ? null : (
        <span className="min-w-0 leading-tight">
          <span className="block truncate text-[0.8125rem] font-semibold tracking-[-0.01em] text-ink">4mytarot</span>
          <span className="block truncate text-[0.6875rem] text-ink-muted">{t('admin.chrome.admin')}</span>
        </span>
      )}
    </Link>
  )
}

// ---------------------------------------------------------------------------
// Header controls
// ---------------------------------------------------------------------------

const MENU_ITEM =
  'flex min-h-8 w-full cursor-default items-center gap-2 rounded-md px-2 text-left text-[0.8125rem] text-ink no-underline outline-none data-[highlighted]:bg-ink/[0.07]'
const MENU_PANEL =
  'z-50 min-w-56 rounded-xl bg-surface-raised p-1 text-[0.8125rem] text-ink shadow-[var(--shadow-float)] ring-1 ring-line data-[state=open]:animate-[admin-menu_140ms_ease-out]'
const BAR_ITEM =
  'h-8 items-center gap-1.5 rounded-lg px-2.5 text-[0.8125rem] text-ink-muted no-underline transition-colors hover:bg-ink/[0.06] hover:text-ink'

function LanguageMenu({ locale }: { locale: Locale }) {
  const { t } = useI18n()
  const router = useRouter()
  const [pending, start] = useTransition()
  return (
    <DM.Root>
      <DM.Trigger
        disabled={pending}
        aria-label={t('adminv2.adminLanguage')}
        className={cn(BAR_ITEM, 'hidden cursor-pointer focus-visible:outline-2 disabled:opacity-60 data-[state=open]:bg-ink/[0.06] data-[state=open]:text-ink sm:flex')}
      >
        <Languages className="size-4" strokeWidth={1.75} aria-hidden />
        {LOCALE_NAMES[locale].native}
      </DM.Trigger>
      <DM.Portal>
        <DM.Content align="end" sideOffset={6} className={cn(MENU_PANEL, 'min-w-40')}>
          <DM.RadioGroup
            value={locale}
            onValueChange={(next) =>
              start(async () => {
                const r = await setAdminLanguage({ locale: next as Locale })
                if (r.ok) router.refresh()
              })
            }
          >
            {LOCALES.map((l) => (
              <DM.RadioItem key={l} value={l} className={cn(MENU_ITEM, 'justify-between data-[state=checked]:bg-accent-soft data-[state=checked]:font-medium')}>
                {LOCALE_NAMES[l].native}
                <span className="text-[0.7rem] text-ink-muted uppercase">{l}</span>
              </DM.RadioItem>
            ))}
          </DM.RadioGroup>
        </DM.Content>
      </DM.Portal>
    </DM.Root>
  )
}

/** Account row at the foot of the sidebar; opens the account menu. */
function UserMenu({ email, compact, side = 'top' }: { email: string; compact?: boolean; side?: 'top' | 'right' }) {
  const { t } = useI18n()
  const avatar = (
    <span
      aria-hidden
      className="grid size-8 shrink-0 place-items-center rounded-full bg-accent-soft text-[0.6875rem] font-semibold tracking-[0.02em] text-accent ring-1 ring-inset ring-accent/25"
    >
      {initials(email)}
    </span>
  )
  return (
    <DM.Root>
      <DM.Trigger
        aria-label={compact ? email : undefined}
        className={cn(
          'flex w-full cursor-pointer items-center gap-2.5 rounded-lg text-left transition-colors hover:bg-ink/[0.055] focus-visible:outline-2 focus-visible:outline-offset-1 data-[state=open]:bg-ink/[0.07]',
          compact ? 'justify-center p-1' : 'p-1.5',
        )}
      >
        {avatar}
        {compact ? null : (
          <>
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block truncate text-[0.8125rem] font-medium text-ink">{email}</span>
              <span className="block truncate text-[0.6875rem] text-ink-muted">{t('admin.common.administrator')}</span>
            </span>
            <ChevronsUpDown className="size-3.5 shrink-0 text-ink-muted" aria-hidden />
          </>
        )}
      </DM.Trigger>
      <DM.Portal>
        <DM.Content side={side} align={side === 'top' ? 'start' : 'end'} sideOffset={8} className={MENU_PANEL}>
          <div className="flex items-center gap-2.5 px-2 py-1.5">
            {avatar}
            <div className="min-w-0 leading-tight">
              <p className="truncate font-medium">{email}</p>
              <p className="truncate text-[0.6875rem] text-ink-muted">{t('admin.common.administrator')}</p>
            </div>
          </div>
          <DM.Separator className="-mx-1 my-1 h-px bg-line" />
          <DM.Item asChild>
            <Link href="/admin/security/" className={MENU_ITEM}>
              <Shield className="size-4 text-ink-muted" strokeWidth={1.75} aria-hidden />
              {t('adminv2.nav.security')}
            </Link>
          </DM.Item>
          <DM.Item asChild>
            <Link href="/" prefetch={false} className={MENU_ITEM}>
              <ExternalLink className="size-4 text-ink-muted" strokeWidth={1.75} aria-hidden />
              {t('admin.backToSite')}
            </Link>
          </DM.Item>
          <DM.Separator className="-mx-1 my-1 h-px bg-line" />
          <form action="/api/auth/signout" method="post">
            <DM.Item
              asChild
              onSelect={(event) => {
                // Keep the menu (and with it this form) mounted: closing it first removed the form
                // before the browser submitted it, so sign-out silently did nothing.
                event.preventDefault()
                ;(event.currentTarget as HTMLElement).closest('form')?.requestSubmit()
              }}
            >
              <button type="submit" className={MENU_ITEM}>
                <LogOut className="size-4 text-ink-muted" strokeWidth={1.75} aria-hidden />
                {t('admin.common.logout')}
              </button>
            </DM.Item>
          </form>
        </DM.Content>
      </DM.Portal>
    </DM.Root>
  )
}

// ---------------------------------------------------------------------------
// Frame
// ---------------------------------------------------------------------------

/**
 * Chrome around every signed-in admin page: a sidebar with collapsible groups (Radix
 * Collapsible) that folds into an icon rail with tooltips, a slim top bar with the
 * breadcrumb, and the page. Both choices (rail, closed groups) are remembered per browser.
 */
export function AdminFrame({ email, locale, banner, children }: { email: string; locale: Locale; banner?: ReactNode; children: ReactNode }) {
  const { t } = useI18n()
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const [rail, setRail] = useState(false)
  useEffect(() => {
    // The stored choice exists only in the browser, so it is read after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRail(readJson<boolean>(RAIL_KEY, false))
  }, [])
  const toggleRail = () => {
    setRail((v) => {
      writeJson(RAIL_KEY, !v)
      return !v
    })
  }
  const active = activeNavId(pathname)
  const activeGroup = ADMIN_NAV.find((g) => g.items.some((i) => i.id === active))
  const activeItem = activeGroup?.items.find((i) => i.id === active)

  return (
    <ConfirmProvider>
      <Tooltip.Provider delayDuration={150}>
        {/* A URN, so the value in the HTML does not look like a relative URL. */}
        <style href="urn:4mytarot:admin-keyframes" precedence="default">
          {`@keyframes admin-expand{from{height:0}to{height:var(--radix-collapsible-content-height)}}@keyframes admin-collapse{from{height:var(--radix-collapsible-content-height)}to{height:0}}`}
        </style>
        <a
          href="#admin-main"
          className="sr-only z-[200] rounded-md bg-ink px-4 py-2 font-medium text-surface focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          {t('adminv2.skipToContent')}
        </a>
        <div className="flex min-h-dvh bg-surface">
          {/* Sidebar (desktop) */}
          <aside
            className={cn(
              'sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-line bg-[var(--admin-chrome)] transition-[width] duration-200 ease-out lg:flex',
              rail ? 'w-14' : 'w-64',
            )}
          >
            <div className={cn('flex h-14 shrink-0 items-center', rail ? 'justify-center' : 'px-4')}>
              <Brand compact={rail} />
            </div>
            <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto [mask-image:linear-gradient(#000_calc(100%-1.5rem),transparent)] [scrollbar-width:thin]">
              {rail ? <NavRail /> : <NavList />}
            </div>
            <div className={cn('shrink-0 border-t border-line', rail ? 'p-2' : 'p-3')}>
              <UserMenu email={email} compact={rail} side={rail ? 'right' : 'top'} />
            </div>
          </aside>

          {/* Sidebar (phone / tablet): a sheet */}
          <RD.Root open={menuOpen} onOpenChange={setMenuOpen}>
            <RD.Portal>
              <RD.Overlay className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] data-[state=open]:animate-[admin-fade_150ms_ease-out] lg:hidden" />
              <RD.Content
                aria-describedby={undefined}
                className="app-sans fixed inset-y-0 left-0 z-50 flex w-72 max-w-[calc(100vw-3rem)] flex-col border-r border-line bg-[var(--admin-chrome)] shadow-[var(--shadow-float)] outline-none data-[state=open]:animate-[admin-sheet_220ms_cubic-bezier(0.2,0.8,0.2,1)] lg:hidden"
              >
                <div className="flex h-14 shrink-0 items-center justify-between pr-2 pl-4">
                  <RD.Title asChild>
                    <div>
                      <Brand />
                    </div>
                  </RD.Title>
                  <RD.Close className={cn(iconButton, 'size-10')} aria-label={t('adminv2.closeMenu')}>
                    <X className="size-4" aria-hidden />
                  </RD.Close>
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto">
                  <NavList touch onNavigate={() => setMenuOpen(false)} />
                </div>
                <div className="shrink-0 border-t border-line p-3">
                  <UserMenu email={email} />
                </div>
              </RD.Content>
            </RD.Portal>
          </RD.Root>

          <div className="flex min-w-0 flex-1 flex-col">
            <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-1.5 border-b border-line bg-surface/80 px-3 backdrop-blur-xl backdrop-saturate-150 sm:px-4 lg:px-6">
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                className={cn(iconButton, 'size-10 lg:hidden')}
                aria-label={t('adminv2.openMenu')}
                aria-expanded={menuOpen}
              >
                <Menu className="size-4" aria-hidden />
              </button>
              <button
                type="button"
                onClick={toggleRail}
                className={cn(iconButton, 'hidden lg:-ml-2 lg:grid')}
                aria-label={t(rail ? 'adminv2.openMenu' : 'adminv2.closeMenu')}
                aria-pressed={!rail}
              >
                <PanelLeft className="size-4" strokeWidth={1.75} aria-hidden />
              </button>
              <span aria-hidden className="mx-1.5 hidden h-4 w-px bg-[var(--line-strong)] lg:block" />
              <nav aria-label="Breadcrumb" className="min-w-0">
                <ol className="flex items-center gap-1 text-[0.8125rem] leading-5">
                  <li className="hidden shrink-0 sm:block">
                    <Link href="/admin/" className="-mx-1 rounded-md px-1 py-0.5 text-ink-muted no-underline transition-colors hover:text-ink">
                      {t('admin.chrome.admin')}
                    </Link>
                  </li>
                  {activeItem && activeItem.id !== 'dashboard' && activeGroup ? (
                    <>
                      <li aria-hidden className="hidden text-ink-muted/50 sm:block">
                        <ChevronRight className="size-3.5" />
                      </li>
                      <li className="hidden shrink-0 text-ink-muted md:block">{t(activeGroup.labelKey)}</li>
                      <li aria-hidden className="hidden text-ink-muted/50 md:block">
                        <ChevronRight className="size-3.5" />
                      </li>
                      <li className="truncate font-medium text-ink" aria-current="page">
                        {t(activeItem.labelKey)}
                      </li>
                    </>
                  ) : (
                    <>
                      <li aria-hidden className="hidden text-ink-muted/50 sm:block">
                        <ChevronRight className="size-3.5" />
                      </li>
                      <li className="truncate font-medium text-ink" aria-current="page">
                        {t('admin.nav.dashboard')}
                      </li>
                    </>
                  )}
                </ol>
              </nav>
              <div className="ml-auto flex items-center gap-0.5 pl-2">
                <Link
                  href="/"
                  prefetch={false}
                  className={cn(BAR_ITEM, 'hidden md:flex')}
                >
                  <ExternalLink className="size-4" strokeWidth={1.75} aria-hidden />
                  {t('admin.backToSite')}
                </Link>
                <LanguageMenu locale={locale} />
                <span aria-hidden className="mx-1.5 hidden h-4 w-px bg-[var(--line-strong)] sm:block" />
                <span className="contents [&>button]:size-8 [&>button]:cursor-pointer [&>button]:rounded-lg [&>button]:text-ink-muted [&_svg]:size-4">
                  <ThemeToggle label={t('adminv2.toggleTheme')} />
                </span>
              </div>
            </header>
            <main id="admin-main" tabIndex={-1} className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 outline-none sm:px-6 lg:px-8 lg:pt-8 lg:pb-12">
              {banner}
              {children}
            </main>
          </div>
        </div>
        <Toaster dismissLabel={t('adminv2.toast.dismiss')} regionLabel={t('adminv2.notifications')} />
      </Tooltip.Provider>
    </ConfirmProvider>
  )
}
