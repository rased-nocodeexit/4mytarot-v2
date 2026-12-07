import Link from 'next/link'
import { Suspense } from 'react'
import { AdminFrame } from '@/features/admin/shell/AdminFrame'
import { requireAdminPage } from '@/features/admin/server/guard'
import { getAdminI18n } from '@/features/admin/server/i18n'
import { Alert, PageSkeleton, adminButtonClass } from '@/features/admin/ui/server'
import { I18nProvider } from '@/i18n/client'

/**
 * Chrome of every signed-in admin page. The session is read inside Suspense (Cache
 * Components): signed out → /admin/login/, not admin → 403, MFA pending → /admin/mfa/.
 * Every page guards itself again (requireAdminPage) — layouts are not a security boundary.
 */
export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:py-8 lg:pr-8 lg:pl-[18rem]">
          <PageSkeleton />
        </div>
      }
    >
      <Shell>{children}</Shell>
    </Suspense>
  )
}

async function Shell({ children }: { children: React.ReactNode }) {
  // The security page sits in this layout and must open before MFA is enrolled; every
  // other page enforces enrolment itself.
  const ctx = await requireAdminPage({ allowUnenrolled: true })
  const { messages, t } = await getAdminI18n(ctx.locale)
  const banner = ctx.mfa.enrolled ? null : (
    <Alert
      tone="warning"
      className="mb-6"
      action={
        <Link href="/admin/security/" className={adminButtonClass('secondary', 'sm')}>
          {t('adminv2.security.bannerCta')}
        </Link>
      }
    >
      {t('adminv2.security.banner')}
    </Alert>
  )
  return (
    <I18nProvider locale={ctx.locale} messages={messages}>
      <AdminFrame email={ctx.user.email} locale={ctx.locale} banner={banner}>
        {children}
      </AdminFrame>
    </I18nProvider>
  )
}
