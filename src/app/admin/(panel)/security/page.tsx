import type { Metadata } from 'next'
import { Suspense } from 'react'
import { SecurityManager } from '@/features/admin/auth/SecurityManager'
import { mfaRequired, requireAdminPage } from '@/features/admin/server/guard'
import { mfaStatus } from '@/features/admin/server/mfa'
import { PageSkeleton } from '@/features/admin/ui/server'
import { clientIp } from '@/server/rateLimit'

export const metadata: Metadata = { title: 'Sicherheit' }

export default function AdminSecurityPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content />
    </Suspense>
  )
}

async function Content() {
  // Reachable before MFA is enrolled: this is where an admin enrols.
  const ctx = await requireAdminPage({ allowUnenrolled: true })
  const [status, ip] = await Promise.all([mfaStatus(ctx.user._id), clientIp()])
  return (
    <SecurityManager
      enrolled={status.enrolled}
      enabledAt={status.enabledAt}
      recoveryRemaining={status.recoveryRemaining}
      required={mfaRequired()}
      clientIp={ip}
    />
  )
}
