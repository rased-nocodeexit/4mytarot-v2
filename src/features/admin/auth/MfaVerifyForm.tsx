'use client'

import { KeyRound, LogOut } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useI18n } from '@/i18n/client'
import { verifyMfa } from '../actions/mfa'
import { Button, Field, Input } from '../ui/controls'

/** Second login step for admins with 2FA: TOTP code or a one-time recovery code. */
export function MfaVerifyForm() {
  const { t } = useI18n()
  const router = useRouter()
  const [mode, setMode] = useState<'otp' | 'recovery'>('otp')
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    setPending(true)
    setError(null)
    const result = await verifyMfa(mode === 'otp' ? { otp: value.replace(/\s/g, '') } : { recovery: value.trim() }).catch(
      () => null,
    )
    setPending(false)
    if (result?.ok) {
      router.replace('/admin/')
      router.refresh()
      return
    }
    if (result?.error === 'unauthorized') return router.replace('/admin/login/')
    setError(result?.error === 'rate_limited' ? t('adminv2.error.rate_limited') : t('adminv2.mfa.invalid'))
  }

  return (
    <div className="w-full max-w-md animate-fade-up rounded-3xl bg-surface-raised p-6 shadow-[var(--shadow-float)] ring-1 ring-line sm:p-9">
      <span className="grid size-12 place-items-center rounded-2xl bg-accent-soft text-accent ring-1 ring-accent/15" aria-hidden>
        <KeyRound className="size-5" />
      </span>
      <h1 className="mt-5 text-[2rem] leading-tight font-[450] tracking-[-0.02em] text-ink sm:text-[2.4rem]">{t('adminv2.mfa.title')}</h1>
      <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-muted">{t('adminv2.mfa.subtitle')}</p>
      <form onSubmit={onSubmit} className="mt-7 flex flex-col gap-5" noValidate>
        <Field label={mode === 'otp' ? t('adminv2.mfa.code') : t('adminv2.mfa.recoveryCode')} error={error}>
          <Input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            inputMode={mode === 'otp' ? 'numeric' : 'text'}
            autoComplete="one-time-code"
            maxLength={mode === 'otp' ? 7 : 20}
            className="h-14 rounded-2xl bg-surface-sunken/60 text-center font-mono text-2xl tracking-[0.4em] sm:h-14"
            autoFocus
            required
          />
        </Field>
        <Button type="submit" variant="primary" className="h-12 w-full text-[0.95rem] sm:h-12" loading={pending}>
          {t('adminv2.mfa.verify')}
        </Button>
      </form>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setMode(mode === 'otp' ? 'recovery' : 'otp')
            setValue('')
            setError(null)
          }}
        >
          {mode === 'otp' ? t('adminv2.mfa.useRecovery') : t('adminv2.mfa.useTotp')}
        </Button>
        <form action="/api/auth/signout" method="post">
          <Button type="submit" variant="ghost" size="sm">
            <LogOut aria-hidden />
            {t('adminv2.mfa.signOut')}
          </Button>
        </form>
      </div>
    </div>
  )
}
