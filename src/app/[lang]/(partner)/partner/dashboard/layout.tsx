import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ExternalLink, Handshake, Loader2, LogOut, UserRound } from 'lucide-react'
import { Suspense } from 'react'
import { loadPartnerPortal } from '@/features/affiliate/portal/data'
import { PartnerCrumb, type NavGroup } from '@/features/affiliate/portal/PartnerNav.client'
import { AppBar, AppFooter, appColumn } from '@/features/member/shell/AppChrome'
import { AppNav, SignOutButton, type AppNavGroup } from '@/features/member/shell/AppNav.client'
import { SignOutForm } from '@/shell/SignOutForm.client'
import { Avatar } from '@/features/member/ui'
import { getTranslator } from '@/i18n/server'
import { isLocale, type Locale } from '@/routes/locales'
import { href, type PartnerSection } from '@/routes/registry'
import { buildNavigation } from '@/shell/navigation'
import { cn } from '@/ui/cn'

/**
 * Partner portal shell (v1 PartnerLayout + PartnerSidebar) on the same Lumen app shell as
 * the member area: the compact dark app bar with breadcrumb, back-to-site and the account
 * menu, a grouped sticky sidebar (lg+) / floating tab bar + sheet (phones), and the compact
 * app footer. Every page below is private (privateMetadata) and guarded with
 * requireRolePage('partner', …).
 */
async function AccountChip({
  locale,
  labels,
}: {
  locale: Locale
  labels: {
    role: string
    myAccount: string
    backToSite: string
    logout: string
  }
}) {
  const { user } = await loadPartnerPortal(locale)
  return (
    <details className="group relative">
      <summary className="flex h-11 cursor-pointer list-none items-center gap-2 rounded-full pl-1 pr-1 text-white transition hover:bg-white/10 lg:pr-3 [&::-webkit-details-marker]:hidden">
        <Avatar email={user.email} className="size-9 text-xs shadow-none ring-0" />
        <span className="hidden max-w-[12rem] truncate text-sm font-semibold text-white/85 lg:inline">{user.email}</span>
      </summary>
      <div className="absolute right-0 z-40 mt-3 w-72 rounded-3xl bg-surface-raised p-2 text-ink shadow-[var(--shadow-float)] ring-1 ring-line">
        <div className="flex items-center gap-3 rounded-2xl bg-surface-sunken p-3">
          <Avatar email={user.email} className="size-10 text-sm shadow-none ring-0" />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-ink">{user.email}</p>
            <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent">
              <Handshake className="size-3" aria-hidden />
              {labels.role}
            </span>
          </div>
        </div>
        <div className="mt-1 space-y-0.5">
          <Link
            href={href(locale, { key: 'dashboard' })}
            className="flex h-11 items-center gap-3 rounded-2xl px-3 text-sm font-semibold text-ink no-underline transition hover:bg-surface-sunken"
          >
            <UserRound className="size-4 text-ink-muted" aria-hidden />
            {labels.myAccount}
          </Link>
          <Link
            href={href(locale, { key: 'home' })}
            className="flex h-11 items-center gap-3 rounded-2xl px-3 text-sm font-semibold text-ink no-underline transition hover:bg-surface-sunken"
          >
            <ExternalLink className="size-4 text-ink-muted" aria-hidden />
            {labels.backToSite}
          </Link>
        </div>
        <SignOutForm label={labels.logout} className="mt-1 border-t border-line pt-1">
          <button
            type="submit"
            className="flex h-11 w-full items-center gap-3 rounded-2xl px-3 text-left text-sm font-semibold text-[hsl(4_70%_42%)] transition hover:bg-[hsl(4_90%_96%)] dark:text-rose-300 dark:hover:bg-rose-400/10"
          >
            <LogOut className="size-4" aria-hidden />
            {labels.logout}
          </button>
        </SignOutForm>
      </div>
    </details>
  )
}

/** User card on top of the sidebar: avatar, e-mail, partner badge. */
async function PartnerUserCard({ locale, role }: { locale: Locale; role: string }) {
  const { user } = await loadPartnerPortal(locale)
  return (
    <div className="relative isolate flex items-center gap-3 overflow-hidden rounded-3xl bg-surface-sunken p-3 ring-1 ring-line">
      <span aria-hidden className="lumen-aurora pointer-events-none absolute -inset-x-6 -top-10 -z-10 h-24 opacity-60 blur-2xl" />
      <Avatar email={user.email} />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-serif text-[1.05rem] leading-tight text-ink">{user.displayName || user.email.split('@')[0]}</span>
        <span className="mt-0.5 block truncate text-xs text-ink-muted">{user.email}</span>
        <span className="mt-2 inline-flex h-7 items-center gap-1.5 rounded-full bg-[linear-gradient(135deg,var(--color-uv-500),var(--color-uv-700))] px-2.5 text-xs font-bold text-white dark:bg-[linear-gradient(135deg,var(--color-uv-300),var(--color-uv-400))] dark:text-ink-950">
          <Handshake className="size-3.5" aria-hidden />
          {role}
        </span>
      </span>
    </div>
  )
}

export default async function PartnerLayout({ children, params }: LayoutProps<'/[lang]/partner/dashboard'>) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()
  const [{ t }, nav] = await Promise.all([getTranslator(lang), buildNavigation(lang)])
  const section = (s: PartnerSection) => href(lang, { key: 'partnerArea', section: s })
  const groups: NavGroup[] = [
    {
      label: t('partner.group.overview'),
      items: [
        { id: 'dashboard', href: section('dashboard'), label: t('partner.nav.dashboard') },
        { id: 'promote', href: section('dashboard/promote'), label: t('partner.nav.promote') },
      ],
    },
    {
      label: t('partner.group.earnings'),
      items: [
        { id: 'referrals', href: section('dashboard/referrals'), label: t('partner.nav.referrals') },
        { id: 'commissions', href: section('dashboard/commissions'), label: t('partner.nav.commissions') },
        { id: 'statements', href: section('dashboard/statements'), label: t('partner.nav.statements') },
      ],
    },
    {
      label: t('partner.group.account'),
      items: [{ id: 'account', href: section('dashboard/account'), label: t('partner.nav.account') }],
    },
  ]
  const appGroups: AppNavGroup[] = groups.map((g) => ({
    label: g.label,
    items: g.items.map((i) => ({ ...i, icon: i.id === 'dashboard' ? 'overview' : i.id, exact: i.id === 'dashboard' })),
  }))
  const labels = {
    role: t('partner.common.role'),
    myAccount: t('partner.common.myAccount'),
    backToSite: t('partner.chrome.backToSite'),
    logout: t('partner.common.logout'),
  }
  const loader = (
    <div role="status" className="flex min-h-[50vh] flex-col items-center justify-center gap-4">
      <span className="grid size-14 place-items-center rounded-2xl bg-surface-raised text-accent shadow-[var(--shadow-float)] ring-1 ring-line">
        <Loader2 className="size-6 animate-spin motion-reduce:animate-none" aria-hidden />
      </span>
      <p className="text-sm font-semibold text-ink-muted">{t('partner.common.loading')}</p>
    </div>
  )

  return (
    <div className="relative isolate min-h-dvh overflow-x-clip">
      <AppBar
        locale={lang}
        nav={nav}
        area={{ label: t('partner.chrome.portal'), href: section('dashboard'), icon: Handshake }}
        crumb={
          <div className="bg-transparent [&_li[aria-current]]:text-white">
            <PartnerCrumb groups={groups} rootLabel={t('partner.chrome.portal')} rootHref={section('dashboard')} hideRoot />
          </div>
        }
        actions={
          <>
            <Link
              href={href(lang, { key: 'home' })}
              className="hidden h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-white/80 no-underline transition hover:bg-white/10 hover:text-white xl:inline-flex"
            >
              <ExternalLink className="size-4" aria-hidden />
              {labels.backToSite}
            </Link>
            <Suspense fallback={<span className="size-11" />}>
              <AccountChip locale={lang} labels={labels} />
            </Suspense>
          </>
        }
      />
      <div
        className={cn(
          appColumn,
          'pt-8 sm:pt-10 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start lg:gap-12 xl:gap-16',
        )}
      >
        <Suspense fallback={<div aria-hidden className="hidden h-[30rem] rounded-3xl bg-surface-raised ring-1 ring-line lg:block" />}>
          <AppNav
            label={t('partner.chrome.portal')}
            groups={appGroups}
            primary={['dashboard', 'promote', 'commissions', 'account']}
            moreLabel={t('nav.more')}
            closeLabel={t('common.close')}
            header={
              <Suspense fallback={<div aria-hidden className="h-[5.5rem] rounded-3xl bg-surface-sunken" />}>
                <PartnerUserCard locale={lang} role={labels.role} />
              </Suspense>
            }
            footer={<SignOutButton label={labels.logout} />}
          />
        </Suspense>
        <main id="main" className="min-h-[60vh] min-w-0">
          <Suspense fallback={loader}>{children}</Suspense>
        </main>
      </div>
      <AppFooter nav={nav} />
    </div>
  )
}
