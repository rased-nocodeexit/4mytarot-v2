import type { Metadata } from 'next'
import { Suspense } from 'react'
import { isLocale, type Locale } from '@/routes/locales'
import { ArticleManager } from '@/features/admin/seo/ArticleManager'
import { loadArticlesPage } from '@/features/admin/seo/data'
import type { ArticleContext } from '@/features/admin/seo/slug'
import { requireAdminPage } from '@/features/admin/server/guard'
import { PageSkeleton } from '@/features/admin/ui/server'

export const metadata: Metadata = { title: 'SEO-Artikel' }

type SearchParams = Promise<Record<string, string | string[] | undefined>>
const CONTEXTS: ArticleContext[] = ['love', 'career', 'spirituality', 'decision']

export default function AdminSeoArticlesPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content searchParams={searchParams} />
    </Suspense>
  )
}

async function Content({ searchParams }: { searchParams: SearchParams }) {
  await requireAdminPage()
  const { lang, context } = await searchParams
  // v1 defaults: German, love.
  const selectedLang: Locale = typeof lang === 'string' && isLocale(lang) ? lang : 'de'
  const selectedContext = CONTEXTS.find((c) => c === context) ?? 'love'
  return <ArticleManager key={`${selectedLang}:${selectedContext}`} data={await loadArticlesPage(selectedLang, selectedContext)} />
}
