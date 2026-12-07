import type { Metadata } from 'next'
import { Suspense } from 'react'
import { AiSettingsManager } from '@/features/admin/ai/AiSettingsManager'
import { loadAiState } from '@/features/admin/ai/server'
import { requireAdminPage } from '@/features/admin/server/guard'
import { PageSkeleton } from '@/features/admin/ui/server'

export const metadata: Metadata = { title: 'KI-Einstellungen' }

export default function AdminAiPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content />
    </Suspense>
  )
}

async function Content() {
  await requireAdminPage()
  return <AiSettingsManager state={await loadAiState()} />
}
