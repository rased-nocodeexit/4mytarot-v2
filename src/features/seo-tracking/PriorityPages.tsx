'use client'

import { Check, ChevronDown, ExternalLink, FileSearch, HelpCircle, X } from 'lucide-react'
import type { ReactNode } from 'react'
import type { SeoSnapshot } from '@/db/schemas/seo'
import { PanelTitle } from '@/features/admin/site/blocks'
import { Badge, Panel, PanelHeader } from '@/features/admin/ui/server'
import { TONE_SOFT, TONE_TEXT, type Tone } from '@/features/admin/ui/tones'
import { cn } from '@/ui/cn'
import { coverageKey, priorityGroups, type PriorityGroup, type PriorityVersion, type VersionState } from './insights'
import { inspectUrl } from './NextSteps'
import { useSeoFormat } from './useSeoFormat'

const STATE: Record<VersionState, { tone: Tone; icon: ReactNode }> = {
  shown: { tone: 'success', icon: null },
  listed: { tone: 'neutral', icon: <Check /> },
  missing: { tone: 'warning', icon: <X /> },
  unknown: { tone: 'neutral', icon: <HelpCircle /> },
}

const LEGEND: VersionState[] = ['shown', 'listed', 'missing']

/** The six priority pages × six languages: one chip per language version, details on opening a page. */
export function PriorityPages({ latest, previous, property }: { latest: SeoSnapshot; previous: SeoSnapshot | null; property: string | null }) {
  const f = useSeoFormat()
  return (
    <Panel>
      <PanelHeader title={<PanelTitle icon={<FileSearch />}>{f.tr('pagesTitle')}</PanelTitle>} description={f.tr('pagesHint')} />
      <ul className="flex flex-wrap gap-x-5 gap-y-2 border-b border-line px-4 py-3 text-xs leading-5 text-ink-muted sm:px-5">
        {LEGEND.map((state) => (
          <li key={state} className="flex items-center gap-2">
            <span aria-hidden className={cn('grid h-5 min-w-6 place-items-center rounded-md px-1 text-[0.6875rem] font-semibold ring-1 ring-inset [&_svg]:size-3', TONE_SOFT[STATE[state].tone])}>
              {STATE[state].icon ?? '12'}
            </span>
            {f.tr(`legend.${state}`)}
          </li>
        ))}
      </ul>
      <div className="divide-y divide-line">
        {priorityGroups(latest, previous).map((group) => (
          <PageRow key={group.page} group={group} property={property} />
        ))}
      </div>
    </Panel>
  )
}

function PageRow({ group, property }: { group: PriorityGroup; property: string | null }) {
  const f = useSeoFormat()
  return (
    <details className="group/page">
      <summary className="flex cursor-pointer list-none flex-col gap-3 px-4 py-3.5 transition-colors outline-offset-[-2px] hover:bg-accent/[0.06] sm:px-5 lg:flex-row lg:items-center lg:justify-between [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2 text-sm font-medium text-ink">
          <ChevronDown className="size-4 shrink-0 text-ink-muted transition-transform group-open/page:rotate-180" aria-hidden />
          {f.tr(`page.${group.page}`)}
          <span className="ml-auto text-xs font-normal whitespace-nowrap text-ink-muted lg:ml-1">{f.tr('pagesIndexed', { count: f.num(group.indexed), total: f.num(group.versions.length) })}</span>
        </span>
        <span className="grid grid-cols-6 gap-1.5 lg:w-80 lg:shrink-0 xl:w-[26rem]">
          {group.versions.map((v) => (
            <span key={v.row.url} className={cn('flex h-11 flex-col items-center justify-center rounded-lg ring-1 ring-inset', TONE_SOFT[STATE[v.state].tone])}>
              <span className="sr-only">
                {f.language(v.row.locale)}: {stateText(f, v)}.
              </span>
              <span aria-hidden className="text-[0.6875rem] leading-4">
                {v.row.locale.toUpperCase()}
              </span>
              <span aria-hidden className="grid h-4 place-items-center text-[0.8125rem] leading-4 font-semibold [&_svg]:size-3.5">
                {STATE[v.state].icon ?? f.place(v.row.search28.position)}
              </span>
            </span>
          ))}
        </span>
      </summary>
      <ul className="divide-y divide-line border-t border-line bg-surface-sunken/60">
        {group.versions.map((v) => (
          <VersionRow key={v.row.url} version={v} property={property} />
        ))}
      </ul>
    </details>
  )
}

function stateText(f: ReturnType<typeof useSeoFormat>, v: PriorityVersion): string {
  return v.state === 'shown' ? f.tr('state.shown', { place: f.place(v.row.search28.position) }) : f.tr(`state.${v.state}`)
}

function VersionRow({ version, property }: { version: PriorityVersion; property: string | null }) {
  const f = useSeoFormat()
  const { row, keyword, keywordBefore } = version
  const key = coverageKey(row.coverage)
  const reason = version.state === 'missing' ? (key ? f.tr(`coverage.${key}`) : row.coverage) : null
  return (
    <li className="grid gap-x-6 gap-y-2 px-4 py-3.5 text-[0.8125rem] leading-5 sm:px-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-2">
          <span className="font-medium text-ink">{f.language(row.locale)}</span>
          <Badge tone={STATE[version.state].tone}>{stateText(f, version)}</Badge>
        </p>
        <a href={row.url} target="_blank" rel="noreferrer" className="inline-block py-1 [overflow-wrap:anywhere] text-ink-muted hover:text-ink hover:underline">
          {f.path(row.url)}
        </a>
        {row.otherCanonical ? <p className={TONE_TEXT.warning}>{f.tr('otherCanonical', { url: f.path(row.otherCanonical) })}</p> : null}
      </div>
      <div className="min-w-0 text-ink-muted">
        {reason ? <p>{reason}</p> : null}
        {row.search28.impressions ? <p>{f.tr('versionNumbers', { impressions: f.num(row.search28.impressions), clicks: f.num(row.search28.clicks) })}</p> : null}
        {keyword ? (
          <p>
            <span className="text-ink">{f.tr('keywordLabel', { keyword: keyword.keyword })}</span>{' '}
            {keyword.position ? f.tr('keywordPlace', { place: f.place(keyword.position) }) : f.tr('keywordNone')}
            {keywordBefore ? ` ${f.tr('keywordBefore', { place: f.place(keywordBefore) })}` : null}
          </p>
        ) : null}
        {row.lastCrawl ? <p>{f.tr('lastCrawl', { date: f.date(row.lastCrawl) })}</p> : null}
      </div>
      {property ? (
        <a
          href={inspectUrl(property, row.url)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-11 items-center gap-1.5 self-start font-medium text-accent hover:underline lg:min-h-6"
        >
          {f.tr('openConsole')}
          <ExternalLink className="size-3.5" aria-hidden />
        </a>
      ) : null}
    </li>
  )
}
