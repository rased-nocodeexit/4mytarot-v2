import type { Metadata } from 'next'
import { Suspense } from 'react'
import { requireAdminPage } from '@/features/admin/server/guard'
import { TarotDebugView } from '@/features/admin/tarot/TarotDebugView'
import { PageSkeleton } from '@/features/admin/ui/server'

export const metadata: Metadata = { title: 'Tarot Debug' }

type SearchParams = Promise<Record<string, string | string[] | undefined>>

export default function AdminTarotDebugPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content searchParams={searchParams} />
    </Suspense>
  )
}

async function Content({ searchParams }: { searchParams: SearchParams }) {
  const ctx = await requireAdminPage()
  const params = await searchParams
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)
  return <TarotDebugView locale={ctx.locale} card={one(params.card)} lang={one(params.lang)} />
}
