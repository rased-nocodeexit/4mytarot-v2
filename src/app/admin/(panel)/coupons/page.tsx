import type { Metadata } from 'next'
import { Suspense } from 'react'
import { CouponsManager } from '@/features/admin/commerce/CouponsManager'
import { loadCoupons } from '@/features/admin/commerce/coupons-data'
import { requireAdminPage } from '@/features/admin/server/guard'
import { PageSkeleton } from '@/features/admin/ui/server'

export const metadata: Metadata = { title: 'Rabattcodes' }

export default function AdminCouponsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content />
    </Suspense>
  )
}

async function Content() {
  await requireAdminPage()
  const { coupons, partners } = await loadCoupons()
  return <CouponsManager coupons={coupons} partners={partners} now={new Date().toISOString()} />
}
