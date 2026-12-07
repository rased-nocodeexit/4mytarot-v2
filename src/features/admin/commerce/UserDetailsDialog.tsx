'use client'

import { BookOpen, Coins, RefreshCw, Undo2, Wallet } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useI18n } from '@/i18n/client'
import { Button, Spinner } from '../ui/controls'
import { Modal, useConfirm } from '../ui/dialog'
import { StatGrid } from '../ui/recipes'
import { Alert, Badge, DefinitionList, StatCard, formatDate, formatDateTime, formatMoney } from '../ui/server'
import { TONE_TEXT } from '../ui/tones'
import { useAdminAction, useErrorMessage } from '../ui/useAdminAction'
import { getUserDetails, revokeManualGrant, syncUserWithStripe, type UserDetails } from './users-actions'
import type { UserRow } from './users-logic'
import { Avatar, DetailSection, LIST, Well } from './ui'

const STATUS_TONE: Record<string, 'success' | 'warning' | 'danger' | 'neutral'> = {
  active: 'success',
  trialing: 'warning',
  past_due: 'danger',
  completed: 'success',
  refunded: 'danger',
  pending: 'warning',
}

/** v2 detail view of one account: entitlements, subscriptions, payments, readings. */
export function UserDetailsDialog({ user, onClose }: { user: UserRow; onClose: () => void }) {
  const { t, locale } = useI18n()
  const confirm = useConfirm()
  const errorMessage = useErrorMessage()
  const [data, setData] = useState<UserDetails | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    const res = await getUserDetails({ userId: user.id })
    if (res.ok) {
      setData(res.data)
      setError(null)
    } else setError(errorMessage(res.error))
  }, [user.id, errorMessage])

  useEffect(() => {
    // Initial fetch of the detail data when the dialog opens.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load()
  }, [load])

  const revoke = useAdminAction(revokeManualGrant, { success: t('adminv2.commerce.users.grantRevoked'), onSuccess: () => void load() })
  const sync = useAdminAction(syncUserWithStripe, { success: t('admin.users.stripeSyncDone'), onSuccess: () => void load() })

  return (
    <Modal open onOpenChange={(o) => !o && onClose()} size="lg" title={user.email} description={t('adminv2.commerce.users.detailsDescription')}>
      {error ? (
        <Alert tone="danger">{error}</Alert>
      ) : !data ? (
        <Spinner label={t('admin.common.loading')} />
      ) : (
        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center gap-4">
            <Avatar label={user.displayName || user.email} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="font-serif text-xl leading-tight text-ink">{user.displayName || user.email}</p>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {user.roles.map((r) => (
                  <Badge key={r} tone={r === 'admin' ? 'accent' : r === 'partner' ? 'info' : 'neutral'}>
                    {r}
                  </Badge>
                ))}
                {user.isBlocked ? (
                  <Badge dot tone="danger">
                    {t('admin.users.blockedStatus')}
                  </Badge>
                ) : null}
              </div>
            </div>
          </div>

          <StatGrid className="grid-cols-1 sm:grid-cols-3">
            <StatCard label={t('admin.users.readingsCount')} value={String(data.readingsCount)} icon={<BookOpen />} />
            <StatCard label={t('admin.users.totalSpent')} value={formatMoney(data.totalSpentCents, 'eur', locale)} icon={<Wallet />} tone="success" />
            <StatCard label={t('adminv2.commerce.users.unusedCredits')} value={String(data.unusedCredits)} icon={<Coins />} tone="info" />
          </StatGrid>

          <Well>
            <DefinitionList
              className="sm:grid-cols-[minmax(8rem,auto)_1fr_minmax(8rem,auto)_1fr]"
              items={[
                [t('admin.users.name'), user.displayName || '–'],
                [t('admin.users.language'), user.preferredLanguage.toUpperCase()],
                [t('admin.users.roles'), user.roles.join(', ')],
                [t('admin.users.createdAt'), formatDateTime(user.createdAt, locale)],
                [t('adminv2.commerce.users.emailVerified'), user.emailVerified ? t('admin.common.yes') : t('admin.common.no')],
                [t('admin.users.ageVerified'), user.ageVerified ? t('admin.common.yes') : t('admin.common.no')],
                [t('adminv2.commerce.users.lastSession'), formatDateTime(data.lastSignInAt, locale)],
                [
                  t('adminv2.commerce.users.access'),
                  data.entitlements.subscription
                    ? `${t('admin.users.subscription')} (${data.entitlements.subscriptionType ?? '–'}${data.entitlements.manualGrant ? `, ${t('adminv2.commerce.users.manualGrant')}` : ''})`
                    : data.entitlements.premium
                      ? t('adminv2.commerce.users.creditsOnly')
                      : t('admin.users.noSubscription'),
                ],
                [t('adminv2.commerce.users.partner'), data.partner ? `${data.partner.status}${data.partner.discountCode ? ` · ${data.partner.discountCode}` : ''}` : '–'],
              ]}
            />
          </Well>

          <DetailSection
            id="ud-subs"
            title={t('adminv2.commerce.users.subscriptions')}
            count={data.subscriptions.length}
            action={
              <Button size="sm" variant="secondary" loading={sync.pending} onClick={() => sync.run({ userId: user.id })}>
                {sync.pending ? null : <RefreshCw aria-hidden />}
                {t('admin.users.stripeSync')}
              </Button>
            }
          >
            {data.subscriptions.length === 0 ? (
              <p className={LIST.empty}>{t('admin.users.noSubscription')}</p>
            ) : (
              <ul className={LIST.ul}>
                {data.subscriptions.map((s) => (
                  <li key={s.id} className={LIST.li}>
                    <Badge dot tone={STATUS_TONE[s.status] ?? 'neutral'}>
                      {s.status}
                    </Badge>
                    <span className="font-semibold">{s.tier}</span>
                    <span className="text-ink-muted">{s.subscriptionType}</span>
                    {s.manualGrant ? <Badge tone="accent">{t('adminv2.commerce.users.manualGrant')}</Badge> : null}
                    <span className="text-ink-muted tabular-nums">
                      {formatDate(s.createdAt, locale)} → {formatDate(s.currentPeriodEnd, locale)}
                      {s.cancelAtPeriodEnd ? ` · ${t('adminv2.commerce.users.endsAtPeriodEnd')}` : ''}
                    </span>
                    <code className="max-w-full truncate rounded-md bg-surface-sunken px-1.5 py-0.5 font-mono text-[0.7rem] text-ink-muted">{s.stripeSubscriptionId}</code>
                    {s.manualGrant && (s.status === 'active' || s.status === 'trialing') ? (
                      <Button
                        size="xs"
                        variant="ghost"
                        className={`ml-auto ${TONE_TEXT.danger}`}
                        loading={revoke.pending}
                        onClick={async () => {
                          if (await confirm({ description: t('adminv2.commerce.users.revokeGrantConfirm'), destructive: true })) {
                            await revoke.run({ userId: user.id, subscriptionId: s.id })
                          }
                        }}
                      >
                        <Undo2 aria-hidden />
                        {t('adminv2.commerce.users.revokeGrant')}
                      </Button>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </DetailSection>

          <DetailSection id="ud-pay" title={t('adminv2.commerce.users.payments')} count={data.payments.length}>
            {data.payments.length === 0 ? (
              <p className={LIST.empty}>{t('admin.common.noData')}</p>
            ) : (
              <ul className={LIST.ul}>
                {data.payments.map((p) => (
                  <li key={p.id} className={LIST.li}>
                    <span className="text-ink-muted tabular-nums">{formatDateTime(p.createdAt, locale)}</span>
                    <span className="font-semibold">{p.tier}</span>
                    <Badge dot tone={STATUS_TONE[p.status] ?? 'neutral'}>{p.status}</Badge>
                    {p.manual ? <Badge tone="accent">{t('adminv2.commerce.users.manualGrant')}</Badge> : null}
                    {p.usedAt ? (
                      <span className="text-ink-muted">{t('adminv2.commerce.users.usedAt', { date: formatDate(p.usedAt, locale) })}</span>
                    ) : null}
                    <span className="ml-auto font-serif text-base text-ink tabular-nums">{formatMoney(p.amount, p.currency, locale)}</span>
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
