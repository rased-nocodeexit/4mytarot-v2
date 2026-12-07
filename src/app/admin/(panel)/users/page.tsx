import type { Metadata } from 'next'
import { Suspense } from 'react'
import { UsersManager } from '@/features/admin/commerce/UsersManager'
import { loadUserRows } from '@/features/admin/commerce/users-data'
import { requireAdminPage } from '@/features/admin/server/guard'
import { PageSkeleton } from '@/features/admin/ui/server'

export const metadata: Metadata = { title: 'Benutzer' }

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content />
    </Suspense>
  )
}

async function Content() {
  const ctx = await requireAdminPage()
  const users = await loadUserRows()
  return <UsersManager users={users} currentUserId={ctx.user._id.toHexString()} />
}
