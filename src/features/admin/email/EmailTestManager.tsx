'use client'

import { BarChart3, Calendar, CalendarDays, CheckCircle2, Clock, Eye, Mail, RefreshCw, Send, Timer, TrendingUp, XCircle } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { useI18n } from '@/i18n/client'
import { Button, Field, Input, Segmented, Select } from '../ui/controls'
import { cn } from '@/ui/cn'
import { PanelTitle, SectionTitle, codeChip } from '../site/blocks'
import { StatGrid, TABLE } from '../ui/recipes'
import { Alert, Badge, EmptyState, PageHeader, Panel, PanelBody, PanelHeader, StatCard } from '../ui/server'
import { TONE_RING, TONE_TEXT } from '../ui/tones'
import { useConfirm } from '../ui/dialog'
import { toast } from '../ui/toast'
import { useAdminAction } from '../ui/useAdminAction'
import { runEmailBatch, sendPeriodicTest } from './actions'
import { EmailChart } from './EmailChart'
import { PreviewFrame, useEmailPreview } from './PreviewFrame'
import { PREVIEW_LANGUAGES } from './previews'
import type { SmtpState } from './smtp'
import { SmtpSettingsCard } from './SmtpSettingsCard'
import type { EmailStats } from './stats'
import { TEST_PAGE_MONTHLY_SAMPLE, TEST_PAGE_WEEKLY_SAMPLE } from './templates'
import type { Locale } from '@/routes/locales'

interface EmailResult {
  type: string
  success: boolean
  sent?: number
  errors?: number
  total?: number
  timestamp: Date
}

/** Port of v1 AdminEmailTest (+ SmtpSettingsCard, EmailTemplatePreview, useEmailStats). */
export function EmailTestManager({
  stats,
  smtp,
  smtpMissing,
  adminEmail,
}: {
  stats: EmailStats
  smtp: SmtpState
  smtpMissing: boolean
  adminEmail: string
}) {
  const { t, locale } = useI18n()
  const router = useRouter()
  const [refreshing, startRefresh] = useTransition()
  const [results, setResults] = useState<EmailResult[]>([])
  const addResult = (r: EmailResult) => setResults((prev) => [r, ...prev].slice(0, 10))

  const weekly = usePeriodicTest('weekly', addResult)
  const monthly = usePeriodicTest('monthly', addResult)
  const batchWeekly = useBatch('weekly', addResult)
  const batchMonthly = useBatch('monthly', addResult)

  const formatTime = (d: Date) => d.toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  const fmt = (n: number) => n.toLocaleString(locale === 'de' ? 'de-CH' : locale)
  const hasChartData = stats.last7Days.some((d) => d.sent > 0 || d.failed > 0)

  return (
    <>
      <PageHeader
        title={t('admin.emailTest.pageTitle')}
        description={t('admin.emailTest.pageDescription')}
        actions={
          <Button variant="outline" size="sm" onClick={() => startRefresh(() => router.refresh())} loading={refreshing}>
            {refreshing ? null : <RefreshCw aria-hidden />}
            {t('admin.common.refresh')}
          </Button>
        }
      />
      <div className="flex flex-col gap-10">
        {smtpMissing ? <Alert tone="warning">{t('adminv2.email.smtpMissing')}</Alert> : null}

        <section aria-labelledby="email-stats-heading" className="flex flex-col gap-4">
          <SectionTitle id="email-stats-heading" title={t('admin.emailTest.statsTitle')} description={t('admin.emailTest.statsDescription')} />
          <StatGrid className="grid-cols-2 xl:grid-cols-4">
            <StatCard
              label={t('admin.emailTest.statTotalSent')}
              value={fmt(stats.totalSent)}
              icon={<CheckCircle2 />}
              tone="success"
              hint={t('admin.emailTest.statTotalSentHint')}
            />
            <StatCard
              label={t('admin.emailTest.failed')}
              value={fmt(stats.totalFailed)}
              icon={<XCircle />}
              tone="danger"
              hint={
                stats.totalSkipped > 0
                  ? `${t('admin.emailTest.statFailedHint')} · ${t('adminv2.email.summarySkipped', { count: fmt(stats.totalSkipped) })}`
                  : t('admin.emailTest.statFailedHint')
              }
            />
            <StatCard
              label={t('admin.emailTest.statWeeklyImpulses')}
              value={fmt(stats.weeklyImpulseSent)}
              icon={<Calendar />}
              tone="info"
              hint={stats.weeklyImpulseFailed > 0 ? `${t('admin.emailTest.failed')}: ${fmt(stats.weeklyImpulseFailed)}` : t('admin.emailTest.noErrors')}
            />
            <StatCard
              label={t('admin.emailTest.statMonthlyMessages')}
              value={fmt(stats.monthlyMessageSent)}
              icon={<CalendarDays />}
              tone="accent"
              hint={stats.monthlyMessageFailed > 0 ? `${t('admin.emailTest.failed')}: ${fmt(stats.monthlyMessageFailed)}` : t('admin.emailTest.noErrors')}
            />
          </StatGrid>

          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem] xl:items-start">
            <Panel className="min-w-0">
              <PanelHeader
                as="h3"
                title={<PanelTitle icon={<TrendingUp />}>{t('admin.emailTest.chartTitle')}</PanelTitle>}
                description={t('admin.emailTest.chartDescription')}
              />
              <PanelBody>
                {hasChartData ? (
                  <EmailChart
                    data={stats.last7Days}
                    title={`${t('admin.emailTest.chartTitle')} – ${t('admin.emailTest.chartDescription')}`}
                    sentLabel={t('admin.emailTest.sent')}
                    failedLabel={t('admin.emailTest.failed')}
                    dayLabel={t('adminv2.email.chartDay')}
                    tableLabel={t('adminv2.email.chartTable')}
                  />
                ) : (
                  <EmptyState
                    className="m-0 sm:m-0"
                    icon={<BarChart3 />}
                    title={t('admin.emailTest.emptyChartTitle')}
                    description={t('admin.emailTest.emptyChartDescription')}
                  />
                )}
              </PanelBody>
            </Panel>

            <Panel className="flex flex-col">
              <PanelHeader
                as="h3"
                title={<PanelTitle icon={<Timer />}>{t('admin.emailTest.cronTitle')}</PanelTitle>}
                description={t('admin.emailTest.cronDescription')}
              />
              <PanelBody className="flex flex-col gap-3">
                <CronBox icon={<Calendar aria-hidden />} label={t('admin.emailTest.cronWeeklyLabel')} schedule={t('admin.emailTest.cronWeeklySchedule')} cron="*/5 6-21 * * 1" />
                <CronBox icon={<CalendarDays aria-hidden />} label={t('admin.emailTest.cronMonthlyLabel')} schedule={t('admin.emailTest.cronMonthlySchedule')} cron="*/5 6-21 1 * *" />
                <p className="text-xs leading-relaxed text-ink-muted">{t('admin.emailTest.cronNote')}</p>
              </PanelBody>
            </Panel>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          <Panel className="flex flex-col">
            <PanelHeader
              title={<PanelTitle icon={<Mail />}>{t('admin.emailTest.testCardTitle')}</PanelTitle>}
              description={t('admin.emailTest.testCardDescription')}
            />
            <PanelBody className="flex flex-1 flex-col gap-5">
              <Field label={t('admin.emailTest.yourEmailLabel')} hint={t('admin.emailTest.yourEmailHint')}>
                <Input type="email" value={adminEmail} readOnly disabled />
              </Field>
              <div className="mt-auto grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1 2xl:grid-cols-2">
                <Button variant="primary" className="w-full" onClick={weekly.run} loading={weekly.pending}>
                  {weekly.pending ? null : <Calendar aria-hidden />}
                  {t('admin.emailTest.testWeeklyButton')}
                </Button>
                <Button variant="outline" className="w-full" onClick={monthly.run} loading={monthly.pending}>
                  {monthly.pending ? null : <CalendarDays aria-hidden />}
                  {t('admin.emailTest.testMonthlyButton')}
                </Button>
              </div>
            </PanelBody>
          </Panel>

          <Panel className={cn('flex flex-col', TONE_RING.warning)}>
            <PanelHeader
              title={
                <PanelTitle icon={<Send />} tone="warning">
                  {t('admin.emailTest.batchCardTitle')}
                </PanelTitle>
              }
              description={t('admin.emailTest.batchCardDescription')}
            />
            <PanelBody className="flex flex-1 flex-col gap-4">
              <Alert tone="warning">{t('admin.emailTest.batchWarning')}</Alert>
              <p className="text-xs leading-relaxed text-ink-muted">{t('adminv2.email.batchNote')}</p>
              <div className="mt-auto grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1 2xl:grid-cols-2">
                <Button variant="secondary" className="w-full" onClick={batchWeekly.run} loading={batchWeekly.pending}>
                  {batchWeekly.pending ? null : <Calendar aria-hidden />}
                  {t('admin.emailTest.batchWeeklyButton')}
                </Button>
                <Button variant="secondary" className="w-full" onClick={batchMonthly.run} loading={batchMonthly.pending}>
                  {batchMonthly.pending ? null : <CalendarDays aria-hidden />}
                  {t('admin.emailTest.batchMonthlyButton')}
                </Button>
              </div>
            </PanelBody>
          </Panel>
        </div>

        <Panel>
          <PanelHeader
            title={<PanelTitle icon={<Clock />}>{t('admin.emailTest.logTitle')}</PanelTitle>}
            description={t('admin.emailTest.logDescription')}
          />
          {results.length > 0 ? (
            <div className={TABLE.wrap}>
              <table className={TABLE.table}>
                <caption className="sr-only">{t('admin.emailTest.logTitle')}</caption>
                <thead>
                  <tr className={TABLE.headRow}>
                    <th scope="col" className={cn(TABLE.th, 'sm:px-5')}>
                      {t('admin.emailTest.tableAction')}
                    </th>
                    <th scope="col" className={TABLE.th}>
                      {t('admin.emailTest.tableResult')}
                    </th>
                    <th scope="col" className={TABLE.th}>
                      {t('admin.common.status')}
                    </th>
                    <th scope="col" className={cn(TABLE.th, 'text-right sm:px-5')}>
                      {t('admin.emailTest.tableTimestamp')}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r, i) => (
                    <tr key={`${r.timestamp.getTime()}-${i}`} className={TABLE.row}>
                      <td className={cn(TABLE.td, 'sm:px-5')}>
                        <span className="flex items-center gap-2.5 font-semibold text-ink">
                          {r.success ? (
                            <CheckCircle2 className={cn('size-4 shrink-0', TONE_TEXT.success)} aria-hidden />
                          ) : (
                            <XCircle className={cn('size-4 shrink-0', TONE_TEXT.danger)} aria-hidden />
                          )}
                          {r.type}
                        </span>
                      </td>
                      <td className={cn(TABLE.td, 'text-ink-muted')}>
                        {r.sent !== undefined ? (
                          <>
                            {t('admin.emailTest.sentCount')}: {r.sent}
                            {r.total ? ` / ${r.total}` : ''}
                            {r.errors ? ` · ${t('admin.common.error')}: ${r.errors}` : ''}
                          </>
                        ) : (
                          '–'
                        )}
                      </td>
                      <td className={TABLE.td}>
                        <Badge dot tone={r.success ? 'success' : 'danger'}>
                          {r.success ? t('admin.emailTest.badgeSuccess') : t('admin.common.error')}
                        </Badge>
                      </td>
                      <td className={cn(TABLE.td, 'text-right text-xs text-ink-muted tabular-nums sm:px-5')}>{formatTime(r.timestamp)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState icon={<Clock />} title={t('admin.emailTest.emptyLogTitle')} description={t('admin.emailTest.emptyLogDescription')} />
          )}
        </Panel>

        <SmtpSettingsCard settings={smtp.settings} envOverride={smtp.envOverride} encryptionKey={smtp.encryptionKey} />

        <TemplatePreview />
      </div>
    </>
  )
}

/** v1 sendTestWeeklyImpulse / sendTestMonthlyMessage (generate-* with forceEmail). */
function usePeriodicTest(kind: 'weekly' | 'monthly', addResult: (r: EmailResult) => void) {
  const { t } = useI18n()
  const label = kind === 'weekly' ? t('admin.emailTest.actionWeeklyTest') : t('admin.emailTest.actionMonthlyTest')
  const action = useAdminAction(sendPeriodicTest, {
    refresh: true,
    onSuccess: (r) => {
      const sent = r.status === 'sent'
      addResult({ type: label, success: r.status !== 'failed', sent: sent ? 1 : 0, timestamp: new Date() })
      if (r.status === 'failed') {
        toast.error(t('admin.common.error'), `${t('admin.emailTest.sendFailed')}: ${r.error ?? t('admin.emailTest.unknownError')}`)
        return
      }
      const generated =
        kind === 'weekly'
          ? sent
            ? t('admin.emailTest.weeklyGeneratedAndSent')
            : t('admin.emailTest.weeklyGeneratedNoEmail')
          : sent
            ? t('admin.emailTest.monthlyGeneratedAndSent')
            : t('admin.emailTest.monthlyGeneratedNoEmail')
      const details = [generated, r.isNew ? null : t('adminv2.email.existingContent'), r.status === 'skipped' ? t('adminv2.email.testSkipped') : null]
      toast.success(t('admin.common.success'), details.filter(Boolean).join(' '))
    },
  })
  return {
    pending: action.pending,
    run: async () => {
      const res = await action.run({ kind })
      if (!res.ok) addResult({ type: label, success: false, timestamp: new Date() })
    },
  }
}

/** v1 triggerBatchWeeklyEmails / triggerBatchMonthlyEmails (one run of the scheduled job). */
function useBatch(kind: 'weekly' | 'monthly', addResult: (r: EmailResult) => void) {
  const { t } = useI18n()
  const confirm = useConfirm()
  const label = kind === 'weekly' ? t('admin.emailTest.actionWeeklyBatch') : t('admin.emailTest.actionMonthlyBatch')
  const action = useAdminAction(runEmailBatch, {
    refresh: true,
    onSuccess: (r) => {
      addResult({ type: label, success: r.errors === 0 && !r.smtpMissing, sent: r.sent, errors: r.errors, total: r.total, timestamp: new Date() })
      const summary = `${t('admin.emailTest.sentCount')}: ${r.sent} / ${r.total} · ${t('admin.common.error')}: ${r.errors}`
      const extra = [
        r.remaining > 0 ? t('adminv2.email.batchRemaining', { count: r.remaining }) : null,
        r.smtpMissing ? t('adminv2.email.testSkipped') : null,
      ]
        .filter(Boolean)
        .join(' ')
      toast.success(t('admin.emailTest.batchCompleted'), extra ? `${summary} · ${extra}` : summary)
    },
  })
  return {
    pending: action.pending,
    run: async () => {
      const ok = await confirm({
        title: label,
        description: t('admin.emailTest.batchWarning'),
        confirmLabel: kind === 'weekly' ? t('admin.emailTest.batchWeeklyButton') : t('admin.emailTest.batchMonthlyButton'),
        destructive: true,
      })
      if (!ok) return
      const res = await action.run({ kind })
      if (!res.ok) addResult({ type: label, success: false, timestamp: new Date() })
    },
  }
}

function CronBox({ icon, label, schedule, cron }: { icon: React.ReactNode; label: string; schedule: string; cron: string }) {
  return (
    <div className="rounded-2xl bg-surface-sunken/50 p-3.5 ring-1 ring-line ring-inset">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="flex items-center gap-2 text-[0.84rem] font-semibold text-ink [&_svg]:size-4 [&_svg]:text-accent">
          {icon}
          {label}
        </p>
        <code className={codeChip}>{cron}</code>
      </div>
      <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-ink-muted">{schedule}</p>
    </div>
  )
}

/** v1 EmailTemplatePreview (weekly / monthly, language, display name). */
function TemplatePreview() {
  const { t } = useI18n()
  const [locale, setLocale] = useState<Locale>('de')
  const [displayName, setDisplayName] = useState('Max')
  const [tab, setTab] = useState<'weekly' | 'monthly'>('weekly')
  const { preview, loading } = useEmailPreview({
    template: tab,
    locale,
    weekly: tab === 'weekly' ? { ...TEST_PAGE_WEEKLY_SAMPLE, displayName } : undefined,
    monthly: tab === 'monthly' ? { ...TEST_PAGE_MONTHLY_SAMPLE, displayName } : undefined,
  })
  return (
    <Panel>
      <PanelHeader
        title={<PanelTitle icon={<Eye />}>{t('admin.emailPreview.templatePreviewTitle')}</PanelTitle>}
        description={t('admin.emailPreview.templatePreviewDescription')}
      />
      <div className="flex flex-wrap items-end gap-4 border-b border-line bg-surface-sunken/35 px-4 py-4 sm:px-5">
        <Field label={t('admin.common.language')} className="w-full sm:w-44">
          <Select value={locale} onChange={(e) => setLocale(e.target.value as Locale)} options={PREVIEW_LANGUAGES} />
        </Field>
        <Field label={t('admin.emailPreview.displayName')} className="w-full sm:w-44">
          <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Max" maxLength={100} />
        </Field>
        <Segmented<'weekly' | 'monthly'>
          label={t('admin.emailPreview.template')}
          value={tab}
          onChange={setTab}
          options={[
            { value: 'weekly', label: t('admin.emailPreview.templateWeekly') },
            { value: 'monthly', label: t('admin.emailPreview.templateMonthly') },
          ]}
        />
      </div>
      <PanelBody className="bg-surface-sunken/40">
        <PreviewFrame
          html={preview?.html ?? ''}
          title={tab === 'weekly' ? t('admin.emailPreview.weeklyPreview') : t('admin.emailPreview.monthlyPreview')}
          minHeight={tab === 'weekly' ? 700 : 800}
          loading={loading}
          error={preview?.error}
        />
      </PanelBody>
    </Panel>
  )
}
