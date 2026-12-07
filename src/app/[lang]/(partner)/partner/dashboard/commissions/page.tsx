import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ChevronDown, Coins } from 'lucide-react'
import { Notice, STATUS_PILL } from '@/features/member/ui'
import { COMMISSION_STATUSES, COMMISSION_TYPES } from '@/features/affiliate/calc'
import { AutoSubmitForm } from '@/features/affiliate/portal/AutoSubmitForm.client'
import { loadPartnerPortal } from '@/features/affiliate/portal/data'
import {
  COMMISSION_STATUS_KEYS,
  COMMISSION_TYPE_KEYS,
  commissionStatusClass,
  formatDate,
  formatEur,
  partnerGateReason,
} from '@/features/affiliate/portal/format'
import { DataTable, EmptyState, Panel, PartnerGate, PausedBanner, Pill, PortalHeader } from '@/features/affiliate/portal/ui'
import { getTranslator } from '@/i18n/server'
import { isLocale } from '@/routes/locales'
import { privateMetadata } from '@/seo/metadata'

type Props = PageProps<'/[lang]/partner/dashboard/commissions'>

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang } = await props.params
  if (!isLocale(lang)) return {}
  return privateMetadata((await getTranslator(lang)).t('partner.commissions.title'))
}

const ALL = 'all'
const selectClass =
  'h-11 w-full appearance-none rounded-full bg-surface-raised pl-4 pr-10 text-sm font-semibold text-ink ring-1 ring-line transition hover:ring-ink/20 focus:outline-none focus:ring-2 focus:ring-accent/50 sm:w-[200px]'

/** v1 PartnerCommissions: every commissionable event with amounts, release date and status; filterable by type and status. */
export default async function PartnerCommissionsPage(props: Props) {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  const [{ t }, { data }, sp] = await Promise.all([getTranslator(lang), loadPartnerPortal(lang), props.searchParams])
  const title = t('partner.commissions.title')
  const description = t('partner.commissions.subtitle')
  const gate = partnerGateReason(data.partner)
  if (gate) {
    return (
      <>
        <PortalHeader icon={Coins} title={title} description={description} />
        <PartnerGate reason={gate} t={t} />
      </>
    )
  }
  const type = typeof sp.type === 'string' && (COMMISSION_TYPES as string[]).includes(sp.type) ? sp.type : ALL
  const status = typeof sp.status === 'string' && (COMMISSION_STATUSES as string[]).includes(sp.status) ? sp.status : ALL
  const rows = data.commissions.filter((c) => (type === ALL || c.type === type) && (status === ALL || c.status === status))
  const total = rows.filter((c) => c.status !== 'reversed').reduce((s, c) => s + c.commission, 0)

  return (
    <>
      <PortalHeader icon={Coins} title={title} description={description} />
      <PausedBanner status={data.partner?.status} t={t} />
      <div className="space-y-4">
        <Notice status="info">
          <p className="text-ink-muted">{t('partner.commissions.releaseHint')}</p>
        </Notice>
        <Panel>
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <AutoSubmitForm
              label={t('partner.commissions.filterType')}
              className="grid w-full grid-cols-1 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center"
            >
              <label className="sr-only" htmlFor="f-type">
                {t('partner.commissions.filterType')}
              </label>
              <div className="relative">
                <select id="f-type" name="type" defaultValue={type} className={selectClass}>
                  <option value={ALL}>{t('partner.commissions.allTypes')}</option>
                  {COMMISSION_TYPES.map((v) => (
                    <option key={v} value={v}>
                      {t(COMMISSION_TYPE_KEYS[v])}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
              </div>
              <label className="sr-only" htmlFor="f-status">
                {t('partner.commissions.filterStatus')}
              </label>
              <div className="relative">
                <select id="f-status" name="status" defaultValue={status} className={selectClass}>
                  <option value={ALL}>{t('partner.commissions.allStatuses')}</option>
                  {COMMISSION_STATUSES.map((v) => (
                    <option key={v} value={v}>
                      {t(COMMISSION_STATUS_KEYS[v])}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
              </div>
            </AutoSubmitForm>
            <p className="flex items-center gap-2 rounded-full bg-surface-sunken px-4 py-2 text-sm text-ink-muted ring-1 ring-line sm:ml-auto">
              {t('partner.commissions.total')} <span className="font-serif text-lg tabular-nums text-ink">{formatEur(total, lang)}</span>
            </p>
          </div>
          {rows.length === 0 ? (
            <EmptyState icon={Coins} title={t('partner.commissions.emptyTitle')} description={t('partner.commissions.emptyBody')} />
          ) : (
            <DataTable
              caption={title}
              head={[
                { label: t('partner.commissions.colDate') },
                { label: t('partner.commissions.colType') },
                { label: t('partner.commissions.colCustomer') },
                { label: t('partner.commissions.colGross'), align: 'right' },
                {
                  label: t('partner.commissions.colCommission'),
                  align: 'right',
                },
                { label: t('partner.commissions.colRelease') },
                { label: t('partner.commissions.colStatus'), align: 'right' },
              ]}
            >
              {rows.map((c) => (
                <tr key={c.id}>
                  <td className="whitespace-nowrap">{formatDate(c.paymentDate, lang)}</td>
                  <td>
                    <Pill className={STATUS_PILL.neutral}>{COMMISSION_TYPE_KEYS[c.type] ? t(COMMISSION_TYPE_KEYS[c.type]) : c.type}</Pill>
                  </td>
                  <td className="max-w-[13rem] truncate text-ink-muted" title={c.customer}>
                    {c.customer}
                  </td>
                  <td className="text-right tabular-nums text-ink-muted">{formatEur(c.gross, lang)}</td>
                  <td className="text-right font-serif text-base tabular-nums">{formatEur(c.commission, lang)}</td>
                  <td className="whitespace-nowrap text-ink-muted">{formatDate(c.releaseDate, lang)}</td>
                  <td className="text-right">
                    <Pill className={commissionStatusClass(c.status)}>{COMMISSION_STATUS_KEYS[c.status] ? t(COMMISSION_STATUS_KEYS[c.status]) : c.status}</Pill>
                  </td>
                </tr>
              ))}
            </DataTable>
          )}
        </Panel>
      </div>
    </>
  )
}
