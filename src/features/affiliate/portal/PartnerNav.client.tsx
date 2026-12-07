'use client'

import { ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export type NavIcon = 'dashboard' | 'promote' | 'referrals' | 'commissions' | 'statements' | 'account'

export interface NavGroup {
  label: string
  items: { id: NavIcon; href: string; label: string }[]
}

/** Longest-match active item; the dashboard root only matches exactly (v1 getCurrentPartnerPage). */
function useActive(groups: NavGroup[]) {
  const pathname = usePathname()
  const items = groups.flatMap((g) => g.items)
  const match = items.filter((i) => i.id !== 'dashboard' && pathname.startsWith(i.href)).sort((a, b) => b.href.length - a.href.length)[0]
  return match?.id ?? 'dashboard'
}

/**
 * "Partner › <page>" breadcrumb of the app bar (the dashboard shows only the root). With
 * `hideRoot` the root is left out (the app bar's area chip already links to it).
 */
export function PartnerCrumb({ groups, rootLabel, rootHref, hideRoot }: { groups: NavGroup[]; rootLabel: string; rootHref: string; hideRoot?: boolean }) {
  const active = useActive(groups)
  const item = groups.flatMap((g) => g.items).find((i) => i.id === active)
  if (hideRoot && (!item || active === 'dashboard')) return null
  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex min-w-0 items-center gap-2 text-sm">
        {hideRoot ? null : (
          <li>
            <Link href={rootHref} className="font-semibold text-ink-muted no-underline transition hover:text-ink">
              {rootLabel}
            </Link>
          </li>
        )}
        {item && active !== 'dashboard' ? (
          <>
            <li aria-hidden className="text-ink-muted">
              <ChevronRight className="size-4" />
            </li>
            <li aria-current="page" className="truncate font-bold text-ink">
              {item.label}
            </li>
          </>
        ) : null}
      </ol>
    </nav>
  )
}
