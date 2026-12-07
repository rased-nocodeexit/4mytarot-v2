'use client'

/**
 * v1 components/layout/NotificationBadge (dot / count on the account icon) and a
 * connected variant fed by useNewContentIndicator (unseen weekly impulse / monthly message).
 */
import Link from 'next/link'
import { CalendarDays, Sparkles } from 'lucide-react'
import { useI18n } from '@/i18n/client'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { useNewContentIndicator } from '../client'

export function NotificationBadge({
  count,
  show,
  className,
  pulse = true,
  label,
}: {
  count?: number
  show: boolean
  className?: string
  pulse?: boolean
  label?: string
}) {
  if (!show) return null
  return (
    <span
      className={cn(
        'absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold tabular-nums text-accent-ink shadow-[var(--shadow-glow)] ring-2 ring-surface-raised',
        pulse && 'animate-pulse motion-reduce:animate-none',
        className,
      )}
    >
      {count && count > 0 ? (count > 9 ? '9+' : count) : ''}
      {label ? <span className="sr-only">{label}</span> : null}
    </span>
  )
}

/** Badge for a nav item: shows when the current week's impulse or month's message is unseen. */
export function NewContentBadge({ locale, className }: { locale: Locale; className?: string }) {
  const { t } = useI18n()
  const { hasAnyNew, hasNewWeeklyImpulse, hasNewMonthlyMessage } = useNewContentIndicator()
  void locale
  const count = Number(hasNewWeeklyImpulse) + Number(hasNewMonthlyMessage)
  return <NotificationBadge show={hasAnyNew} count={count} className={className} label={t('common.new')} />
}

/**
 * v1 header menu: one line per piece of unseen content ("Neuer Wochenimpuls", "Neue
 * Monatsbotschaft"), each a link to the dashboard. Renders nothing when all is seen.
 */
export function NewContentLinks({ href, labels }: { href: string; labels: { weeklyImpulse: string; monthlyMessage: string } }) {
  const { hasNewWeeklyImpulse, hasNewMonthlyMessage } = useNewContentIndicator()
  if (!hasNewWeeklyImpulse && !hasNewMonthlyMessage) return null
  const line = 'flex items-center gap-2 rounded-xl bg-accent-soft px-3 py-2 text-xs font-semibold text-accent no-underline transition hover:bg-accent/20'
  return (
    <div className="space-y-1 px-1 py-1">
      {hasNewWeeklyImpulse ? (
        <Link href={href} className={line}>
          <Sparkles className="size-3.5" aria-hidden />
          {labels.weeklyImpulse}
        </Link>
      ) : null}
      {hasNewMonthlyMessage ? (
        <Link href={href} className={line}>
          <CalendarDays className="size-3.5" aria-hidden />
          {labels.monthlyMessage}
        </Link>
      ) : null}
    </div>
  )
}
