import type { Metadata } from 'next'
import { Suspense } from 'react'
import { AiSettingsManager } from '@/features/admin/ai/AiSettingsManager'
import { HoroscopeTextsPanel } from '@/features/admin/ai/HoroscopeTextsPanel'
import { ReadingAiPanel } from '@/features/admin/ai/ReadingAiPanel'
import { loadAiState, loadHoroscopeTextsState, loadReadingAiState } from '@/features/admin/ai/server'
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
  const [ai, horoscopes, reading] = await Promise.all([loadAiState(), loadHoroscopeTextsState(), loadReadingAiState()])
  return (
    <>
      <AiSettingsManager state={ai} />
      <ReadingAiPanel state={reading} />
      <HoroscopeTextsPanel state={horoscopes} />
    </>
  )
}
