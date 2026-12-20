'use client'

import { Handshake, Loader2, Save, Wallet } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, type ReactNode } from 'react'
import { toast } from '@/ui/dialog'
import { Button } from '@/ui/primitives'
import { IconTile, Notice, inputClass as input, labelClass } from '@/features/member/ui'

export type AccountField = 'firstName' | 'lastName' | 'company' | 'address' | 'country' | 'iban' | 'paypalEmail' | 'socialMediaLink'
export type AccountValues = Record<AccountField, string>

export interface AccountLabels {
  personalTitle: string
  personalDescription: string
  payoutTitle: string
  payoutDescription: string
  payoutHint: string
  save: string
  saved: string
  saveError: string
  currentPassword: string
  payoutPasswordHint: string
  wrongPassword: string
  fields: Record<AccountField, string>
}

function Field({ id, label, full, children }: { id: string; label: string; full?: boolean; children: ReactNode }) {
  return (
    <div className={full ? 'space-y-2 sm:col-span-2' : 'space-y-2'}>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      {children}
    </div>
  )
}

/** v1 PartnerAccount form: personal data + payout details, saved through PATCH /api/partners/portal. */
export function PartnerAccountForm({ initial, labels, children }: { initial: AccountValues; labels: AccountLabels; children?: ReactNode }) {
  const router = useRouter()
  const [form, setForm] = useState(initial)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null)
  // The server asks for the password when the payout target changes.
  const [saved, setSaved] = useState(initial)
  const [password, setPassword] = useState('')
  const compact = (v: string) => v.replace(/\s+/g, '').toLowerCase()
  const payoutChanged = compact(form.iban) !== compact(saved.iban) || compact(form.paypalEmail) !== compact(saved.paypalEmail)
  const bind = (key: AccountField) => ({
    id: `pa-${key}`,
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [key]: e.target.value })),
  })

  async function save() {
    setSaving(true)
    setNotice(null)
    try {
      const res = await fetch('/api/partners/portal', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(payoutChanged ? { ...form, currentPassword: password } : form),
      })
      const data = (await res.json().catch(() => ({}))) as { partner?: Partial<AccountValues> & Record<string, unknown>; error?: string }
      if (!res.ok || data.error) {
        const pw = data.error === 'wrong_password' || data.error === 'password_required'
        setNotice({ ok: false, text: pw ? labels.wrongPassword : labels.saveError })
        return
      }
      if (data.partner) {
        const p = data.partner
        const next = { ...form }
        for (const key of Object.keys(form) as AccountField[]) next[key] = typeof p[key] === 'string' ? (p[key] as string) : ''
        setForm(next)
        setSaved(next)
      }
      setPassword('')
      setNotice(null)
      toast(labels.saved)
      router.refresh()
    } catch {
      setNotice({ ok: false, text: labels.saveError })
    } finally {
      setSaving(false)
    }
  }

  const saveButton = (
    <Button onClick={save} disabled={saving}>
      {saving ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> : <Save className="size-4" aria-hidden />}
      {labels.save}
    </Button>
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-end">{saveButton}</div>
      <div aria-live="polite">
        {notice ? (
          <Notice status={notice.ok ? 'success' : 'danger'} role={notice.ok ? 'status' : 'alert'}>
            {notice.text}
          </Notice>
        ) : null}
      </div>
      <section className="rounded-3xl bg-surface-raised p-5 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-7" aria-labelledby="pa-personal">
        <header className="mb-6 flex items-start gap-4">
          <IconTile tone="accent">
            <Handshake />
          </IconTile>
          <div>
            <h2 id="pa-personal" className="text-xl text-ink sm:text-2xl">
              {labels.personalTitle}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-muted">{labels.personalDescription}</p>
          </div>
        </header>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="pa-firstName" label={labels.fields.firstName}>
            <input className={input} autoComplete="given-name" {...bind('firstName')} />
          </Field>
          <Field id="pa-lastName" label={labels.fields.lastName}>
            <input className={input} autoComplete="family-name" {...bind('lastName')} />
          </Field>
          <Field id="pa-company" label={labels.fields.company}>
            <input className={input} autoComplete="organization" {...bind('company')} />
          </Field>
          <Field id="pa-country" label={labels.fields.country}>
            <input className={input} autoComplete="country-name" {...bind('country')} />
          </Field>
          <Field id="pa-address" label={labels.fields.address} full>
            <input className={input} autoComplete="street-address" {...bind('address')} />
          </Field>
          <Field id="pa-socialMediaLink" label={labels.fields.socialMediaLink} full>
            <input className={input} type="url" {...bind('socialMediaLink')} />
          </Field>
        </div>
      </section>
      <section className="rounded-3xl bg-surface-raised p-5 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-7" aria-labelledby="pa-payout">
        <header className="mb-6 flex items-start gap-4">
          <IconTile tone="accent">
            <Wallet />
          </IconTile>
          <div>
            <h2 id="pa-payout" className="text-xl text-ink sm:text-2xl">
              {labels.payoutTitle}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-muted">{labels.payoutDescription}</p>
          </div>
        </header>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="pa-iban" label={labels.fields.iban}>
            <input className={input} spellCheck={false} autoComplete="off" {...bind('iban')} />
          </Field>
          <Field id="pa-paypalEmail" label={labels.fields.paypalEmail}>
            <input className={input} type="email" autoComplete="off" {...bind('paypalEmail')} />
          </Field>
        </div>
        {payoutChanged ? (
          <div className="mt-5 space-y-2">
            <Field id="pa-currentPassword" label={labels.currentPassword}>
              <input
                id="pa-currentPassword"
                className={input}
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-describedby="pa-currentPassword-hint"
              />
            </Field>
            <p id="pa-currentPassword-hint" className="text-sm leading-relaxed text-ink-muted">
              {labels.payoutPasswordHint}
            </p>
          </div>
        ) : null}
        {!form.iban.trim() && !form.paypalEmail.trim() ? (
          <Notice status="warning" className="mt-5">
            {labels.payoutHint}
          </Notice>
        ) : null}
      </section>
      {children}
      <div className="flex justify-end">{saveButton}</div>
    </div>
  )
}
