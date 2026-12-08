'use client'

import { AtSign, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState, type FormEvent, type ReactNode } from 'react'
import { trackLogin, trackSignUp } from '@core/utils/gtmTracking'
import { useI18n } from '@/i18n/client'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { buttonClass } from '@/ui/primitives'
import { safeNext } from '@/routes/safeNext'
import { notifySessionChanged } from '@/features/session/client'
import { IconTile, Notice, inputClass, labelClass } from '@/features/member/ui'

type View = 'login' | 'register' | 'forgotPassword' | 'resetLinkSent' | 'verifyEmail'

/** HaveIBeenPwned k-anonymity check (v1 passwordCheck.ts): only 5 hash chars leave the browser. */
async function breachCount(password: string): Promise<number> {
  try {
    const data = new TextEncoder().encode(password)
    const digest = await crypto.subtle.digest('SHA-1', data)
    const hash = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
    const res = await fetch(`https://api.pwnedpasswords.com/range/${hash.slice(0, 5)}`, { headers: { 'Add-Padding': 'true' } })
    if (!res.ok) return 0
    const line = (await res.text()).split('\n').find((l) => l.startsWith(hash.slice(5)))
    return line ? Number(line.split(':')[1]) || 0 : 0
  } catch {
    return 0
  }
}

async function post(url: string, body: unknown) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = (await res.json().catch(() => ({}))) as { error?: string }
  return { ok: res.ok, error: data.error }
}

/** Leading icon inside a field (turns ultraviolet while the field has focus). */
const leadIcon = 'pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-muted transition group-focus-within:text-accent'
/** Room for the leading icon, a touch taller, a soft inner shadow. */
export const fieldPolish = 'h-13 pl-11 text-[1rem] shadow-[inset_0_1px_2px_hsl(42_80%_9%/0.05)]'

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      {children}
    </div>
  )
}

export function AuthForm({
  locale,
  homeHref,
  initialView = 'login',
  providers = [],
}: {
  locale: Locale
  homeHref: string
  initialView?: View
  /** Sign-in providers whose credentials are configured (server decides). */
  providers?: ('google' | 'apple')[]
}) {
  const { t } = useI18n()
  const router = useRouter()
  const params = useSearchParams()
  // ?view=register opens the sign-up form (read once, like v1).
  const [view, setView] = useState<View>(() => (params.get('view') === 'register' ? 'register' : initialView))
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [ageOk, setAgeOk] = useState(false)
  const [code, setCode] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  // A failed Google / Apple sign-in comes back as ?oauth=error.
  const [error, setError] = useState<string | null>(() => (params.get('oauth') === 'error' ? t('auth.loginError') : null))
  const [notice, setNotice] = useState<string | null>(() => (params.get('verified') === '1' ? t('auth.emailVerifiedSuccess') : null))
  const [leaked, setLeaked] = useState(0)

  // Only same-site relative targets (no open redirect).
  const target = safeNext(params.get('next')) ?? homeHref

  function go(v: View) {
    setView(v)
    setError(null)
    setNotice(null)
    setLeaked(0)
  }

  async function login(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const res = await post('/api/auth/login', { email, password })
    if (res.ok) {
      trackLogin('email') // v1 Auth.tsx GTM event
      notifySessionChanged()
      router.replace(target)
      router.refresh()
      return
    }
    setBusy(false)
    if (res.error === 'email_not_verified') {
      setError(t('auth.emailNotVerified'))
      setView('verifyEmail')
    } else if (res.error === 'invalid_credentials') setError(t('auth.invalidCredentials'))
    else setError(t('auth.loginError'))
  }

  async function register(e: FormEvent, skipBreachCheck = false) {
    e.preventDefault()
    setError(null)
    if (password.length < 8) return setError(t('auth.passwordTooShort'))
    if (password !== confirm) return setError(t('auth.passwordsNoMatch'))
    if (!ageOk) return setError(t('ageGate.required'))
    setBusy(true)
    if (!skipBreachCheck) {
      const count = await breachCount(password)
      if (count > 0) {
        setLeaked(count)
        setBusy(false)
        return
      }
    }
    const res = await post('/api/auth/register', { email, password, locale, ageVerified: true })
    setBusy(false)
    if (!res.ok) return setError(res.error === 'user_exists' ? t('auth.userExists') : t('auth.registerError'))
    trackSignUp('email') // v1 Auth.tsx GTM event
    setLeaked(0)
    // v1 toast: "Erfolgreich registriert" + the inbox hint.
    setNotice(`${t('auth.registerSuccess')}. ${t('auth.verifyInboxHint')}`)
    setView('verifyEmail')
  }

  async function forgot(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    await post('/api/auth/forgot', { email, locale })
    setBusy(false)
    go('resetLinkSent')
  }

  async function verify(e: FormEvent) {
    e.preventDefault()
    if (!/^\d{6}$/.test(code.trim())) return setError(t('auth.enterCodePrompt'))
    setBusy(true)
    const res = await post('/api/auth/verify-code', {
      email,
      code: code.trim(),
    })
    if (res.ok) {
      notifySessionChanged()
      router.replace(target)
      router.refresh()
      return
    }
    setBusy(false)
    setError(t('auth.verificationFailed'))
  }

  async function resend() {
    if (!email) return setError(t('auth.enterEmailFirst'))
    setBusy(true)
    const res = await post('/api/auth/resend-verification', { email, locale })
    setBusy(false)
    if (!res.ok) {
      setNotice(null)
      return setError(t('auth.resendFailed'))
    }
    setError(null)
    setNotice(`${t('auth.verificationEmailSent')} ${t('auth.checkInboxSpam')}`)
  }

  const emailField = (
    <Field id="email" label={t('auth.email')}>
      <div className="group relative">
        <AtSign aria-hidden className={leadIcon} />
        <input
          id="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t('auth.emailPlaceholder')}
          className={cn(inputClass, fieldPolish)}
        />
      </div>
    </Field>
  )

  const passwordField = (id: string, label: string, value: string, set: (v: string) => void, autoComplete: string, placeholder: string) => (
    <Field id={id} label={label}>
      <div className="group relative">
        <Lock aria-hidden className={leadIcon} />
        <input
          id={id}
          type={showPassword ? 'text' : 'password'}
          autoComplete={autoComplete}
          required
          minLength={autoComplete === 'new-password' ? 8 : undefined}
          value={value}
          onChange={(e) => set(e.target.value)}
          placeholder={placeholder}
          className={cn(inputClass, fieldPolish, 'pr-12')}
        />
        <button
          type="button"
          onClick={() => setShowPassword((s) => !s)}
          aria-pressed={showPassword}
          className="absolute right-0.5 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full text-ink-muted transition hover:bg-surface-sunken hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2"
          aria-label={showPassword ? 'Hide password' : 'Show password'}
        >
          {showPassword ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
        </button>
      </div>
    </Field>
  )

  const alert = error ? (
    <Notice status="danger" role="alert">
      {error}
    </Notice>
  ) : notice ? (
    <Notice status="info" role="status">
      {notice}
    </Notice>
  ) : null

  const submit = (label: string) => (
    <button type="submit" disabled={busy} className={buttonClass('primary', 'lg', 'w-full')}>
      {busy ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> : null}
      {busy ? t('auth.submitting') : label}
    </button>
  )

  const heading = (title: string, subtitle?: string, icon?: ReactNode) => (
    <div className="space-y-3">
      {icon ? (
        <IconTile tone="accent" size="lg">
          {icon}
        </IconTile>
      ) : null}
      <h2 className="text-[2.1rem] font-[450] leading-[1.05] tracking-[-0.02em] text-ink sm:text-[2.6rem]">{title}</h2>
      {subtitle ? <p className="text-base leading-relaxed text-ink-muted">{subtitle}</p> : null}
    </div>
  )
  const textButton = 'inline-flex min-h-11 items-center font-semibold text-link underline-offset-4 transition hover:underline'

  if (view === 'resetLinkSent') {
    return (
      <div className="flex flex-col items-center space-y-5 text-center">
        <span className="relative grid size-16 place-items-center rounded-3xl bg-[linear-gradient(135deg,var(--color-uv-500),var(--color-uv-700))] text-white shadow-[var(--shadow-glow)]">
          <Mail className="size-7" aria-hidden />
          <span aria-hidden className="absolute -right-1 -top-1 size-3.5 rounded-full bg-highlight ring-4 ring-surface-raised" />
        </span>
        <h2 className="text-[2.1rem] font-[450] leading-[1.05] tracking-[-0.02em] text-ink sm:text-[2.6rem]">{t('auth.resetLinkSent')}</h2>
        <p className="max-w-sm text-ink-muted">{t('auth.resetLinkSentDescription')}</p>
        <button type="button" onClick={() => go('login')} className={buttonClass('secondary', 'md')}>
          {t('auth.backToLogin')}
        </button>
      </div>
    )
  }

  if (view === 'forgotPassword') {
    return (
      <form onSubmit={forgot} className="space-y-6" noValidate>
        {heading(t('auth.forgotPasswordTitle'), t('auth.forgotPasswordSubtitle'))}
        {alert}
        {emailField}
        {submit(t('auth.sendResetLink'))}
        <div className="text-center">
          <button
            type="button"
            onClick={() => go('login')}
            className="inline-flex min-h-11 items-center text-sm font-semibold text-ink-muted transition hover:text-ink"
          >
            {t('auth.backToLogin')}
          </button>
        </div>
      </form>
    )
  }

  if (view === 'verifyEmail') {
    return (
      <form onSubmit={verify} className="space-y-6" noValidate>
        <div className="space-y-3">
          {heading(t('auth.verifyEmailTitle'), t('auth.verifyEmailSubtitle'))}
          <p className="rounded-2xl bg-surface-sunken px-4 py-3 text-sm text-ink ring-1 ring-line">
            {t('auth.almostDone')} {t('auth.sentVerificationTo')} <strong className="font-bold">{email || t('auth.yourEmail')}</strong>
          </p>
        </div>
        {alert}
        {!email ? emailField : null}
        <Field id="code" label={t('auth.verificationCodeLabel')}>
          <input
            id="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="\d{6}"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            placeholder={t('auth.codePlaceholder')}
            className={`${inputClass} h-16 text-center font-serif text-3xl tracking-[0.5em] placeholder:font-sans placeholder:text-base placeholder:tracking-normal`}
          />
        </Field>
        {submit(busy ? t('auth.verifying') : t('auth.verifyEmailButton'))}
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm">
          <button type="button" onClick={resend} disabled={busy} className={textButton}>
            {busy ? t('auth.resending') : t('auth.resendVerification')}
          </button>
          <span className="text-ink-muted">
            {t('auth.alreadyVerified')}{' '}
            <button type="button" onClick={() => go('login')} className={textButton}>
              {t('auth.goToLogin')}
            </button>
          </span>
        </div>
      </form>
    )
  }

  const isLogin = view === 'login'
  return (
    <form onSubmit={isLogin ? login : (e) => register(e)} className="space-y-6" noValidate>
      {heading(isLogin ? t('auth.login') : t('auth.register'), isLogin ? t('auth.loginSubtitle') : t('auth.registerSubtitle'))}
      {alert}
      {providers.length ? (
        <div className="space-y-5">
          <div className="grid gap-3">
            {providers.map((provider) => (
              <a
                key={provider}
                href={`/api/auth/oauth/${provider}?lang=${locale}&next=${encodeURIComponent(target)}`}
                className={buttonClass(provider === 'apple' ? 'ink' : 'secondary', 'lg', 'w-full')}
              >
                {provider === 'google' ? <GoogleMark /> : <AppleMark />}
                {t(provider === 'google' ? 'auth.continueWithGoogle' : 'auth.continueWithApple')}
              </a>
            ))}
          </div>
          <p className="flex items-center gap-4 text-xs font-bold uppercase tracking-[0.2em] text-ink-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
            {t('auth.orDivider')}
          </p>
        </div>
      ) : null}
      <div className="space-y-5">
        {emailField}
        {passwordField('password', t('auth.password'), password, setPassword, isLogin ? 'current-password' : 'new-password', t('auth.passwordPlaceholder'))}
        {isLogin ? (
          <div className="-mt-2 text-right">
            <button type="button" onClick={() => go('forgotPassword')} className={`${textButton} text-sm`}>
              {t('auth.forgotPassword')}
            </button>
          </div>
        ) : (
          <>
            {passwordField('confirm', t('auth.confirmPassword'), confirm, setConfirm, 'new-password', t('auth.confirmPasswordPlaceholder'))}
            {/* v1 Auth.tsx: the 18+ confirmation is part of sign-up. */}
            <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-surface-sunken/60 p-4 ring-1 ring-inset ring-line">
              <input
                type="checkbox"
                name="ageVerified"
                required
                checked={ageOk}
                onChange={(e) => setAgeOk(e.target.checked)}
                disabled={busy}
                className="mt-0.5 size-5 shrink-0 accent-[var(--accent)]"
              />
              <span className="space-y-1">
                <span className="block text-sm text-ink">{t('ageGate.confirm')}</span>
                <span className="block text-xs text-ink-muted">{t('ageGate.description')}</span>
              </span>
            </label>
          </>
        )}
      </div>
      {!isLogin && leaked > 0 ? (
        <Notice status="warning" role="alert">
          <div className="space-y-3">
            <p className="font-bold">{t('auth.passwordLeakedWarning')}</p>
            <p className="text-ink-muted">{t('auth.passwordLeaked').replace('{count}', leaked.toLocaleString(locale))}</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className={buttonClass('secondary', 'sm', 'h-11 sm:h-9')}
                onClick={() => {
                  setLeaked(0)
                  setPassword('')
                  setConfirm('')
                }}
              >
                {t('auth.passwordLeakedChooseAnother')}
              </button>
              <button type="button" disabled={busy} className={buttonClass('ghost', 'sm', 'h-11 sm:h-9')} onClick={(e) => register(e as unknown as FormEvent, true)}>
                {busy ? t('auth.checkingPassword') : t('auth.passwordLeakedContinue')}
              </button>
            </div>
          </div>
        </Notice>
      ) : null}
      {submit(isLogin ? t('auth.login') : t('auth.register'))}
      <div className="flex items-center gap-3" aria-hidden>
        <span className="h-px flex-1 bg-line" />
        <span className="size-1.5 rounded-full bg-highlight" />
        <span className="h-px flex-1 bg-line" />
      </div>
      <p className="text-center text-sm text-ink-muted">
        {isLogin ? t('auth.noAccount') : t('auth.alreadyHaveAccount')}{' '}
        <button type="button" onClick={() => go(isLogin ? 'register' : 'login')} className={textButton}>
          {isLogin ? t('auth.registerNow') : t('auth.loginNow')}
        </button>
      </p>
    </form>
  )
}

/** Google "G" mark (brand colours, as Google's sign-in guidelines require). */
function GoogleMark() {
  return (
    <svg aria-hidden viewBox="0 0 48 48" className="size-5 shrink-0">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  )
}

/** Apple mark (current colour). */
function AppleMark() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-5 shrink-0" fill="currentColor">
      <path d="M16.37 12.6c-.02-2.36 1.93-3.5 2.02-3.55-1.1-1.61-2.82-1.83-3.43-1.85-1.46-.15-2.85.86-3.59.86-.74 0-1.88-.84-3.09-.82-1.59.02-3.06.93-3.88 2.35-1.65 2.87-.42 7.12 1.19 9.45.79 1.14 1.73 2.42 2.96 2.37 1.19-.05 1.64-.77 3.08-.77 1.44 0 1.84.77 3.1.74 1.28-.02 2.09-1.16 2.87-2.31.9-1.32 1.27-2.6 1.29-2.67-.03-.01-2.48-.95-2.52-3.8zM14.02 5.67c.65-.79 1.09-1.89.97-2.99-.94.04-2.07.62-2.75 1.41-.6.7-1.13 1.81-.99 2.89 1.05.08 2.12-.53 2.77-1.31z" />
    </svg>
  )
}
