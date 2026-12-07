'use client'

import {
  Check,
  CheckCircle2,
  Clock,
  Coins,
  Download,
  Eye,
  FilePlus2,
  FileText,
  Pause,
  Pencil,
  Percent,
  Play,
  Tag,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { useI18n } from '@/i18n/client'
import { Button, Field, Input, Select } from '../ui/controls'
import { DataTable } from '../ui/DataTable'
import { Modal, useConfirm } from '../ui/dialog'
import { StatGrid } from '../ui/recipes'
import { Badge, EmptyState, PageHeader, Panel, PanelHeader, StatCard, adminButtonClass, formatDate } from '../ui/server'
import { toast } from '../ui/toast'
import { useAdminAction } from '../ui/useAdminAction'
import { PartnerDetailsDialog } from './PartnerDetailsDialog'
import { PartnerEditDialog } from './PartnerEditDialog'
import type { CommissionRow, PartnerRow, StatementRow } from './partners-data'
import {
  approvePartner,
  buildStatementPdf,
  changePartnerCode,
  markStatementPaid,
  pausePartner,
  reactivatePartner,
  rejectPartner,
  setCommissionStatus,
} from './partners-actions'
import { COMMISSION_MANUAL_STATUSES, canChangeCommissionStatus, eurPlain, partnerStats, type PartnerStatus } from './partners-logic'
import { COMMISSION_TONE, PARTNER_TONE, STATEMENT_TONE, usePartnerText } from './partners-ui'
import { RowMenu } from './RowMenu'
import { Avatar, CodeChip, EntityRow, FilterTabs, WorkspaceTabs } from './ui'

type StatusFilter = 'all' | PartnerStatus
type Workspace = 'partners' | 'commissions' | 'statements'

const num = (n: number) => n.toLocaleString('de-CH')

/** Port of v1 AdminPartners: KPIs, partner table + actions, commissions, statements / payouts. */
export function PartnersManager({ partners, statements, commissions }: { partners: PartnerRow[]; statements: StatementRow[]; commissions: CommissionRow[] }) {
  const { locale } = useI18n()
  const L = usePartnerText()
  const confirm = useConfirm()
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [approveTarget, setApproveTarget] = useState<PartnerRow | null>(null)
  const [approveCode, setApproveCode] = useState('')
  const [codeTarget, setCodeTarget] = useState<PartnerRow | null>(null)
  const [newCode, setNewCode] = useState('')
  const [editTarget, setEditTarget] = useState<PartnerRow | null>(null)
  const [detailTarget, setDetailTarget] = useState<PartnerRow | null>(null)
  const [payTarget, setPayTarget] = useState<StatementRow | null>(null)
  const [payReference, setPayReference] = useState('')
  const [commissionPartner, setCommissionPartner] = useState('all')
  const [commissionStatus, setCommissionStatus2] = useState('all')
  const [commissionType, setCommissionType] = useState('all')
  const [statementFilter, setStatementFilter] = useState<'all' | 'open' | 'paid'>('all')
  const [workspace, setWorkspace] = useState<Workspace>('partners')
  const statusCount = (st: PartnerStatus) => partners.filter((p) => p.status === st).length

  const stats = useMemo(() => partnerStats(partners, partners), [partners])
  const visible = useMemo(() => (statusFilter === 'all' ? partners : partners.filter((p) => p.status === statusFilter)), [partners, statusFilter])
  const visibleCommissions = useMemo(
    () =>
      commissions.filter(
        (c) =>
          (commissionPartner === 'all' || c.partnerId === commissionPartner) &&
          (commissionStatus === 'all' || c.status === commissionStatus) &&
          (commissionType === 'all' || c.type === commissionType),
      ),
    [commissions, commissionPartner, commissionStatus, commissionType],
  )
  const visibleStatements = useMemo(() => (statementFilter === 'all' ? statements : statements.filter((s) => s.status === statementFilter)), [statements, statementFilter])
  const commissionTypes = useMemo(() => [...new Set(commissions.map((c) => c.type))].sort(), [commissions])

  const done = { success: L('actionDone') }
  const approve = useAdminAction(approvePartner, {
    success: (d) => (d.emailStatus === 'sent' ? L('actionDone') : L('approvedNoMail', { code: d.code })),
    onSuccess: () => {
      setApproveTarget(null)
      setApproveCode('')
    },
  })
  const reject = useAdminAction(rejectPartner, done)
  const pause = useAdminAction(pausePartner, done)
  const reactivate = useAdminAction(reactivatePartner, done)
  const changeCode = useAdminAction(changePartnerCode, {
    ...done,
    onSuccess: () => {
      setCodeTarget(null)
      setNewCode('')
    },
  })
  const pay = useAdminAction(markStatementPaid, {
    ...done,
    onSuccess: () => {
      setPayTarget(null)
      setPayReference('')
    },
  })
  const commissionAction = useAdminAction(setCommissionStatus, done)
  const buildPdf = useAdminAction(buildStatementPdf, { success: L('pdfBuilt') })

  const statusLabel = (s: string) => {
    const key = `status${s.charAt(0).toUpperCase()}${s.slice(1)}`
    const text = L(key)
    return text.startsWith('adminv2.') ? s : text
  }

  const hasOpenStatements = statements.some((s) => s.status === 'open')

  return (
    <>
      <PageHeader
        title={L('title')}
        description={L('description')}
        actions={
          hasOpenStatements ? (
            <a href="/api/admin/partners/payouts-csv/" download className={adminButtonClass('secondary')} onClick={() => toast.success(L('success'), L('csvExported'))}>
              <Download aria-hidden />
              {L('csvExport')}
            </a>
          ) : (
            <Button variant="secondary" onClick={() => toast.error(L('error'), L('csvNoOpen'))}>
              <Download aria-hidden />
              {L('csvExport')}
            </Button>
          )
        }
      />
      <div className="flex flex-col gap-6">
        <StatGrid className="grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <StatCard label={L('statTotal')} value={num(stats.total)} icon={<Users />} tone="accent" hint={L('statTotalHint')} />
          <StatCard label={L('statPending')} value={num(stats.pending)} icon={<Clock />} tone="warning" hint={L('statPendingHint')} />
          <StatCard label={L('statApproved')} value={num(stats.approved)} icon={<CheckCircle2 />} tone="success" hint={L('statApprovedHint')} />
          <StatCard label={L('statPendingCommission')} value={eurPlain(stats.pendingCommission)} icon={<Coins />} tone="info" hint={L('statPendingCommissionHint')} />
          <StatCard label={L('statPaidOut')} value={eurPlain(stats.paidOut)} icon={<Wallet />} tone="success" hint={L('statPaidOutHint')} />
        </StatGrid>

        <WorkspaceTabs<Workspace>
          label={L('title')}
          value={workspace}
          onChange={setWorkspace}
          tabs={[
            { value: 'partners', label: L('partnersTitle'), icon: <Users aria-hidden />, count: partners.length },
            { value: 'commissions', label: L('commissionsTitle'), icon: <Percent aria-hidden />, count: commissions.length },
            { value: 'statements', label: L('statementsTitle'), icon: <FileText aria-hidden />, count: statements.length },
          ]}
        >
        {workspace === 'partners' ? (
        <Panel>
          <PanelHeader title={L('partnersTitle')} description={`${visible.length} / ${partners.length}`} />
          <div className="px-3 pt-3 sm:px-4">
            <FilterTabs<StatusFilter>
              label={L('colStatus')}
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { value: 'all', label: L('filterAll'), count: partners.length },
                { value: 'pending', label: L('statusPending'), count: statusCount('pending') },
                { value: 'approved', label: L('statusApproved'), count: statusCount('approved') },
                { value: 'paused', label: L('statusPaused'), count: statusCount('paused') },
                { value: 'rejected', label: L('statusRejected'), count: statusCount('rejected') },
              ]}
            />
          </div>
          <DataTable
            caption={L('partnersTitle')}
            rows={visible}
            rowKey={(p) => p.id}
            search={(p) => `${p.name} ${p.company ?? ''} ${p.email} ${p.discountCode ?? ''}`}
            initialSort={{ id: 'created', dir: 'desc' }}
            empty={
              <span className="flex flex-col items-center gap-1">
                <span className="font-medium text-ink">{L('noPartners')}</span>
                <span>{L('noPartnersDesc')}</span>
              </span>
            }
            columns={[
              {
                id: 'name',
                header: L('colName'),
                sort: (p) => p.name,
                cell: (p) => (
                  <span className="flex items-center gap-3">
                    <Avatar label={p.name || p.email} size="sm" />
                    <button type="button" onClick={() => setDetailTarget(p)} className="group cursor-pointer rounded-md text-left whitespace-nowrap focus-visible:outline-2">
                      <span className="font-semibold text-ink decoration-accent/40 underline-offset-4 group-hover:text-accent group-hover:underline">{p.name || '-'}</span>
                      {p.company ? <span className="block text-xs text-ink-muted">{p.company}</span> : null}
                    </button>
                  </span>
                ),
              },
              { id: 'email', header: L('colEmail'), sort: (p) => p.email, cell: (p) => <span className="whitespace-nowrap text-ink-muted">{p.email}</span> },
              { id: 'status', header: L('colStatus'), sort: (p) => p.status, cell: (p) => (
                  <Badge dot tone={PARTNER_TONE[p.status] ?? 'neutral'}>
                    {statusLabel(p.status)}
                  </Badge>
                ),
              },
              {
                id: 'code',
                header: L('colCode'),
                sort: (p) => p.discountCode,
                cell: (p) =>
                  p.discountCode ? (
                    <CodeChip>{p.discountCode}</CodeChip>
                  ) : (
                    <span className="text-ink-muted">-</span>
                  ),
              },
              { id: 'redemptions', header: L('colRedemptions'), align: 'right', sort: (p) => p.redemptions, cell: (p) => <span className="tabular-nums">{p.redemptions}</span> },
              { id: 'customers', header: L('colNewCustomers'), align: 'right', sort: (p) => p.newCustomers, cell: (p) => <span className="tabular-nums">{p.newCustomers}</span> },
              { id: 'trial', header: L('colTrial'), align: 'right', sort: (p) => p.trial, cell: (p) => <span className="tabular-nums">{p.trial}</span> },
              { id: 'monthly', header: L('colMonthly'), align: 'right', sort: (p) => p.monthly, cell: (p) => <span className="tabular-nums">{p.monthly}</span> },
              { id: 'annual', header: L('colAnnual'), align: 'right', sort: (p) => p.annual, cell: (p) => <span className="tabular-nums">{p.annual}</span> },
              {
                id: 'pending',
                header: L('colPending'),
                align: 'right',
                sort: (p) => p.pendingCommission,
                cell: (p) => <span className="font-semibold whitespace-nowrap text-ink tabular-nums">{eurPlain(p.pendingCommission)}</span>,
              },
              { id: 'paid', header: L('colPaid'), align: 'right', sort: (p) => p.paid, cell: (p) => <span className="whitespace-nowrap tabular-nums">{eurPlain(p.paid)}</span> },
              {
                id: 'lastPayout',
                header: L('colLastPayout'),
                sort: (p) => p.lastPayout,
                cell: (p) => <span className="whitespace-nowrap text-ink-muted tabular-nums">{p.lastPayout ? formatDate(p.lastPayout, locale) : '-'}</span>,
              },
              { id: 'created', header: L('colApplied'), sort: (p) => new Date(p.createdAt), cell: (p) => <span className="whitespace-nowrap text-ink-muted tabular-nums">{formatDate(p.createdAt, locale)}</span> },
              {
                id: 'actions',
                header: <span className="sr-only">{L('actions')}</span>,
                headerLabel: L('actions'),
                align: 'right',
                cell: (p) => (
                  <RowMenu
                    label={`${L('actions')}: ${p.name || p.email}`}
                    items={[
                      { label: L('details'), icon: <Eye aria-hidden />, onSelect: () => setDetailTarget(p) },
                      { type: 'separator' },
                      (p.status === 'pending' || p.status === 'rejected') && {
                        label: L('approve'),
                        icon: <Check aria-hidden />,
                        onSelect: () => {
                          setApproveTarget(p)
                          setApproveCode(p.discountCode ?? '')
                        },
                      },
                      p.status === 'approved' && {
                        label: L('changeCode'),
                        icon: <Tag aria-hidden />,
                        onSelect: () => {
                          setCodeTarget(p)
                          setNewCode(p.discountCode ?? '')
                        },
                      },
                      p.status === 'approved' && { label: L('pause'), icon: <Pause aria-hidden />, onSelect: () => void pause.run({ partnerId: p.id }) },
                      p.status === 'paused' && { label: L('reactivate'), icon: <Play aria-hidden />, onSelect: () => void reactivate.run({ partnerId: p.id }) },
                      { label: L('edit'), icon: <Pencil aria-hidden />, onSelect: () => setEditTarget(p) },
                      // Also offered for approved/paused partners: reject is the only action that
                      // revokes the partner role (offboarding), as in v1.
                      p.status !== 'rejected' && { type: 'separator' as const },
                      p.status !== 'rejected' && {
                        label: L('reject'),
                        icon: <X aria-hidden />,
                        destructive: true,
                        onSelect: async () => {
                          if (await confirm({ title: L('reject'), description: L('rejectConfirm'), destructive: true, confirmLabel: L('reject') })) {
                            await reject.run({ partnerId: p.id })
                          }
                        },
                      },
                    ]}
                  />
                ),
              },
            ]}
          />
        </Panel>
        ) : null}

        {workspace === 'commissions' ? (
        <Panel>
          <PanelHeader title={L('commissionsTitle')} description={`${visibleCommissions.length} / ${commissions.length}`} />
          <DataTable
            caption={L('commissionsTitle')}
            rows={visibleCommissions}
            rowKey={(c) => c.id}
            search={(c) => `${c.partnerName} ${c.customerEmail ?? ''} ${c.reference ?? ''}`}
            initialSort={{ id: 'date', dir: 'desc' }}
            dense
            empty={L('noCommissions')}
            toolbar={
              <>
                <Select aria-label={L('sColPartner')} className="w-full sm:w-48" value={commissionPartner} onChange={(e) => setCommissionPartner(e.target.value)}>
                  <option value="all">{L('allPartners')}</option>
                  {partners.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name || p.email}
                    </option>
                  ))}
                </Select>
                <Select aria-label={L('colStatus')} className="w-full sm:w-40" value={commissionStatus} onChange={(e) => setCommissionStatus2(e.target.value)}>
                  <option value="all">{L('filterAll')}</option>
                  {['pending', 'released', 'settled', 'reversed'].map((s) => (
                    <option key={s} value={s}>
                      {L(`commission_${s}`)}
                    </option>
                  ))}
                </Select>
                <Select aria-label={L('cColType')} className="w-full sm:w-40" value={commissionType} onChange={(e) => setCommissionType(e.target.value)}>
                  <option value="all">{L('allTypes')}</option>
                  {commissionTypes.map((ty) => (
                    <option key={ty} value={ty}>
                      {L(`type_${ty}`).startsWith('adminv2.') ? ty : L(`type_${ty}`)}
                    </option>
                  ))}
                </Select>
              </>
            }
            columns={[
              { id: 'date', header: L('cColDate'), sort: (c) => new Date(c.paymentDate), cell: (c) => <span className="whitespace-nowrap tabular-nums">{formatDate(c.paymentDate, locale)}</span> },
              { id: 'partner', header: L('sColPartner'), sort: (c) => c.partnerName, cell: (c) => <span className="whitespace-nowrap">{c.partnerName}</span> },
              { id: 'customer', header: L('cColCustomer'), sort: (c) => c.customerEmail, cell: (c) => <span className="text-ink-muted">{c.customerEmail ?? '–'}</span> },
              {
                id: 'type',
                header: L('cColType'),
                sort: (c) => c.type,
                cell: (c) => <span className="whitespace-nowrap">{L(`type_${c.type}`).startsWith('adminv2.') ? c.type : L(`type_${c.type}`)}</span>,
              },
              { id: 'gross', header: L('cColGross'), align: 'right', sort: (c) => c.gross, cell: (c) => <span className="whitespace-nowrap tabular-nums">{eurPlain(c.gross)}</span> },
              {
                id: 'commission',
                header: L('cColCommission'),
                align: 'right',
                sort: (c) => c.commission,
                cell: (c) => <span className="font-semibold whitespace-nowrap text-ink tabular-nums">{eurPlain(c.commission)}</span>,
              },
              { id: 'status', header: L('colStatus'), sort: (c) => c.status, cell: (c) => (
                  <Badge dot tone={COMMISSION_TONE[c.status] ?? 'neutral'}>
                    {L(`commission_${c.status}`)}
                  </Badge>
                ),
              },
              { id: 'release', header: L('cColRelease'), sort: (c) => new Date(c.releaseDate), cell: (c) => <span className="whitespace-nowrap text-ink-muted tabular-nums">{formatDate(c.releaseDate, locale)}</span> },
              {
                id: 'actions',
                header: <span className="sr-only">{L('actions')}</span>,
                headerLabel: L('actions'),
                align: 'right',
                cell: (c) =>
                  canChangeCommissionStatus(c) ? (
                    <RowMenu
                      label={`${L('setStatus')}: ${c.partnerName} ${formatDate(c.paymentDate, locale)}`}
                      items={COMMISSION_MANUAL_STATUSES.filter((s) => s !== c.status).map((s) => ({
                        label: `${L('setStatus')}: ${L(`commission_${s}`)}`,
                        destructive: s === 'reversed',
                        onSelect: async () => {
                          if (s !== 'reversed' || (await confirm({ description: L('reverseConfirm'), destructive: true }))) {
                            await commissionAction.run({ commissionId: c.id, status: s })
                          }
                        },
                      }))}
                    />
                  ) : null,
              },
            ]}
          />
        </Panel>
        ) : null}

        {workspace === 'statements' ? (
        <Panel>
          <PanelHeader
            title={L('statementsTitle')}
            description={`${statements.length}`}
            actions={
              <Select aria-label={L('sColStatus')} className="w-40 sm:h-9" value={statementFilter} onChange={(e) => setStatementFilter(e.target.value as 'all' | 'open' | 'paid')}>
                <option value="all">{L('filterAll')}</option>
                <option value="open">{L('statusOpen')}</option>
                <option value="paid">{L('statusPaid')}</option>
              </Select>
            }
          />
          {statements.length === 0 ? (
            <EmptyState icon={<FileText />} title={L('noStatements')} description={L('noStatementsDesc')} />
          ) : (
            <DataTable
              caption={L('statementsTitle')}
              rows={visibleStatements}
              rowKey={(s) => s.id}
              search={(s) => `${s.partnerName} ${s.period} ${s.creditNoteNumber} ${s.paymentReference ?? ''}`}
              initialSort={{ id: 'created', dir: 'desc' }}
              columns={[
                { id: 'partner', header: L('sColPartner'), sort: (s) => s.partnerName, cell: (s) => <span className="font-medium whitespace-nowrap">{s.partnerName}</span> },
                { id: 'period', header: L('sColPeriod'), sort: (s) => s.period, cell: (s) => <span className="whitespace-nowrap tabular-nums">{s.period}</span> },
                { id: 'number', header: L('sColCreditNote'), sort: (s) => s.creditNoteNumber, cell: (s) => <span className="font-mono text-xs whitespace-nowrap">{s.creditNoteNumber || '-'}</span> },
                { id: 'amount', header: L('sColAmount'), align: 'right', sort: (s) => s.total, cell: (s) => <span className="font-serif text-[1.05rem] whitespace-nowrap text-ink tabular-nums">{eurPlain(s.total)}</span> },
                { id: 'count', header: L('sColCount'), align: 'right', sort: (s) => s.conversionCount, cell: (s) => <span className="tabular-nums">{s.conversionCount}</span> },
                {
                  id: 'status',
                  header: L('sColStatus'),
                  sort: (s) => s.status,
                  cell: (s) => (
                    <Badge dot tone={STATEMENT_TONE[s.status] ?? 'neutral'}>
                      {s.status === 'paid' ? L('statusPaid') : L('statusOpen')}
                    </Badge>
                  ),
                },
                { id: 'payout', header: L('sColPayoutDate'), sort: (s) => (s.payoutDate ? new Date(s.payoutDate) : null), cell: (s) => <span className="whitespace-nowrap text-ink-muted tabular-nums">{s.payoutDate ? formatDate(s.payoutDate, locale) : '-'}</span> },
                { id: 'reference', header: L('sColReference'), sort: (s) => s.paymentReference, cell: (s) => <span className="whitespace-nowrap text-ink-muted">{s.paymentReference || '-'}</span> },
                { id: 'created', header: L('sColCreated'), sort: (s) => new Date(s.createdAt), cell: (s) => <span className="whitespace-nowrap text-ink-muted tabular-nums">{formatDate(s.createdAt, locale)}</span> },
                {
                  id: 'actions',
                  header: <span className="sr-only">{L('actions')}</span>,
                  headerLabel: L('actions'),
                  align: 'right',
                  cell: (s) => (
                    <span className="flex items-center justify-end gap-1.5">
                      {s.hasPdf ? (
                        <a
                          href={`/api/admin/partners/statements/${s.id}/pdf/`}
                          target="_blank"
                          rel="noopener"
                          className={adminButtonClass('secondary', 'sm')}
                          aria-label={`${L('downloadPdf')}: ${s.creditNoteNumber}`}
                        >
                          <Download aria-hidden />
                          {L('downloadPdf')}
                        </a>
                      ) : (
                        <Button size="sm" variant="secondary" loading={buildPdf.pending} onClick={() => buildPdf.run({ statementId: s.id })}>
                          <FilePlus2 aria-hidden />
                          {L('buildPdf')}
                        </Button>
                      )}
                      {s.status === 'open' ? (
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => {
                            setPayTarget(s)
                            setPayReference(s.paymentReference ?? '')
                          }}
                        >
                          <Check aria-hidden />
                          {L('markPaid')}
                        </Button>
                      ) : null}
                    </span>
                  ),
                },
              ]}
            />
          )}
        </Panel>
        ) : null}
        </WorkspaceTabs>
      </div>

      <Modal
        size="sm"
        open={Boolean(approveTarget)}
        onOpenChange={(o) => {
          if (!o) {
            setApproveTarget(null)
            setApproveCode('')
          }
        }}
        title={L('approveTitle')}
        description={L('approveDesc')}
        footer={
          <>
            <Button variant="secondary" onClick={() => setApproveTarget(null)}>
              {L('cancel')}
            </Button>
            <Button
              variant="primary"
              loading={approve.pending}
              onClick={() => approveTarget && approve.run({ partnerId: approveTarget.id, code: approveCode.trim() ? approveCode.trim().toUpperCase() : undefined })}
            >
              {L('approve')}
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          {approveTarget ? <EntityRow title={approveTarget.name || approveTarget.email} subtitle={approveTarget.email} avatar={approveTarget.name || approveTarget.email} /> : null}
          <Field label={L('approveCodeLabel')}>
            <Input
              value={approveCode}
              onChange={(e) => setApproveCode(e.target.value.toUpperCase())}
              placeholder={L('approveCodePlaceholder')}
              className="font-mono tracking-wider"
              autoComplete="off"
            />
          </Field>
        </div>
      </Modal>

      <Modal
        size="sm"
        open={Boolean(codeTarget)}
        onOpenChange={(o) => {
          if (!o) {
            setCodeTarget(null)
            setNewCode('')
          }
        }}
        title={L('codeTitle')}
        description={L('codeDesc')}
        footer={
          <>
            <Button variant="secondary" onClick={() => setCodeTarget(null)}>
              {L('cancel')}
            </Button>
            <Button
              variant="primary"
              disabled={!newCode.trim()}
              loading={changeCode.pending}
              onClick={() => codeTarget && changeCode.run({ partnerId: codeTarget.id, code: newCode.trim().toUpperCase() })}
            >
              {L('save')}
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
        {codeTarget ? (
          <EntityRow
            title={codeTarget.name || codeTarget.email}
            subtitle={codeTarget.discountCode ? <CodeChip>{codeTarget.discountCode}</CodeChip> : codeTarget.email}
            avatar={codeTarget.name || codeTarget.email}
          />
        ) : null}
        <Field label={L('codeLabel')} required>
          <Input value={newCode} onChange={(e) => setNewCode(e.target.value.toUpperCase())} placeholder="INFLUENCER10" className="font-mono tracking-wider" autoComplete="off" />
        </Field>
        </div>
      </Modal>

      <Modal
        size="sm"
        open={Boolean(payTarget)}
        onOpenChange={(o) => {
          if (!o) {
            setPayTarget(null)
            setPayReference('')
          }
        }}
        title={L('payTitle')}
        description={L('payDesc')}
        footer={
          <>
            <Button variant="secondary" onClick={() => setPayTarget(null)}>
              {L('cancel')}
            </Button>
            <Button variant="primary" loading={pay.pending} onClick={() => payTarget && pay.run({ statementId: payTarget.id, reference: payReference })}>
              {L('confirm')}
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3 rounded-2xl bg-surface-sunken/55 px-3.5 py-3 ring-1 ring-line">
            <Avatar label={payTarget?.partnerName ?? ''} />
            <div className="min-w-0 flex-1 text-[0.8125rem]">
              <p className="font-semibold text-ink">{payTarget?.partnerName}</p>
              <p className="mt-0.5 text-ink-muted">
                {payTarget?.period} · <span className="font-mono text-xs">{payTarget?.creditNoteNumber}</span>
              </p>
            </div>
            <span className="font-serif text-xl text-ink tabular-nums">{payTarget ? eurPlain(payTarget.total) : ''}</span>
          </div>
          <Field label={L('payRefLabel')}>
            <Input value={payReference} onChange={(e) => setPayReference(e.target.value)} placeholder={L('payRefPlaceholder')} />
          </Field>
        </div>
      </Modal>

      {editTarget ? <PartnerEditDialog partner={editTarget} onClose={() => setEditTarget(null)} /> : null}
      {detailTarget ? (
        <PartnerDetailsDialog
          partner={detailTarget}
          commissions={commissions.filter((c) => c.partnerId === detailTarget.id)}
          statements={statements.filter((s) => s.partnerId === detailTarget.id)}
          onClose={() => setDetailTarget(null)}
          onEdit={() => {
            setEditTarget(detailTarget)
            setDetailTarget(null)
          }}
        />
      ) : null}
    </>
  )
}
