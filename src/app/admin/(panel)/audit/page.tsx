import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { adminCollections } from '@/features/admin/server/db'
import { requireAdminPage } from '@/features/admin/server/guard'
import { getAdminI18n } from '@/features/admin/server/i18n'
import { ChevronLeft, ChevronRight, History, Search } from 'lucide-react'
import { Badge, EmptyState, PageHeader, PageSkeleton, Panel, adminButtonClass, formatDateTime } from '@/features/admin/ui/server'

export const metadata: Metadata = { title: 'Audit-Log' }

const PAGE_SIZE = 50

export default function AdminAuditPage({ searchParams }: PageProps<'/admin/audit'>) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content searchParams={searchParams} />
    </Suspense>
  )
}

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

async function Content({ searchParams }: { searchParams: PageProps<'/admin/audit'>['searchParams'] }) {
  const ctx = await requireAdminPage()
  const { t } = await getAdminI18n(ctx.locale)
  const sp = await searchParams
  const q = typeof sp.q === 'string' ? sp.q.trim().slice(0, 100) : ''
  const failedOnly = sp.failed === '1'
  const page = Math.max(0, Number.parseInt(typeof sp.page === 'string' ? sp.page : '0', 10) || 0)

  const { audit } = await adminCollections()
  const filter: Record<string, unknown> = {}
  if (q) {
    const re = new RegExp(escapeRegex(q), 'i')
    filter.$or = [{ action: re }, { target: re }, { actorEmail: re }]
  }
  if (failedOnly) filter.ok = false
  const [rows, total] = await Promise.all([
    audit.find(filter).sort({ at: -1 }).skip(page * PAGE_SIZE).limit(PAGE_SIZE).toArray(),
    audit.countDocuments(filter),
  ])
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const link = (p: number) => {
    const params = new URLSearchParams()
    if (q) params.set('q', q)
    if (failedOnly) params.set('failed', '1')
    if (p > 0) params.set('page', String(p))
    const s = params.toString()
    return `/admin/audit/${s ? `?${s}` : ''}`
  }

  return (
    <>
      <PageHeader title={t('adminv2.audit.title')} description={t('adminv2.audit.description')} />
      <Panel>
        <form method="get" className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-3 sm:px-4" role="search">
          <label className="relative w-full sm:w-80">
            <span className="sr-only">{t('admin.common.search')}</span>
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder={t('adminv2.table.search')}
              className="h-11 w-full rounded-md bg-surface-raised pr-4 pl-10 text-sm text-ink ring-1 ring-line outline-none transition placeholder:text-ink-muted/70 hover:ring-ink/20 focus-visible:ring-2 focus-visible:ring-accent/55 sm:h-10"
            />
          </label>
          <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-md bg-surface-raised px-4 text-[0.8125rem] font-semibold text-ink ring-1 ring-line transition hover:ring-ink/20 has-[:checked]:bg-accent-soft has-[:checked]:text-accent has-[:checked]:ring-accent/30 sm:h-10">
            <input type="checkbox" name="failed" value="1" defaultChecked={failedOnly} className="size-4 accent-[var(--accent)]" />
            {t('adminv2.audit.failed')}
          </label>
          <button type="submit" className={adminButtonClass('secondary', 'sm')}>
            {t('admin.common.search')}
          </button>
        </form>
        {rows.length === 0 ? (
          <EmptyState icon={<History />} title={t('adminv2.table.empty')} />
        ) : (
          <div className="relative overflow-x-auto">
            <table className="w-full border-collapse text-left text-[0.8125rem]">
              <caption className="sr-only">{t('adminv2.audit.title')}</caption>
              <thead>
                <tr className="border-b border-line bg-surface-sunken/70 text-[0.68rem] tracking-[0.08em] text-ink-muted uppercase">
                  <th scope="col" className="px-4 py-2.5 font-bold whitespace-nowrap">{t('adminv2.audit.at')}</th>
                  <th scope="col" className="px-4 py-2.5 font-bold whitespace-nowrap">{t('adminv2.audit.actor')}</th>
                  <th scope="col" className="px-4 py-2.5 font-bold whitespace-nowrap">{t('adminv2.audit.action')}</th>
                  <th scope="col" className="px-4 py-2.5 font-bold whitespace-nowrap">{t('adminv2.audit.target')}</th>
                  <th scope="col" className="px-4 py-2.5 font-bold whitespace-nowrap">{t('adminv2.audit.result')}</th>
                  <th scope="col" className="px-4 py-2.5 font-bold whitespace-nowrap">{t('adminv2.audit.details')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r._id.toHexString()} className="border-b border-line align-top transition-colors last:border-0 hover:bg-accent-soft/40">
                    <td className="px-4 py-3 whitespace-nowrap tabular-nums text-ink-muted">{formatDateTime(r.at, ctx.locale)}</td>
                    <td className="px-4 py-3 font-medium">{r.actorEmail}</td>
                    <td className="px-4 py-3">
                      <code className="rounded-lg bg-accent-soft px-2 py-1 font-mono text-xs font-semibold whitespace-nowrap text-accent">{r.action}</code>
                    </td>
                    <td className="min-w-56 px-4 py-3 font-mono text-xs break-all text-ink-muted">{r.target ?? '–'}</td>
                    <td className="px-4 py-3">
                      {r.ok ? (
                        <Badge dot tone="success">
                          {t('adminv2.audit.ok')}
                        </Badge>
                      ) : (
                        <Badge dot tone="danger">
                          {r.error ?? t('adminv2.audit.failed')}
                        </Badge>
                      )}
                    </td>
                    <td className="min-w-32 max-w-md px-4 py-3">
                      {r.details ? (
                        <details>
                          <summary className="inline-flex min-h-8 cursor-pointer items-center rounded-md px-1 text-xs font-semibold text-accent hover:underline">{t('adminv2.audit.details')}</summary>
                          <pre className="mt-1 max-h-60 overflow-auto rounded-xl bg-surface-sunken p-3 font-mono text-xs leading-relaxed ring-1 ring-line">
                            {JSON.stringify(r.details, null, 2)}
                          </pre>
                        </details>
                      ) : (
                        <span className="text-ink-muted">–</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <nav aria-label={t('adminv2.table.page', { page: page + 1, pages })} className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface-sunken/30 px-4 py-2.5 text-[0.8125rem] text-ink-muted">
          <p className="font-medium tabular-nums">{t('adminv2.table.rows', { from: total === 0 ? 0 : page * PAGE_SIZE + 1, to: Math.min(total, (page + 1) * PAGE_SIZE), total })}</p>
          <div className="flex items-center gap-2">
            {page > 0 ? (
              <Link href={link(page - 1)} className={adminButtonClass('secondary', 'sm')}>
                <ChevronLeft aria-hidden />
                {t('adminv2.table.prev')}
              </Link>
            ) : null}
            <span className="font-semibold text-ink tabular-nums">{t('adminv2.table.page', { page: page + 1, pages })}</span>
            {page < pages - 1 ? (
              <Link href={link(page + 1)} className={adminButtonClass('secondary', 'sm')}>
                {t('adminv2.table.next')}
                <ChevronRight aria-hidden />
              </Link>
            ) : null}
          </div>
        </nav>
      </Panel>
    </>
  )
}
