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
        setTimeout(() => router.replace('/'), 2000)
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
    <div className="w-full max-w-[25rem] animate-[admin-rise_320ms_cubic-bezier(0.2,0.8,0.2,1)]">
      <div className="rounded-4xl bg-surface-raised p-6 shadow-[var(--shadow-float)] ring-1 ring-line sm:p-8">
        <span className="grid size-10 place-items-center rounded-xl bg-accent-soft text-accent ring-1 ring-inset ring-accent/20" aria-hidden>
          <Shield className="size-5" />
        </span>
        <h1 className="mt-5 text-[1.5rem] leading-8 font-semibold tracking-[-0.025em] text-ink">{t('admin.login.title')}</h1>
        <p className="mt-1.5 text-[0.875rem] leading-6 text-ink-muted">{t('admin.login.subtitle')}</p>

        {authError ? (
          <div role="alert" className={`mt-5 flex items-start gap-2.5 rounded-xl px-3.5 py-2.5 text-[0.8125rem] leading-5 font-medium ring-1 ring-inset ${TONE_SOFT.danger}`}>
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>{authError}</span>
          </div>
        ) : null}

        <form onSubmit={onSubmit} noValidate className="mt-6 flex flex-col gap-4">
          <Field label={t('auth.email')} error={errors.email} required>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('auth.emailPlaceholder')}
                autoComplete="username"
                className="h-11 pl-9 text-sm sm:h-10"
                disabled={submitting}
                required
              />
            </div>
          </Field>
          <Field label={t('auth.password')} error={errors.password} required>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('auth.passwordPlaceholder')}
                autoComplete="current-password"
                className="h-11 pl-9 text-sm sm:h-10"
                disabled={submitting}
                required
              />
            </div>
          </Field>
          <Button type="submit" variant="primary" className="mt-2 h-11 w-full text-sm sm:h-10" loading={submitting}>
            {submitting ? t('auth.submitting') : t('admin.login.button')}
            {submitting ? null : <ArrowRight aria-hidden />}
          </Button>
        </form>
        <p className="mt-6 flex items-start gap-2 border-t border-line pt-4 text-xs leading-5 text-ink-muted">
          <Shield className="mt-[3px] size-3.5 shrink-0 text-accent" aria-hidden />
          {t('admin.login.notice')}
        </p>
      </div>
    </div>
  )
}
