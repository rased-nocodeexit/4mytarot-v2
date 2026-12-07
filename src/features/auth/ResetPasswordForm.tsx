'use client'

import { CheckCircle2, Loader2, Lock } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { buttonClass } from '@/ui/primitives'
import { fieldPolish } from './AuthForm'
import { Notice, inputClass, labelClass } from '@/features/member/ui'

/**
 * New password from the reset link (v1 ResetPassword.tsx). The token is not in the URL: the
 * mail link stored it in an httpOnly cookie (src/server/auth/linkToken.ts) and the server
 * reads it from there; `hasToken` says whether there is one.
 */
export function ResetPasswordForm({ loginHref, homeHref, hasToken }: { loginHref: string; homeHref: string; hasToken: boolean }) {
  const { t } = useI18n()
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(hasToken ? null : t('auth.invalidResetLink'))
  const [done, setDone] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (password.length < 8) return setError(t('auth.passwordTooShort'))
    if (password !== confirm) return setError(t('auth.passwordsNoMatch'))
    setBusy(true)
    const res = await fetch('/api/auth/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    })
    setBusy(false)
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string }
      return setError(data.error === 'invalid_token' ? t('auth.invalidResetLink') : t('auth.passwordResetError'))
    }
    setDone(true)
    setTimeout(() => {
      router.replace(homeHref)
      router.refresh()
    }, 1500)
  }

  if (done) {
    return (
      <div className="space-y-4 text-center" role="status">
        <span className="mx-auto grid size-16 place-items-center rounded-3xl bg-[hsl(152_60%_94%)] text-[hsl(152_60%_28%)] shadow-[var(--shadow-card)] dark:bg-emerald-400/15 dark:text-emerald-300">
          <CheckCircle2 className="size-8" aria-hidden />
        </span>
        <h2 className="text-[2.1rem] font-[450] leading-[1.05] tracking-[-0.02em] text-ink sm:text-[2.6rem]">{t('auth.passwordResetSuccess')}</h2>
        <p className="text-ink-muted">{t('auth.passwordResetSuccessDescription')}</p>
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      <h2 className="text-[2.1rem] font-[450] leading-[1.05] tracking-[-0.02em] text-ink sm:text-[2.6rem]">{t('auth.setNewPassword')}</h2>
      {error ? (
        <Notice status="danger" role="alert">
          {error}
        </Notice>
      ) : null}
      <div className="space-y-1.5">
        <label htmlFor="new-password" className={labelClass}>
          {t('auth.newPassword')}
        </label>
        <div className="group relative">
          <Lock
            aria-hidden
            className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-muted transition group-focus-within:text-accent"
          />
          <input
            id="new-password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t('auth.newPasswordPlaceholder')}
            className={cn(inputClass, fieldPolish)}
          />
        </div>
      </div>
      <div className="space-y-1.5">
        <label htmlFor="confirm-password" className={labelClass}>
          {t('auth.confirmNewPassword')}
        </label>
        <div className="group relative">
          <Lock
            aria-hidden
            className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-muted transition group-focus-within:text-accent"
          />
          <input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder={t('auth.confirmPasswordPlaceholder')}
            className={cn(inputClass, fieldPolish)}
          />
        </div>
      </div>
      <button type="submit" disabled={busy || !hasToken} className={buttonClass('primary', 'lg', 'w-full')}>
        {busy ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> : null}
        {busy ? t('auth.submitting') : t('auth.setNewPassword')}
      </button>
      <Link href={loginHref} className="mx-auto flex min-h-11 w-fit items-center text-sm font-semibold text-ink-muted no-underline transition hover:text-ink">
        {t('auth.backToLogin')}
      </Link>
    </form>
  )
}
