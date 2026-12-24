import type { Metadata } from 'next'
import { Suspense } from 'react'
import { getDb } from '@/db/client'
import { requireAdminPage } from '@/features/admin/server/guard'
import { PageSkeleton } from '@/features/admin/ui/server'
import { loadSeoTracking } from '@/features/seo-tracking/server'
import { SeoTrackingView } from '@/features/seo-tracking/SeoTrackingView'

export const metadata: Metadata = { title: 'SEO-Erfolgskontrolle' }

export default function AdminSeoTrackingPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content />
    </Suspense>
  )
}

async function Content() {
  await requireAdminPage()
  const data = await loadSeoTracking(await getDb())
  return <SeoTrackingView data={data} />
}
