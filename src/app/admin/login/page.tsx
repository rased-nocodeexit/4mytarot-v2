import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { Suspense } from 'react'
import { AdminLoginForm } from '@/features/admin/auth/AdminLoginForm'
import { AuthShell } from '@/features/admin/auth/AuthShell'
import { getAdminI18n } from '@/features/admin/server/i18n'
import { Skeleton } from '@/features/admin/ui/server'
import { I18nProvider } from '@/i18n/client'
import { getSessionUser } from '@/server/auth/session'

export const metadata: Metadata = { title: 'Anmelden' }

export default function AdminLoginPage() {
  return (
    <AuthShell>
      <Suspense fallback={<Skeleton className="h-[30rem] w-full max-w-md rounded-3xl" />}>
        <Login />
      </Suspense>
    </AuthShell>
  )
}

async function Login() {
  await connection()
  const session = await getSessionUser()
  // v1: an admin who is already signed in goes straight to the dashboard.
  if (session?.user.roles.includes('admin')) redirect('/admin/')
  const locale = session?.user.adminLanguage ?? session?.user.preferredLanguage ?? 'de'
  const { messages, t } = await getAdminI18n(locale)
  return (
    <I18nProvider locale={locale} messages={messages}>
      <AdminLoginForm initialError={session ? t('admin.notAuthorized') : null} />
    </I18nProvider>
  )
}
