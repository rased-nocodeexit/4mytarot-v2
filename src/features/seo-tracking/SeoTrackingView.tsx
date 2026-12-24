'use client'

import { Eye, Gauge, Globe, KeyRound, Link2, ListChecks, Map as MapIcon, MousePointerClick, RefreshCw, Search, Trash2, TrendingUp } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import type { SeoSnapshot, SeoTotals } from '@/db/schemas/seo'
import { InfoCallout, PanelTitle } from '@/features/admin/site/blocks'
import { BarChart } from '@/features/admin/ui/charts'
import { Button, Field, Input } from '@/features/admin/ui/controls'
import { StatGrid, TABLE } from '@/features/admin/ui/recipes'
import { Alert, Badge, EmptyState, PageHeader, Panel, PanelBody, PanelHeader, StatCard } from '@/features/admin/ui/server'
import { useAdminAction } from '@/features/admin/ui/useAdminAction'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { addSeoBacklinkEntry, deleteSeoBacklinkEntry, refreshSeoSnapshot } from './actions'
import type { SeoTrackingData } from './server'

const CELL = 'px-3 sm:px-4'

/** Admin "SEO-Erfolgskontrolle": the weekly Search Console snapshots (src/features/seo-tracking). */
export function SeoTrackingView({ data }: { data: SeoTrackingData }) {
  const { t, locale } = useI18n()
  const numberLocale = locale === 'de' ? 'de-CH' : locale
  const fmt = (n: number) => n.toLocaleString(numberLocale)
  const pos = (n: number) => (n > 0 ? n.toLocaleString(numberLocale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : '–')
  const pct = (n: number) => `${(n * 100).toLocaleString(numberLocale, { maximumFractionDigits: 1 })} %`
  const date = (iso: string | null) =>
    iso ? new Intl.DateTimeFormat(locale, { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso)) : '–'
  const range = (s: SeoSnapshot) => t('adminv2.seoTracking.weekRange', { from: date(s.weekStart), to: date(s.weekEnd) })
  const short = (url: string) => url.replace(/^https?:\/\/[^/]+/, '')

  const refresh = useAdminAction(refreshSeoSnapshot, { success: (r) => t('adminv2.seoTracking.refreshed', { week: r.week }) })

  const snaps = data.snapshots
  const latest = snaps.at(-1) ?? null
  const full = snaps.filter((s) => !s.backfilled)
  const latestFull = full.at(-1) ?? null
  const previous = snaps.at(-2) ?? null
  const previousFull = full.at(-2) ?? null
  const baseline = full[0] ?? null

  const header = (
    <PageHeader
      title={t('adminv2.seoTracking.title')}
      description={t('adminv2.seoTracking.description')}
      actions={
        <Button onClick={() => refresh.run({})} disabled={refresh.pending || !data.configured} aria-busy={refresh.pending || undefined}>
          <RefreshCw className={cn(refresh.pending && 'animate-spin')} aria-hidden />
          {refresh.pending ? t('adminv2.seoTracking.refreshing') : t('adminv2.seoTracking.refresh')}
        </Button>
      }
    />
  )

  if (!latest) {
    return (
      <div className="space-y-6">
        {header}
        {!data.configured ? <Alert tone="warning">{t('adminv2.seoTracking.notConfigured')}</Alert> : null}
        <Panel>
          <EmptyState icon={<TrendingUp />} title={t('adminv2.seoTracking.title')} description={t('adminv2.seoTracking.empty')} />
        </Panel>
        <Backlinks data={data} date={date} fmt={fmt} />
      </div>
    )
  }

  const indexedOf = (s: SeoSnapshot | null) => (s && s.index.length ? `${s.index.filter((r) => r.indexed).length} / ${s.index.length}` : '–')
  const hint = (value: (s: SeoSnapshot) => string, baseOnly = false) => (
    <>
      {previous && !baseOnly ? <div>{t('adminv2.seoTracking.vsPrevious', { value: value(previous) })}</div> : null}
      {baseline && baseline._id !== latest._id ? <div>{t('adminv2.seoTracking.vsBaseline', { week: baseline._id, value: value(baseline) })}</div> : null}
    </>
  )
  const prevKeyword = new Map((previousFull?.keywords ?? []).map((k) => [`${k.page}:${k.locale}`, k]))

  return (
    <div className="space-y-6">
      {header}
      {!data.configured ? <Alert tone="warning">{t('adminv2.seoTracking.notConfigured')}</Alert> : null}
      <p className="text-[0.8125rem] text-ink-muted">
        <span className="font-medium text-ink">
          {latest._id} · {range(latest)}
        </span>{' '}
        · {t('adminv2.seoTracking.schedule', { at: date(new Date(latest.updatedAt).toISOString()) })}
      </p>

      <StatGrid>
        <StatCard label={t('adminv2.seoTracking.cardImpressions')} value={fmt(latest.week.impressions)} icon={<Eye />} tone="accent" hint={hint((s) => fmt(s.week.impressions))} />
        <StatCard label={t('adminv2.seoTracking.cardClicks')} value={fmt(latest.week.clicks)} icon={<MousePointerClick />} tone="success" hint={hint((s) => fmt(s.week.clicks))} />
        <StatCard label={t('adminv2.seoTracking.cardPosition')} value={pos(latest.week.position)} icon={<Gauge />} tone="info" hint={hint((s) => pos(s.week.position))} />
        <StatCard label={t('adminv2.seoTracking.cardIndexed')} value={indexedOf(latestFull)} icon={<ListChecks />} tone="warning" hint={baseline && latestFull && baseline._id !== latestFull._id ? t('adminv2.seoTracking.vsBaseline', { week: baseline._id, value: indexedOf(baseline) }) : null} />
      </StatGrid>

      <InfoCallout icon={<Search />}>
        <span className="font-medium">{t('adminv2.seoTracking.last28', { day: date(latest.weekEnd) })}:</span>{' '}
        {t('adminv2.seoTracking.last28Text', { impressions: fmt(latest.last28.impressions), clicks: fmt(latest.last28.clicks), position: pos(latest.last28.position), pages: fmt(latest.pagesWithImpressions28) })}
      </InfoCallout>

      <Panel>
        <PanelHeader title={<PanelTitle icon={<TrendingUp />}>{t('adminv2.seoTracking.chartTitle')}</PanelTitle>} />
        <PanelBody>
          <BarChart data={snaps.map((s) => ({ label: s._id.slice(5), value: s.week.impressions }))} title={t('adminv2.seoTracking.chartTitle')} tableLabel={t('adminv2.seoTracking.chartTable')} format={fmt} />
        </PanelBody>
      </Panel>

      <TablePanel icon={<ListChecks />} title={t('adminv2.seoTracking.weeksTitle')} hint={`${t('adminv2.seoTracking.weeksHint')} ${t('adminv2.seoTracking.bucketsHint')}`}>
        <thead>
          <tr className={TABLE.headRow}>
            {['colWeek', 'colImpressions', 'colClicks', 'colCtr', 'colPosition', 'colTop10', 'colTop20', 'colTop50', 'colQueries', 'colIndexed'].map((k) => (
              <th key={k} scope="col" className={TABLE.th}>
                {t(`adminv2.seoTracking.${k}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...snaps].reverse().map((s) => (
            <tr key={s._id} className={TABLE.row}>
              <td className={cn(TABLE.td, 'whitespace-nowrap')}>
                <span className="font-medium">{s._id}</span> <span className="text-ink-muted">{range(s)}</span>{' '}
                {s.backfilled ? <Badge tone="neutral">{t('adminv2.seoTracking.backfilled')}</Badge> : null}
              </td>
              <Num>{fmt(s.week.impressions)}</Num>
              <Num>{fmt(s.week.clicks)}</Num>
              <Num>{s.week.impressions ? pct(s.week.ctr) : '–'}</Num>
              <Num>{pos(s.week.position)}</Num>
              <Num>{fmt(s.buckets.top10)}</Num>
              <Num>{fmt(s.buckets.top20)}</Num>
              <Num>{fmt(s.buckets.top50)}</Num>
              <Num>{fmt(s.buckets.all)}</Num>
              <Num>{s.backfilled ? '–' : indexedOf(s)}</Num>
            </tr>
          ))}
        </tbody>
      </TablePanel>

      <TablePanel icon={<Globe />} title={t('adminv2.seoTracking.localesTitle')}>
        <thead>
          <tr>
            {['colLanguage', 'colImpressions', 'colClicks', 'colPosition'].map((k) => (
              <th key={k} scope="col" className={TABLE.th}>
                {t(`adminv2.seoTracking.${k}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Object.entries(latest.byLocale).map(([l, v]: [string, SeoTotals]) => (
            <tr key={l} className={TABLE.row}>
              <td className={TABLE.td}>{l.toUpperCase()}</td>
              <Num>{fmt(v.impressions)}</Num>
              <Num>{fmt(v.clicks)}</Num>
              <Num>{pos(v.position)}</Num>
            </tr>
          ))}
        </tbody>
      </TablePanel>

      {latestFull ? (
        <TablePanel icon={<KeyRound />} title={t('adminv2.seoTracking.keywordsTitle')} hint={t('adminv2.seoTracking.keywordsHint')}>
          <thead>
            <tr>
              {['colPage', 'colLanguage', 'colKeyword', 'colPosition', 'colPrevious', 'colImpressions', 'colClicks', 'colBestPage'].map((k) => (
                <th key={k} scope="col" className={TABLE.th}>
                  {t(`adminv2.seoTracking.${k}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {latestFull.keywords.map((k) => (
              <tr key={`${k.page}:${k.locale}`} className={TABLE.row}>
                <td className={cn(TABLE.td, 'whitespace-nowrap')}>{t(`adminv2.seoTracking.page.${k.page}`)}</td>
                <td className={TABLE.td}>{k.locale.toUpperCase()}</td>
                <td className={cn(TABLE.td, 'whitespace-nowrap')}>{k.keyword}</td>
                <Num>{pos(k.position)}</Num>
                <Num>{pos(prevKeyword.get(`${k.page}:${k.locale}`)?.position ?? 0)}</Num>
                <Num>{fmt(k.impressions)}</Num>
                <Num>{fmt(k.clicks)}</Num>
                <td className={cn(TABLE.td, 'text-ink-muted')}>{k.bestPage ? short(k.bestPage) : '–'}</td>
              </tr>
            ))}
          </tbody>
        </TablePanel>
      ) : null}

      {latestFull ? (
        <TablePanel icon={<ListChecks />} title={t('adminv2.seoTracking.indexTitle')} hint={t('adminv2.seoTracking.indexHint')}>
          <thead>
            <tr>
              {['colUrl', 'colStatus', 'colLastCrawl', 'colImpressions', 'colClicks', 'colPosition'].map((k) => (
                <th key={k} scope="col" className={TABLE.th}>
                  {t(`adminv2.seoTracking.${k}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {latestFull.index.map((r) => (
              <tr key={r.url} className={TABLE.row}>
                <td className={cn(TABLE.td, 'whitespace-nowrap')}>
                  <a href={r.url} target="_blank" rel="noreferrer" className="hover:underline">
                    {short(r.url)}
                  </a>
                  {r.otherCanonical ? <div className="text-xs text-warning">{t('adminv2.seoTracking.otherCanonical', { url: short(r.otherCanonical) })}</div> : null}
                </td>
                <td className={TABLE.td}>
                  <Badge tone={r.indexed ? 'success' : 'warning'} dot>
                    {r.indexed ? t('adminv2.seoTracking.indexedYes') : t('adminv2.seoTracking.indexedNo')}
                  </Badge>
                  <div className="text-xs text-ink-muted">{r.coverage ?? r.error ?? ''}</div>
                </td>
                <td className={cn(TABLE.td, 'whitespace-nowrap')}>{date(r.lastCrawl)}</td>
                <Num>{fmt(r.search28.impressions)}</Num>
                <Num>{fmt(r.search28.clicks)}</Num>
                <Num>{pos(r.search28.position)}</Num>
              </tr>
            ))}
          </tbody>
        </TablePanel>
      ) : null}

      <TablePanel icon={<Search />} title={t('adminv2.seoTracking.queriesTitle')}>
        <thead>
          <tr>
            {['colKeyword', 'colImpressions', 'colClicks', 'colPosition'].map((k) => (
              <th key={k} scope="col" className={TABLE.th}>
                {t(`adminv2.seoTracking.${k}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {latest.topQueries.slice(0, 30).map((q) => (
            <tr key={q.query} className={TABLE.row}>
              <td className={TABLE.td}>{q.query}</td>
              <Num>{fmt(q.impressions)}</Num>
              <Num>{fmt(q.clicks)}</Num>
              <Num>{pos(q.position)}</Num>
            </tr>
          ))}
        </tbody>
      </TablePanel>

      {latestFull?.sitemaps.length ? (
        <TablePanel icon={<MapIcon />} title={t('adminv2.seoTracking.sitemapsTitle')}>
          <thead>
            <tr>
              {['colSitemap', 'colDownloaded', 'colSubmitted', 'colErrors'].map((k) => (
                <th key={k} scope="col" className={TABLE.th}>
                  {t(`adminv2.seoTracking.${k}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {latestFull.sitemaps.map((s) => (
              <tr key={s.path} className={TABLE.row}>
                <td className={TABLE.td}>{short(s.path)}</td>
                <td className={cn(TABLE.td, 'whitespace-nowrap')}>{date(s.lastDownloaded)}</td>
                <Num>{fmt(s.submitted)}</Num>
                <Num>
                  {s.errors} / {s.warnings}
                </Num>
              </tr>
            ))}
          </tbody>
        </TablePanel>
      ) : null}

      <Backlinks data={data} date={date} fmt={fmt} />
    </div>
  )
}

function Num({ children }: { children: ReactNode }) {
  return <td className={cn(TABLE.td, CELL, 'text-right tabular-nums whitespace-nowrap')}>{children}</td>
}

function TablePanel({ icon, title, hint, children }: { icon: ReactNode; title: string; hint?: string; children: ReactNode }) {
  return (
    <Panel>
      <PanelHeader title={<PanelTitle icon={icon}>{title}</PanelTitle>} description={hint} />
      <div className={TABLE.wrap}>
        <table className={TABLE.table}>{children}</table>
      </div>
    </Panel>
  )
}

function Backlinks({ data, date, fmt }: { data: SeoTrackingData; date: (iso: string | null) => string; fmt: (n: number) => string }) {
  const { t } = useI18n()
  const today = new Date().toISOString().slice(0, 10)
  const [form, setForm] = useState({ day: today, externalLinks: '', linkingSites: '', note: '' })
  const add = useAdminAction(addSeoBacklinkEntry, { success: t('adminv2.seoTracking.added'), onSuccess: () => setForm({ day: today, externalLinks: '', linkingSites: '', note: '' }) })
  const remove = useAdminAction(deleteSeoBacklinkEntry, { success: t('adminv2.seoTracking.deleted') })
  return (
    <Panel>
      <PanelHeader title={<PanelTitle icon={<Link2 />}>{t('adminv2.seoTracking.backlinksTitle')}</PanelTitle>} description={t('adminv2.seoTracking.backlinksHint')} />
      <PanelBody className="space-y-4">
        <form
          className="grid gap-3 sm:grid-cols-[9rem_9rem_9rem_1fr_auto] sm:items-end"
          onSubmit={(e) => {
            e.preventDefault()
            add.run({ day: form.day, externalLinks: Number(form.externalLinks), linkingSites: Number(form.linkingSites), note: form.note })
          }}
        >
          <Field label={t('adminv2.seoTracking.colDay')} required error={add.fieldErrors?.day}>
            <Input type="date" required value={form.day} onChange={(e) => setForm({ ...form, day: e.target.value })} />
          </Field>
          <Field label={t('adminv2.seoTracking.colExternalLinks')} required error={add.fieldErrors?.externalLinks}>
            <Input type="number" min={0} inputMode="numeric" required value={form.externalLinks} onChange={(e) => setForm({ ...form, externalLinks: e.target.value })} />
          </Field>
          <Field label={t('adminv2.seoTracking.colLinkingSites')} required error={add.fieldErrors?.linkingSites}>
            <Input type="number" min={0} inputMode="numeric" required value={form.linkingSites} onChange={(e) => setForm({ ...form, linkingSites: e.target.value })} />
          </Field>
          <Field label={t('adminv2.seoTracking.colNote')} error={add.fieldErrors?.note}>
            <Input value={form.note} maxLength={300} onChange={(e) => setForm({ ...form, note: e.target.value })} />
          </Field>
          <Button type="submit" disabled={add.pending}>
            {t('adminv2.seoTracking.add')}
          </Button>
        </form>
        {data.backlinks.length ? (
          <div className={TABLE.wrap}>
            <table className={TABLE.table}>
              <thead>
                <tr>
                  {['colDay', 'colExternalLinks', 'colLinkingSites', 'colNote'].map((k) => (
                    <th key={k} scope="col" className={TABLE.th}>
                      {t(`adminv2.seoTracking.${k}`)}
                    </th>
                  ))}
                  <th scope="col" className={TABLE.th}>
                    <span className="sr-only">{t('adminv2.seoTracking.delete')}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.backlinks.map((b) => (
                  <tr key={b.id} className={TABLE.row}>
                    <td className={cn(TABLE.td, 'whitespace-nowrap')}>{date(b.day)}</td>
                    <Num>{fmt(b.externalLinks)}</Num>
                    <Num>{fmt(b.linkingSites)}</Num>
                    <td className={TABLE.td}>{b.note}</td>
                    <td className={cn(TABLE.td, 'text-right')}>
                      <Button variant="ghost" size="sm" onClick={() => remove.run({ id: b.id })} disabled={remove.pending} aria-label={t('adminv2.seoTracking.delete')}>
                        <Trash2 aria-hidden />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-[0.8125rem] text-ink-muted">{t('adminv2.seoTracking.backlinksEmpty')}</p>
        )}
      </PanelBody>
    </Panel>
  )
}
