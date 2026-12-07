import type { Metadata } from 'next'
import { Suspense } from 'react'
import { getDb } from '@/db/client'
import type { AdTag } from '@/db/schemas/content'
import { requireAdminPage } from '@/features/admin/server/guard'
import { AdTagsManager } from '@/features/admin/site/AdTagsManager'
import { PageSkeleton } from '@/features/admin/ui/server'

export const metadata: Metadata = { title: 'Ad & Tracking Tags' }

export default function AdminAdTagsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content />
    </Suspense>
  )
}

async function Content() {
  await requireAdminPage()
  const docs = await (await getDb()).collection<AdTag>('adTags').find({}).sort({ sortOrder: 1 }).toArray()
  return (
    <AdTagsManager
      tags={docs.map((d) => ({
        id: d._id.toHexString(),
        provider: d.provider,
        tagName: d.tagName,
        tagContent: d.tagContent,
        // v1 stored "body" (appended to <body>) → end of body.
        placement: (d.placement as string) === 'body' ? 'body_end' : d.placement,
        sortOrder: d.sortOrder,
        isActive: d.isActive,
      }))}
    />
  )
}
