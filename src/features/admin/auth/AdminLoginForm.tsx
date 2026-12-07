'use client'

import { AlertCircle, ArrowRight, Lock, Mail, Shield } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { z } from 'zod'
import { useI18n } from '@/i18n/client'
import { Button, Field, Input } from '../ui/controls'
import { TONE_SOFT } from '../ui/tones'

/**
 * Port of v1 AdminAuth: e-mail + password via POST /api/auth/login, then the admin role
 * check. Non-admins see "admin.notAuthorized" and are sent to the homepage after 2 s
 * (v1 behaviour). With 2FA enrolled the panel guard continues to /admin/mfa/.
 */
export function AdminLoginForm({ initialError }: { initialError?: string | null }) {
  const { t } = useI18n()
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [authError, setAuthError] = useState<string | null>(initialError ?? null)
  const [submitting, setSubmitting] = useState(false)

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    const schema = z.object({
      email: z.email(t('admin.auth.invalidEmail')),
      password: z.string().min(8, t('admin.auth.passwordMinLength')),
    })
    const parsed = schema.safeParse({ email: email.trim(), password })
    if (!parsed.success) {
      const flat = z.flattenError(parsed.error).fieldErrors
      setErrors({ email: flat.email?.[0], password: flat.password?.[0] })
      return
    }
    setErrors({})
    setAuthError(null)
    setSubmitting(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      })
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; user?: { roles: string[] } }
      if (!res.ok || !body.ok) {
        if (body.error === 'invalid_credentials') setAuthError(t('auth.invalidCredentials'))
        else if (body.error === 'email_not_verified') setAuthError(t('auth.emailNotVerified'))
        else if (body.error === 'rate_limited') setAuthError(t('adminv2.error.rate_limited'))
        else setAuthError(t('auth.loginError'))
        return
      }
      if (!body.user?.roles.includes('admin')) {
        setAuthError(t('admin.notAuthorized'))
        setTimeout(() => router.replace('/de/'), 2000)
        return
      }
      router.replace('/admin/')
      router.refresh()
    } catch {
      setAuthError(t('auth.loginError'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="w-full max-w-md animate-fade-up">
      <div className="rounded-3xl bg-surface-raised p-6 shadow-[var(--shadow-float)] ring-1 ring-line sm:p-9">
        <span className="grid size-12 place-items-center rounded-2xl bg-accent-soft text-accent ring-1 ring-accent/15" aria-hidden>
          <Shield className="size-5" />
        </span>
        <h1 className="mt-5 text-[2rem] leading-tight font-[450] tracking-[-0.02em] text-ink sm:text-[2.4rem]">{t('admin.login.title')}</h1>
        <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-muted">{t('admin.login.subtitle')}</p>

        {authError ? (
          <div role="alert" className={`mt-6 flex items-start gap-2.5 rounded-2xl p-3.5 text-[0.8125rem] font-medium ring-1 ring-inset ${TONE_SOFT.danger}`}>
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>{authError}</span>
          </div>
        ) : null}

        <form onSubmit={onSubmit} noValidate className="mt-7 flex flex-col gap-5">
          <Field label={t('auth.email')} error={errors.email} required>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('auth.emailPlaceholder')}
                autoComplete="username"
                className="h-12 pl-10 sm:h-12"
                disabled={submitting}
                required
              />
            </div>
          </Field>
          <Field label={t('auth.password')} error={errors.password} required>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('auth.passwordPlaceholder')}
                autoComplete="current-password"
                className="h-12 pl-10 sm:h-12"
                disabled={submitting}
                required
              />
            </div>
          </Field>
          <Button type="submit" variant="primary" className="mt-1 h-12 w-full text-[0.95rem] sm:h-12" loading={submitting}>
            {submitting ? t('auth.submitting') : t('admin.login.button')}
            {submitting ? null : <ArrowRight aria-hidden />}
          </Button>
        </form>
        <p className="mt-7 flex items-start gap-2.5 rounded-2xl bg-surface-sunken/70 px-4 py-3 text-xs leading-relaxed text-ink-muted ring-1 ring-line">
          <Shield className="mt-px size-3.5 shrink-0 text-accent" aria-hidden />
          {t('admin.login.notice')}
        </p>
      </div>
    </div>
  )
}
