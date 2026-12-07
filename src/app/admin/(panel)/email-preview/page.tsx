import type { Metadata } from 'next'
import { Suspense } from 'react'
import { EmailPreviewManager } from '@/features/admin/email/EmailPreviewManager'
import { requireAdminPage } from '@/features/admin/server/guard'
import { PageSkeleton } from '@/features/admin/ui/server'

export const metadata: Metadata = { title: 'E-Mail-Vorschau' }

export default function AdminEmailPreviewPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content />
    </Suspense>
  )
}

async function Content() {
  await requireAdminPage()
  return <EmailPreviewManager />
}
