'use client'

import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { CircleUserRound } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { onSessionChanged } from '@/features/session/client'
import { NewContentBadge, NewContentLinks } from '@/features/member/dashboard/NotificationBadge.client'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'

interface SessionInfo {
  user?: { name?: string | null; email?: string | null; roles?: string[] }
}

/**
 * Login link or account menu. The header is static (cached for everyone), so the
 * signed-in state is read after hydration from /api/auth/session.
 */
export function AccountButton({
  locale,
  labels,
  links,
  className,
}: {
  locale: Locale
  labels: { login: string; myAccount: string; logout: string; profile: string; partner: string; newWeeklyImpulse: string; newMonthlyMessage: string }
  links: { login: string; dashboard: string; profile: string; partnerDashboard: string }
  /** Extra classes for the login link / account trigger (e.g. light text on the dark header). */
  className?: string
}) {
  const [session, setSession] = useState<SessionInfo | null>(null)

  useEffect(() => {
    let alive = true
    const load = () =>
      fetch('/api/auth/session', { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((data: SessionInfo | null) => alive && setSession(data))
        .catch(() => {})
    load()
    // The header survives client navigations: after a login without a page load, ask again.
    const off = onSessionChanged(load)
    return () => {
      alive = false
      off()
    }
  }, [])

  if (!session?.user) {
    return (
      <Link href={links.login} className={cn('hidden h-10 items-center rounded-full px-3.5 text-sm font-semibold text-ink/80 no-underline transition hover:bg-ink/[0.05] hover:text-ink md:flex', className)}>
        {labels.login}
      </Link>
    )
  }

  const roles = session.user.roles ?? []
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger className={cn('relative grid size-10 place-items-center rounded-full text-ink/80 transition hover:bg-ink/[0.05] hover:text-ink', className)}
        aria-label={labels.myAccount}>
        <CircleUserRound className="size-5" aria-hidden />
        {/* v1: gold badge when this week's impulse or this month's message is unseen. */}
        <NewContentBadge locale={locale} />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" sideOffset={8} className="z-50 min-w-60 rounded-3xl bg-surface-raised p-2 shadow-[var(--shadow-float)] ring-1 ring-line">
          <DropdownMenu.Label className="px-3 py-2 text-xs text-ink-muted">{session.user.email}</DropdownMenu.Label>
          <DropdownMenu.Item asChild>
            <Link href={links.dashboard} className="block rounded-2xl px-3 py-2.5 text-sm font-medium text-ink no-underline outline-none data-[highlighted]:bg-accent-soft data-[highlighted]:text-accent">
              {labels.myAccount}
            </Link>
          </DropdownMenu.Item>
          {/* v1 header: which new content is waiting (weekly impulse, monthly message). */}
          <NewContentLinks href={links.dashboard} labels={{ weeklyImpulse: labels.newWeeklyImpulse, monthlyMessage: labels.newMonthlyMessage }} />
          <DropdownMenu.Item asChild>
            <Link href={links.profile} className="block rounded-2xl px-3 py-2.5 text-sm font-medium text-ink no-underline outline-none data-[highlighted]:bg-accent-soft data-[highlighted]:text-accent">
              {labels.profile}
            </Link>
          </DropdownMenu.Item>
          {roles.includes('partner') ? (
            <DropdownMenu.Item asChild>
              <Link href={links.partnerDashboard} className="block rounded-2xl px-3 py-2.5 text-sm font-medium text-ink no-underline outline-none data-[highlighted]:bg-accent-soft data-[highlighted]:text-accent">
                {labels.partner}
              </Link>
            </DropdownMenu.Item>
          ) : null}
          {roles.includes('admin') ? (
            <DropdownMenu.Item asChild>
              <Link href="/admin/" prefetch={false} className="block rounded-2xl px-3 py-2.5 text-sm font-medium text-ink no-underline outline-none data-[highlighted]:bg-accent-soft data-[highlighted]:text-accent">
                Admin
              </Link>
            </DropdownMenu.Item>
          ) : null}
          <DropdownMenu.Separator className="my-1 h-px bg-line" />
          <DropdownMenu.Item
            asChild
            onSelect={(event) => {
              // Keep the menu (and with it this form) mounted: closing it first removed the form
              // before the browser submitted it, so sign-out silently did nothing.
              event.preventDefault()
              ;(event.currentTarget as HTMLElement).closest('form')?.requestSubmit()
            }}
          >
            <form action="/api/auth/signout" method="post">
              <button type="submit" className="w-full rounded-2xl px-3 py-2.5 text-left text-sm font-medium text-ink outline-none data-[highlighted]:bg-accent-soft data-[highlighted]:text-accent">
                {labels.logout}
              </button>
            </form>
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
