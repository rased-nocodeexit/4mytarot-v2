import type { Metadata } from 'next'
import { Suspense } from 'react'
import { MediaLibrary } from '@/features/admin/content/MediaLibrary'
import { loadMedia } from '@/features/admin/content/server'
import { requireAdminPage } from '@/features/admin/server/guard'
import { PageSkeleton } from '@/features/admin/ui/server'

export const metadata: Metadata = { title: 'Medien' }

export default function AdminMediaPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content />
    </Suspense>
  )
}

async function Content() {
  await requireAdminPage()
  return <MediaLibrary items={await loadMedia()} />
}
