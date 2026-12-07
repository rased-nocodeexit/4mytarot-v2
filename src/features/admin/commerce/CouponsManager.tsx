'use client'

import { CalendarRange, CheckCircle, Copy, History, Pencil, Percent, Plus, Repeat, Ticket, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useI18n } from '@/i18n/client'
import { Button, Field, Input, Select, Spinner, Switch } from '../ui/controls'
import { DataTable } from '../ui/DataTable'
import { Modal } from '../ui/dialog'
import { IconTile, StatGrid } from '../ui/recipes'
import { Badge, EmptyState, PageHeader, Panel, PanelHeader, StatCard, formatDate, formatDateTime } from '../ui/server'
import { toast } from '../ui/toast'
import { useAdminAction, useErrorMessage } from '../ui/useAdminAction'
import type { CouponRow, PartnerOption } from './coupons-data'
import { deleteCoupon, getCouponRedemptions, saveCoupon, setCouponActive, type RedemptionRow } from './coupons-actions'
import { couponStats, couponStatus, formatDiscount, toZurichDay, type CouponStatus } from './coupons-logic'
import { RowMenu } from './RowMenu'
import { CodeChip, LIST, Meter, Well } from './ui'
import { useFieldError } from './useFieldError'

const STATUS_TONE: Record<CouponStatus, 'success' | 'danger' | 'neutral'> = {
  active: 'success',
  expired: 'danger',
  exhausted: 'neutral',
  inactive: 'neutral',
}

const EMPTY_FORM = { code: '', discountPercent: '', discountAmount: '', validFrom: '', validUntil: '', maxUses: '', maxUsesPerUser: '', isActive: true, partnerId: '' }
type FormState = typeof EMPTY_FORM

/** Port of v1 AdminCoupons: KPI row, coupon table, create/edit dialog, delete confirmation. */
export function CouponsManager({ coupons, partners, now }: { coupons: CouponRow[]; partners: PartnerOption[]; now: string }) {
  const { t, locale } = useI18n()
  const fieldError = useFieldError()
  const errorMessage = useErrorMessage()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<CouponRow | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [deleteTarget, setDeleteTarget] = useState<CouponRow | null>(null)
  const [ledger, setLedger] = useState<{ coupon: CouponRow; rows: RedemptionRow[] | null } | null>(null)
  const nowDate = useMemo(() => new Date(now), [now])
  const stats = useMemo(() => couponStats(coupons), [coupons])

  const save = useAdminAction(saveCoupon, {
    success: () => (editing ? t('admin.coupons.updated') : t('admin.coupons.created')),
    onSuccess: () => {
      setDialogOpen(false)
      setEditing(null)
      setForm(EMPTY_FORM)
    },
  })
  const toggle = useAdminAction(setCouponActive)
  const remove = useAdminAction(deleteCoupon, { success: t('admin.coupons.deleted'), onSuccess: () => setDeleteTarget(null) })

  const openCreate = () => {
    setEditing(null)
    setForm(EMPTY_FORM)
    setDialogOpen(true)
  }
  const openEdit = (c: CouponRow) => {
    setEditing(c)
    setForm({
      code: c.code,
      discountPercent: c.discountPercent?.toString() ?? '',
      discountAmount: c.discountAmountCents !== null ? (c.discountAmountCents / 100).toFixed(2) : '',
      validFrom: toZurichDay(c.validFrom),
      validUntil: toZurichDay(c.validUntil),
      maxUses: c.maxUses?.toString() ?? '',
      maxUsesPerUser: c.maxUsesPerUser?.toString() ?? '',
      isActive: c.isActive,
      partnerId: c.partnerId ?? '',
    })
    setDialogOpen(true)
  }
  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }))

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    await save.run({ ...form, id: editing?.id })
  }

  async function openLedger(c: CouponRow) {
    setLedger({ coupon: c, rows: null })
    const res = await getCouponRedemptions({ id: c.id })
    if (res.ok) setLedger({ coupon: c, rows: res.data })
    else {
      toast.error(t('admin.error'), errorMessage(res.error))
      setLedger(null)
    }
  }

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code)
      toast.success(t('admin.coupons.copied'), code)
    } catch {
      toast.error(t('admin.error'), code)
    }
  }

  const createButton = (variant: 'primary' | 'outline' = 'primary') => (
    <Button variant={variant} size={variant === 'primary' ? 'md' : 'sm'} onClick={openCreate}>
      <Plus aria-hidden />
      {t('admin.coupons.create')}
    </Button>
  )

  const statusLabel = (s: CouponStatus) => t(`admin.coupons.${s}`)

  return (
    <>
      <PageHeader title={t('admin.coupons.title')} description={t('admin.coupons.description')} actions={createButton()} />
      <div className="flex flex-col gap-6">
        <StatGrid className="grid-cols-2 sm:grid-cols-3">
          <StatCard label={t('admin.coupons.statTotal')} value={stats.total.toLocaleString('de-CH')} icon={<Ticket />} tone="accent" hint={t('admin.coupons.statTotalHint')} />
          <StatCard label={t('admin.common.active')} value={stats.active.toLocaleString('de-CH')} icon={<CheckCircle />} tone="success" hint={t('admin.coupons.statActiveHint')} />
          <StatCard
            label={t('admin.coupons.statRedemptions')}
            value={stats.redemptions.toLocaleString('de-CH')}
            icon={<Repeat />}
            tone="info"
            hint={t('admin.coupons.statRedemptionsHint')}
          />
        </StatGrid>

        <Panel>
          <PanelHeader title={t('admin.coupons.title')} description={`${coupons.length} ${t('admin.coupons.codesSuffix')}`} />
          {coupons.length === 0 ? (
            <EmptyState icon={<Ticket />} title={t('admin.coupons.noCoupons')} description={t('admin.coupons.noCouponsDescription')} action={createButton('outline')} />
          ) : (
            <DataTable
              caption={t('admin.coupons.title')}
              rows={coupons}
              rowKey={(c) => c.id}
              search={(c) => `${c.code} ${c.partnerName ?? ''}`}
              initialSort={{ id: 'created', dir: 'desc' }}
              columns={[
                {
                  id: 'code',
                  header: t('admin.coupons.code'),
                  sort: (c) => c.code,
                  cell: (c) => (
                    <span className="flex items-center gap-1">
                      <CodeChip>{c.code}</CodeChip>
                      <Button size="icon" variant="ghost" className="sm:size-7" aria-label={`${t('admin.common.copy')}: ${c.code}`} onClick={() => copyCode(c.code)}>
                        <Copy aria-hidden />
                      </Button>
                    </span>
                  ),
                },
                {
                  id: 'discount',
                  header: t('admin.coupons.discount'),
                  sort: (c) => c.discountPercent ?? (c.discountAmountCents ?? 0) / 100,
                  cell: (c) => <span className="font-serif text-[1.05rem] whitespace-nowrap text-ink tabular-nums">{formatDiscount(c)}</span>,
                },
                {
                  id: 'validity',
                  header: t('admin.coupons.validity'),
                  sort: (c) => (c.validUntil ? new Date(c.validUntil) : null),
                  cell: (c) => (
                    <span className="whitespace-nowrap text-ink-muted tabular-nums">
                      {c.validFrom ? formatDate(c.validFrom, locale) : '-'} - {c.validUntil ? formatDate(c.validUntil, locale) : '-'}
                    </span>
                  ),
                },
                {
                  id: 'usage',
                  header: t('admin.coupons.usage'),
                  align: 'right',
                  sort: (c) => c.currentUses,
                  cell: (c) => (
                    <button
                      type="button"
                      className="inline-flex cursor-pointer flex-col items-end rounded-lg px-1.5 py-1 font-semibold whitespace-nowrap tabular-nums transition hover:bg-accent-soft hover:text-accent focus-visible:outline-2"
                      onClick={() => openLedger(c)}
                      aria-label={`${t('adminv2.commerce.coupons.redemptions')}: ${c.code}`}
                    >
                      <span>
                        {c.currentUses}
                        {c.maxUses ? <span className="font-normal text-ink-muted">{` / ${c.maxUses}`}</span> : ''}
                      </span>
                      {c.maxUses ? <Meter value={c.currentUses} max={c.maxUses} /> : null}
                    </button>
                  ),
                },
                {
                  id: 'partner',
                  header: t('adminv2.commerce.coupons.partner'),
                  sort: (c) => c.partnerName,
                  cell: (c) => (c.partnerName ? <Badge tone="info">{c.partnerName}</Badge> : <span className="text-ink-muted">-</span>),
                },
                {
                  id: 'status',
                  header: t('admin.coupons.status'),
                  sort: (c) => couponStatus(c, nowDate),
                  cell: (c) => {
                    const s = couponStatus(c, nowDate)
                    return (
                      <Badge dot tone={STATUS_TONE[s]}>
                        {statusLabel(s)}
                      </Badge>
                    )
                  },
                },
                {
                  id: 'active',
                  header: t('admin.coupons.isActive'),
                  sort: (c) => c.isActive,
                  cell: (c) => (
                    <Switch
                      size="sm"
                      checked={c.isActive}
                      disabled={toggle.pending}
                      onCheckedChange={(v) => toggle.run({ id: c.id, isActive: v })}
                      id={`coupon-active-${c.id}`}
                    />
                  ),
                },
                { id: 'created', header: t('admin.common.createdAt'), sort: (c) => new Date(c.createdAt), cell: (c) => <span className="whitespace-nowrap text-ink-muted tabular-nums">{formatDate(c.createdAt, locale)}</span> },
                {
                  id: 'actions',
                  header: <span className="sr-only">{t('admin.common.actions')}</span>,
                  headerLabel: t('admin.common.actions'),
                  align: 'right',
                  cell: (c) => (
                    <RowMenu
                      label={`${t('admin.common.actions')}: ${c.code}`}
                      items={[
                        { label: t('admin.edit'), icon: <Pencil aria-hidden />, onSelect: () => openEdit(c) },
                        { label: t('adminv2.commerce.coupons.redemptions'), icon: <History aria-hidden />, onSelect: () => openLedger(c) },
                        { type: 'separator' },
                        { label: t('admin.delete'), icon: <Trash2 aria-hidden />, destructive: true, onSelect: () => setDeleteTarget(c) },
                      ]}
                    />
                  ),
                },
              ]}
            />
          )}
        </Panel>
      </div>

      <Modal
        open={dialogOpen}
        onOpenChange={(o) => {
          setDialogOpen(o)
          if (!o) setEditing(null)
        }}
        title={editing ? t('admin.coupons.editTitle') : t('admin.coupons.createTitle')}
        description={editing ? t('admin.coupons.editDescription') : t('admin.coupons.createDescription')}
      >
        <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
          <Field label={t('admin.coupons.code')} required error={fieldError(save.fieldErrors?.code)}>
            <Input
              value={form.code}
              onChange={(e) => set('code', e.target.value.toUpperCase())}
              placeholder="SUMMER2024"
              className="font-mono tracking-wider"
              autoComplete="off"
            />
          </Field>
          <fieldset className="flex flex-col gap-3 rounded-2xl bg-surface-sunken/55 p-4 ring-1 ring-line">
            <legend className="sr-only">{t('admin.coupons.discount')}</legend>
            <p aria-hidden className="flex items-center gap-2.5 text-[0.8125rem] font-bold text-ink">
              <IconTile className="size-7 rounded-lg [&_svg]:size-3.5">
                <Percent />
              </IconTile>
              {t('admin.coupons.discount')}
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label={t('admin.coupons.discountPercent')} error={fieldError(save.fieldErrors?.discountPercent)}>
                <Input type="number" min={1} max={100} inputMode="numeric" value={form.discountPercent} onChange={(e) => set('discountPercent', e.target.value)} placeholder="20" className="tabular-nums" />
              </Field>
              <Field label={t('admin.coupons.discountAmount')} error={fieldError(save.fieldErrors?.discountAmount)}>
                <Input type="number" step="0.01" min={0} inputMode="decimal" value={form.discountAmount} onChange={(e) => set('discountAmount', e.target.value)} placeholder="5.00" className="tabular-nums" />
              </Field>
            </div>
            <p className="text-xs text-ink-muted">{t('adminv2.commerce.coupons.discountHint')}</p>
          </fieldset>
          <fieldset className="flex flex-col gap-3 rounded-2xl bg-surface-sunken/55 p-4 ring-1 ring-line">
            <legend className="sr-only">{t('admin.coupons.validity')}</legend>
            <p aria-hidden className="flex items-center gap-2.5 text-[0.8125rem] font-bold text-ink">
              <IconTile className="size-7 rounded-lg [&_svg]:size-3.5">
                <CalendarRange />
              </IconTile>
              {t('admin.coupons.validity')}
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label={t('admin.coupons.validFrom')} error={fieldError(save.fieldErrors?.validFrom)}>
                <Input type="date" value={form.validFrom} onChange={(e) => set('validFrom', e.target.value)} />
              </Field>
              <Field label={t('admin.coupons.validUntil')} error={fieldError(save.fieldErrors?.validUntil)}>
                <Input type="date" value={form.validUntil} onChange={(e) => set('validUntil', e.target.value)} />
              </Field>
            </div>
          </fieldset>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={t('admin.coupons.maxUses')} error={fieldError(save.fieldErrors?.maxUses)}>
            <Input type="number" min={1} inputMode="numeric" value={form.maxUses} onChange={(e) => set('maxUses', e.target.value)} placeholder={t('admin.coupons.unlimited')} className="tabular-nums" />
          </Field>
          <Field label={t('adminv2.commerce.coupons.maxUsesPerUser')} hint={t('adminv2.commerce.coupons.maxUsesPerUserHint')} error={fieldError(save.fieldErrors?.maxUsesPerUser)}>
            <Input type="number" min={1} inputMode="numeric" value={form.maxUsesPerUser} onChange={(e) => set('maxUsesPerUser', e.target.value)} placeholder={t('admin.coupons.unlimited')} className="tabular-nums" />
          </Field>
          <Field label={t('adminv2.commerce.coupons.partner')} hint={t('adminv2.commerce.coupons.partnerHint')} error={fieldError(save.fieldErrors?.partnerId)}>
            <Select value={form.partnerId} onChange={(e) => set('partnerId', e.target.value)}>
              <option value="">{t('adminv2.commerce.coupons.noPartner')}</option>
              {partners.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </Select>
          </Field>
          </div>
          <Well className="flex items-center justify-between py-3">
            <Switch checked={form.isActive} onCheckedChange={(v) => set('isActive', v)} label={t('admin.coupons.isActive')} />
          </Well>
          <div className="-mx-5 -mb-5 flex flex-wrap justify-end gap-2 border-t border-line bg-surface-sunken/40 px-5 py-3.5 sm:-mx-7 sm:px-7">
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>
              {t('admin.cancel')}
            </Button>
            <Button type="submit" variant="primary" loading={save.pending}>
              {editing ? t('admin.save') : t('admin.create')}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        role="alertdialog"
        size="sm"
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={t('admin.coupons.deleteTitle')}
        description={t('admin.coupons.deleteDescription')}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              {t('admin.cancel')}
            </Button>
            <Button
              variant="danger"
              loading={remove.pending}
              onClick={async () => {
                if (!deleteTarget) return
                await remove.run({ id: deleteTarget.id })
              }}
            >
              {t('admin.delete')}
            </Button>
          </>
        }
      >
        <Well className="flex items-center justify-between gap-3 py-3">
          <CodeChip className="text-sm">{deleteTarget?.code}</CodeChip>
          {deleteTarget ? <span className="text-[0.8125rem] font-semibold text-ink-muted tabular-nums">{formatDiscount(deleteTarget)}</span> : null}
        </Well>
      </Modal>

      <Modal
        size="lg"
        open={Boolean(ledger)}
        onOpenChange={(o) => !o && setLedger(null)}
        title={`${t('adminv2.commerce.coupons.redemptions')}: ${ledger?.coupon.code ?? ''}`}
        description={t('adminv2.commerce.coupons.redemptionsDescription', { uses: ledger?.coupon.currentUses ?? 0, rows: ledger?.coupon.ledgerCount ?? 0 })}
      >
        {!ledger?.rows ? (
          <Spinner label={t('admin.common.loading')} />
        ) : ledger.rows.length === 0 ? (
          <p className={LIST.empty}>{t('adminv2.commerce.coupons.noRedemptions')}</p>
        ) : (
          <ul className={LIST.ul}>
            {ledger.rows.map((r) => (
              <li key={r.id} className={LIST.li}>
                <span className="w-36 shrink-0 text-ink-muted tabular-nums">{formatDateTime(r.createdAt, locale)}</span>
                <span className="min-w-0 font-semibold break-all">{r.userEmail ?? '–'}</span>
                {r.checkoutSessionId ? (
                  <code className="ml-auto max-w-full truncate rounded-md bg-surface-sunken px-1.5 py-0.5 font-mono text-[0.7rem] text-ink-muted">
                    {r.checkoutSessionId}
                  </code>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </Modal>
    </>
  )
}
