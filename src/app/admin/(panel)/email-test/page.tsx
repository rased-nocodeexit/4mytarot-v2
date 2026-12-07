import type { Metadata } from 'next'
import { Suspense } from 'react'
import { EmailTestManager } from '@/features/admin/email/EmailTestManager'
import { loadEmailStats, loadSmtpState, smtpUnconfigured } from '@/features/admin/email/server'
import { requireAdminPage } from '@/features/admin/server/guard'
import { PageSkeleton } from '@/features/admin/ui/server'

export const metadata: Metadata = { title: 'E-Mail-Test' }

export default function AdminEmailTestPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content />
    </Suspense>
  )
}

async function Content() {
  const ctx = await requireAdminPage()
  const [stats, smtp] = await Promise.all([loadEmailStats(), loadSmtpState()])
  return <EmailTestManager stats={stats} smtp={smtp} smtpMissing={smtpUnconfigured(smtp)} adminEmail={ctx.user.email} />
}
