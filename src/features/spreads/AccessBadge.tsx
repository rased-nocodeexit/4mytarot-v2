import { Crown, Gift, Sparkles } from 'lucide-react'
import { cn } from '@/ui/cn'
import type { SpreadAccess } from './logic'

const ICON = { free: Gift, premium: Sparkles, subscription: Crown } as const

/** Free / Premium / Subscription-only pill (text in ink, so it passes AA in both themes). */
export function AccessBadge({
  access,
  labels,
  className,
}: {
  access: SpreadAccess
  labels: { free: string; premium: string; subscription: string }
  className?: string
}) {
  const Icon = ICON[access]
  return (
    <span
      className={cn(
        'inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-ink ring-1',
        access === 'free' ? 'bg-surface-raised ring-line' : 'bg-accent-soft ring-accent/40',
        className,
      )}
    >
      <Icon className="size-3.5 text-accent" aria-hidden />
      {labels[access]}
    </span>
  )
}
