import type { Metadata } from 'next'
import { Suspense } from 'react'
import { requireAdminPage } from '@/features/admin/server/guard'
import { VariantsOverviewView } from '@/features/admin/tarot/VariantsOverviewView'
import { PageSkeleton } from '@/features/admin/ui/server'

export const metadata: Metadata = { title: 'Textvarianten' }

export default function AdminVariantsOverviewPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content />
    </Suspense>
  )
}

async function Content() {
  const ctx = await requireAdminPage()
  return <VariantsOverviewView locale={ctx.locale} />
}
