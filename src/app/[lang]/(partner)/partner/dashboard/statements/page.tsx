import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Download, FileText, Wallet } from 'lucide-react'
import { loadPartnerPortal } from '@/features/affiliate/portal/data'
import { StatementDownload } from '@/features/affiliate/portal/StatementDownload.client'
import { formatDate, formatEur, localeTag, partnerGateReason } from '@/features/affiliate/portal/format'
import { DataTable, EmptyState, Panel, PartnerGate, PausedBanner, Pill, PortalHeader, StatCard } from '@/features/affiliate/portal/ui'
import { getTranslator } from '@/i18n/server'
import { isLocale } from '@/routes/locales'
import { privateMetadata } from '@/seo/metadata'
import { STATUS_PILL } from '@/features/member/ui'

type Props = PageProps<'/[lang]/partner/dashboard/statements'>

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang } = await props.params
  if (!isLocale(lang)) return {}
  return privateMetadata((await getTranslator(lang)).t('partner.statements.title'))
}

/**
 * v1 PartnerStatements: monthly credit notes as PDF. Only a partner who never got started
 * is walled off — anyone further along may still be owed money and must reach the PDFs.
 */
export default async function PartnerStatementsPage(props: Props) {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  const [{ t }, { data }] = await Promise.all([getTranslator(lang), loadPartnerPortal(lang)])
  const title = t('partner.statements.title')
  const description = t('partner.statements.subtitle')
  if (partnerGateReason(data.partner) === 'pending') {
    return (
      <>
        <PortalHeader icon={FileText} title={title} description={description} />
        <PartnerGate reason="pending" t={t} />
      </>
    )
  }
  const sum = (status: string) => data.statements.filter((s) => s.status === status).reduce((acc, s) => acc + s.total, 0)

  return (
    <>
      <PortalHeader icon={FileText} title={title} description={description} />
      <PausedBanner status={data.partner?.status} t={t} />
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <StatCard title={t('partner.statements.totalPaid')} value={formatEur(sum('paid'), lang)} icon={Wallet} tone="success" />
          <StatCard title={t('partner.statements.totalOpen')} value={formatEur(sum('open'), lang)} icon={FileText} tone="sun" />
        </div>
        <Panel>
          {data.statements.length === 0 ? (
            <EmptyState icon={FileText} title={t('partner.statements.emptyTitle')} description={t('partner.statements.emptyBody')} />
          ) : (
            <DataTable
              caption={title}
              head={[
                { label: t('partner.statements.colPeriod') },
                { label: t('partner.statements.colNumber') },
                { label: t('partner.statements.colConversions'), align: 'right' },
                { label: t('partner.statements.colAmount'), align: 'right' },
                { label: t('partner.statements.colStatus') },
                { label: t('partner.statements.colPayoutDate') },
                { label: t('partner.statements.colDownload'), align: 'right' },
              ]}
            >
              {data.statements.map((s) => (
                <tr key={s.id}>
                  <td className="whitespace-nowrap font-medium">{s.period}</td>
                  <td>
                    <span className="rounded-lg bg-surface-sunken px-2 py-1 font-mono text-xs font-semibold text-ink ring-1 ring-line">
                      {s.creditNoteNumber}
                    </span>
                  </td>
                  <td className="text-right tabular-nums text-ink-muted">{s.conversionCount.toLocaleString(localeTag(lang))}</td>
                  <td className="text-right font-serif text-base tabular-nums">{formatEur(s.total, lang)}</td>
                  <td>
                    <Pill className={s.status === 'paid' ? STATUS_PILL.success : STATUS_PILL.warning}>
                      {s.status === 'paid' ? t('partner.statements.statusPaid') : t('partner.statements.statusOpen')}
                    </Pill>
                  </td>
                  <td className="whitespace-nowrap text-ink-muted">{formatDate(s.payoutDate, lang)}</td>
                  <td className="text-right">
                    {s.hasPdf ? (
                      <StatementDownload
                        href={`/api/partners/statements/${s.id}/pdf`}
                        label={`${t('partner.statements.colDownload')} ${s.creditNoteNumber}`}
                        errorLabel={t('partner.statements.downloadError')}
                        filename={`${s.creditNoteNumber}.pdf`.replace(/[^\w.-]/g, '_')}
                      />
                    ) : (
                      <span className="inline-grid size-11 place-items-center text-ink-muted/50" aria-hidden>
                        <Download className="size-4" />
                      </span>
                    )}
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
