import type { Metadata } from 'next'
import { Suspense } from 'react'
import { BlogList } from '@/features/admin/content/BlogList'
import { loadBlogList } from '@/features/admin/content/server'
import { requireAdminPage } from '@/features/admin/server/guard'
import { PageSkeleton } from '@/features/admin/ui/server'

export const metadata: Metadata = { title: 'Blog' }

export default function AdminBlogPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content />
    </Suspense>
  )
}

async function Content() {
  await requireAdminPage()
  return <BlogList articles={await loadBlogList()} />
}
