import type { Metadata } from 'next'
import { Suspense } from 'react'
import { requireAdminPage } from '@/features/admin/server/guard'
import { matrixCard } from '@/features/admin/tarot/coverage'
import { deckCards, loadAllCardTables } from '@/features/admin/tarot/server'
import { TarotMatrix } from '@/features/admin/tarot/TarotMatrix'
import { PageSkeleton } from '@/features/admin/ui/server'

export const metadata: Metadata = { title: 'Tarot Matrix' }

export default function AdminTarotMatrixPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content />
    </Suspense>
  )
}

async function Content() {
  await requireAdminPage()
  const tables = await loadAllCardTables()
  // Only the counts reach the browser, not the card texts.
  const cards = deckCards().map((card) => matrixCard(card, (lang) => tables[lang](card.id)))
  return <TarotMatrix cards={cards} />
}
