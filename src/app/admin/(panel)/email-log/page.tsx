import type { Metadata } from 'next'
import { Suspense } from 'react'
import { EmailLogView } from '@/features/admin/email/EmailLogView'
import { parseLogFilters } from '@/features/admin/email/logQuery'
import { loadEmailLogPage } from '@/features/admin/email/server'
import { requireAdminPage } from '@/features/admin/server/guard'
import { PageSkeleton } from '@/features/admin/ui/server'

export const metadata: Metadata = { title: 'E-Mail-Protokoll' }

type SearchParams = Promise<Record<string, string | string[] | undefined>>

export default function AdminEmailLogPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content searchParams={searchParams} />
    </Suspense>
  )
}

async function Content({ searchParams }: { searchParams: SearchParams }) {
  await requireAdminPage()
  const filters = parseLogFilters(await searchParams)
  const page = await loadEmailLogPage(filters)
  return <EmailLogView page={page} filters={filters} />
}
