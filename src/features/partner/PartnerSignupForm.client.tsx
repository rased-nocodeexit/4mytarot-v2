'use client'

/**
 * Partner application form (v1 Partner.tsx). Posts to /api/partners/register and shows
 * v1's messages for duplicate applications and e-mails that already have an account.
 */
import { AlertCircle, ArrowRight, CheckCircle2, Loader2, Wallet } from 'lucide-react'
import Link from 'next/link'
import { useState, type ChangeEvent, type FormEvent } from 'react'
import { fieldClass, labelClass, TONE_SOFT } from '@/features/marketing/ui'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { Button } from '@/ui/primitives'
import { EMPTY_PARTNER_FORM, preparePartnerRequest, type PartnerForm, type PartnerStrings } from './signup'

type TextField = Exclude<keyof PartnerForm, 'termsAccepted' | 'taxConfirmed'>
type Message = { title: string; body?: string }

const checkboxRow =
  'flex min-h-14 items-start gap-3 rounded-2xl bg-surface-sunken/70 p-4 text-sm leading-relaxed text-ink ring-1 ring-line transition hover:ring-accent/30 has-[:checked]:bg-accent-soft has-[:checked]:ring-accent/30 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent/50'
const checkboxClass = 'mt-0.5 size-5 shrink-0 cursor-pointer rounded accent-[var(--accent)]'

export function PartnerSignupForm({ locale, strings: L, termsHref }: { locale: Locale; strings: PartnerStrings; termsHref: string }) {
  const [form, setForm] = useState<PartnerForm>(EMPTY_PARTNER_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const [message, setMessage] = useState<Message | null>(null)

  const set = (key: TextField) => (e: ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setMessage(null)
    const prepared = preparePartnerRequest(form, locale)
    if (!prepared.ok) {
      const title = {
        required: L.required,
        invalidEmail: L.required,
        payoutRequired: L.payoutRequired,
        confirmRequired: L.confirmRequired,
      }[prepared.error]
      setMessage({ title })
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch('/api/partners/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(prepared.body),
      })
      const data = (await res.json().catch(() => ({}))) as {
        success?: boolean
        error?: string
      }
      if (res.ok && !data.error) {
        setDone(true)
        return
      }
      if (data.error === 'already_registered') setMessage({ title: L.alreadyTitle, body: L.alreadyBody })
      else if (data.error === 'email_exists') setMessage({ title: L.emailExistsTitle, body: L.emailExistsBody })
      else setMessage({ title: L.genericError })
    } catch {
      setMessage({ title: L.genericError })
    } finally {
      setSubmitting(false)
    }
  }

  if (done) {
    return (
      <div
        role="status"
        className="relative isolate flex flex-col items-center gap-4 overflow-hidden rounded-3xl bg-surface-sunken px-6 py-14 text-center ring-1 ring-line motion-safe:animate-fade-up"
      >
        <div aria-hidden className="lumen-aurora pointer-events-none absolute -inset-x-16 -top-20 -z-10 h-56 opacity-50 blur-2xl" />
        <span
          aria-hidden
          className={cn('grid size-16 place-items-center rounded-full ring-8 ring-[hsl(152_60%_94%)]/40 dark:ring-[hsl(152_60%_45%/0.08)]', TONE_SOFT.success)}
        >
          <CheckCircle2 className="size-7" />
        </span>
        <h2 className="text-[2rem] font-[450] tracking-[-0.02em] text-ink">{L.successTitle}</h2>
        <p className="max-w-md leading-relaxed text-ink-muted">{L.successBody}</p>
      </div>
    )
  }

  const field = (
    id: TextField,
    label: string,
    opts: {
      required?: boolean
      type?: string
      placeholder?: string
      autoComplete?: string
    } = {},
  ) => (
    <div>
      <label htmlFor={`partner-${id}`} className={labelClass}>
        {label}
        {opts.required ? (
          <span className="text-accent" aria-hidden>
            {' *'}
          </span>
        ) : null}
      </label>
      <input
        id={`partner-${id}`}
        name={id}
        type={opts.type ?? 'text'}
        value={form[id]}
        onChange={set(id)}
        required={opts.required}
        placeholder={opts.placeholder}
        autoComplete={opts.autoComplete}
        className={fieldClass}
      />
    </div>
  )

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        {field('firstName', L.firstName, {
          required: true,
          autoComplete: 'given-name',
        })}
        {field('lastName', L.lastName, {
          required: true,
          autoComplete: 'family-name',
        })}
      </div>
      {field('company', L.company, { autoComplete: 'organization' })}
      <div className="grid gap-5 sm:grid-cols-2">
        {field('address', L.address, {
          required: true,
          autoComplete: 'street-address',
        })}
        {field('country', L.country, {
          required: true,
          autoComplete: 'country-name',
        })}
      </div>
      {field('email', L.email, {
        required: true,
        type: 'email',
        autoComplete: 'email',
      })}

      <fieldset className="rounded-3xl bg-surface-sunken/70 p-4 ring-1 ring-line sm:p-5">
        <legend className="sr-only">{L.payout}</legend>
        <p aria-hidden className="mb-4 flex items-center gap-3 text-sm font-semibold text-ink">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
            <Wallet className="size-4" />
          </span>
          {L.payout}
        </p>
        <div className="grid gap-5 sm:grid-cols-2">
          {field('iban', L.iban)}
          {field('paypalEmail', L.paypal, { type: 'email' })}
        </div>
      </fieldset>

      {field('socialMediaLink', L.social, {
        type: 'text',
        placeholder: 'https://instagram.com/...',
      })}

      <div className="space-y-3 pt-1">
        <div className={checkboxRow}>
          <input
            id="partner-terms"
            type="checkbox"
            checked={form.termsAccepted}
            onChange={(e) => setForm((f) => ({ ...f, termsAccepted: e.target.checked }))}
            className={checkboxClass}
          />
          <span>
            <label htmlFor="partner-terms" className="cursor-pointer">
              {L.terms}
            </label>{' '}
            <Link
              href={termsHref}
              target="_blank"
              className="font-semibold text-link underline decoration-accent/40 decoration-2 underline-offset-4 hover:decoration-accent"
            >
              {L.agbLink}
            </Link>
          </span>
        </div>
        <div className={checkboxRow}>
          <input
            id="partner-tax"
            type="checkbox"
            checked={form.taxConfirmed}
            onChange={(e) => setForm((f) => ({ ...f, taxConfirmed: e.target.checked }))}
            className={checkboxClass}
          />
          <label htmlFor="partner-tax" className="cursor-pointer">
            {L.tax}
          </label>
        </div>
      </div>

      {message ? (
        <div role="alert" className={cn('flex gap-3 rounded-2xl p-4 text-sm ring-1 ring-[hsl(4_70%_45%/0.2)] motion-safe:animate-fade-up', TONE_SOFT.danger)}>
          <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden />
          <div>
            <p className="font-bold">{message.title}</p>
            {message.body ? <p className="mt-1 opacity-90">{message.body}</p> : null}
          </div>
        </div>
      ) : null}

      <Button type="submit" size="lg" className="w-full" disabled={submitting} aria-busy={submitting || undefined}>
        {submitting ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
        {L.submit}
        {submitting ? null : <ArrowRight className="size-4" aria-hidden />}
      </Button>
    </form>
  )
}
