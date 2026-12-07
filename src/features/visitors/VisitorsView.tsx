'use client'

import { ChartColumn, Eye, Globe, Info, Languages, MapPin, MousePointerClick, RefreshCw, UserPlus, Users } from 'lucide-react'
import { usePathname, useRouter } from 'next/navigation'
import { useTransition, type ReactNode } from 'react'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { InfoCallout, PanelTitle, SectionTitle } from '@/features/admin/site/blocks'
import { BarChart, ShareBars } from '@/features/admin/ui/charts'
import { Button, Segmented } from '@/features/admin/ui/controls'
import { StatGrid, TABLE } from '@/features/admin/ui/recipes'
import { Badge, EmptyState, PageHeader, Panel, PanelBody, PanelHeader, StatCard } from '@/features/admin/ui/server'
import { VISITOR_PERIODS, bucketLabel, granularityOf, visitorPeriodSearch, type Bucket, type VisitorPeriod, type VisitorReport } from './logic'

/** Cell padding: compact on phones (five columns fit at 360 px), the panel's 20 px edge from sm up. */
const CELL = 'px-2.5 sm:px-4'
const FIRST = 'pl-4 pr-2.5 sm:pl-5 sm:pr-4'
const LAST = 'pl-2.5 pr-4 sm:pl-4 sm:pr-5'

/** Admin "Besucher": KPI cards for the chosen period, the history table and the top lists. */
export function VisitorsView({ report }: { report: VisitorReport }) {
  const { t, locale } = useI18n()
  const router = useRouter()
  const pathname = usePathname()
  const [pending, startTransition] = useTransition()

  const numberLocale = locale === 'de' ? 'de-CH' : locale
  const fmt = (n: number) => n.toLocaleString(numberLocale)
  const ratio = (a: number, b: number) => (b > 0 ? (a / b).toLocaleString(numberLocale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : null)
  const longDate = (day: string) =>
    new Intl.DateTimeFormat(locale, { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${day}T00:00:00Z`))

  const { period, current, previous } = report
  const countryName = (code: string) => {
    if (code === '??') return t('adminv2.visitors.unknown')
    try {
      return `${new Intl.DisplayNames([locale], { type: 'region' }).of(code) ?? code} (${code})`
    } catch {
      return code
    }
  }
  const languageName = (code: string) => {
    if (code === '??') return t('adminv2.visitors.unknown')
    try {
      return `${new Intl.DisplayNames([locale], { type: 'language' }).of(code) ?? code} (${code})`
    } catch {
      return code
    }
  }
  const breakdown = (
    icon: ReactNode,
    title: string,
    hint: string,
    rows: { key: string; visits: number }[],
    label: (key: string) => string,
  ) => (
    <Panel>
      <PanelHeader title={<PanelTitle icon={icon}>{title}</PanelTitle>} description={hint} />
      <PanelBody>
        {rows.length ? (
          <ShareBars data={rows.map((r) => ({ label: label(r.key), value: r.visits }))} format={fmt} />
        ) : (
          <p className="text-[0.8125rem] text-ink-muted">{t('adminv2.visitors.breakdownEmpty')}</p>
        )}
      </PanelBody>
    </Panel>
  )
  const granularity = granularityOf(period)
  const weekLabel = (week: number, from: string, to: string) => t('adminv2.visitors.weekLabel', { week, from, to })
  const rowLabel = (b: Bucket) => bucketLabel(granularity, b, locale, weekLabel)
  const shortLabel = (b: Bucket) => {
    const utc = new Date(`${b.from}T00:00:00Z`)
    if (granularity === 'day') return new Intl.DateTimeFormat(locale, { timeZone: 'UTC', day: 'numeric', month: 'numeric' }).format(utc)
    if (granularity === 'week') return t('adminv2.visitors.weekShort', { week: Number(b.key.slice(6)) })
    if (granularity === 'month') return new Intl.DateTimeFormat(locale, { timeZone: 'UTC', month: 'short' }).format(utc)
    return b.key
  }

  const rangeText = report.range
    ? report.range.from === report.range.to
      ? t('adminv2.visitors.rangeOne', { day: longDate(report.range.from) })
      : t('adminv2.visitors.rangeMany', { from: longDate(report.range.from), to: longDate(report.range.to) })
    : report.firstDay
      ? t('adminv2.visitors.rangeSince', { day: longDate(report.firstDay) })
      : t('adminv2.visitors.rangeNone')

  const previousHint = (value: number) => (previous && period !== 'all' ? t(`adminv2.visitors.previous.${period}`, { value: fmt(value) }) : null)
  const hint = (main: string | null, prev: string | null) =>
    main || prev ? (
      <>
        {main}
        {main && prev ? <br /> : null}
        {prev}
      </>
    ) : undefined
  const visitsPerVisitor = ratio(current.visits, current.visitors)
  const viewsPerVisit = ratio(current.views, current.visits)

  function choose(next: VisitorPeriod) {
    startTransition(() => router.replace(`${pathname}${visitorPeriodSearch(next)}`, { scroll: false }))
  }

  const hasData = report.firstDay !== null
  const chartData = [...report.rows].reverse().map((row) => ({ label: shortLabel(row), value: row.totals.visitors }))

  return (
    <>
      <PageHeader
        title={t('adminv2.visitors.title')}
        description={t('adminv2.visitors.description')}
        actions={
          <Button variant="outline" size="sm" onClick={() => startTransition(() => router.refresh())} loading={pending}>
            {pending ? null : <RefreshCw aria-hidden />}
            {t('admin.common.refresh')}
          </Button>
        }
      />
      <div className={cn('flex flex-col gap-8 transition-opacity', pending && 'opacity-60')} aria-busy={pending || undefined}>
        <section aria-labelledby="visitors-overview" className="flex flex-col gap-4">
          <SectionTitle
            id="visitors-overview"
            title={t(`adminv2.visitors.overview.${period}`)}
            description={rangeText}
            actions={
              <Segmented
                label={t('adminv2.visitors.periodLabel')}
                value={period}
                onChange={choose}
                className="grid w-full grid-cols-3 sm:inline-flex sm:w-auto"
                options={VISITOR_PERIODS.map((p) => ({ value: p, label: t(`adminv2.visitors.period.${p}`) }))}
              />
            }
          />
          <StatGrid className="grid-cols-2 xl:grid-cols-4">
            <StatCard
              label={t('adminv2.visitors.cardVisitors')}
              value={fmt(current.visitors)}
              icon={<Users />}
              tone="accent"
              hint={hint(t('adminv2.visitors.hintUnique'), previous ? previousHint(previous.visitors) : null)}
            />
            <StatCard
              label={t('adminv2.visitors.cardNew')}
              value={fmt(current.newVisitors)}
              icon={<UserPlus />}
              tone="success"
              hint={hint(t('adminv2.visitors.hintNew'), previous ? previousHint(previous.newVisitors) : null)}
            />
            <StatCard
              label={t('adminv2.visitors.cardVisits')}
              value={fmt(current.visits)}
              icon={<MousePointerClick />}
              tone="info"
              hint={hint(
                visitsPerVisitor ? t('adminv2.visitors.hintVisits', { value: visitsPerVisitor }) : null,
                previous ? previousHint(previous.visits) : null,
              )}
            />
            <StatCard
              label={t('adminv2.visitors.cardViews')}
              value={fmt(current.views)}
              icon={<Eye />}
              tone="neutral"
              hint={hint(viewsPerVisit ? t('adminv2.visitors.hintViews', { value: viewsPerVisit }) : null, previous ? previousHint(previous.views) : null)}
            />
          </StatGrid>
        </section>

        <Panel aria-labelledby="visitors-history">
          <PanelHeader
            title={
              <span id="visitors-history">
                <PanelTitle icon={<ChartColumn />}>{t('adminv2.visitors.historyHeading')}</PanelTitle>
              </span>
            }
            description={t(`adminv2.visitors.history.${granularity}`)}
          />
          {hasData ? (
            <>
              <PanelBody>
                <BarChart data={chartData} title={t(`adminv2.visitors.chart.${granularity}`)} tableLabel={t('adminv2.visitors.chartTable')} format={fmt} />
              </PanelBody>
              {/* Focusable so the table can be scrolled sideways with the keyboard when it does not fit. */}
              <div
                className={cn(TABLE.wrap, 'border-t border-line focus-visible:outline-2 focus-visible:-outline-offset-2')}
                tabIndex={0}
                role="region"
                aria-label={t(`adminv2.visitors.chart.${granularity}`)}
              >
                <table className={TABLE.table}>
                  <caption className="sr-only">{t(`adminv2.visitors.chart.${granularity}`)}</caption>
                  <thead>
                    <tr className={TABLE.headRow}>
                      <th scope="col" className={cn(TABLE.th, FIRST)}>
                        {t('adminv2.visitors.colPeriod')}
                      </th>
                      {(['colVisitors', 'colNew', 'colVisits', 'colViews'] as const).map((col) => (
                        <th key={col} scope="col" className={cn(TABLE.th, 'text-right', col === 'colViews' ? LAST : CELL)}>
                          {t(`adminv2.visitors.${col}`)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {report.rows.map((row) => (
                      <tr key={row.key} className={TABLE.row}>
                        <th scope="row" className={cn(TABLE.td, FIRST, 'font-semibold sm:whitespace-nowrap')}>
                          {rowLabel(row)}
                          {row.to === report.today ? (
                            <Badge dot tone="success" className="mt-1 flex w-fit sm:mt-0 sm:ml-2 sm:inline-flex sm:align-middle">
                              {t('adminv2.visitors.running')}
                            </Badge>
                          ) : null}
                        </th>
                        <td className={cn(TABLE.td, CELL, 'text-right font-semibold tabular-nums')}>{fmt(row.totals.visitors)}</td>
                        <td className={cn(TABLE.td, CELL, 'text-right text-ink-muted tabular-nums')}>{fmt(row.totals.newVisitors)}</td>
                        <td className={cn(TABLE.td, CELL, 'text-right tabular-nums')}>{fmt(row.totals.visits)}</td>
                        <td className={cn(TABLE.td, LAST, 'text-right tabular-nums')}>{fmt(row.totals.views)}</td>
                      </tr>
                    ))}
                  </tbody>
                  {report.rows.length > 1 ? (
                    <tfoot>
                      <tr className="border-t border-line bg-surface-sunken/50">
                        <th scope="row" className={cn(TABLE.td, FIRST, 'font-semibold')}>
                          {t('adminv2.visitors.colTotal')}
                        </th>
                        <td className={cn(TABLE.td, CELL, 'text-right font-semibold tabular-nums')}>{fmt(report.rowsTotal.visitors)}</td>
                        <td className={cn(TABLE.td, CELL, 'text-right font-semibold text-ink-muted tabular-nums')}>{fmt(report.rowsTotal.newVisitors)}</td>
                        <td className={cn(TABLE.td, CELL, 'text-right font-semibold tabular-nums')}>{fmt(report.rowsTotal.visits)}</td>
                        <td className={cn(TABLE.td, LAST, 'text-right font-semibold tabular-nums')}>{fmt(report.rowsTotal.views)}</td>
                      </tr>
                    </tfoot>
                  ) : null}
                </table>
              </div>
              {report.rows.length > 1 ? (
                <p className="border-t border-line px-4 py-3 text-xs text-ink-muted sm:px-5">{t('adminv2.visitors.totalNote')}</p>
              ) : null}
            </>
          ) : (
            <EmptyState icon={<Users />} title={t('adminv2.visitors.emptyTitle')} description={t('adminv2.visitors.emptyDescription')} />
          )}
        </Panel>

        <div className="grid gap-6 lg:grid-cols-2">
          <Panel>
            <PanelHeader title={<PanelTitle icon={<Eye />}>{t('adminv2.visitors.topPages')}</PanelTitle>} description={t('adminv2.visitors.topPagesHint')} />
            <PanelBody>
              {report.topPages.length ? (
                <ShareBars data={report.topPages.map((p) => ({ label: p.path, value: p.views }))} format={fmt} />
              ) : (
                <p className="text-[0.8125rem] text-ink-muted">{t('adminv2.visitors.topPagesEmpty')}</p>
              )}
            </PanelBody>
          </Panel>
          <Panel>
            <PanelHeader title={<PanelTitle icon={<Globe />}>{t('adminv2.visitors.sources')}</PanelTitle>} description={t('adminv2.visitors.sourcesHint')} />
            <PanelBody>
              {report.topSources.length ? (
                <ShareBars data={report.topSources.map((s) => ({ label: s.source, value: s.visits }))} format={fmt} />
              ) : (
                <p className="text-[0.8125rem] text-ink-muted">{t('adminv2.visitors.sourcesEmpty')}</p>
              )}
            </PanelBody>
          </Panel>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {breakdown(<MapPin />, t('adminv2.visitors.countries'), t('adminv2.visitors.countriesHint'), report.topCountries, countryName)}
          {breakdown(<Languages />, t('adminv2.visitors.languages'), t('adminv2.visitors.languagesHint'), report.topLanguages, languageName)}
          {breakdown(<Globe />, t('adminv2.visitors.siteLanguages'), t('adminv2.visitors.siteLanguagesHint'), report.topSiteLanguages, languageName)}
        </div>

        <InfoCallout icon={<Info />}>
          <p className="font-semibold">{t('adminv2.visitors.methodTitle')}</p>
          <p className="mt-1 text-ink-muted">{t('adminv2.visitors.method')}</p>
        </InfoCallout>
      </div>
    </>
  )
}
