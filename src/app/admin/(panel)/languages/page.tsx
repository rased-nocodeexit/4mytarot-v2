import type { Metadata } from 'next'
import { Suspense } from 'react'
import { getDb } from '@/db/client'
import type { LanguageSetting } from '@/db/schemas/content'
import { requireAdminPage } from '@/features/admin/server/guard'
import { LanguagesManager } from '@/features/admin/site/LanguagesManager'
import { PageSkeleton } from '@/features/admin/ui/server'
import { LOCALES } from '@/routes/locales'

export const metadata: Metadata = { title: 'Sprachen' }

export default function AdminLanguagesPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content />
    </Suspense>
  )
}

async function Content() {
  await requireAdminPage()
  const docs = await (await getDb()).collection<LanguageSetting>('languageSettings').find({}).toArray()
  const byId = new Map(docs.map((d) => [d._id, d]))
  // v1 ordered by language code; every supported locale is listed even without a doc.
  const rows = [...LOCALES]
    .sort()
    .map((locale) => ({ locale, isEnabled: byId.get(locale)?.isEnabled ?? true, updatedAt: byId.get(locale)?.updatedAt ?? new Date(0) }))
  return <LanguagesManager languages={rows} />
}
