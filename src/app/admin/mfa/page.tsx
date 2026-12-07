import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import { AuthShell } from '@/features/admin/auth/AuthShell'
import { MfaVerifyForm } from '@/features/admin/auth/MfaVerifyForm'
import { requireAdminPage } from '@/features/admin/server/guard'
import { getAdminI18n } from '@/features/admin/server/i18n'
import { Skeleton } from '@/features/admin/ui/server'
import { I18nProvider } from '@/i18n/client'

export const metadata: Metadata = { title: '2FA' }

export default function AdminMfaPage() {
  return (
    <AuthShell>
      <Suspense fallback={<Skeleton className="h-96 w-full max-w-md rounded-3xl" />}>
        <Verify />
      </Suspense>
    </AuthShell>
  )
}

async function Verify() {
  const ctx = await requireAdminPage({ allowUnverifiedMfa: true })
  if (!ctx.mfa.enrolled || ctx.mfa.verified) redirect('/admin/')
  const { messages } = await getAdminI18n(ctx.locale)
  return (
    <I18nProvider locale={ctx.locale} messages={messages}>
      <MfaVerifyForm />
    </I18nProvider>
  )
}
