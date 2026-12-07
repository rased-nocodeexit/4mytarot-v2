import { ShieldX } from 'lucide-react'
import Link from 'next/link'
import { adminButtonClass } from '@/features/admin/ui/server'
import { TONE_SOFT } from '@/features/admin/ui/tones'

/** 403 for signed-in users without the admin role (forbidden() in requireRolePage). */
export default function AdminForbidden() {
  return (
    <main className="relative isolate grid min-h-dvh place-items-center px-4 py-12">
      <div aria-hidden className="lumen-aurora pointer-events-none absolute inset-x-0 top-0 -z-10 h-96 opacity-60 blur-2xl" />
      <div className="w-full max-w-[25rem] rounded-4xl bg-surface-raised p-6 text-center shadow-[var(--shadow-float)] ring-1 ring-line sm:p-8">
        <span className={`mx-auto grid size-11 place-items-center rounded-xl ring-1 ring-inset ${TONE_SOFT.danger}`} aria-hidden>
          <ShieldX className="size-5" />
        </span>
        <h1 className="mt-4 text-[1.5rem] leading-8 font-semibold tracking-[-0.025em] text-ink">Kein Zugriff</h1>
        <p className="mt-1.5 leading-6 text-ink-muted">Du hast keine Berechtigung für den Admin-Bereich.</p>
        <p className="mt-1 text-xs text-ink-muted" lang="en">
          You do not have permission to access the admin area.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2 border-t border-line pt-5">
          <Link href="/" prefetch={false} className={adminButtonClass('secondary')}>
            Zur Startseite
          </Link>
          <form action="/api/auth/signout" method="post">
            <button type="submit" className={adminButtonClass('primary')}>
              Mit anderem Konto anmelden
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}
