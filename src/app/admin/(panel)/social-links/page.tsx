import type { Metadata } from 'next'
import { Suspense } from 'react'
import { getDb } from '@/db/client'
import type { SocialLink } from '@/db/schemas/content'
import { requireAdminPage } from '@/features/admin/server/guard'
import { SocialLinksManager } from '@/features/admin/social-links/SocialLinksManager'
import { PageSkeleton } from '@/features/admin/ui/server'

export const metadata: Metadata = { title: 'Social Media' }

export default function AdminSocialLinksPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content />
    </Suspense>
  )
}

async function Content() {
  await requireAdminPage()
  const docs = await (await getDb()).collection<SocialLink>('socialLinks').find({}).sort({ sortOrder: 1 }).toArray()
  return (
    <SocialLinksManager
      links={docs.map((d) => ({ id: d._id.toHexString(), platform: d.platform, url: d.url, sortOrder: d.sortOrder, isActive: d.isActive }))}
    />
  )
}
