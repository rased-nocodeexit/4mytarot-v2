import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { ArrowRight, LayoutDashboard } from 'lucide-react'
import Link from 'next/link'
import { AppBar, AppFooter, appColumn } from '@/features/member/shell/AppChrome'
import { MemberNav, MemberNavSkeleton } from '@/features/member/shell/MemberNav'
import { getTranslator } from '@/i18n/server'
import { isLocale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { buildNavigation } from '@/shell/navigation'
import { cn } from '@/ui/cn'
import { buttonClass } from '@/ui/primitives'

/**
 * Signed-in member area (dashboard, profile, saved readings) as a Lumen app shell: the
 * compact dark app bar (same pill as the public header), a grouped sticky sidebar on
 * desktop / a floating tab bar + sheet on phones, and a compact app footer. The nav reads
 * the session (roles, plan), so it streams inside Suspense; every page guards itself with
 * requireUserPage (a layout is not a security boundary).
 */
export default async function MemberLayout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()
  const [nav, { t }] = await Promise.all([buildNavigation(lang), getTranslator(lang)])
  return (
    <div className="relative isolate min-h-dvh overflow-x-clip">
      <AppBar
        locale={lang}
        nav={nav}
        area={{ label: t('dashboard.title'), href: href(lang, { key: 'dashboard' }), icon: LayoutDashboard }}
        actions={
          <Link
            href={nav.readingCta.href}
            className={buttonClass(
              'primary',
              'sm',
              'group/cta ml-2 hidden h-10 px-5 sm:inline-flex',
            )}
          >
            {nav.readingCta.label}
            <ArrowRight className="size-4 transition group-hover/cta:translate-x-0.5" aria-hidden />
          </Link>
        }
      />
      <div
        className={cn(
          appColumn,
          'pt-8 sm:pt-10 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start lg:gap-12 xl:gap-16',
        )}
      >
        <Suspense fallback={<MemberNavSkeleton />}>
          <MemberNav locale={lang} />
        </Suspense>
        <main id="main" className="min-h-[60vh] min-w-0">
          {children}
        </main>
      </div>
      <AppFooter nav={nav} />
    </div>
  )
}
