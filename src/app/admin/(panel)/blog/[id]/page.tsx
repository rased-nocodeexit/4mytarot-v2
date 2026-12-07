import type { Metadata } from 'next'
import { Suspense } from 'react'
import { BlogEditor, BlogNotFound } from '@/features/admin/content/BlogEditor'
import { loadBlogPost } from '@/features/admin/content/server'
import { requireAdminPage } from '@/features/admin/server/guard'
import { PageSkeleton } from '@/features/admin/ui/server'
import { hrefOrNull } from '@/routes/registry'
import type { Locale } from '@/routes/locales'

export const metadata: Metadata = { title: 'Blog' }

export default function AdminBlogEditorPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content params={params} />
    </Suspense>
  )
}

async function Content({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage()
  const { id } = await params
  const post = await loadBlogPost(id)
  // v1 showed an in-panel "not found" state with a link back to the overview.
  if (!post) return <BlogNotFound />
  // v1's "view" button pointed at /<lang>/ratgeber/<slug>/, which never showed blog posts;
  // v2 has the public blog route.
  const viewUrls: Partial<Record<Locale, string>> = {}
  for (const tr of post.translations) {
    const url = hrefOrNull(tr.lang, { key: 'blogPost', slug: post.slug })
    if (url) viewUrls[tr.lang] = url
  }
  return <BlogEditor post={post} viewUrls={viewUrls} />
}
