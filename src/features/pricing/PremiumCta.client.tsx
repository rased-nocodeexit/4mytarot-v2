'use client'

/**
 * Premium page call to action (v1 Premium handleCtaClick): subscribers go to their
 * dashboard, signed-in visitors to the prices page, everyone else to the login. The
 * server HTML carries the anonymous target; the label and link update after hydration.
 */
import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { useAccount } from '@/features/session/client'
import { buttonClass } from '@/ui/primitives'

export function PremiumCta({
  label,
  dashboardLabel,
  links,
  size = 'lg',
  variant = 'primary',
  arrow = true,
  className,
}: {
  label: string
  dashboardLabel: string
  links: { login: string; prices: string; dashboard: string }
  size?: 'md' | 'lg'
  variant?: 'primary' | 'ink' | 'secondary'
  arrow?: boolean
  className?: string
}) {
  const { status, entitlements } = useAccount()
  // v1 used hasSubscription, which an unused single purchase also satisfied.
  const subscribed = entitlements.premium
  const target = subscribed ? links.dashboard : status === 'authenticated' ? links.prices : links.login
  return (
    <Link href={target} className={buttonClass(variant, size, className)}>
      {subscribed ? dashboardLabel : label}
      {arrow ? <ArrowRight className="size-5" aria-hidden /> : null}
    </Link>
  )
}
