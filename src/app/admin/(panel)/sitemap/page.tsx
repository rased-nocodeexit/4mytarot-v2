import { AlertCircle, ExternalLink, History, Languages, Layers, Link2 } from 'lucide-react'
import type { Metadata } from 'next'
import { Suspense } from 'react'
import { requireAdminPage } from '@/features/admin/server/guard'
import { getAdminI18n } from '@/features/admin/server/i18n'
import { loadPolicyCounts, loadSitemapStats, type SitemapInfo } from '@/features/admin/site/sitemapStats'
import { RefreshButton } from '@/features/admin/ui/RefreshButton'
import { StatGrid } from '@/features/admin/ui/recipes'
import { TONE_TEXT } from '@/features/admin/ui/tones'
import {
  Alert,
  Badge,
  EmptyState,
  PageHeader,
  PageSkeleton,
  Panel,
  PanelBody,
  PanelHeader,
  StatCard,
  adminButtonClass,
  formatDate,
} from '@/features/admin/ui/server'
import { LOCALES } from '@/routes/locales'
import { SITE_URL } from '@/seo/site'

export const metadata: Metadata = { title: 'Sitemap' }

export default function AdminSitemapPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content />
    </Suspense>
  )
}

async function Content() {
  const ctx = await requireAdminPage()
  const { t } = await getAdminI18n(ctx.locale)
  const [stats, policy] = await Promise.all([loadSitemapStats(), loadPolicyCounts()])

  const status = (s: SitemapInfo['status']) =>
    s === 'ok' ? (
      <Badge dot tone="success">
        {t('admin.sitemap.statusOk')}
      </Badge>
    ) : (
      <Badge dot tone="danger">
        {t('admin.common.error')}
      </Badge>
    )
  const time = new Intl.DateTimeFormat('de-CH', { timeStyle: 'medium', timeZone: 'Europe/Zurich' }).format(stats.checkedAt)
  const failed = [stats.index, ...stats.sitemaps].filter((s) => s.status === 'error')

  return (
    <>
      <PageHeader
        title={t('admin.sitemap.pageTitle')}
        description={t('admin.sitemap.pageDescription')}
        actions={<RefreshButton label={t('admin.common.refresh')} />}
      />
      <div className="flex flex-col gap-6">
        {failed.length > 0 ? (
          <Alert tone="danger" title={t('admin.common.error')}>
            {failed.map((f) => `${f.name}: ${f.error}`).join(' · ')}
          </Alert>
        ) : null}
        <StatGrid className="grid-cols-2 lg:grid-cols-4">
          <StatCard label={t('admin.sitemap.statTotalUrls')} value={stats.totalUrls.toLocaleString('de-DE')} icon={<Link2 />} hint={t('admin.sitemap.statTotalUrlsHint')} />
          <StatCard label={t('admin.sitemap.subSitemaps')} value={stats.sitemaps.length} icon={<Layers />} hint={t('admin.sitemap.statSubSitemapsHint')} />
          <StatCard label={t('admin.sitemap.statLanguages')} value={LOCALES.length} icon={<Languages />} hint={LOCALES.map((l) => l.toUpperCase()).join(', ')} />
          <StatCard label={t('admin.sitemap.statLastCheck')} value={time} icon={<History />} tone="success" hint={formatDate(stats.checkedAt, ctx.locale)} />
        </StatGrid>

        <Panel>
          <PanelHeader title={t('admin.sitemap.indexTitle')} description={stats.index.name} actions={status(stats.index.status)} />
          <PanelBody className="flex flex-wrap items-center justify-between gap-4 text-[0.8125rem]">
            <div className="space-y-1">
              <p>
                <span className="text-ink-muted">{t('admin.sitemap.referencedSitemaps')}:</span>{' '}
                <span className="font-semibold text-ink tabular-nums">{stats.index.urlCount}</span>
              </p>
              <p>
                <span className="text-ink-muted">{t('admin.sitemap.cache')}:</span> <span className="font-medium">{stats.index.cacheMaxAge}</span>
              </p>
            </div>
            <a href={`${SITE_URL}/sitemap.xml`} target="_blank" rel="noopener noreferrer" className={adminButtonClass('outline', 'sm')}>
              <ExternalLink aria-hidden />
              {t('admin.sitemap.open')}
            </a>
          </PanelBody>
        </Panel>

        <Panel>
          <PanelHeader title={t('admin.sitemap.subSitemaps')} description={t('admin.sitemap.subSitemapsDescription')} />
          {stats.sitemaps.length === 0 ? (
            <EmptyState title={t('admin.sitemap.emptyTitle')} description={t('admin.sitemap.emptyDescription')} />
          ) : (
            <div className="relative overflow-x-auto">
              <table className="w-full border-collapse text-left text-[0.8125rem]">
                <caption className="sr-only">{t('admin.sitemap.subSitemaps')}</caption>
                <thead>
                  <tr className="border-b border-line bg-surface-sunken/70 text-[0.68rem] tracking-[0.08em] text-ink-muted uppercase">
                    <th scope="col" className="px-4 py-3 font-bold whitespace-nowrap">{t('admin.sitemap.tableFile')}</th>
                    <th scope="col" className="px-4 py-3 text-right font-bold whitespace-nowrap">{t('admin.sitemap.tableUrls')}</th>
                    <th scope="col" className="px-4 py-3 font-bold whitespace-nowrap">lastmod</th>
                    <th scope="col" className="px-4 py-3 font-bold whitespace-nowrap">{t('admin.sitemap.cache')}</th>
                    <th scope="col" className="px-4 py-3 font-bold whitespace-nowrap">{t('admin.common.status')}</th>
                    <th scope="col" className="px-4 py-3 text-right font-bold whitespace-nowrap">
                      <span className="sr-only">{t('admin.common.actions')}</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {stats.sitemaps.map((s) => (
                    <tr key={s.name} className="border-b border-line transition-colors last:border-0 hover:bg-accent-soft/40">
                      <td className="px-4 py-3">
                        <code className="rounded-lg bg-surface-sunken px-2 py-1 font-mono text-xs font-semibold text-ink ring-1 ring-line">{s.name}</code>
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">{s.urlCount.toLocaleString('de-DE')}</td>
                      <td className="px-4 py-3 tabular-nums text-ink-muted">{s.lastModified ?? '—'}</td>
                      <td className="px-4 py-3 text-ink-muted">{s.cacheMaxAge}</td>
                      <td className="px-4 py-3">
                        {status(s.status)}
                        {s.error ? <p className={`mt-1 text-xs font-medium ${TONE_TEXT.danger}`}>{s.error}</p> : null}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <a
                          href={`${SITE_URL}/${s.name}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${t('admin.sitemap.open')}: ${s.name}`}
                          className={adminButtonClass('ghost', 'icon')}
                        >
                          <ExternalLink aria-hidden />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        <Panel>
          <PanelHeader title={t('adminv2.sitemap.policyTitle')} description={t('adminv2.sitemap.policyDescription')} />
          <div className="relative overflow-x-auto">
            <table className="w-full border-collapse text-left text-[0.8125rem]">
              <caption className="sr-only">{t('adminv2.sitemap.policyTitle')}</caption>
              <thead>
                <tr className="border-b border-line bg-surface-sunken/70 text-[0.68rem] tracking-[0.08em] text-ink-muted uppercase">
                  <th scope="col" className="px-4 py-3 font-bold whitespace-nowrap">{t('adminv2.sitemap.kind')}</th>
                  <th scope="col" className="px-4 py-3 text-right font-bold whitespace-nowrap">{t('adminv2.sitemap.total')}</th>
                  <th scope="col" className="px-4 py-3 text-right font-bold whitespace-nowrap">{t('adminv2.sitemap.published')}</th>
                  <th scope="col" className="px-4 py-3 text-right font-bold whitespace-nowrap">{t('adminv2.sitemap.indexable')}</th>
                  <th scope="col" className="px-4 py-3 text-right font-bold whitespace-nowrap">{t('adminv2.sitemap.reviewed')}</th>
                  <th scope="col" className="px-4 py-3 font-bold whitespace-nowrap">{t('adminv2.sitemap.perLocale')}</th>
                </tr>
              </thead>
              <tbody>
                {policy.map((p) => (
                  <tr key={p.kind} className="border-b border-line transition-colors last:border-0 hover:bg-accent-soft/40">
                    <th scope="row" className="px-4 py-3 font-medium">{t(`adminv2.kind.${p.kind}`)}</th>
                    <td className="px-4 py-3 text-right tabular-nums">{p.total.toLocaleString('de-DE')}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{p.published.toLocaleString('de-DE')}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{p.indexable.toLocaleString('de-DE')}</td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {p.reviewed.toLocaleString('de-DE')}
                      {p.total > 0 ? <span className="ml-1 text-ink-muted">({Math.round((p.reviewed / p.total) * 100)}%)</span> : null}
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex flex-wrap gap-1">
                        {Object.entries(p.perLocale).map(([l, c]) => (
                          <Badge key={l} className="tabular-nums">
                            {l.toUpperCase()} {c}
                          </Badge>
                        ))}
                        {Object.keys(p.perLocale).length === 0 ? <span className="text-ink-muted">—</span> : null}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel>
          <PanelHeader title={t('admin.sitemap.infoTitle')} description={t('admin.sitemap.infoDescription')} />
          <PanelBody className="flex flex-col gap-4">
            <div className="grid gap-4 md:grid-cols-2">
              {[
                ['Google Search Console', t('admin.sitemap.googleSearchConsoleHint')],
                ['Bing Webmaster Tools', t('admin.sitemap.bingHint')],
              ].map(([name, hint]) => (
                <div key={name} className="rounded-2xl bg-surface-sunken/50 p-5 ring-1 ring-line">
                  <h3 className="mb-2 font-sans text-sm font-bold tracking-normal">{name}</h3>
                  <p className="mb-3 text-[0.8125rem] text-ink-muted">{hint}</p>
                  <code className="relative block overflow-x-auto rounded-xl bg-surface-raised px-3 py-2.5 font-mono text-xs text-accent ring-1 ring-line">
                    {SITE_URL}/sitemap.xml
                  </code>
                </div>
              ))}
            </div>
            <div className="flex gap-3.5 rounded-2xl bg-accent-soft p-5 ring-1 ring-accent/20">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-raised text-accent ring-1 ring-accent/20" aria-hidden>
                <AlertCircle className="size-4" />
              </span>
              <div>
              <h3 className="mb-1 font-sans text-sm font-bold tracking-normal text-ink">
                {t('admin.sitemap.dynamicGenerationTitle')}
              </h3>
              <p className="text-[0.8125rem] leading-relaxed text-ink-muted">{t('admin.sitemap.dynamicGenerationDescription')}</p>
              </div>
            </div>
          </PanelBody>
        </Panel>
      </div>
    </>
  )
}
