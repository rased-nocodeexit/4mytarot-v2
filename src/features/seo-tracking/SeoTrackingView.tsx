'use client'

import { RefreshCw, TrendingUp } from 'lucide-react'
import { Button } from '@/features/admin/ui/controls'
import { Alert, EmptyState, PageHeader, Panel } from '@/features/admin/ui/server'
import { useAdminAction } from '@/features/admin/ui/useAdminAction'
import { cn } from '@/ui/cn'
import { refreshSeoSnapshot } from './actions'
import { AllNumbers } from './AllNumbers'
import { Backlinks } from './Backlinks'
import { NextSteps } from './NextSteps'
import { Overview } from './Overview'
import { PriorityPages } from './PriorityPages'
import { SearchTerms } from './SearchTerms'
import type { SeoTrackingData } from './server'
import { useSeoFormat } from './useSeoFormat'
import { WeekChart } from './WeekChart'

/**
 * Admin "SEO-Erfolgskontrolle": the weekly Search Console snapshots (src/features/seo-tracking),
 * read in this order: is it getting better → what to do now → per week, page, search term →
 * links → every number. All numbers cover 28 days unless a week is named.
 */
export function SeoTrackingView({ data }: { data: SeoTrackingData }) {
  const f = useSeoFormat()
  const refresh = useAdminAction(refreshSeoSnapshot, { success: f.tr('refreshed') })

  const { snapshots } = data
  const latest = snapshots.at(-1) ?? null
  // Weeks reconstructed from history have no index status and no keywords.
  const full = snapshots.filter((s) => !s.backfilled)
  const latestFull = full.at(-1) ?? null

  return (
    <div className="space-y-4">
      <PageHeader
        title={f.tr('title')}
        description={f.tr('description')}
        actions={
          <Button onClick={() => refresh.run({})} disabled={refresh.pending || !data.configured} aria-busy={refresh.pending || undefined}>
            <RefreshCw className={cn(refresh.pending && 'animate-spin')} aria-hidden />
            {refresh.pending ? f.tr('refreshing') : f.tr('refresh')}
          </Button>
        }
      />
      {!data.configured ? <Alert tone="warning">{f.tr('notConfigured')}</Alert> : null}
      {latest ? (
        <>
          <p className="text-[0.8125rem] leading-5 text-ink-muted">
            {f.tr('period', { day: f.date(latest.weekEnd), at: f.date(new Date(latest.updatedAt).toISOString()) })}
          </p>
          <Overview snapshots={snapshots} latest={latest} latestFull={latestFull} />
          <div className="grid gap-4 has-[details[open]]:items-start lg:grid-cols-2">
            <NextSteps latest={latestFull} property={data.property} lastBacklinkDay={data.backlinks[0]?.day ?? null} today={data.today} />
            <WeekChart snapshots={snapshots} />
          </div>
          {latestFull ? <PriorityPages latest={latestFull} previous={full.at(-2) ?? null} property={data.property} /> : null}
          <SearchTerms snapshots={snapshots} />
        </>
      ) : (
        <Panel>
          <EmptyState icon={<TrendingUp />} title={f.tr('emptyTitle')} description={f.tr('empty')} />
        </Panel>
      )}
      <Backlinks data={data} />
      {latest ? <AllNumbers snapshots={snapshots} latestFull={latestFull} /> : null}
    </div>
  )
}
