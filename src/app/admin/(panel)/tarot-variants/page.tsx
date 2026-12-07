import type { Metadata } from 'next'
import { Suspense } from 'react'
import { loadCards } from '@/features/cards/server'
import { requireAdminPage } from '@/features/admin/server/guard'
import { deckCards } from '@/features/admin/tarot/server'
import { TarotVariantsGenerator } from '@/features/admin/tarot/TarotVariantsGenerator'
import { DECK_SIZE } from '@/features/admin/tarot/variantPrompts'
import { PageSkeleton } from '@/features/admin/ui/server'

export const metadata: Metadata = { title: 'Varianten-Generator' }

export default function AdminTarotVariantsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content />
    </Suspense>
  )
}

async function Content() {
  await requireAdminPage()
  const cards = deckCards()
  const [de, tr] = await Promise.all([loadCards('de'), loadCards('tr')])
  return (
    <TarotVariantsGenerator
      cards={cards.map((c) => ({ id: c.id, name: c.name }))}
      names={{ de: Array.from({ length: DECK_SIZE }, (_, id) => de.name(id)), tr: Array.from({ length: DECK_SIZE }, (_, id) => tr.name(id)) }}
    />
  )
}
