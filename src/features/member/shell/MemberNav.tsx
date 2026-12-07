import { ArrowUpRight, Crown } from 'lucide-react'
import Link from 'next/link'
import { getTranslator } from '@/i18n/server'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { getSessionUser } from '@/server/auth/session'
import { getEntitlements } from '@/server/entitlements'
import { connection } from 'next/server'
import { cn } from '@/ui/cn'
import { CardArt } from '@/ui/page'
import { Avatar } from '../ui'
import { AppNav, SignOutButton, type AppNavGroup } from './AppNav.client'

/** Ids of the dashboard's feature sections (OverviewTabs panels); the sidebar jumps to them. */
export const DASHBOARD_SECTIONS = ['daily', 'weekly', 'monthly', 'year', 'astro', 'stats'] as const
export type DashboardSection = (typeof DASHBOARD_SECTIONS)[number]

/** Plan chip of the user card / dashboard header (existing plan names only). */
export function PlanBadge({ label, premium, className }: { label: string; premium: boolean; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-6 w-fit items-center gap-1.5 rounded-full px-2.5 text-xs font-medium',
        premium
          ? 'bg-ink text-surface'
          : 'bg-surface-sunken text-ink-muted ring-1 ring-line',
        className,
      )}
    >
      <Crown className="size-3.5" strokeWidth={1.6} aria-hidden />
      {label}
    </span>
  )
}

/**
 * Member navigation, grouped: the area, the dashboard's tarot & astro features (jump links),
 * the readings archive and the account. Partner and admin entries only for those roles.
 */
export async function MemberNav({ locale }: { locale: Locale }) {
  // Request-time only (session + DB reads); also keeps the driver's clock reads out of prerendering.
  await connection()
  const [session, { t }] = await Promise.all([getSessionUser(), getTranslator(locale)])
  if (!session) return <MemberNavSkeleton />
  const { user } = session
  const entitlements = await getEntitlements(user._id)
  const dashboard = href(locale, { key: 'dashboard' })
  const section = (id: string) => `${dashboard}#${id}`

  const groups: AppNavGroup[] = [
    {
      label: t('dashboard.title'),
      items: [
        { id: 'overview', label: t('dashboard.overview'), href: dashboard, icon: 'overview', exact: true },
        { id: 'readings', label: t('myReadings.title'), href: href(locale, { key: 'myReadings' }), icon: 'readings' },
      ],
    },
    {
      label: t('dashboard.astrologySection'),
      items: [
        { id: 'daily', label: t('premium.features.daily'), href: section('daily'), icon: 'daily' },
        { id: 'weekly', label: t('premium.features.weekly'), href: section('weekly'), icon: 'weekly' },
        { id: 'monthly', label: t('premium.features.monthly'), href: section('monthly'), icon: 'monthly' },
        { id: 'year', label: t('annualReading.title'), href: section('year'), icon: 'year' },
        { id: 'astro', label: t('astroChart.title'), href: section('astro'), icon: 'astro' },
        { id: 'stats', label: t('dashboard.statistics.title'), href: section('stats'), icon: 'stats' },
      ],
    },
    {
      label: t('auth.myAccount'),
      items: [
        { id: 'payments', label: t('dashboard.subscription'), href: `${dashboard}?tab=payments`, icon: 'payments' },
        { id: 'settings', label: t('dashboard.settings'), href: `${dashboard}?tab=settings`, icon: 'settings' },
        { id: 'profile', label: t('profile.title'), href: href(locale, { key: 'profile' }), icon: 'profile' },
        ...(user.roles.includes('partner')
          ? [{ id: 'partner', label: t('partner.headerLink'), href: href(locale, { key: 'partnerArea', section: 'dashboard' }), icon: 'partner' as const }]
          : []),
        ...(user.roles.includes('admin') ? [{ id: 'admin', label: 'Admin', href: '/admin/', icon: 'admin' as const, external: true }] : []),
      ],
    },
  ]

  const type = entitlements.subscriptionType
  const planLabel = entitlements.subscription
    ? type === 'yearly'
      ? t('dashboard.yearlyPlan')
      : type === 'trial'
        ? t('dashboard.trialPlan')
        : t('dashboard.monthlyPlan')
    : entitlements.premium
      ? t('nav.premium')
      : t('pricesPage.free.name')

  const userCard = (
    <Link
      href={href(locale, { key: 'profile' })}
      className="group flex items-center gap-3 px-3 no-underline"
    >
      <Avatar name={user.displayName} email={user.email} />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-serif text-[1.3rem] leading-tight text-ink">{user.displayName || user.email.split('@')[0]}</span>
        <span className="mt-0.5 block truncate text-xs text-ink-muted">{user.email}</span>
        <PlanBadge label={planLabel} premium={entitlements.premium} className="mt-2" />
      </span>
    </Link>
  )

  const upsell = entitlements.premium ? null : (
    <div className="relative isolate mx-3 overflow-hidden rounded-2xl bg-ink-950 p-4 text-white">
      <div
        aria-hidden
        className="absolute -right-16 -top-16 -z-10 size-48 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.6),transparent)] blur-xl"
      />
      <div aria-hidden className="absolute -bottom-6 right-3 flex w-24 -rotate-6 gap-1 opacity-95">
        <CardArt cardId={10} sizes="48px" className="w-1/2 -rotate-6 rounded-md ring-white/20" />
        <CardArt cardId={19} sizes="48px" className="w-1/2 translate-y-2 rotate-6 rounded-md ring-white/20" />
      </div>
      <p className="max-w-[9rem] font-serif text-lg leading-snug">{t('dashboard.noSubscription')}</p>
      <Link
        href={href(locale, { key: 'prices' })}
        className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-full bg-ink px-4 text-sm font-medium text-surface no-underline transition-colors hover:bg-ink/85"
      >
        {t('dashboard.upgradeNow')}
        <ArrowUpRight className="size-4" aria-hidden />
      </Link>
    </div>
  )

  return (
    <AppNav
      label={t('dashboard.title')}
      groups={groups}
      primary={['overview', 'readings', 'payments', 'profile']}
      moreLabel={t('nav.more')}
      closeLabel={t('common.close')}
      header={userCard}
      aside={upsell}
      footer={<SignOutButton label={t('auth.logout')} />}
    />
  )
}

export function MemberNavSkeleton() {
  return (
    <div aria-hidden className="hidden lg:block">
      <div className="sticky top-24 h-[36rem] animate-pulse rounded-2xl bg-surface-sunken motion-reduce:animate-none" />
    </div>
  )
}
