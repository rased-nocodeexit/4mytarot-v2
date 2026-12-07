import type { Metadata } from 'next'
import { Suspense } from 'react'
import { requireAdminPage } from '@/features/admin/server/guard'
import { UrlExportManager } from '@/features/admin/site/UrlExportManager'
import { PageSkeleton } from '@/features/admin/ui/server'

export const metadata: Metadata = { title: 'URL Export' }

export default function AdminUrlExportPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content />
    </Suspense>
  )
}

async function Content() {
  await requireAdminPage()
  return <UrlExportManager />
}
