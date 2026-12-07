'use client'

/**
 * Contact form island (v1 Kontakt). Native constraint validation mirrors the server
 * schema (lengths from v1), the server answers per src/features/contact/contact.ts.
 * The hidden "website" field is a honeypot for bots.
 */
import Link from 'next/link'
import { useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { AlertCircle, AtSign, Check, Loader2, Mail, PenLine, Tag, User } from 'lucide-react'
import { fieldClass, labelClass, textareaClass } from '@/features/marketing/ui'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { StarGlyph } from '@/ui/decor'
import { panelClass } from '@/ui/page'
import { Button } from '@/ui/primitives'

type Status = 'idle' | 'submitting' | 'sent' | 'error' | 'rate_limited'

/** v1 client throttle: 3 submissions per minute in this tab. */
const WINDOW_MS = 60_000
const MAX_PER_WINDOW = 3

export function ContactForm({ privacyHref }: { privacyHref: string }) {
  const { t, locale } = useI18n()
  const [status, setStatus] = useState<Status>('idle')
  const attempts = useRef<number[]>([])
  const id = useId()
  const busy = status === 'submitting'

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const now = Date.now()
    attempts.current = attempts.current.filter((ts) => now - ts < WINDOW_MS)
    if (attempts.current.length >= MAX_PER_WINDOW) {
      setStatus('rate_limited')
      return
    }
    attempts.current.push(now)

    const data = Object.fromEntries(new FormData(form)) as Record<string, string>
    setStatus('submitting')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, language: locale }),
      })
      if (res.status === 429) return setStatus('rate_limited')
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean }
      setStatus(res.ok && body.ok ? 'sent' : 'error')
    } catch {
      setStatus('error')
    }
  }

  if (status === 'sent') {
    return (
      <div role="status" className={cn(panelClass, 'relative isolate overflow-hidden px-6 py-14 text-center motion-safe:animate-fade-up sm:px-12 sm:py-20')}>
        <div aria-hidden className="lumen-aurora pointer-events-none absolute -inset-x-20 -top-24 -z-10 h-72 opacity-60 blur-2xl" />
        <span aria-hidden className="relative mx-auto grid size-20 place-items-center">
          <span className="absolute inset-0 rounded-full bg-[hsl(152_60%_45%/0.12)] motion-safe:animate-ping motion-safe:[animation-iteration-count:2]" />
          <span className="relative grid size-16 place-items-center rounded-full bg-[hsl(152_60%_94%)] text-[hsl(152_60%_26%)] ring-8 ring-[hsl(152_60%_94%)]/40 dark:bg-[hsl(152_60%_45%/0.15)] dark:text-[hsl(152_60%_72%)] dark:ring-[hsl(152_60%_45%/0.08)]">
            <Check className="size-8" strokeWidth={2.4} />
          </span>
        </span>
        <h2 className="mt-6 text-[2rem] font-[450] tracking-[-0.02em] text-ink sm:text-[2.4rem]">{t('contact.success.title')}</h2>
        <p className="mx-auto mt-3 max-w-md text-lg leading-relaxed text-ink-muted">{t('contact.success.text')}</p>
        <p className="mx-auto mt-8 flex max-w-md items-start gap-3 rounded-2xl bg-surface-sunken px-4 py-3 text-left text-sm text-ink-muted ring-1 ring-line">
          <StarGlyph className="mt-0.5 size-4 shrink-0 text-accent" />
          <span>
            <span className="font-bold text-ink">{t('contact.toast.title')}.</span> {t('contact.toast.description')}
          </span>
        </p>
      </div>
    )
  }

  const error =
    status === 'rate_limited'
      ? { title: t('contact.error.rateLimit'), text: t('contact.error.rateLimitDescription') }
      : status === 'error'
        ? { title: t('contact.error.title'), text: t('contact.error.description') }
        : null

  return (
    <form onSubmit={onSubmit} aria-busy={busy || undefined} className={cn(panelClass, 'relative isolate overflow-hidden')}>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-40 bg-[linear-gradient(to_bottom,var(--accent-soft),transparent)] opacity-70"
      />
      <div className="space-y-6 p-5 sm:p-9 lg:p-10">
        <div className="grid gap-6 md:grid-cols-2">
          <Field id={`${id}-name`} label={t('contact.form.name')} icon={User}>
            <input
              id={`${id}-name`}
              name="name"
              required
              maxLength={100}
              autoComplete="name"
              placeholder={t('contact.form.namePlaceholder')}
              disabled={busy}
              className={cn(fieldClass, 'pl-11')}
            />
          </Field>
          <Field id={`${id}-email`} label={t('contact.form.email')} icon={AtSign}>
            <input
              id={`${id}-email`}
              name="email"
              type="email"
              required
              maxLength={255}
              autoComplete="email"
              placeholder={t('contact.form.emailPlaceholder')}
              disabled={busy}
              className={cn(fieldClass, 'pl-11')}
            />
          </Field>
        </div>
        <Field id={`${id}-subject`} label={t('contact.form.subject')} icon={Tag}>
          <input
            id={`${id}-subject`}
            name="subject"
            required
            maxLength={200}
            placeholder={t('contact.form.subjectPlaceholder')}
            disabled={busy}
            className={cn(fieldClass, 'pl-11')}
          />
        </Field>
        <Field id={`${id}-message`} label={t('contact.form.message')} icon={PenLine} multiline>
          <textarea
            id={`${id}-message`}
            name="message"
            required
            minLength={10}
            maxLength={5000}
            rows={7}
            placeholder={t('contact.form.messagePlaceholder')}
            disabled={busy}
            className={cn(textareaClass, 'min-h-44 resize-y pl-11')}
          />
        </Field>

        {/* Honeypot: invisible to people and assistive tech, bots fill it. */}
        <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor={`${id}-website`}>Website</label>
          <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
        </div>

        {error ? (
          <div
            role="alert"
            className="flex gap-3 rounded-2xl bg-[hsl(4_90%_95%)] p-4 text-sm ring-1 ring-[hsl(4_70%_45%/0.25)] motion-safe:animate-fade-up dark:bg-[hsl(4_90%_60%/0.12)] dark:ring-[hsl(4_90%_70%/0.25)]"
          >
            <span
              aria-hidden
              className="grid size-8 shrink-0 place-items-center rounded-full bg-surface-raised text-[hsl(4_70%_42%)] shadow-[var(--shadow-card)] dark:text-[hsl(4_90%_74%)]"
            >
              <AlertCircle className="size-4" />
            </span>
            <div className="pt-1">
              <p className="font-bold text-ink">{error.title}</p>
              <p className="mt-0.5 text-ink-muted">{error.text}</p>
            </div>
          </div>
        ) : null}
      </div>

      <div className="flex flex-col gap-4 border-t border-line bg-surface-sunken/60 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-9 lg:px-10">
        <Button type="submit" size="lg" className="w-full shrink-0 sm:order-last sm:w-auto" disabled={busy} aria-busy={busy}>
          {busy ? (
            <>
              <Loader2 className="size-4 motion-safe:animate-spin" aria-hidden />
              {t('contact.form.submitting')}
            </>
          ) : (
            <>
              <Mail className="size-4" aria-hidden />
              {t('contact.form.submit')}
            </>
          )}
        </Button>
        <p className="text-sm leading-relaxed text-ink-muted sm:max-w-sm">
          {t('contact.form.privacy')}{' '}
          <Link href={privacyHref} className="font-semibold text-link underline decoration-accent/40 decoration-2 underline-offset-4 hover:decoration-accent">
            {t('contact.form.privacyLink')}
          </Link>{' '}
          {t('contact.form.privacySuffix')}
        </p>
      </div>
    </form>
  )
}

function Field({ id, label, icon: Icon, multiline, children }: { id: string; label: string; icon: typeof User; multiline?: boolean; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <div className="group relative">
        <Icon
          aria-hidden
          className={cn(
            'pointer-events-none absolute left-4 size-4 text-ink-muted transition group-focus-within:text-accent',
            multiline ? 'top-[1.05rem]' : 'top-1/2 -translate-y-1/2',
          )}
        />
        {children}
      </div>
    </div>
  )
}
