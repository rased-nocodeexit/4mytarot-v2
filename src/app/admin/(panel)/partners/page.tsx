import type { Metadata } from 'next'
import { Suspense } from 'react'
import { PartnersManager } from '@/features/admin/commerce/PartnersManager'
import { loadPartnersPage } from '@/features/admin/commerce/partners-data'
import { requireAdminPage } from '@/features/admin/server/guard'
import { PageSkeleton } from '@/features/admin/ui/server'

export const metadata: Metadata = { title: 'Partner' }

export default function AdminPartnersPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content />
    </Suspense>
  )
}

async function Content() {
  await requireAdminPage()
  const data = await loadPartnersPage()
  return <PartnersManager partners={data.partners} statements={data.statements} commissions={data.commissions} />
}
