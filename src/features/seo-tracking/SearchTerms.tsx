'use client'

import { Globe, Search } from 'lucide-react'
import { useState } from 'react'
import type { SeoSnapshot } from '@/db/schemas/seo'
import { PanelTitle } from '@/features/admin/site/blocks'
import { Button } from '@/features/admin/ui/controls'
import { Badge, EmptyState, Panel, PanelBody, PanelHeader } from '@/features/admin/ui/server'
import { localeShares, recentQueries, resultsPage } from './insights'
import { useSeoFormat } from './useSeoFormat'

const FIRST_ROWS = 6

/** What people typed when Google showed us, and in which languages. */
export function SearchTerms({ snapshots }: { snapshots: SeoSnapshot[] }) {
  const f = useSeoFormat()
  const [all, setAll] = useState(false)
  const queries = recentQueries(snapshots)
  const rows = all ? queries : queries.slice(0, FIRST_ROWS)
  const locales = localeShares(snapshots)

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <Panel>
        <PanelHeader title={<PanelTitle icon={<Search />}>{f.tr('queriesTitle')}</PanelTitle>} description={f.tr('queriesHint')} />
        {rows.length ? (
          <>
            <ul className="divide-y divide-line">
              {rows.map((q) => {
                const page = resultsPage(q.position)
                return (
                  <li key={q.query} className="flex items-center justify-between gap-4 px-4 py-2.5 sm:px-5">
                    <div className="min-w-0">
                      <p className="text-sm leading-5 [overflow-wrap:anywhere] text-ink">{q.query}</p>
                      <p className="text-xs leading-5 text-ink-muted">{f.tr('versionNumbers', { impressions: f.num(q.impressions), clicks: f.num(q.clicks) })}</p>
                    </div>
                    <Badge tone={page === 1 ? 'success' : page === 2 ? 'accent' : 'neutral'}>{f.placeWithPage(q.position)}</Badge>
                  </li>
                )
              })}
            </ul>
            {queries.length > FIRST_ROWS ? (
              <div className="border-t border-line px-4 py-3 sm:px-5">
                <Button size="sm" variant="ghost" aria-expanded={all} onClick={() => setAll(!all)}>
                  {all ? f.tr('showLess') : f.tr('showAll', { count: f.num(queries.length) })}
                </Button>
              </div>
            ) : null}
          </>
        ) : (
          <EmptyState icon={<Search />} title={f.tr('queriesEmpty')} description={f.tr('queriesHint')} />
        )}
      </Panel>

      <Panel>
        <PanelHeader title={<PanelTitle icon={<Globe />}>{f.tr('localesTitle')}</PanelTitle>} description={f.tr('localesHint')} />
        <PanelBody>
          <ul className="space-y-4">
            {locales.map((l) => (
              <li key={l.locale} className="text-[0.8125rem] leading-5">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-medium text-ink">{f.language(l.locale)}</span>
                  <span className="text-ink-muted tabular-nums">{f.percent(l.share, 0)}</span>
                </div>
                <div aria-hidden className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink/[0.08]">
                  <div className="h-full rounded-full bg-accent" style={{ width: `${l.share * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </PanelBody>
      </Panel>
    </div>
  )
}
