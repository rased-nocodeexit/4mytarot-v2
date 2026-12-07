import type { Metadata } from 'next'
import { Suspense } from 'react'
import { getDb } from '@/db/client'
import type { Guide } from '@/db/schemas/content'
import type { User } from '@/db/schemas/users'
import { requireAdminPage } from '@/features/admin/server/guard'
import { getAdminI18n } from '@/features/admin/server/i18n'
import { GuidesManager } from '@/features/admin/site/GuidesManager'
import { PageSkeleton } from '@/features/admin/ui/server'
import { href } from '@/routes/registry'

export const metadata: Metadata = { title: 'Ratgeber' }

export default function AdminGuidesPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content />
    </Suspense>
  )
}

async function Content() {
  const ctx = await requireAdminPage()
  const { t } = await getAdminI18n(ctx.locale)
  const db = await getDb()
  const guides = await db.collection<Guide>('guides').find({}).sort({ sortOrder: 1 }).toArray()
  const reviewers = new Map(
    (await db.collection<User>('users').find({ _id: { $in: guides.flatMap((g) => (g.reviewedBy ? [g.reviewedBy] : [])) } }, { projection: { email: 1 } }).toArray()).map(
      (u) => [u._id.toHexString(), u.email],
    ),
  )
  return (
    <GuidesManager
      guides={guides.map((g) => ({
        id: g._id.toHexString(),
        slug: g.slug,
        title: t(g.titleKey),
        category: t(g.categoryKey),
        sortOrder: g.sortOrder,
        isPublished: g.isPublished,
        indexable: g.indexable,
        reviewedAt: g.reviewedAt,
        reviewedByEmail: g.reviewedBy ? (reviewers.get(g.reviewedBy.toHexString()) ?? null) : null,
        updatedAt: g.updatedAt,
        href: href(ctx.locale, { key: 'guideArticle', slug: g.slug }),
      }))}
    />
  )
}
