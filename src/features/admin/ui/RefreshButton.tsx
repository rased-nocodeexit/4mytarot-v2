'use client'

import { RefreshCw } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { cn } from '@/ui/cn'
import { Button } from './controls'

/** Re-runs the server page (fresh data) without a full reload. */
export function RefreshButton({ label }: { label: string }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  return (
    <Button variant="outline" onClick={() => start(() => router.refresh())} disabled={pending} aria-busy={pending || undefined}>
      <RefreshCw className={cn(pending && 'animate-spin')} aria-hidden />
      {label}
    </Button>
  )
}
