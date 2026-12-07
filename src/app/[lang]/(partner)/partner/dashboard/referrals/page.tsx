import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Search, Users } from 'lucide-react'
import { AutoSubmitForm } from '@/features/affiliate/portal/AutoSubmitForm.client'
import { loadPartnerPortal } from '@/features/affiliate/portal/data'
import { formatDate, localeTag, partnerGateReason } from '@/features/affiliate/portal/format'
import { DataTable, EmptyState, Panel, PartnerGate, PausedBanner, Pill, PortalHeader } from '@/features/affiliate/portal/ui'
import { searchPartnerReferrals } from '@/features/affiliate/server'
import { getTranslator } from '@/i18n/server'
import { isLocale } from '@/routes/locales'
import { privateMetadata } from '@/seo/metadata'
import { STATUS_PILL } from '@/features/member/ui'
import { cn } from '@/ui/cn'
import { buttonClass } from '@/ui/primitives'

type Props = PageProps<'/[lang]/partner/dashboard/referrals'>

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang } = await props.params
  if (!isLocale(lang)) return {}
  return privateMetadata((await getTranslator(lang)).t('partner.referrals.title'))
}

/** v1 PartnerReferrals: every customer who came through the code, searchable, with conversion state. */
export default async function PartnerReferralsPage(props: Props) {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  const [{ t }, { user, data }, sp] = await Promise.all([getTranslator(lang), loadPartnerPortal(lang), props.searchParams])
  const title = t('partner.referrals.title')
  const description = t('partner.referrals.subtitle')
  const gate = partnerGateReason(data.partner)
  if (gate) {
    return (
      <>
        <PortalHeader icon={Users} title={title} description={description} />
        <PartnerGate reason={gate} t={t} />
      </>
    )
  }
  const q = typeof sp.q === 'string' ? sp.q.slice(0, 100) : ''
  const rows = (await searchPartnerReferrals(user._id, q)) ?? []

  return (
    <>
      <PortalHeader
        icon={Users}
        title={title}
        description={description}
        actions={
          <Pill className={cn('h-11 gap-2 px-4 text-sm tabular-nums', STATUS_PILL.info)}>
            <Users className="size-4" aria-hidden />
            {data.referrals.length.toLocaleString(localeTag(lang))}
          </Pill>
        }
      />
      <PausedBanner status={data.partner?.status} t={t} />
      <Panel>
        <AutoSubmitForm label={t('partner.referrals.searchPlaceholder')} className="mb-5 flex max-w-md gap-2">
          <label htmlFor="ref-q" className="sr-only">
            {t('partner.referrals.searchPlaceholder')}
          </label>
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
            <input
              id="ref-q"
              name="q"
              type="search"
              defaultValue={q}
              placeholder={t('partner.referrals.searchPlaceholder')}
              className="h-12 w-full rounded-full bg-surface-raised pl-11 pr-4 text-[0.95rem] text-ink ring-1 ring-line transition placeholder:text-ink-muted/70 hover:ring-ink/20 focus:outline-none focus:ring-2 focus:ring-accent/50"
            />
          </div>
          <button type="submit" className={buttonClass('ink', 'md', 'size-12 shrink-0 px-0')} aria-label={t('partner.referrals.searchPlaceholder')}>
            <Search className="size-4" aria-hidden />
          </button>
        </AutoSubmitForm>
        {rows.length === 0 ? (
          <EmptyState icon={Users} title={t('partner.referrals.emptyTitle')} description={t('partner.referrals.emptyBody')} />
        ) : (
          <DataTable
            caption={title}
            head={[
              { label: t('partner.referrals.colDate') },
              { label: t('partner.referrals.colCustomer') },
              { label: t('partner.referrals.colCode') },
              { label: t('partner.referrals.colStatus'), align: 'right' },
            ]}
          >
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="whitespace-nowrap">{formatDate(r.createdAt, lang)}</td>
                <td className="max-w-[13rem] truncate text-ink-muted" title={r.customer}>
                  {r.customer}
                </td>
                <td>
                  <span className="rounded-lg bg-surface-sunken px-2 py-1 font-mono text-xs font-semibold text-ink ring-1 ring-line">
                    {r.discountCode ?? '—'}
                  </span>
                </td>
                <td className="text-right">
                  <Pill className={r.converted ? STATUS_PILL.success : STATUS_PILL.neutral}>
                    {r.converted ? t('partner.referrals.converted') : t('partner.referrals.pending')}
                  </Pill>
                </td>
              </tr>
            ))}
          </DataTable>
        )}
      </Panel>
    </>
  )
}
