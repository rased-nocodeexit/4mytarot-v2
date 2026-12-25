'use client'

import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'
import type { SeoSnapshot } from '@/db/schemas/seo'
import { TABLE } from '@/features/admin/ui/recipes'
import { Panel } from '@/features/admin/ui/server'
import { cn } from '@/ui/cn'
import { useSeoFormat } from './useSeoFormat'

const WEEK_COLUMNS = ['colWeek', 'colImpressions', 'colClicks', 'colCtr', 'colPosition', 'colTop10', 'colTop20', 'colTop50', 'colQueries', 'colIndexed']
const SITEMAP_COLUMNS = ['colSitemap', 'colDownloaded', 'colSubmitted', 'colErrors']

/** Every stored number in tables, for people who work with Search Console. Closed by default. */
export function AllNumbers({ snapshots, latestFull }: { snapshots: SeoSnapshot[]; latestFull: SeoSnapshot | null }) {
  const f = useSeoFormat()
  return (
    <Panel>
      <details className="group/all">
        <summary className="flex cursor-pointer list-none items-center gap-3 rounded-3xl px-4 py-4 outline-offset-[-2px] sm:px-5 [&::-webkit-details-marker]:hidden">
          <span className="min-w-0 flex-1">
            <span className="block text-[0.875rem] leading-5 font-semibold text-ink">{f.tr('allTitle')}</span>
            <span className="mt-0.5 block text-[0.8125rem] leading-5 text-ink-muted">{f.tr('allHint')}</span>
          </span>
          <ChevronDown className="size-4 shrink-0 text-ink-muted transition-transform group-open/all:rotate-180" aria-hidden />
        </summary>
        <div className="space-y-6 border-t border-line pt-5 pb-2">
          <Table title={f.tr('weeksTitle')} columns={WEEK_COLUMNS} hint={f.tr('bucketsHint')}>
            {[...snapshots].reverse().map((s) => (
              <tr key={s._id} className={TABLE.row}>
                <td className={cn(TABLE.td, 'whitespace-nowrap')}>{f.range(s.weekStart, s.weekEnd)}</td>
                <Num>{f.num(s.week.impressions)}</Num>
                <Num>{f.num(s.week.clicks)}</Num>
                <Num>{s.week.impressions ? f.percent(s.week.ctr) : '–'}</Num>
                <Num>{f.place(s.week.position)}</Num>
                <Num>{f.num(s.buckets.top10)}</Num>
                <Num>{f.num(s.buckets.top20)}</Num>
                <Num>{f.num(s.buckets.top50)}</Num>
                <Num>{f.num(s.buckets.all)}</Num>
                <Num>{s.index.length ? `${s.index.filter((r) => r.indexed).length} / ${s.index.length}` : '–'}</Num>
              </tr>
            ))}
          </Table>
          {latestFull?.sitemaps.length ? (
            <Table title={f.tr('sitemapsTitle')} columns={SITEMAP_COLUMNS} hint={f.tr('sitemapsHint')}>
              {latestFull.sitemaps.map((s) => (
                <tr key={s.path} className={TABLE.row}>
                  <td className={TABLE.td}>{f.path(s.path)}</td>
                  <Num>{f.date(s.lastDownloaded)}</Num>
                  <Num>{f.num(s.submitted)}</Num>
                  <Num>
                    {f.num(s.errors)} / {f.num(s.warnings)}
                  </Num>
                </tr>
              ))}
            </Table>
          ) : null}
        </div>
      </details>
    </Panel>
  )
}

function Num({ children }: { children: ReactNode }) {
  return <td className={cn(TABLE.td, 'text-right whitespace-nowrap tabular-nums')}>{children}</td>
}

function Table({ title, hint, columns, children }: { title: string; hint: string; columns: string[]; children: ReactNode }) {
  const f = useSeoFormat()
  return (
    <section>
      <h3 className="px-4 text-[0.8125rem] leading-5 font-semibold text-ink sm:px-5">{title}</h3>
      <p className="mt-0.5 mb-3 max-w-3xl px-4 text-[0.8125rem] leading-5 text-ink-muted sm:px-5">{hint}</p>
      <div className={TABLE.wrap} role="region" aria-label={title} tabIndex={0}>
        <table className={TABLE.table}>
          <thead>
            <tr>
              {columns.map((c, i) => (
                <th key={c} scope="col" className={cn(TABLE.th, i > 0 && 'text-right')}>
                  {f.tr(c)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>{children}</tbody>
        </table>
      </div>
    </section>
  )
}
