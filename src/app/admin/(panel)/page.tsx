import {
  ArrowRightLeft,
  Calendar,
  CalendarDays,
  CalendarRange,
  Clock,
  CreditCard,
  DollarSign,
  Gift,
  Languages,
  Layers,
  Sparkles,
  Ticket,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react'
import type { Metadata } from 'next'
import { Suspense } from 'react'
import { cn } from '@/ui/cn'
import { loadDashboardStats } from '@/features/admin/dashboard/server'
import { conversionRate, euro, revenueTrend } from '@/features/admin/dashboard/logic'
import { requireAdminPage } from '@/features/admin/server/guard'
import { getAdminI18n } from '@/features/admin/server/i18n'
import { BarChart, ShareBars, Sparkline } from '@/features/admin/ui/charts'
import {
  Badge,
  EmptyState,
  PageHeader,
  PageSkeleton,
  Panel,
  PanelBody,
  PanelHeader,
  StatCard,
  formatDate,
  formatDateTime,
} from '@/features/admin/ui/server'
import { IconTile, StatGrid, TABLE, TrendChip } from '@/features/admin/ui/recipes'

export const metadata: Metadata = { title: 'Dashboard' }

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Dashboard />
    </Suspense>
  )
}

const n = (v: number) => v.toLocaleString('de-DE')

function SectionTitle({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex items-end justify-between gap-4 border-b border-line pb-3">
      <div>
        <h2 className="text-[1.45rem] leading-tight text-ink sm:text-[1.6rem]">{title}</h2>
        <p className="mt-1 text-[0.84rem] text-ink-muted">{description}</p>
      </div>
    </div>
  )
}

async function Dashboard() {
  const ctx = await requireAdminPage()
  const { t } = await getAdminI18n(ctx.locale)
  const s = await loadDashboardStats()

  const series = s.revenueByMonth
  const lastMonth = series[series.length - 1]?.revenue ?? 0
  const trend = revenueTrend(series)
  const hasRevenue = series.some((m) => m.revenue > 0)
  const totalSubscriptions = s.monthlySubscriptions + s.yearlySubscriptions + s.trialSubscriptions
  const subscriptionMix = [
    { label: t('admin.dashboard.subsMonthly'), value: s.monthlySubscriptions },
    { label: t('admin.dashboard.subsYearly'), value: s.yearlySubscriptions },
    { label: t('admin.dashboard.subsTrial'), value: s.trialSubscriptions },
  ].filter((x) => x.value > 0)
  const readingsMix = [
    { label: t('admin.stats.freeReadings'), value: s.freeReadings },
    { label: t('admin.stats.paidReadings'), value: s.paidReadings },
    { label: t('admin.stats.singleCardReadings'), value: s.singleCardReadings },
  ]
  const { pool, rate } = conversionRate(s.convertedTrials, s.trialSubscriptions)
  const trendHint =
    trend === undefined ? null : (
      <TrendChip value={trend}>
        {trend >= 0 ? <TrendingUp className="size-3" aria-hidden /> : <TrendingDown className="size-3" aria-hidden />}
        {`${trend >= 0 ? '+' : ''}${trend.toFixed(1)}% ${t('admin.dashboard.vsPreviousMonth')}`}
      </TrendChip>
    )

  const statusBadge = (status: string) =>
    status === 'active' ? (
      <Badge dot tone="success">{t('admin.common.active')}</Badge>
    ) : status === 'trialing' ? (
      <Badge dot tone="info">{t('admin.dashboard.statusTrialing')}</Badge>
    ) : status === 'canceled' ? (
      <Badge dot tone="neutral">{t('admin.dashboard.statusCanceled')}</Badge>
    ) : status === 'past_due' ? (
      <Badge dot tone="danger">{t('admin.dashboard.statusPastDue')}</Badge>
    ) : (
      <Badge>{status}</Badge>
    )

  return (
    <>
      <PageHeader title={t('admin.dashboard.title')} description={t('admin.dashboard.subtitle')} />
      <div className="flex flex-col gap-12">
        <section className="flex flex-col gap-4" aria-labelledby="dash-revenue">
          <div id="dash-revenue">
            <SectionTitle title={t('admin.dashboard.revenue')} description={t('admin.dashboard.revenueSectionDescription')} />
          </div>
          <StatGrid className="sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label={t('admin.stats.totalUsers')}
              value={n(s.totalUsers)}
              icon={<Users />}
              tone="info"
              hint={`${n(s.verifiedUsers)} ${t('admin.dashboard.verifiedSuffix')}`}
            />
            <StatCard
              label={t('admin.stats.totalRevenue')}
              value={euro(s.totalRevenue)}
              icon={<CreditCard />}
              tone="success"
              visual={hasRevenue ? <Sparkline values={series.map((m) => m.revenue)} /> : undefined}
              hint={
                <>
                  {trendHint}
                  {hasRevenue ? <span className="block">{`${euro(lastMonth)} ${t('admin.dashboard.lastMonthSuffix')}`}</span> : null}
                </>
              }
            />
            <StatCard
              label={t('admin.stats.monthlySubscriptions')}
              value={n(s.monthlySubscriptions)}
              icon={<Calendar />}
              hint={`${n(totalSubscriptions)} ${t('admin.dashboard.subsTotalSuffix')}`}
            />
            <StatCard
              label={t('admin.stats.yearlySubscriptions')}
              value={n(s.yearlySubscriptions)}
              icon={<CalendarRange />}
              hint={`${n(s.trialSubscriptions)} ${t('admin.dashboard.activeTrialsSuffix')}`}
            />
          </StatGrid>
          <div className="grid gap-4 lg:grid-cols-3">
            <Panel className="lg:col-span-2">
              <PanelHeader title={t('admin.dashboard.revenueChart')} description={t('admin.dashboard.revenueChartDescription')} />
              <PanelBody>
                {hasRevenue ? (
                  <BarChart
                    title={`${t('admin.dashboard.revenueSeriesLabel')} – ${t('admin.dashboard.revenueChart')}`}
                    tableLabel={t('admin.dashboard.revenueSeriesLabel')}
                    data={series.map((m) => ({ label: m.label, value: m.revenue }))}
                    format={euro}
                    height={220}
                  />
                ) : (
                  <EmptyState
                    icon={<TrendingUp />}
                    title={t('admin.dashboard.noRevenueTitle')}
                    description={t('admin.dashboard.noRevenueDescription')}
                  />
                )}
              </PanelBody>
            </Panel>
            <Panel>
              <PanelHeader
                title={t('admin.dashboard.subscriptionMix')}
                description={`${n(totalSubscriptions)} ${t('admin.dashboard.subscriptionsTotalSuffix')}`}
              />
              <PanelBody>
                {subscriptionMix.length > 0 ? (
                  <ShareBars data={subscriptionMix} format={n} />
                ) : (
                  <EmptyState icon={<CalendarRange />} title={t('admin.dashboard.noSubscriptions')} />
                )}
              </PanelBody>
            </Panel>
          </div>
        </section>

        <section className="flex flex-col gap-4" aria-labelledby="dash-activity">
          <div id="dash-activity">
            <SectionTitle title={t('admin.dashboard.activity')} description={t('admin.dashboard.activitySectionDescription')} />
          </div>
          <StatGrid className="sm:grid-cols-2 lg:grid-cols-3">
            <StatCard label={t('admin.stats.readingsToday')} value={n(s.readingsToday)} icon={<Sparkles />} />
            <StatCard label={t('admin.stats.readingsMonth')} value={n(s.readingsMonth)} icon={<CalendarDays />} />
            <StatCard label={t('admin.stats.readingsYear')} value={n(s.readingsYear)} icon={<TrendingUp />} />
            <StatCard label={t('admin.stats.singleCardReadings')} value={n(s.singleCardReadings)} icon={<Layers />} />
            <StatCard label={t('admin.stats.freeReadings')} value={n(s.freeReadings)} icon={<Gift />} tone="success" />
            <StatCard label={t('admin.stats.paidReadings')} value={n(s.paidReadings)} icon={<DollarSign />} />
          </StatGrid>
          <Panel>
            <PanelHeader title={t('admin.dashboard.additional')} description={t('admin.dashboard.readingsMixDescription')} />
            <PanelBody>
              {readingsMix.some((x) => x.value > 0) ? (
                <ShareBars data={readingsMix} format={n} />
              ) : (
                <EmptyState icon={<Layers />} title={t('admin.dashboard.noReadings')} />
              )}
            </PanelBody>
          </Panel>
        </section>

        <section className="flex flex-col gap-4" aria-labelledby="dash-trials">
          <div id="dash-trials">
            <SectionTitle title={t('admin.dashboard.trialConversions')} description={t('admin.dashboard.trialConversionsDescription')} />
          </div>
          <StatGrid className="sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
              label={t('admin.dashboard.activeTrials')}
              value={n(s.trialSubscriptions)}
              icon={<Clock />}
              tone="warning"
              hint={t('admin.dashboard.activeTrialsHint')}
            />
            <StatCard
              label={t('admin.dashboard.convertedTotal')}
              value={n(s.convertedTrials)}
              icon={<ArrowRightLeft />}
              tone="success"
              hint={t('admin.dashboard.convertedTotalHint')}
            />
            <div className="relative flex flex-col bg-surface-raised p-4 sm:p-5">
              <div className="flex items-center gap-2.5">
                <IconTile>
                  <TrendingUp />
                </IconTile>
                <p className="text-[0.8125rem] leading-snug font-semibold text-ink-muted">{t('admin.dashboard.conversionRate')}</p>
              </div>
              <p className="mt-3 font-serif text-[2rem] leading-none font-[450] tracking-[-0.02em] text-ink tabular-nums">{pool > 0 ? `${rate}%` : '–'}</p>
              <div
                className="mt-3 h-2 overflow-hidden rounded-full bg-surface-sunken ring-1 ring-line ring-inset"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={rate}
                aria-label={t('admin.dashboard.conversionRate')}
              >
                <div
                  className="h-full rounded-full bg-[linear-gradient(90deg,var(--color-uv-400),var(--color-uv-600))] dark:bg-[linear-gradient(90deg,var(--color-uv-400),var(--color-uv-300))]"
                  style={{ width: `${rate}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-ink-muted">
                {n(s.convertedTrials)} / {n(pool)} {t('admin.dashboard.trialsConvertedSuffix')}
              </p>
            </div>
            <StatCard
              label={t('admin.stats.activeCoupons')}
              value={n(s.activeCoupons)}
              icon={<Ticket />}
              hint={t('admin.dashboard.couponsHint')}
            />
            <StatCard
              label={t('admin.stats.enabledLanguages')}
              value={`${n(s.enabledLanguages)} / ${n(s.totalLanguages)}`}
              icon={<Languages />}
            />
          </StatGrid>
          <Panel>
            <PanelHeader
              title={t('admin.dashboard.recentSubscriptionChanges')}
              description={t('admin.dashboard.recentSubscriptionChangesDescription')}
            />
            {s.trialHistory.length > 0 ? (
              <div className={TABLE.wrap}>
                <table className={TABLE.table}>
                  <caption className="sr-only">{t('admin.dashboard.recentSubscriptionChanges')}</caption>
                  <thead>
                    <tr className={TABLE.headRow}>
                      <th scope="col" className={TABLE.th}>{t('admin.common.user')}</th>
                      <th scope="col" className={TABLE.th}>{t('admin.common.type')}</th>
                      <th scope="col" className={TABLE.th}>{t('admin.common.status')}</th>
                      <th scope="col" className={TABLE.th}>{t('admin.common.createdAt')}</th>
                      <th scope="col" className={TABLE.th}>{t('admin.common.updatedAt')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {s.trialHistory.map((e) => (
                      <tr key={e.id} className={TABLE.row}>
                        <td className={TABLE.td}>{e.email ?? '–'}</td>
                        <td className={TABLE.td}>
                          {e.kind === 'trial' ? (
                            <Badge tone="warning">{t('admin.dashboard.subsTrial')}</Badge>
                          ) : e.kind === 'manual_grant' ? (
                            <Badge tone="info">{t('admin.dashboard.typeManual')}</Badge>
                          ) : (
                            <Badge tone="success">{t('admin.dashboard.typeRegular')}</Badge>
                          )}
                        </td>
                        <td className={TABLE.td}>{statusBadge(e.status)}</td>
                        <td className={cn(TABLE.td, 'text-ink-muted tabular-nums')}>{formatDate(e.createdAt, ctx.locale)}</td>
                        <td className={cn(TABLE.td, 'text-ink-muted tabular-nums')}>{formatDateTime(e.updatedAt, ctx.locale)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState icon={<ArrowRightLeft />} title={t('admin.dashboard.noSubscriptionData')} />
            )}
          </Panel>
        </section>
      </div>
    </>
  )
}
