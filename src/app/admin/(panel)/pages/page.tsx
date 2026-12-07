import type { Metadata } from 'next'
import { Suspense } from 'react'
import { PagesEditor } from '@/features/admin/content/PagesEditor'
import { loadPageContents } from '@/features/admin/content/server'
import { requireAdminPage } from '@/features/admin/server/guard'
import { PageSkeleton } from '@/features/admin/ui/server'

export const metadata: Metadata = { title: 'Seiten' }

export default function AdminPagesPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content />
    </Suspense>
  )
}

async function Content() {
  await requireAdminPage()
  return <PagesEditor rows={await loadPageContents()} />
}
