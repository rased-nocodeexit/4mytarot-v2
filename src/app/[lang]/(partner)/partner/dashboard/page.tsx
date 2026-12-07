import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CalendarClock, ChevronRight, Coins, LayoutDashboard, Megaphone, PieChart, Tag, TrendingUp, Users, Wallet } from 'lucide-react'
import { nextPayoutDate } from '@/features/affiliate/calc'
import { trackingLinkFor } from '@/features/affiliate/emails'
import { CopyField } from '@/features/affiliate/portal/Copy.client'
import { loadPartnerPortal } from '@/features/affiliate/portal/data'
import { COMMISSION_TYPE_KEYS, formatDate, formatEur, formatMonth, localeTag, partnerGateReason } from '@/features/affiliate/portal/format'
import { DataTable, EmptyState, Panel, PartnerGate, PausedBanner, Pill, PortalHeader, StatCard } from '@/features/affiliate/portal/ui'
import { computePartnerStats, monthlyCommissions } from '@/features/affiliate/server'
import { getTranslator } from '@/i18n/server'
import { isLocale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { privateMetadata } from '@/seo/metadata'
import { SITE_URL } from '@/seo/site'
import { buttonClass } from '@/ui/primitives'
import { cn } from '@/ui/cn'
import { STATUS_PILL } from '@/features/member/ui'

type Props = PageProps<'/[lang]/partner/dashboard'>

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang } = await props.params
  if (!isLocale(lang)) return {}
  return privateMetadata((await getTranslator(lang)).t('partner.dashboard.title'))
}

/**
 * v1 PartnerDashboard as a bento: earnings hero (pending / paid out + monthly chart), code and
 * link, performance KPIs, conversion mix, recent commissions.
 */
export default async function PartnerDashboardPage(props: Props) {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  const [{ t }, { data }] = await Promise.all([getTranslator(lang), loadPartnerPortal(lang)])
  const title = t('partner.dashboard.title')
  const description = t('partner.dashboard.subtitle')
  const gate = partnerGateReason(data.partner)
  if (gate) {
    return (
      <>
        <PortalHeader icon={LayoutDashboard} title={title} description={description} />
        <PartnerGate reason={gate} t={t} />
      </>
    )
  }

  const partner = data.partner!
  const code = partner.discountCode!
  const stats = computePartnerStats(data.commissions, data.statements)
  const series = monthlyCommissions(data.commissions)
  const max = Math.max(...series.map((p) => p.value), 0)
  const n = (v: number) => v.toLocaleString(localeTag(lang))
  const mix = [
    {
      key: 'trial',
      name: t('partner.dashboard.trials'),
      value: stats.trials,
      color: 'bg-uv-600 dark:bg-uv-300',
    },
    {
      key: 'monthly',
      name: t('partner.dashboard.monthly'),
      value: stats.monthly,
      color: 'bg-ember-500 dark:bg-ember-400',
    },
    {
      key: 'annual',
      name: t('partner.dashboard.annual'),
      value: stats.annual,
      color: 'bg-sun-400 dark:bg-sun-300',
    },
  ]
  const filled = mix.filter((s) => s.value > 0)
  const mixTotal = filled.reduce((s, m) => s + m.value, 0)
  const recent = data.commissions.slice(0, 5)
  const copy = {
    copyLabel: t('partner.promote.copy'),
    copiedLabel: t('partner.promote.copied'),
  }

  return (
    <>
      <PortalHeader icon={LayoutDashboard} title={title} description={description} />
      <PausedBanner status={partner.status} t={t} />
      <div className="space-y-5 sm:space-y-6">
        {/* Bento: earnings hero (ink, same in both themes) + code and link. */}
        <div className="grid grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
          <section
            data-theme="dark"
            aria-labelledby="earnings-title"
            className="relative isolate overflow-hidden rounded-3xl bg-ink-950 p-5 text-ink ring-1 ring-white/10 sm:p-8"
          >
            <div
              aria-hidden
              className="absolute -right-24 -top-32 -z-10 h-96 w-[36rem] rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.5),transparent)] blur-2xl"
            />
            <div
              aria-hidden
              className="absolute -bottom-40 -left-24 -z-10 h-80 w-96 rounded-full bg-[radial-gradient(closest-side,hsl(14_100%_62%/0.2),transparent)] blur-2xl"
            />
            <div aria-hidden className="lumen-dots absolute inset-0 -z-10 opacity-25" />
            <div className="flex items-start gap-4">
              <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white/10 text-sun-300 ring-1 ring-white/15">
                <TrendingUp className="size-5" />
              </span>
              <div className="min-w-0">
                <h2 id="earnings-title" className="text-xl text-ink sm:text-2xl">
                  {t('partner.dashboard.earningsTitle')}
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-ink-muted">{t('partner.dashboard.earningsDescription')}</p>
              </div>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-2.5 sm:gap-3">
              <StatCard title={t('partner.dashboard.pending')} value={formatEur(stats.pending, lang)} icon={Coins} tone="sun" />
              <StatCard title={t('partner.dashboard.paidOut')} value={formatEur(stats.paidOut, lang)} icon={Wallet} tone="success" />
            </div>
            <div className="mt-6">
              {max > 0 ? (
                <figure>
                  <div
                    className="flex h-52 items-end gap-1.5 rounded-2xl bg-white/[0.04] bg-[repeating-linear-gradient(to_top,hsl(0_0%_100%/0.08)_0,hsl(0_0%_100%/0.08)_1px,transparent_1px,transparent_25%)] px-3 pb-2 pt-4 ring-1 ring-white/10 sm:gap-2.5 sm:px-4"
                    aria-hidden
                  >
                    {series.map((p) => (
                      <div key={p.month} className="flex h-full flex-1 flex-col justify-end gap-1.5">
                        <div
                          className="rounded-b-sm rounded-t-[6px] bg-[linear-gradient(180deg,var(--color-uv-200),var(--color-uv-500))] shadow-[0_0_24px_-6px_hsl(42_80%_65%/0.8)] transition hover:brightness-110"
                          style={{
                            height: `${Math.max((p.value / max) * 100, p.value !== 0 ? 3 : 0)}%`,
                          }}
                          title={`${t('partner.dashboard.earningsSeries')}: ${formatEur(p.value, lang)}`}
                        />
                        <span className="text-center text-[10px] font-semibold text-ink-muted">{formatMonth(p.month, lang)}</span>
                      </div>
                    ))}
                  </div>
                  <table className="sr-only">
                    <caption>{t('partner.dashboard.earningsTitle')}</caption>
                    <thead>
                      <tr>
                        <td />
                        <th scope="col">{t('partner.dashboard.earningsSeries')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {series.map((p) => (
                        <tr key={p.month}>
                          <th scope="row">{formatMonth(p.month, lang)}</th>
                          <td>{formatEur(p.value, lang)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </figure>
              ) : (
                <EmptyState icon={TrendingUp} title={t('partner.dashboard.noData')} description={t('partner.dashboard.noDataBody')} />
              )}
            </div>
          </section>

          <div className="grid grid-cols-1 content-start gap-4 sm:gap-5 md:grid-cols-2 xl:grid-cols-1">
            <CopyField label={t('partner.promote.yourCode')} value={code} icon="tag" emphasis {...copy} />
            <CopyField label={t('partner.promote.yourLink')} value={trackingLinkFor(SITE_URL, code)} icon="link" {...copy} />
            <Link
              href={href(lang, { key: 'partnerArea', section: 'dashboard/promote' })}
              className="group flex min-h-14 items-center justify-between gap-3 rounded-3xl bg-surface-raised px-4 py-3 text-sm font-bold text-ink no-underline shadow-[var(--shadow-card)] ring-1 ring-line transition hover:-translate-y-0.5 hover:ring-accent/30 motion-reduce:hover:translate-y-0 md:col-span-2 xl:col-span-1"
            >
              <span className="flex items-center gap-3">
                <span aria-hidden className="grid size-9 place-items-center rounded-xl bg-accent-soft text-accent">
                  <Megaphone className="size-4" />
                </span>
                {t('partner.nav.promote')}
              </span>
              <ChevronRight
                className="size-4 text-ink-muted transition group-hover:translate-x-0.5 group-hover:text-accent motion-reduce:transition-none"
                aria-hidden
              />
            </Link>
          </div>
        </div>

        <section aria-labelledby="perf" className="space-y-3">
          <h2
            id="perf"
            className="inline-flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-accent before:size-1.5 before:rounded-full before:bg-highlight"
          >
            {t('partner.group.performance')}
          </h2>
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
            <StatCard title={t('partner.dashboard.redemptions')} value={n(data.redemptions)} icon={Tag} />
            <StatCard title={t('partner.dashboard.newCustomers')} value={n(data.referrals.length)} icon={Users} tone="ember" />
            <div className="col-span-2 lg:col-span-1">
              <StatCard
                title={t('partner.dashboard.nextPayout')}
                value={nextPayoutDate(new Date()).toLocaleDateString(localeTag(lang), { timeZone: 'UTC' })}
                icon={CalendarClock}
                tone="muted"
                hint={t('partner.dashboard.nextPayoutHint')}
              />
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 items-start gap-4 sm:gap-5 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)]">
          <Panel title={t('partner.dashboard.mixTitle')} description={t('partner.dashboard.mixDescription')} icon={PieChart} tone="ember">
            <div className="space-y-4">
              {filled.length > 0 ? (
                <div className="flex h-4 gap-0.5 overflow-hidden rounded-full bg-surface-sunken" aria-hidden>
                  {filled.map((s) => (
                    <span key={s.key} className={cn('first:rounded-l-full last:rounded-r-full', s.color)} style={{ width: `${(s.value / mixTotal) * 100}%` }} />
                  ))}
                </div>
              ) : (
                <EmptyState icon={PieChart} title={t('partner.dashboard.noData')} />
              )}
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-3 2xl:grid-cols-1">
                {mix.map((s) => (
                  <li key={s.key} className="flex items-center justify-between gap-3 rounded-2xl bg-surface-sunken px-4 py-3 text-sm ring-1 ring-line">
                    <span className="flex min-w-0 items-center gap-2">
                      <span className={`size-2.5 shrink-0 rounded-full ${s.color}`} aria-hidden />
                      <span className="truncate font-semibold text-ink">{s.name}</span>
                    </span>
                    <span className="shrink-0 font-serif text-xl tabular-nums text-ink">{n(s.value)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Panel>

          <Panel
            title={t('partner.dashboard.recentTitle')}
            description={t('partner.dashboard.recentDescription')}
            icon={Coins}
            action={
              <Link
                href={href(lang, {
                  key: 'partnerArea',
                  section: 'dashboard/commissions',
                })}
                className={buttonClass('secondary', 'sm', 'h-11')}
              >
                {t('partner.dashboard.viewAll')}
                <ChevronRight className="size-4" aria-hidden />
              </Link>
            }
          >
            {recent.length === 0 ? (
              <EmptyState icon={Coins} title={t('partner.commissions.emptyTitle')} description={t('partner.commissions.emptyBody')} />
            ) : (
              <DataTable
                caption={t('partner.dashboard.recentTitle')}
                head={[
                  { label: t('partner.commissions.colDate') },
                  { label: t('partner.commissions.colType') },
                  { label: t('partner.commissions.colCustomer') },
                  {
                    label: t('partner.commissions.colCommission'),
                    align: 'right',
                  },
                ]}
              >
                {recent.map((c) => (
                  <tr key={c.id}>
                    <td className="whitespace-nowrap">{formatDate(c.paymentDate, lang)}</td>
                    <td>
                      <Pill className={STATUS_PILL.neutral}>{COMMISSION_TYPE_KEYS[c.type] ? t(COMMISSION_TYPE_KEYS[c.type]) : c.type}</Pill>
                    </td>
                    <td className="max-w-[13rem] truncate text-ink-muted" title={c.customer}>
                      {c.customer}
                    </td>
                    <td className="text-right font-serif text-base tabular-nums">{formatEur(c.commission, lang)}</td>
                  </tr>
                ))}
              </DataTable>
            )}
          </Panel>
        </div>
      </div>
    </>
  )
}
