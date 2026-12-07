'use client'

/**
 * Sign-up form of the free daily horoscope by e-mail (double opt-in), plus the result notice
 * after the confirmation / unsubscribe links (?newsletter=confirmed|unsubscribed|invalid).
 * All texts arrive as props in the page language (src/features/newsletter/copy.ts).
 * The form is server-rendered at its final size; the notice is a fixed toast, so neither
 * shifts the layout. The hidden "website" field is a honeypot.
 */
import { useEffect, useId, useState, type FormEvent } from 'react'
import { AlertCircle, AtSign, Check, ChevronDown, Loader2, Mail, X } from 'lucide-react'
import { fieldClass, labelClass } from '@/features/marketing/ui'
import { cn } from '@/ui/cn'
import { Button } from '@/ui/primitives'
import type { FormCopy } from './copy'

type Status = 'idle' | 'submitting' | 'sent' | 'error' | 'rate_limited'
type Notice = keyof FormCopy['notice']
const NOTICES: Notice[] = ['confirmed', 'unsubscribed', 'invalid']

export function NewsletterSignup({
  copy,
  locale,
  signs,
  defaultSign,
  source,
  privacyHref,
}: {
  copy: FormCopy
  locale: string
  signs: { value: string; label: string }[]
  defaultSign?: string
  source: 'daily' | 'overview'
  privacyHref: string
}) {
  const id = useId()
  const [status, setStatus] = useState<Status>('idle')
  const [notice, setNotice] = useState<Notice | null>(null)
  const busy = status === 'submitting'

  // The confirm / unsubscribe links redirect here with ?newsletter=…; read it after mount
  // (the page stays static) and drop it from the address bar.
  useEffect(() => {
    const url = new URL(window.location.href)
    const value = url.searchParams.get('newsletter') as Notice | null
    if (!value || !NOTICES.includes(value)) return
    url.searchParams.delete('newsletter')
    window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash)
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the URL after mount
    setNotice(value)
  }, [])

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setStatus('submitting')
    try {
      const res = await fetch('/api/newsletter/subscribe/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: String(data.get('email') ?? ''),
          sign: String(data.get('sign') ?? ''),
          consent: data.get('consent') === 'on',
          website: String(data.get('website') ?? ''),
          locale,
          source,
        }),
      })
      if (res.status === 429) return setStatus('rate_limited')
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean }
      setStatus(res.ok && body.ok ? 'sent' : 'error')
    } catch {
      setStatus('error')
    }
  }

  const error = status === 'rate_limited' ? copy.rateLimitedText : status === 'error' ? copy.errorText : null

  return (
    <>
      {status === 'sent' ? (
        <div
          role="status"
          className="flex min-h-[15rem] flex-col justify-center gap-4 rounded-3xl bg-surface-sunken/60 p-6 ring-1 ring-inset ring-line motion-safe:animate-fade-up"
        >
          <span aria-hidden className="grid size-12 place-items-center rounded-full bg-accent-soft text-accent ring-1 ring-inset ring-accent/25">
            <Check className="size-6" strokeWidth={2.4} />
          </span>
          <p className="font-serif text-[1.45rem] leading-tight text-ink">{copy.successTitle}</p>
          <p className="leading-relaxed text-ink-muted">{copy.successText}</p>
        </div>
      ) : (
        <form onSubmit={onSubmit} aria-busy={busy || undefined} className="relative space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor={`${id}-email`} className={labelClass}>
                {copy.emailLabel}
              </label>
              <div className="relative">
                <AtSign aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
                <input
                  id={`${id}-email`}
                  name="email"
                  type="email"
                  required
                  maxLength={254}
                  autoComplete="email"
                  inputMode="email"
                  placeholder={copy.emailPlaceholder}
                  disabled={busy}
                  className={cn(fieldClass, 'pl-11')}
                />
              </div>
            </div>
            <div>
              <label htmlFor={`${id}-sign`} className={labelClass}>
                {copy.signLabel}
              </label>
              <div className="relative">
                <select
                  id={`${id}-sign`}
                  name="sign"
                  required
                  defaultValue={defaultSign ?? ''}
                  disabled={busy}
                  className={cn(fieldClass, 'cursor-pointer appearance-none pr-10')}
                >
                  <option value="" disabled>
                    {copy.signPlaceholder}
                  </option>
                  {signs.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
                <ChevronDown aria-hidden className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
              </div>
            </div>
          </div>

          <label
            htmlFor={`${id}-consent`}
            className="flex min-h-11 cursor-pointer items-start gap-3 rounded-2xl bg-surface-sunken/60 p-4 ring-1 ring-inset ring-line"
          >
            <input id={`${id}-consent`} name="consent" type="checkbox" required disabled={busy} className="mt-0.5 size-5 shrink-0 accent-[var(--accent)]" />
            <span className="text-sm leading-relaxed text-ink">
              {copy.consentBefore}
              <a
                href={privacyHref}
                target="_blank"
                rel="noopener"
                className="font-semibold text-link underline decoration-accent/40 decoration-2 underline-offset-4 hover:decoration-accent"
              >
                {copy.consentLink}
              </a>
              {copy.consentAfter}
            </span>
          </label>

          {/* Honeypot: invisible to people and assistive tech, bots fill it. */}
          <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label htmlFor={`${id}-website`}>Website</label>
            <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
          </div>

          {error ? (
            <p role="alert" className="flex items-start gap-2 text-sm text-ink">
              <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0 text-[hsl(4_70%_45%)] dark:text-[hsl(4_90%_74%)]" />
              <span>
                <span className="font-bold">{copy.errorTitle}.</span> {error}
              </span>
            </p>
          ) : null}

          <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={busy} aria-busy={busy}>
            {busy ? <Loader2 className="size-4 motion-safe:animate-spin" aria-hidden /> : <Mail className="size-4" aria-hidden />}
            {busy ? copy.submitting : copy.submit}
          </Button>
        </form>
      )}

      {notice ? (
        <div
          role="status"
          className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-md items-start gap-3 rounded-3xl bg-surface-raised p-4 shadow-[var(--shadow-float)] ring-1 ring-line motion-safe:animate-fade-up sm:bottom-6"
        >
          <span
            aria-hidden
            className={cn(
              'grid size-9 shrink-0 place-items-center rounded-full ring-1 ring-inset',
              notice === 'invalid' ? 'bg-surface-sunken text-ink-muted ring-line' : 'bg-accent-soft text-accent ring-accent/25',
            )}
          >
            {notice === 'invalid' ? <AlertCircle className="size-4" /> : <Check className="size-4" strokeWidth={2.4} />}
          </span>
          <div className="min-w-0 flex-1 pt-1">
            <p className="font-bold text-ink">{copy.notice[notice].title}</p>
            <p className="mt-0.5 text-sm leading-relaxed text-ink-muted">{copy.notice[notice].text}</p>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label={copy.close}
            className="-m-1 grid size-11 shrink-0 place-items-center rounded-full text-ink-muted transition hover:bg-ink/[0.07] hover:text-ink"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
      ) : null}
    </>
  )
}
