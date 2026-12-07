'use client'

import { usePathname } from 'next/navigation'
import { useI18n } from '@/i18n/client'
import { ADMIN_NAV, activeNavId } from '../nav'

/** Overline above an admin page title: the sidebar section the page belongs to. */
export function PageEyebrow() {
  const { t } = useI18n()
  const active = activeNavId(usePathname())
  const group = ADMIN_NAV.find((g) => g.items.some((i) => i.id === active))
  if (!group) return null
  return (
    <p className="mb-2 inline-flex items-center gap-2 text-[0.68rem] font-bold tracking-[0.18em] text-accent uppercase before:size-1.5 before:rounded-full before:bg-highlight">
      {t(group.labelKey)}
    </p>
  )
}
