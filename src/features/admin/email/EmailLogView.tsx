'use client'

import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Gift,
  Inbox,
  KeyRound,
  Mail,
  MailCheck,
  MessageSquare,
  Moon,
  RefreshCw,
  Sparkles,
  Sprout,
  FlaskConical,
  Handshake,
  XCircle,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState, useTransition, type ReactNode } from 'react'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { Button, Field, Input, SearchInput, Select, Spinner } from '../ui/controls'
import { StatGrid, TABLE } from '../ui/recipes'
import { Badge, EmptyState, PageHeader, Panel, PanelHeader, StatCard, adminButtonClass, formatDateTime, type Tone } from '../ui/server'
import { TONE_SOFT } from '../ui/tones'
import { PanelTitle, SectionTitle } from '../site/blocks'
import {
  EMAIL_LOG_PAGE_SIZE,
  EMAIL_LOG_TYPES,
  EMAIL_TYPE_LABEL_KEYS,
  buildPageList,
  deliveryRate,
  hasActiveLogFilters,
  logFiltersToSearch,
  pageCountFor,
  DEFAULT_LOG_FILTERS,
  type EmailLogFilters,
  type EmailType,
} from './logQuery'
import type { EmailLogPage } from './server'

const TYPE_META: Partial<Record<EmailType, { icon: ReactNode; tone: Tone }>> = {
  weekly_impulse: { icon: <Sparkles />, tone: 'accent' },
  monthly_message: { icon: <CalendarClock />, tone: 'info' },
  annual_reading: { icon: <Sprout />, tone: 'success' },
  trial_conversion: { icon: <Gift />, tone: 'info' },
  payment_failed: { icon: <CreditCard />, tone: 'danger' },
  new_moon_reminder: { icon: <Moon />, tone: 'neutral' },
  trial_conversion_test: { icon: <FlaskConical />, tone: 'neutral' },
  email_verification: { icon: <MailCheck />, tone: 'neutral' },
  password_reset: { icon: <KeyRound />, tone: 'neutral' },
  contact_form: { icon: <MessageSquare />, tone: 'neutral' },
  partner_approval: { icon: <Handshake />, tone: 'success' },
  partner_received: { icon: <Handshake />, tone: 'neutral' },
}

/** Port of v1 AdminEmailLog: summary, filters (type, status, date range, recipient), server-side paging. */
export function EmailLogView({ page, filters }: { page: EmailLogPage; filters: EmailLogFilters }) {
  const { t, locale } = useI18n()
  const router = useRouter()
  const pathname = usePathname()
  const [pending, startTransition] = useTransition()
  const [search, setSearch] = useState(filters.q)

  const numberLocale = locale === 'de' ? 'de-CH' : locale
  const fmt = (n: number) => n.toLocaleString(numberLocale)
  const pageCount = pageCountFor(page.total)
  const current = Math.min(filters.page, pageCount)
  const rangeStart = page.total === 0 ? 0 : (current - 1) * EMAIL_LOG_PAGE_SIZE + 1
  const rangeEnd = Math.min(current * EMAIL_LOG_PAGE_SIZE, page.total)
  const active = hasActiveLogFilters(filters)
  const rate = deliveryRate(page.summary.sent, page.summary.failed)

  function navigate(next: EmailLogFilters) {
    startTransition(() => router.replace(`${pathname}${logFiltersToSearch(next)}`, { scroll: false }))
  }
  /** Any filter change jumps back to page 1 (v1 setFilters). */
  const setFilters = (patch: Partial<EmailLogFilters>) => navigate({ ...filters, ...patch, page: 1 })

  // Debounced recipient search (v1: 350 ms).
  useEffect(() => {
    if (search.trim() === filters.q) return
    const timer = setTimeout(() => setFilters({ q: search.trim() }), 350)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  // Out-of-range page after the result shrank (v1 guard).
  useEffect(() => {
    if (filters.page > pageCount) navigate({ ...filters, page: pageCount })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.page, pageCount])

  function reset() {
    setSearch('')
    navigate(DEFAULT_LOG_FILTERS)
  }

  const pageHref = (p: number) => `${pathname}${logFiltersToSearch({ ...filters, page: p })}`

  const typeBadge = (type: EmailType) => {
    const meta = TYPE_META[type]
    const key = EMAIL_TYPE_LABEL_KEYS[type]
    if (!key) return <Badge className="font-mono">{type}</Badge>
    return (
      <Badge tone={meta?.tone ?? 'neutral'}>
        {meta?.icon}
        {t(key)}
      </Badge>
    )
  }

  const statusBadge = (status: string) =>
    status === 'sent' ? (
      <Badge dot tone="success">
        {t('admin.emailLog.statusSent')}
      </Badge>
    ) : status === 'failed' ? (
      <Badge dot tone="danger">
        {t('admin.emailLog.statusFailed')}
      </Badge>
    ) : status === 'skipped' ? (
      <Badge dot tone="warning">
        {t('adminv2.email.statusSkipped')}
      </Badge>
    ) : (
      <Badge>{status}</Badge>
    )

  return (
    <>
      <PageHeader
        title={t('admin.emailLog.title')}
        description={t('admin.emailLog.description')}
        actions={
          <Button variant="outline" size="sm" onClick={() => startTransition(() => router.refresh())} loading={pending}>
            {pending ? null : <RefreshCw aria-hidden />}
            {t('admin.common.refresh')}
          </Button>
        }
      />
      <div className="flex flex-col gap-8">
        <section aria-labelledby="email-log-overview" className="flex flex-col gap-4">
          <SectionTitle id="email-log-overview" title={t('admin.emailLog.overviewHeading')} description={t('admin.emailLog.overviewSubheading')} />
          <StatGrid className="grid-cols-2 xl:grid-cols-4">
            <StatCard label={t('admin.emailLog.summaryTotal')} value={fmt(page.summary.total)} icon={<Mail />} tone="info" hint={t('admin.emailLog.summaryTotalHint')} />
            <StatCard
              label={t('admin.emailLog.summaryDelivered')}
              value={fmt(page.summary.sent)}
              icon={<CheckCircle2 />}
              tone="success"
              hint={rate === null ? undefined : `${rate}% ${t('admin.emailLog.deliveryRate')}`}
            />
            <StatCard
              label={t('admin.emailLog.summaryFailed')}
              value={fmt(page.summary.failed)}
              icon={<XCircle />}
              tone="danger"
              hint={page.summary.skipped > 0 ? t('adminv2.email.summarySkipped', { count: fmt(page.summary.skipped) }) : undefined}
            />
            <StatCard label={t('admin.emailLog.summaryThisMonth')} value={fmt(page.summary.thisMonth)} icon={<CalendarClock />} tone="accent" />
          </StatGrid>
        </section>

        <Panel aria-busy={pending || undefined}>
          <PanelHeader
            title={<PanelTitle icon={<Inbox />}>{t('admin.emailLog.tableHeading')}</PanelTitle>}
            description={t('admin.emailLog.tableSubheading')}
            actions={pending ? <Spinner label={t('adminv2.email.loading')} /> : null}
          />
          <div className="grid grid-cols-2 gap-3 border-b border-line bg-surface-sunken/35 px-4 py-4 sm:px-5 lg:grid-cols-[minmax(12rem,1.4fr)_repeat(4,minmax(8rem,1fr))_auto] lg:items-end">
            <SearchInput
              className="col-span-2 lg:col-span-1" value={search} onChange={setSearch} placeholder={t('admin.emailLog.searchPlaceholder')} label={t('admin.emailLog.searchPlaceholder')} />
            <Field label={t('admin.emailLog.filterType')}>
              <Select value={filters.type} onChange={(e) => setFilters({ type: e.target.value as EmailLogFilters['type'] })}>
                <option value="all">{t('admin.emailLog.allTypes')}</option>
                {EMAIL_LOG_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {t(EMAIL_TYPE_LABEL_KEYS[type])}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={t('adminv2.email.filterStatus')}>
              <Select value={filters.status} onChange={(e) => setFilters({ status: e.target.value as EmailLogFilters['status'] })}>
                <option value="all">{t('admin.emailLog.allStatuses')}</option>
                <option value="sent">{t('admin.emailLog.statusSent')}</option>
                <option value="failed">{t('admin.emailLog.statusFailed')}</option>
                <option value="skipped">{t('adminv2.email.statusSkipped')}</option>
              </Select>
            </Field>
            <Field label={t('adminv2.email.filterFrom')}>
              <Input type="date" value={filters.from} max={filters.to || undefined} onChange={(e) => setFilters({ from: e.target.value })} />
            </Field>
            <Field label={t('adminv2.email.filterTo')}>
              <Input type="date" value={filters.to} min={filters.from || undefined} onChange={(e) => setFilters({ to: e.target.value })} />
            </Field>
            {active ? (
              <Button variant="ghost" onClick={reset} className="col-span-2 text-ink-muted lg:col-span-1">
                {t('admin.emailLog.resetFilters')}
              </Button>
            ) : (
              <span className="hidden lg:block" />
            )}
          </div>

          {page.rows.length === 0 ? (
            <EmptyState
              icon={<Inbox />}
              title={active ? t('admin.common.noResults') : t('admin.emailLog.emptyTitle')}
              description={active ? t('admin.emailLog.emptyFilteredDescription') : t('admin.emailLog.emptyDescription')}
              action={
                active ? (
                  <Button variant="outline" size="sm" onClick={reset}>
                    {t('admin.emailLog.resetFilters')}
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <div className={cn(TABLE.wrap, 'transition-opacity', pending && 'opacity-60')}>
              <table className={TABLE.table}>
                <caption className="sr-only">{t('admin.emailLog.tableHeading')}</caption>
                <thead>
                  <tr className={TABLE.headRow}>
                    <th scope="col" className={cn(TABLE.th, 'sm:px-5')}>
                      {t('admin.emailLog.colRecipient')}
                    </th>
                    <th scope="col" className={TABLE.th}>
                      {t('admin.emailLog.colType')}
                    </th>
                    <th scope="col" className={TABLE.th}>
                      {t('admin.common.status')}
                    </th>
                    <th scope="col" className={cn(TABLE.th, 'text-right sm:px-5')}>
                      {t('admin.emailLog.colSentAt')}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {page.rows.map((row) => (
                    <tr key={row.id} className={cn(TABLE.row, 'align-top')}>
                      <td className={cn(TABLE.td, 'max-w-[20rem] font-semibold sm:px-5')}>
                        <span className="flex items-center gap-2.5">
                          <span
                            aria-hidden
                            className={cn(
                              'grid size-7 shrink-0 place-items-center rounded-full ring-1 ring-inset [&_svg]:size-3.5',
                              row.status === 'failed' ? TONE_SOFT.danger : TONE_SOFT.neutral,
                            )}
                          >
                            {row.status === 'failed' ? <AlertCircle /> : <Mail />}
                          </span>
                          <span className="truncate" title={row.recipient}>
                            {row.recipient}
                          </span>
                        </span>
                      </td>
                      <td className={TABLE.td}>{typeBadge(row.type)}</td>
                      <td className={cn(TABLE.td, 'max-w-[18rem]')}>
                        {statusBadge(row.status)}
                        {row.error && row.status !== 'sent' ? (
                          <p className="mt-1 line-clamp-2 text-xs break-words text-ink-muted" title={row.error}>
                            <span className="sr-only">{t('adminv2.email.errorDetail')}: </span>
                            {row.error}
                          </p>
                        ) : null}
                      </td>
                      <td className={cn(TABLE.td, 'text-right whitespace-nowrap text-ink-muted tabular-nums sm:px-5')}>{formatDateTime(row.createdAt, locale)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {page.total > 0 ? (
            <div className="flex flex-col items-center justify-between gap-3 border-t border-line bg-surface-sunken/30 px-4 py-3 sm:flex-row sm:px-5">
              <p className="text-xs font-medium text-ink-muted tabular-nums" aria-live="polite">
                {t('admin.emailLog.showingRange', { from: fmt(rangeStart), to: fmt(rangeEnd), total: fmt(page.total) })}
              </p>
              {pageCount > 1 ? (
                <nav aria-label={t('adminv2.email.pagination')} className="flex flex-wrap items-center justify-center gap-1">
                  <PageLink href={pageHref(current - 1)} disabled={current <= 1} label={t('admin.emailLog.previousPage')}>
                    <ChevronLeft aria-hidden />
                  </PageLink>
                  {buildPageList(current, pageCount).map((item, i) =>
                    item === 'ellipsis' ? (
                      <span key={`e${i}`} className="px-1.5 text-ink-muted" aria-hidden>
                        …
                      </span>
                    ) : (
                      <Link
                        key={item}
                        href={pageHref(item)}
                        scroll={false}
                        aria-current={item === current ? 'page' : undefined}
                        aria-label={t('adminv2.email.page', { page: item })}
                        className={adminButtonClass(item === current ? 'primary' : 'outline', 'icon', 'tabular-nums')}
                      >
                        {item}
                      </Link>
                    ),
                  )}
                  <PageLink href={pageHref(current + 1)} disabled={current >= pageCount} label={t('admin.emailLog.nextPage')}>
                    <ChevronRight aria-hidden />
                  </PageLink>
                </nav>
              ) : null}
            </div>
          ) : null}
        </Panel>
      </div>
    </>
  )
}

function PageLink({ href, disabled, label, children }: { href: string; disabled: boolean; label: string; children: ReactNode }) {
  if (disabled) {
    return (
      <span aria-disabled="true" aria-label={label} role="link" className={adminButtonClass('outline', 'icon', 'pointer-events-none opacity-50')}>
        {children}
      </span>
    )
  }
  return (
    <Link href={href} scroll={false} aria-label={label} className={adminButtonClass('outline', 'icon')}>
      {children}
    </Link>
  )
}
