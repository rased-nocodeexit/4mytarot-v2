'use client'

import { Coins, Pencil, UserPlus, Wallet } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useI18n } from '@/i18n/client'
import { Button, Field, Spinner, Textarea } from '../ui/controls'
import { Modal } from '../ui/dialog'
import { StatGrid } from '../ui/recipes'
import { Alert, Badge, DefinitionList, StatCard, adminButtonClass, formatDate, formatDateTime } from '../ui/server'
import { useAdminAction, useErrorMessage } from '../ui/useAdminAction'
import type { CommissionRow, PartnerRow, StatementRow } from './partners-data'
import { getPartnerDetails, savePartnerNotes, type PartnerDetails } from './partners-actions'
import { eurPlain } from './partners-logic'
import { COMMISSION_TONE, PARTNER_TONE, usePartnerText } from './partners-ui'
import { Avatar, CodeChip, DetailSection, LIST, Well } from './ui'

/** v2 partner detail: application data, referred customers, commissions, statements, notes. */
export function PartnerDetailsDialog({
  partner,
  commissions,
  statements,
  onClose,
  onEdit,
}: {
  partner: PartnerRow
  commissions: CommissionRow[]
  statements: StatementRow[]
  onClose: () => void
  onEdit: () => void
}) {
  const { locale } = useI18n()
  const L = usePartnerText()
  const errorMessage = useErrorMessage()
  const [data, setData] = useState<PartnerDetails | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notes, setNotes] = useState(partner.adminNotes ?? '')

  const load = useCallback(async () => {
    const res = await getPartnerDetails({ partnerId: partner.id })
    if (res.ok) setData(res.data)
    else setError(errorMessage(res.error))
  }, [partner.id, errorMessage])

  useEffect(() => {
    // Fetch the detail data once the dialog opens.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load()
  }, [load])

  const saveNotes = useAdminAction(savePartnerNotes, { success: L('actionDone') })
  const typeLabel = (ty: string) => (L(`type_${ty}`).startsWith('adminv2.') ? ty : L(`type_${ty}`))

  return (
    <Modal
      open
      onOpenChange={(o) => !o && onClose()}
      size="xl"
      title={partner.name || partner.email}
      description={partner.email}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {L('close')}
          </Button>
          <Button variant="primary" onClick={onEdit}>
            <Pencil aria-hidden />
            {L('edit')}
          </Button>
        </>
      }
    >
      {error ? (
        <Alert tone="danger">{error}</Alert>
      ) : !data ? (
        <Spinner label={L('loading')} />
      ) : (
        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center gap-4">
            <Avatar label={partner.name || partner.email} size="lg" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge dot tone={PARTNER_TONE[partner.status] ?? 'neutral'}>
                  {L(`status${partner.status.charAt(0).toUpperCase()}${partner.status.slice(1)}`)}
                </Badge>
                {partner.discountCode ? <CodeChip>{partner.discountCode}</CodeChip> : null}
              </div>
              {partner.company ? <p className="mt-1.5 text-[0.8125rem] text-ink-muted">{partner.company}</p> : null}
            </div>
          </div>

          <StatGrid className="grid-cols-1 sm:grid-cols-3">
            <StatCard label={L('colPending')} value={eurPlain(partner.pendingCommission)} icon={<Coins />} tone="warning" />
            <StatCard label={L('colPaid')} value={eurPlain(partner.paid)} icon={<Wallet />} tone="success" />
            <StatCard label={L('referralsTitle')} value={String(data.referrals.length)} icon={<UserPlus />} />
          </StatGrid>

          <div className="grid gap-4 lg:grid-cols-2">
            <Well>
            <DefinitionList
              items={[
                [L('colStatus'), <Badge key="s" tone={PARTNER_TONE[partner.status] ?? 'neutral'}>{L(`status${partner.status.charAt(0).toUpperCase()}${partner.status.slice(1)}`)}</Badge>],
                [L('colCode'), partner.discountCode ?? '–'],
                [L('fCompany'), partner.company ?? '–'],
                [L('fAddress'), data.address || '–'],
                [L('fCountry'), data.country || '–'],
                [
                  L('fSocial'),
                  data.socialMediaLink && /^https?:\/\//i.test(data.socialMediaLink) ? (
                    <a key="l" href={data.socialMediaLink} target="_blank" rel="noopener noreferrer nofollow" className="font-semibold break-all text-link underline decoration-accent/40 underline-offset-4">
                      {data.socialMediaLink}
                    </a>
                  ) : (
                    (data.socialMediaLink ?? '–')
                  ),
                ],
                [L('payoutTitle'), partner.payoutMasked ?? (partner.payoutSealed ? L('payoutUnreadable') : L('noPayout'))],
                [L('language'), (partner.preferredLanguage ?? '–').toUpperCase()],
              ]}
            />
            </Well>
            <Well>
            <DefinitionList
              items={[
                [L('colApplied'), formatDateTime(partner.createdAt, locale)],
                [L('termsAccepted'), formatDateTime(data.termsAcceptedAt, locale)],
                [L('taxConfirmed'), formatDateTime(data.taxConfirmationAt, locale)],
                [L('approvedAt'), formatDateTime(partner.approvedAt, locale)],
                [L('pausedAt'), formatDateTime(partner.pausedAt, locale)],
                [L('rejectedAt'), formatDateTime(partner.rejectedAt, locale)],
                [L('account'), data.userEmail ?? L('noAccount')],
              ]}
            />
            </Well>
          </div>

          <form
            className="flex flex-col gap-3 rounded-2xl bg-surface-sunken/55 p-4 ring-1 ring-line"
            onSubmit={async (e) => {
              e.preventDefault()
              await saveNotes.run({ partnerId: partner.id, adminNotes: notes })
            }}
          >
            <Field label={L('fNotes')}>
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />
            </Field>
            <div className="flex justify-end">
              <Button type="submit" size="sm" variant="secondary" loading={saveNotes.pending} disabled={notes === (partner.adminNotes ?? '')}>
                {L('save')}
              </Button>
            </div>
          </form>

          <DetailSection id="pd-ref" title={L('referralsTitle')} count={data.referrals.length}>
            {data.referrals.length === 0 ? (
              <p className={LIST.empty}>{L('noReferrals')}</p>
            ) : (
              <ul className={`${LIST.ul} max-h-64 overflow-y-auto`}>
                {data.referrals.map((r) => (
                  <li key={r.id} className={LIST.li}>
                    <span className="w-24 shrink-0 text-ink-muted tabular-nums">{formatDate(r.createdAt, locale)}</span>
                    <span className="min-w-0 font-semibold break-all">{r.customerEmail ?? '–'}</span>
                    {r.discountCode ? <CodeChip className="ml-auto">{r.discountCode}</CodeChip> : null}
                  </li>
                ))}
              </ul>
            )}
          </DetailSection>

          <DetailSection id="pd-com" title={L('commissionsTitle')} count={commissions.length}>
            {commissions.length === 0 ? (
              <p className={LIST.empty}>{L('noCommissions')}</p>
            ) : (
              <ul className={`${LIST.ul} max-h-64 overflow-y-auto`}>
                {commissions.map((c) => (
                  <li key={c.id} className={LIST.li}>
                    <span className="w-24 shrink-0 text-ink-muted tabular-nums">{formatDate(c.paymentDate, locale)}</span>
                    <span className="font-semibold">{typeLabel(c.type)}</span>
                    <Badge dot tone={COMMISSION_TONE[c.status] ?? 'neutral'}>{L(`commission_${c.status}`)}</Badge>
                    <span className="text-ink-muted">{c.customerEmail ?? ''}</span>
                    <span className="ml-auto tabular-nums">
                      <span className="text-ink-muted">{eurPlain(c.gross)} →</span> <span className="font-semibold text-ink">{eurPlain(c.commission)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </DetailSection>

          <DetailSection id="pd-st" title={L('statementsTitle')} count={statements.length}>
            {statements.length === 0 ? (
              <p className={LIST.empty}>{L('noStatements')}</p>
            ) : (
              <ul className={LIST.ul}>
                {statements.map((s) => (
                  <li key={s.id} className={LIST.li}>
                    <span className="font-semibold tabular-nums">{s.period}</span>
                    <span className="font-mono text-xs text-ink-muted">{s.creditNoteNumber}</span>
                    <Badge dot tone={s.status === 'paid' ? 'success' : 'warning'}>{s.status === 'paid' ? L('statusPaid') : L('statusOpen')}</Badge>
                    {s.hasPdf ? (
                      <a href={`/api/admin/partners/statements/${s.id}/pdf/`} target="_blank" rel="noopener" className={adminButtonClass('ghost', 'xs', 'text-link')}>
                        {L('downloadPdf')}
                      </a>
                    ) : null}
                    <span className="ml-auto font-serif text-base text-ink tabular-nums">{eurPlain(s.total)}</span>
                  </li>
                ))}
              </ul>
            )}
          </DetailSection>
        </div>
      )}
    </Modal>
  )
}
