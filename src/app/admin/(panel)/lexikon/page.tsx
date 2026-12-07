import type { Metadata } from 'next'
import { Suspense } from 'react'
import { isLocale, type Locale } from '@/routes/locales'
import { loadLexiconPage } from '@/features/admin/seo/data'
import { LexiconManager } from '@/features/admin/seo/LexiconManager'
import { requireAdminPage } from '@/features/admin/server/guard'
import { PageSkeleton } from '@/features/admin/ui/server'

export const metadata: Metadata = { title: 'Lexikon' }

type SearchParams = Promise<Record<string, string | string[] | undefined>>

export default function AdminLexikonPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content searchParams={searchParams} />
    </Suspense>
  )
}

async function Content({ searchParams }: { searchParams: SearchParams }) {
  const ctx = await requireAdminPage()
  const { lang } = await searchParams
  // v1 default: the admin's own language.
  const selected: Locale = typeof lang === 'string' && isLocale(lang) ? lang : ctx.locale
  return <LexiconManager key={selected} data={await loadLexiconPage(selected)} />
}
