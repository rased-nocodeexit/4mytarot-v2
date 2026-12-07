'use client'

import {
  Ban,
  CheckCircle,
  Clock,
  CreditCard,
  Crown,
  Eye,
  Gift,
  Handshake,
  RefreshCw,
  Shield,
  ShieldOff,
  Trash2,
  Unlock,
  UserX,
  Users,
  Wallet,
  XCircle,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { useI18n } from '@/i18n/client'
import { Button } from '../ui/controls'
import { DataTable } from '../ui/DataTable'
import { Modal } from '../ui/dialog'
import { StatGrid } from '../ui/recipes'
import { Badge, PageHeader, Panel, PanelHeader, StatCard, formatDate, formatMoney } from '../ui/server'
import { TONE_TEXT } from '../ui/tones'
import { toast } from '../ui/toast'
import { useAdminAction } from '../ui/useAdminAction'
import { RowMenu } from './RowMenu'
import { Avatar, EntityRow, FilterTabs } from './ui'
import { UserDetailsDialog } from './UserDetailsDialog'
import {
  cancelSubscription,
  deleteUser,
  grantPremium,
  grantSubscription,
  runStripeSync,
  setUserBlocked,
  setUserRole,
} from './users-actions'
import { userSearchText, userStats, type UserRow } from './users-logic'

type DialogAction =
  | 'promote'
  | 'demote'
  | 'grantPartner'
  | 'revokePartner'
  | 'block'
  | 'unblock'
  | 'delete'
  | 'cancelSub'
  | 'grantPremium'
  | 'grantSubscription'

type Filter = 'all' | 'subscribers' | 'trial' | 'blocked' | 'admins' | 'partners'

const num = (n: number) => n.toLocaleString('de-CH')

/** Port of v1 AdminUsers: KPI row, searchable user table, row actions with confirmation. */
export function UsersManager({ users, currentUserId }: { users: UserRow[]; currentUserId: string }) {
  const { t, locale } = useI18n()
  const [target, setTarget] = useState<{ user: UserRow; action: DialogAction } | null>(null)
  const [tier, setTier] = useState<'monthly' | 'yearly'>('monthly')
  const [details, setDetails] = useState<UserRow | null>(null)
  const [filter, setFilter] = useState<Filter>('all')
  const [syncing, setSyncing] = useState(false)
  const [processing, setProcessing] = useState(false)

  const stats = useMemo(() => userStats(users), [users])
  const counts = useMemo(
    () => ({
      all: users.length,
      subscribers: users.filter((u) => u.subscriptionType).length,
      trial: users.filter((u) => u.subscriptionType === 'trial').length,
      blocked: users.filter((u) => u.isBlocked).length,
      admins: users.filter((u) => u.roles.includes('admin')).length,
      partners: users.filter((u) => u.roles.includes('partner')).length,
    }),
    [users],
  )
  const rows = useMemo(() => {
    switch (filter) {
      case 'subscribers':
        return users.filter((u) => u.subscriptionType)
      case 'trial':
        return users.filter((u) => u.subscriptionType === 'trial')
      case 'blocked':
        return users.filter((u) => u.isBlocked)
      case 'admins':
        return users.filter((u) => u.roles.includes('admin'))
      case 'partners':
        return users.filter((u) => u.roles.includes('partner'))
      default:
        return users
    }
  }, [users, filter])

  const roleAction = useAdminAction(setUserRole)
  const blockAction = useAdminAction(setUserBlocked)
  const deleteAction = useAdminAction(deleteUser)
  const cancelAction = useAdminAction(cancelSubscription)
  const premiumAction = useAdminAction(grantPremium)
  const subAction = useAdminAction(grantSubscription)
  const sync = useAdminAction(runStripeSync, { refresh: true })

  async function handleStripeSync(dryRun: boolean) {
    setSyncing(true)
    const result = await sync.run({ dryRun })
    setSyncing(false)
    if (result.ok) {
      const d = result.data
      toast.success(
        dryRun ? t('admin.users.dryRunDone') : t('admin.users.stripeSyncDone'),
        `${d.converted} ${t('admin.users.subscriptionsFixedSuffix')} · ${d.invoicesRecorded} ${t('admin.users.paymentsRecordedSuffix')} (€${d.revenueRecoveredEur.toFixed(2)}) · ${d.errors} ${t('admin.common.error')}`,
      )
    }
  }

  const DIALOG: Record<DialogAction, { title: string; description: string; success: string; destructive?: boolean }> = {
    promote: { title: t('admin.users.promoteTitle'), description: t('admin.users.promoteDescription'), success: t('admin.users.promoted') },
    demote: { title: t('admin.users.demoteTitle'), description: t('admin.users.demoteDescription'), success: t('admin.users.demoted') },
    grantPartner: {
      title: t('adminv2.commerce.users.grantPartnerTitle'),
      description: t('adminv2.commerce.users.grantPartnerDescription'),
      success: t('adminv2.commerce.users.partnerGranted'),
    },
    revokePartner: {
      title: t('adminv2.commerce.users.revokePartnerTitle'),
      description: t('adminv2.commerce.users.revokePartnerDescription'),
      success: t('adminv2.commerce.users.partnerRevoked'),
    },
    block: { title: t('admin.users.blockTitle'), description: t('admin.users.blockDescription'), success: t('admin.users.blocked'), destructive: true },
    unblock: { title: t('admin.users.unblockTitle'), description: t('admin.users.unblockDescription'), success: t('admin.users.unblocked') },
    delete: { title: t('admin.users.deleteTitle'), description: t('admin.users.deleteDescription'), success: t('admin.users.deleted'), destructive: true },
    cancelSub: {
      title: t('admin.users.cancelSubTitle'),
      description: t('admin.users.cancelSubDescription'),
      success: t('admin.users.subscriptionCanceled'),
      destructive: true,
    },
    grantPremium: { title: t('admin.users.grantPremiumTitle'), description: t('admin.users.grantPremiumDescription'), success: t('admin.users.premiumGranted') },
    grantSubscription: {
      title: t('admin.users.grantSubscription'),
      description: t('admin.users.grantSubscriptionDescription'),
      success: tier === 'yearly' ? t('admin.users.yearlySubscriptionGranted') : t('admin.users.monthlySubscriptionGranted'),
    },
  }

  async function confirmAction() {
    if (!target) return
    const userId = target.user.id
    setProcessing(true)
    let result: { ok: boolean }
    switch (target.action) {
      case 'promote':
      case 'demote':
        result = await roleAction.run({ userId, role: 'admin', enabled: target.action === 'promote' })
        break
      case 'grantPartner':
      case 'revokePartner':
        result = await roleAction.run({ userId, role: 'partner', enabled: target.action === 'grantPartner' })
        break
      case 'block':
      case 'unblock':
        result = await blockAction.run({ userId, blocked: target.action === 'block' })
        break
      case 'delete':
        result = await deleteAction.run({ userId })
        break
      case 'cancelSub':
        result = await cancelAction.run({ userId })
        break
      case 'grantPremium':
        result = await premiumAction.run({ userId })
        break
      case 'grantSubscription':
        result = await subAction.run({ userId, tier })
        break
    }
    setProcessing(false)
    if (result.ok) toast.success(t('admin.success'), DIALOG[target.action].success)
    setTarget(null)
  }

  const open = (user: UserRow, action: DialogAction) => {
    if (action === 'grantSubscription') setTier('monthly')
    setTarget({ user, action })
  }

  const subscriptionBadge = (u: UserRow) =>
    u.subscriptionType === 'trial' ? (
      <Badge tone="warning">
        <Clock aria-hidden />
        {t('admin.users.trial')}
      </Badge>
    ) : u.subscriptionType ? (
      <Badge dot tone="success">{u.subscriptionType === 'yearly' ? t('admin.users.yearly') : t('admin.users.monthly')}</Badge>
    ) : (
      <span className="text-ink-muted">{t('admin.users.noSubscription')}</span>
    )

  const dialog = target ? DIALOG[target.action] : null

  return (
    <>
      <PageHeader
        title={t('admin.users.title')}
        description={t('admin.users.pageDescription')}
        actions={
          <>
            <Button variant="secondary" size="sm" disabled={syncing} onClick={() => handleStripeSync(true)} title={t('admin.users.dryRunHint')}>
              {t('admin.users.dryRun')}
            </Button>
            <Button variant="primary" size="sm" loading={syncing} onClick={() => handleStripeSync(false)} title={t('admin.users.stripeSyncHint')}>
              {syncing ? null : <RefreshCw aria-hidden />}
              {t('admin.users.stripeSync')}
            </Button>
          </>
        }
      />
      <div className="flex flex-col gap-6">
        <StatGrid className="grid-cols-2 lg:grid-cols-4">
          <StatCard label={t('admin.users.statTotal')} value={num(stats.total)} icon={<Users />} tone="accent" hint={t('admin.users.statTotalHint')} />
          <StatCard
            label={t('admin.users.statActiveSubscriptions')}
            value={num(stats.subscribers)}
            icon={<Crown />}
            tone="success"
            hint={t('admin.users.statActiveSubscriptionsHint')}
          />
          <StatCard
            label={t('admin.users.statRevenue')}
            value={formatMoney(stats.revenueCents, 'eur', locale)}
            icon={<Wallet />}
            tone="info"
            hint={t('admin.users.statRevenueHint')}
          />
          <StatCard label={t('admin.users.blockedStatus')} value={num(stats.blocked)} icon={<UserX />} tone="danger" hint={t('admin.users.statBlockedHint')} />
        </StatGrid>

        <Panel>
          <PanelHeader
            title={t('admin.users.title')}
            description={`${rows.length} / ${users.length} ${t('admin.users.accountsSuffix')}`}
          />
          <div className="px-3 pt-3 sm:px-4">
              <FilterTabs<Filter>
                label={t('adminv2.commerce.users.filter')}
                value={filter}
                onChange={setFilter}
                options={[
                  { value: 'all', label: t('adminv2.commerce.users.filterAll'), count: counts.all },
                  { value: 'subscribers', label: t('admin.users.statActiveSubscriptions'), count: counts.subscribers },
                  { value: 'trial', label: t('admin.users.trial'), count: counts.trial },
                  { value: 'blocked', label: t('admin.users.blockedStatus'), count: counts.blocked },
                  { value: 'admins', label: t('adminv2.commerce.users.filterAdmins'), count: counts.admins },
                  { value: 'partners', label: t('adminv2.commerce.users.filterPartners'), count: counts.partners },
                ]}
              />
          </div>
          <DataTable
            caption={t('admin.users.title')}
            rows={rows}
            rowKey={(u) => u.id}
            search={userSearchText}
            searchPlaceholder={t('admin.users.search')}
            initialSort={{ id: 'created', dir: 'desc' }}
            rowClassName={(u) => (u.isBlocked ? 'opacity-60' : undefined)}
            empty={
              <span className="flex flex-col items-center gap-1">
                <span className="font-medium text-ink">{t('admin.users.noResults')}</span>
                <span>{t('admin.users.noResultsDescription')}</span>
              </span>
            }
            columns={[
              {
                id: 'email',
                header: t('admin.users.email'),
                sort: (u) => u.email,
                cell: (u) => (
                  <span className="flex min-w-0 items-center gap-3">
                    <Avatar label={u.displayName || u.email} size="sm" />
                    <button
                      type="button"
                      className="max-w-[16rem] cursor-pointer truncate rounded-md text-left font-semibold text-ink decoration-accent/40 underline-offset-4 hover:text-accent hover:underline focus-visible:outline-2"
                      onClick={() => setDetails(u)}
                    >
                      {u.email || '-'}
                    </button>
                  </span>
                ),
              },
              { id: 'name', header: t('admin.users.name'), sort: (u) => u.displayName, cell: (u) => <span className="whitespace-nowrap">{u.displayName || '-'}</span> },
              { id: 'subscription', header: t('admin.users.subscription'), sort: (u) => u.subscriptionType, cell: subscriptionBadge },
              {
                id: 'spent',
                header: t('admin.users.totalSpent'),
                align: 'right',
                sort: (u) => u.totalSpentCents,
                cell: (u) => <span className="font-medium whitespace-nowrap tabular-nums">{formatMoney(u.totalSpentCents, 'eur', locale)}</span>,
              },
              { id: 'readings', header: t('admin.users.readingsCount'), align: 'right', sort: (u) => u.readingsCount, cell: (u) => <span className="tabular-nums">{u.readingsCount}</span> },
              {
                id: 'status',
                header: t('admin.users.status'),
                sort: (u) => (u.isBlocked ? 2 : u.ageVerified ? 0 : 1),
                cell: (u) =>
                  u.isBlocked ? (
                    <Badge dot tone="danger">{t('admin.users.blockedStatus')}</Badge>
                  ) : u.ageVerified ? (
                    <CheckCircle className={`size-4 ${TONE_TEXT.success}`} aria-label={t('admin.users.ageVerified')} role="img" />
                  ) : (
                    <XCircle className="size-4 text-ink-muted" aria-label={t('adminv2.commerce.users.ageNotVerified')} role="img" />
                  ),
              },
              {
                id: 'roles',
                header: t('admin.users.roles'),
                sort: (u) => u.roles.join(','),
                cell: (u) => (
                  <span className="flex gap-1">
                    {u.roles.map((r) => (
                      <Badge key={r} tone={r === 'admin' ? 'accent' : r === 'partner' ? 'info' : 'neutral'}>
                        {r}
                      </Badge>
                    ))}
                  </span>
                ),
              },
              {
                id: 'created',
                header: t('admin.users.createdAt'),
                sort: (u) => new Date(u.createdAt),
                cell: (u) => <span className="whitespace-nowrap text-ink-muted tabular-nums">{formatDate(u.createdAt, locale)}</span>,
              },
              {
                id: 'actions',
                header: <span className="sr-only">{t('admin.common.actions')}</span>,
                headerLabel: t('admin.common.actions'),
                align: 'right',
                cell: (u) => {
                  const self = u.id === currentUserId
                  return (
                    <RowMenu
                      label={`${t('admin.common.actions')}: ${u.email}`}
                      items={[
                        { label: t('adminv2.commerce.users.details'), icon: <Eye aria-hidden />, onSelect: () => setDetails(u) },
                        { type: 'separator' },
                        u.roles.includes('admin')
                          ? { label: t('admin.users.removeAdmin'), icon: <ShieldOff aria-hidden />, onSelect: () => open(u, 'demote'), disabled: self }
                          : { label: t('admin.users.makeAdmin'), icon: <Shield aria-hidden />, onSelect: () => open(u, 'promote') },
                        u.roles.includes('partner')
                          ? { label: t('adminv2.commerce.users.revokePartner'), icon: <Handshake aria-hidden />, onSelect: () => open(u, 'revokePartner') }
                          : { label: t('adminv2.commerce.users.grantPartner'), icon: <Handshake aria-hidden />, onSelect: () => open(u, 'grantPartner') },
                        { type: 'separator' },
                        u.subscriptionType ? { label: t('admin.users.cancelSubscription'), icon: <CreditCard aria-hidden />, onSelect: () => open(u, 'cancelSub') } : null,
                        { label: t('admin.users.grantPremium'), icon: <Gift aria-hidden />, onSelect: () => open(u, 'grantPremium') },
                        { label: t('admin.users.grantSubscription'), icon: <Crown aria-hidden />, onSelect: () => open(u, 'grantSubscription') },
                        u.isBlocked
                          ? { label: t('admin.users.unblockUser'), icon: <Unlock aria-hidden />, onSelect: () => open(u, 'unblock') }
                          : { label: t('admin.users.blockUser'), icon: <Ban aria-hidden />, onSelect: () => open(u, 'block'), disabled: self },
                        { type: 'separator' },
                        { label: t('admin.users.deleteUser'), icon: <Trash2 aria-hidden />, onSelect: () => open(u, 'delete'), destructive: true, disabled: self },
                      ]}
                    />
                  )
                },
              },
            ]}
          />
        </Panel>
      </div>

      <Modal
        role="alertdialog"
        size="sm"
        open={Boolean(target)}
        onOpenChange={(o) => {
          if (!o && !processing) setTarget(null)
        }}
        title={dialog?.title ?? ''}
        description={dialog?.description}
        footer={
          <>
            <Button variant="secondary" disabled={processing} onClick={() => setTarget(null)}>
              {t('admin.cancel')}
            </Button>
            <Button variant={dialog?.destructive ? 'danger' : 'primary'} loading={processing} onClick={confirmAction} autoFocus>
              {processing ? t('common.loading') : t('admin.confirm')}
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          {target ? <EntityRow title={target.user.email} subtitle={target.user.displayName || undefined} /> : null}
          {target?.action === 'grantSubscription' ? (
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 text-[0.68rem] font-bold tracking-[0.14em] text-ink-muted uppercase">{t('admin.users.duration')}</legend>
              <div className="flex flex-col gap-2 sm:flex-row" role="radiogroup" aria-label={t('admin.users.duration')}>
                {(['monthly', 'yearly'] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    role="radio"
                    aria-checked={tier === v}
                    onClick={() => setTier(v)}
                    className={`flex min-h-12 flex-1 cursor-pointer items-center gap-3 rounded-2xl px-4 text-left text-sm font-semibold transition focus-visible:outline-2 ${
                      tier === v ? 'bg-accent-soft text-accent ring-2 ring-accent' : 'bg-surface-raised text-ink ring-1 ring-line hover:ring-ink/25'
                    }`}
                  >
                    <span
                      aria-hidden
                      className={`grid size-4 shrink-0 place-items-center rounded-full ring-2 ${tier === v ? 'ring-accent' : 'ring-ink/25'}`}
                    >
                      {tier === v ? <span className="size-2 rounded-full bg-accent" /> : null}
                    </span>
                    <Crown className="size-4" aria-hidden />
                    {v === 'monthly' ? t('admin.users.monthlyPlan') : t('admin.users.yearlyPlan')}
                  </button>
                ))}
              </div>
            </fieldset>
          ) : null}
        </div>
      </Modal>

      {details ? <UserDetailsDialog user={details} onClose={() => setDetails(null)} /> : null}
    </>
  )
}
