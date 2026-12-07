import type { Metadata } from 'next'
import { Suspense } from 'react'
import { getDb } from '@/db/client'
import { requireAdminPage } from '@/features/admin/server/guard'
import { PageSkeleton } from '@/features/admin/ui/server'
import { parseVisitorPeriod } from '@/features/visitors/logic'
import { loadVisitorReport } from '@/features/visitors/server'
import { VisitorsView } from '@/features/visitors/VisitorsView'

export const metadata: Metadata = { title: 'Besucher' }

type SearchParams = Promise<Record<string, string | string[] | undefined>>

export default function AdminVisitorsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content searchParams={searchParams} />
    </Suspense>
  )
}

async function Content({ searchParams }: { searchParams: SearchParams }) {
  await requireAdminPage()
  const period = parseVisitorPeriod(await searchParams)
  const report = await loadVisitorReport(await getDb(), period)
  return <VisitorsView report={report} />
}
