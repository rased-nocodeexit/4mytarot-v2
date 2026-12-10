import type { Metadata } from 'next'
import { Suspense } from 'react'
import { AdsSettingsManager } from '@/features/admin/ads/AdsSettingsManager'
import { loadAdsState } from '@/features/admin/ads/server'
import { requireAdminPage } from '@/features/admin/server/guard'
import { PageSkeleton } from '@/features/admin/ui/server'

export const metadata: Metadata = { title: 'ChatGPT Ads' }

export default function AdminChatGptAdsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content />
    </Suspense>
  )
}

async function Content() {
  await requireAdminPage()
  return <AdsSettingsManager state={await loadAdsState()} />
}
