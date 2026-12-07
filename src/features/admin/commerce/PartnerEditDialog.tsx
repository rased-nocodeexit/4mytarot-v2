'use client'

import { Eye, Lock } from 'lucide-react'
import { useState } from 'react'
import { Button, Field, Input, Textarea } from '../ui/controls'
import { Modal } from '../ui/dialog'
import { IconTile } from '../ui/recipes'
import { Alert } from '../ui/server'
import { useAdminAction } from '../ui/useAdminAction'
import type { PartnerRow } from './partners-data'
import { revealPartnerPayout, updatePartner } from './partners-actions'
import { usePartnerText } from './partners-ui'
import { useFieldError } from './useFieldError'

/**
 * v1 "Partner bearbeiten": contact and payout details + admin notes. IBAN / PayPal are
 * encrypted at rest: they are only loaded (audited) when the admin asks for them, and
 * only sent back when they were loaded, so an untouched field keeps its stored value.
 */
export function PartnerEditDialog({ partner, onClose }: { partner: PartnerRow; onClose: () => void }) {
  const L = usePartnerText()
  const fieldError = useFieldError()
  const [form, setForm] = useState({
    firstName: partner.firstName,
    lastName: partner.lastName,
    company: partner.company ?? '',
    address: partner.address,
    country: partner.country,
    socialMediaLink: partner.socialMediaLink ?? '',
    adminNotes: partner.adminNotes ?? '',
  })
  const [payout, setPayout] = useState<{ iban: string; paypalEmail: string } | null>(null)
  const [unreadable, setUnreadable] = useState(false)
  const set = (key: keyof typeof form, value: string) => setForm((f) => ({ ...f, [key]: value }))

  const reveal = useAdminAction(revealPartnerPayout, {
    refresh: false,
    onSuccess: (d) => {
      setUnreadable(d.unreadable)
      if (!d.unreadable) setPayout({ iban: d.iban ?? '', paypalEmail: d.paypalEmail ?? '' })
    },
  })
  const save = useAdminAction(updatePartner, { success: L('actionDone'), onSuccess: onClose })

  return (
    <Modal open onOpenChange={(o) => !o && onClose()} size="lg" title={L('editTitle')} description={L('editDesc')}>
      <form
        className="flex flex-col gap-4"
        noValidate
        onSubmit={async (e) => {
          e.preventDefault()
          await save.run({
            partnerId: partner.id,
            ...form,
            ...(payout ? { iban: payout.iban, paypalEmail: payout.paypalEmail } : {}),
          })
        }}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={L('fFirstName')} required error={fieldError(save.fieldErrors?.firstName)}>
            <Input value={form.firstName} onChange={(e) => set('firstName', e.target.value)} autoComplete="off" />
          </Field>
          <Field label={L('fLastName')} required error={fieldError(save.fieldErrors?.lastName)}>
            <Input value={form.lastName} onChange={(e) => set('lastName', e.target.value)} autoComplete="off" />
          </Field>
        </div>
        <Field label={L('fCompany')} error={fieldError(save.fieldErrors?.company)}>
          <Input value={form.company} onChange={(e) => set('company', e.target.value)} autoComplete="off" />
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={L('fAddress')} error={fieldError(save.fieldErrors?.address)}>
            <Input value={form.address} onChange={(e) => set('address', e.target.value)} autoComplete="off" />
          </Field>
          <Field label={L('fCountry')} error={fieldError(save.fieldErrors?.country)}>
            <Input value={form.country} onChange={(e) => set('country', e.target.value)} autoComplete="off" />
          </Field>
        </div>

        <fieldset className="flex flex-col gap-3 rounded-2xl bg-surface-sunken/55 p-4 ring-1 ring-line">
          <legend className="sr-only">{L('payoutTitle')}</legend>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p aria-hidden className="flex items-center gap-2.5 text-[0.8125rem] font-bold text-ink">
              <IconTile className="size-7 rounded-lg [&_svg]:size-3.5">
                <Lock />
              </IconTile>
              {L('payoutTitle')}
            </p>
            {!payout ? (
              <Button size="sm" variant="secondary" loading={reveal.pending} onClick={() => reveal.run({ partnerId: partner.id })}>
                <Eye aria-hidden />
                {L('revealPayout')}
              </Button>
            ) : null}
          </div>
          {unreadable ? <Alert tone="warning">{L('payoutUnreadable')}</Alert> : null}
          {payout ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label={L('fIban')} error={fieldError(save.fieldErrors?.iban)}>
                <Input value={payout.iban} onChange={(e) => setPayout({ ...payout, iban: e.target.value })} className="font-mono" autoComplete="off" />
              </Field>
              <Field label={L('fPaypal')} error={fieldError(save.fieldErrors?.paypalEmail)}>
                <Input type="email" value={payout.paypalEmail} onChange={(e) => setPayout({ ...payout, paypalEmail: e.target.value })} autoComplete="off" />
              </Field>
            </div>
          ) : (
            <p className="font-mono text-[0.8125rem] text-ink-muted">
              {partner.payoutMasked ? `${partner.payoutKind === 'paypal' ? L('fPaypal') : L('fIban')}: ${partner.payoutMasked}` : partner.payoutSealed ? L('payoutUnreadable') : L('noPayout')}
            </p>
          )}
        </fieldset>

        <Field label={L('fSocial')} error={fieldError(save.fieldErrors?.socialMediaLink)}>
          <Input value={form.socialMediaLink} onChange={(e) => set('socialMediaLink', e.target.value)} autoComplete="off" />
        </Field>
        <Field label={L('fNotes')} error={fieldError(save.fieldErrors?.adminNotes)}>
          <Textarea value={form.adminNotes} onChange={(e) => set('adminNotes', e.target.value)} rows={3} />
        </Field>
        <div className="-mx-5 -mb-5 flex flex-wrap justify-end gap-2 border-t border-line bg-surface-sunken/40 px-5 py-3.5 sm:-mx-7 sm:px-7">
          <Button variant="secondary" onClick={onClose}>
            {L('cancel')}
          </Button>
          <Button type="submit" variant="primary" loading={save.pending}>
            {L('save')}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

