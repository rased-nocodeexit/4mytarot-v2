'use client'

/**
 * Account settings islands shared by the dashboard "settings" tab and the profile page
 * (v1 UserDashboard settings tab + Profile.tsx): account info and e-mail verification,
 * display name + preferred language (switches the UI), astro signs and birth data,
 * e-mail opt-ins and the weekly impulse theme, password change, sign-out and account
 * deletion. Status messages are announced in aria-live regions (v1 toasts), shown as
 * inline toast chips. Lumen settings layout: one card per section, label column on wide
 * screens, a sticky section nav on the profile page (SettingsNav).
 */
import {
  AlertCircle,
  AlertTriangle,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Globe,
  Heart,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  Moon,
  Sparkles,
  Star,
  Sun,
  Sunrise,
  Trash2,
  User,
} from 'lucide-react'
import Link from 'next/link'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { useAccount } from '@/features/session/client'
import { useI18n } from '@/i18n/client'
import { SETTINGS_COPY } from '@/features/newsletter/copy'
import { WESTERN_SIGNS } from '@/routes/astro'
import { LOCALES, LOCALE_NAMES, type Locale } from '@/routes/locales'
import { href, type Route } from '@/routes/registry'
import { useSignOutSubmit } from '@/shell/signOut.client'
import { cn } from '@/ui/cn'
import { DialogClose, DialogShell, confirmDialog, dialogActions, dialogButton, successDialog, toast } from '@/ui/dialog'
import { Button, buttonClass } from '@/ui/primitives'
import { ApiError, memberApi, type ProfileUpdate } from '../client'
import { IconTile, StatusPill, dangerButton, errorText, inputClass, labelClass, successText, type Tone } from '../ui'

const FLAGS: Record<Locale, string> = {
  de: '🇩🇪',
  en: '🇬🇧',
  es: '🇪🇸',
  it: '🇮🇹',
  fr: '🇫🇷',
  tr: '🇹🇷',
}
const SYMBOLS: Record<string, string> = {
  aries: '♈',
  taurus: '♉',
  gemini: '♊',
  cancer: '♋',
  leo: '♌',
  virgo: '♍',
  libra: '♎',
  scorpio: '♏',
  sagittarius: '♐',
  capricorn: '♑',
  aquarius: '♒',
  pisces: '♓',
}

/** Native select with a chevron icon and room for it. */
function Select({ className, ...props }: React.ComponentProps<'select'>) {
  return (
    <div className="relative">
      <select className={cn(inputClass, 'cursor-pointer appearance-none pr-11', className)} {...props} />
      <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
    </div>
  )
}

function Field({
  id,
  label,
  icon,
  hint,
  children,
  className,
}: {
  id: string
  label: ReactNode
  icon?: ReactNode
  hint?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn('space-y-2', className)}>
      <label htmlFor={id} className={labelClass}>
        {icon}
        {label}
      </label>
      {children}
      {hint ? <p className="text-xs leading-relaxed text-ink-muted">{hint}</p> : null}
    </div>
  )
}

type Msg = { text: string; error?: boolean } | null

/** Live region styled as an inline toast chip. */
function Status({ msg }: { msg: Msg }) {
  return (
    <p
      role="status"
      aria-live="polite"
      className={cn(
        msg ? 'flex w-fit max-w-full animate-fade-up items-start gap-2 rounded-2xl px-3.5 py-2 text-sm font-medium ring-1' : 'sr-only',
        msg && !msg.error && cn('bg-[hsl(152_60%_96%)] ring-[hsl(152_60%_26%)]/15 dark:bg-emerald-400/10 dark:ring-emerald-300/20', successText),
        msg?.error && cn('bg-[hsl(4_90%_97%)] ring-[hsl(4_70%_40%)]/15 dark:bg-rose-400/10 dark:ring-rose-300/20', errorText),
      )}
    >
      {msg ? (
        msg.error ? (
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
        ) : (
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden />
        )
      ) : null}
      <span className="min-w-0">{msg?.text ?? ''}</span>
    </p>
  )
}

/** Section ids of the profile page (SettingsNav targets). */
export const SETTINGS_SECTIONS = ['account', 'astro', 'email', 'password', 'danger'] as const
type SectionId = (typeof SETTINGS_SECTIONS)[number]

function Card({
  title,
  icon,
  description,
  tone = 'accent',
  children,
  id,
}: {
  title: ReactNode
  icon: ReactNode
  description?: ReactNode
  tone?: Tone
  children: ReactNode
  id?: SectionId
}) {
  const headingId = useId()
  return (
    <section
      id={id ? `settings-${id}` : undefined}
      aria-labelledby={headingId}
      className={cn(
        'relative isolate scroll-mt-28 overflow-hidden rounded-3xl bg-surface-raised shadow-[var(--shadow-card)] ring-1',
        tone === 'danger' ? 'ring-[hsl(4_70%_45%)]/20 dark:ring-rose-300/20' : 'ring-line',
      )}
    >
      <header className="flex items-start gap-4 border-b border-line px-5 py-5 sm:px-7">
        <IconTile tone={tone}>{icon}</IconTile>
        <div className="min-w-0 pt-0.5">
          <h2 id={headingId} className="text-xl text-ink sm:text-2xl">
            {title}
          </h2>
          {description ? <p className="mt-1 text-sm leading-relaxed text-ink-muted">{description}</p> : null}
        </div>
      </header>
      <div className="space-y-6 px-5 py-6 sm:px-7">{children}</div>
    </section>
  )
}

/** Footer row of a settings card: primary action + status toast. */
function Actions({ children }: { children: ReactNode }) {
  return (
    <div className="-mx-5 -mb-6 flex flex-col gap-3 border-t border-line bg-surface-sunken/60 px-5 py-4 sm:-mx-7 sm:flex-row sm:flex-wrap sm:items-center sm:px-7">
      {children}
    </div>
  )
}

// ---- Section nav (profile page) -----------------------------------------------------

const PASSWORD_TEXTS: Record<Locale, { title: string; current: string; invalid: string; tooMany: string }> = {
  de: {
    title: 'Passwort ändern',
    current: 'Aktuelles Passwort',
    invalid: 'Das aktuelle Passwort ist falsch.',
    tooMany: 'Zu viele Versuche. Bitte versuche es später erneut.',
  },
  en: {
    title: 'Change password',
    current: 'Current password',
    invalid: 'The current password is incorrect.',
    tooMany: 'Too many attempts. Please try again later.',
  },
  es: {
    title: 'Cambiar contraseña',
    current: 'Contraseña actual',
    invalid: 'La contraseña actual es incorrecta.',
    tooMany: 'Demasiados intentos. Inténtalo más tarde.',
  },
  it: {
    title: 'Cambia password',
    current: 'Password attuale',
    invalid: 'La password attuale non è corretta.',
    tooMany: 'Troppi tentativi. Riprova più tardi.',
  },
  fr: {
    title: 'Changer le mot de passe',
    current: 'Mot de passe actuel',
    invalid: 'Le mot de passe actuel est incorrect.',
    tooMany: 'Trop de tentatives. Réessaie plus tard.',
  },
  tr: {
    title: 'Şifreyi değiştir',
    current: 'Mevcut şifre',
    invalid: 'Mevcut şifre yanlış.',
    tooMany: 'Çok fazla deneme. Lütfen daha sonra tekrar dene.',
  },
}

/**
 * Sticky in-page navigation of the profile settings (horizontal chips on mobile, a
 * vertical list on wide screens); highlights the section in view.
 */
export function SettingsNav({ locale }: { locale: Locale }) {
  const { t } = useI18n()
  const [active, setActive] = useState<SectionId>('account')
  const items: { id: SectionId; label: string; icon: ReactNode }[] = [
    { id: 'account', label: t('profile.accountInfo'), icon: <User /> },
    { id: 'astro', label: t('astroProfile.title'), icon: <Sun /> },
    { id: 'email', label: t('settings.emailPreferences'), icon: <Mail /> },
    { id: 'password', label: PASSWORD_TEXTS[locale].title, icon: <KeyRound /> },
    { id: 'danger', label: t('dashboard.dangerZone'), icon: <AlertTriangle /> },
  ]
  useEffect(() => {
    const nodes = SETTINGS_SECTIONS.map((s) => document.getElementById(`settings-${s}`)).filter((n): n is HTMLElement => !!n)
    if (!nodes.length || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (visible) setActive(visible.target.id.replace('settings-', '') as SectionId)
      },
      { rootMargin: '-30% 0px -60% 0px' },
    )
    nodes.forEach((n) => io.observe(n))
    return () => io.disconnect()
  }, [])
  return (
    <nav
      aria-label={t('profile.title')}
      className="sticky top-[5.25rem] z-20 -mx-1 overflow-x-auto px-1 py-1 [scrollbar-width:none] lg:top-[5.75rem] [&::-webkit-scrollbar]:hidden"
    >
      <ul className="flex w-max gap-1 rounded-full bg-surface-sunken/90 p-1 ring-1 ring-line backdrop-blur-xl">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#settings-${item.id}`}
              aria-current={active === item.id ? 'true' : undefined}
              onClick={() => setActive(item.id)}
              className={cn(
                'flex h-11 items-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-semibold text-ink-muted no-underline transition hover:text-ink [&_svg]:size-4',
                active === item.id && 'bg-surface-raised text-ink shadow-[var(--shadow-card)] ring-1 ring-line',
                item.id === 'danger' && active !== item.id && 'hover:text-[hsl(4_70%_45%)] dark:hover:text-rose-300',
              )}
            >
              <span aria-hidden className={cn(active === item.id ? 'text-accent' : 'text-ink-muted')}>
                {item.icon}
              </span>
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

// ---- Account info -------------------------------------------------------------------

export interface AccountInfo {
  email: string
  emailVerified: boolean
  displayName: string | null
  preferredLanguage: Locale
}

/**
 * Email (read-only) + verification, display name, preferred language. Saving a new
 * language switches the UI to that language (v1 switchLanguage) by loading this page
 * in it.
 */
export function AccountSettings({ locale, account, variant, route }: { locale: Locale; account: AccountInfo; variant: 'profile' | 'dashboard'; route: Route }) {
  const { t } = useI18n()
  const id = useId()
  const [displayName, setDisplayName] = useState(account.displayName ?? '')
  // The stored language (it also sets the language of the e-mails), not the page being viewed:
  // saving the name on an English page must not switch a German member's e-mails to English.
  const [language, setLanguage] = useState<Locale>(account.preferredLanguage)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState<Msg>(null)

  const save = async () => {
    setSaving(true)
    setMsg(null)
    try {
      await memberApi.updateProfile({
        displayName: displayName.trim() || null,
        preferredLanguage: language,
      })
      if (language !== account.preferredLanguage && language !== locale) {
        window.location.assign(href(language, route))
        return
      }
      void successDialog({ icon: 'user', title: t('dialog.account.savedTitle'), description: t('dialog.account.savedText') })
    } catch {
      setMsg({
        text: `${t('profile.errorTitle')}: ${t('profile.errorDescription')}`,
        error: true,
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card
      id="account"
      icon={<User />}
      title={t('profile.accountInfo')}
      description={variant === 'profile' ? t('profile.accountInfoDescription') : t('dashboard.settingsDescription')}
    >
      <div className="grid gap-6 md:grid-cols-2">
        <Field id={`${id}-email`} label={t('auth.email')} icon={<Mail className="size-4 text-accent" aria-hidden />}>
          <input id={`${id}-email`} value={account.email} disabled readOnly className={inputClass} />
        </Field>
        <Field id={`${id}-name`} label={t('profile.displayName')} icon={<User className="size-4 text-accent" aria-hidden />}>
          <input
            id={`${id}-name`}
            value={displayName}
            maxLength={80}
            autoComplete="nickname"
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder={t('profile.displayNamePlaceholder')}
            className={inputClass}
          />
        </Field>
      </div>
      <EmailVerification locale={locale} email={account.email} verified={account.emailVerified} variant={variant} />
      <Field
        id={`${id}-lang`}
        label={t('profile.languagePreference')}
        icon={<Globe className="size-4 text-accent" aria-hidden />}
        hint={variant === 'profile' ? t('profile.languagePreferenceHint') : undefined}
        className="md:max-w-[calc(50%-0.75rem)]"
      >
        <Select id={`${id}-lang`} value={language} onChange={(e) => setLanguage(e.target.value as Locale)}>
          {LOCALES.map((l) => (
            <option key={l} value={l}>
              {FLAGS[l]} {LOCALE_NAMES[l].native}
            </option>
          ))}
        </Select>
      </Field>
      <Actions>
        <Button onClick={() => void save()} disabled={saving} className={variant === 'profile' ? 'w-full sm:w-auto' : undefined}>
          {saving ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> : <Check className="size-4" aria-hidden />}
          {saving ? t('common.saving') : t('profile.saveChanges')}
        </Button>
        <Status msg={msg} />
      </Actions>
    </Card>
  )
}

function EmailVerification({ locale, email, verified, variant }: { locale: Locale; email: string; verified: boolean; variant: 'profile' | 'dashboard' }) {
  const { t } = useI18n()
  const [sending, setSending] = useState(false)
  const [msg, setMsg] = useState<Msg>(null)
  const p = variant === 'profile'
  const resend = async () => {
    setSending(true)
    setMsg(null)
    try {
      await memberApi.resendVerification(email, locale)
      setMsg({
        text: p
          ? `${t('profile.verificationSentTitle')} – ${t('profile.verificationSentDescription')}`
          : `${t('dashboard.verificationEmailSent')} – ${t('dashboard.verificationEmailSentDescription')}`,
      })
    } catch (e) {
      setMsg({
        text: e instanceof Error ? e.message : p ? t('profile.verificationError') : t('dashboard.verificationEmailError'),
        error: true,
      })
    } finally {
      setSending(false)
    }
  }
  return (
    <div
      className={cn(
        'space-y-3 rounded-2xl p-4 ring-1 sm:p-5',
        verified ? 'bg-surface-sunken ring-line' : 'bg-[hsl(40_100%_96%)] ring-[hsl(30_80%_30%)]/15 dark:bg-amber-400/[0.07] dark:ring-amber-300/20',
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <IconTile tone={verified ? 'success' : 'sun'} size="sm">
            {verified ? <CheckCircle2 /> : <Mail />}
          </IconTile>
          <div className="min-w-0">
            <p className="text-sm font-bold text-ink">{p ? t('profile.emailVerification') : t('dashboard.emailVerification')}</p>
            <p className="text-xs leading-relaxed text-ink-muted">
              {verified
                ? p
                  ? t('profile.emailVerified')
                  : t('dashboard.emailVerified')
                : p
                  ? t('profile.emailNotVerifiedHint')
                  : t('dashboard.emailVerifyPrompt')}
            </p>
          </div>
        </div>
        <StatusPill status={verified ? 'success' : 'warning'} dot>
          {verified ? (p ? t('profile.verifiedBadge') : t('dashboard.verified')) : p ? t('profile.notVerifiedBadge') : t('dashboard.notVerified')}
        </StatusPill>
      </div>
      {!verified ? (
        <Button variant="secondary" size="sm" className="h-11" onClick={() => void resend()} disabled={sending}>
          {sending ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> : <Mail className="size-4" aria-hidden />}
          {sending ? (p ? t('contact.form.submitting') : t('dashboard.sending')) : p ? t('profile.resendVerification') : t('dashboard.resendVerification')}
        </Button>
      ) : null}
      <Status msg={msg} />
    </div>
  )
}

// ---- Astro profile ------------------------------------------------------------------

export interface AstroInfo {
  signs: { sun: string | null; moon: string | null; rising: string | null }
  birth: { date: string | null; time: string | null; place: string | null }
}

/** Manual sun / moon / rising signs and birth data (v1 Profile astro card + AstroProfile fields). */
export function AstroSettings({ locale, astro }: { locale: Locale; astro: AstroInfo }) {
  const { t } = useI18n()
  const id = useId()
  const [signs, setSigns] = useState(astro.signs)
  const [birth, setBirth] = useState(astro.birth)
  /** What the server holds (removing any of it asks first). */
  const [stored, setStored] = useState(astro)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState<Msg>(null)

  const save = async () => {
    // Clearing a sign or a birth detail that was stored is a removal: ask first.
    const removes =
      (['sun', 'moon', 'rising'] as const).some((k) => stored.signs[k] && !signs[k]) ||
      (['date', 'time', 'place'] as const).some((k) => stored.birth[k] && !String(birth[k] ?? '').trim())
    if (
      removes &&
      !(await confirmDialog({
        tone: 'danger',
        icon: 'trash',
        title: t('dialog.birth.removeTitle'),
        description: t('dialog.birth.removeText'),
        confirmLabel: t('dialog.birth.remove'),
      }))
    )
      return
    setSaving(true)
    setMsg(null)
    try {
      const update: ProfileUpdate = {
        signs: {
          sun: signs.sun || null,
          moon: signs.moon || null,
          rising: signs.rising || null,
        },
        birth: {
          date: birth.date || null,
          time: birth.time || null,
          place: birth.place?.trim() || null,
        },
      }
      await memberApi.updateProfile(update)
      setStored({ signs: update.signs as AstroInfo['signs'], birth: update.birth as AstroInfo['birth'] })
      toast(t('astroProfile.saved'))
    } catch {
      setMsg({
        text: `${t('profile.errorTitle')}: ${t('profile.errorDescription')}`,
        error: true,
      })
    } finally {
      setSaving(false)
    }
  }

  const signSelect = (kind: 'sun' | 'moon' | 'rising', label: string, icon: ReactNode) => (
    <Field id={`${id}-${kind}`} label={label} icon={icon}>
      <Select id={`${id}-${kind}`} value={signs[kind] ?? ''} onChange={(e) => setSigns((s) => ({ ...s, [kind]: e.target.value || null }))}>
        <option value="">{t('astroProfile.noSelection')}</option>
        {WESTERN_SIGNS.map((s) => (
          <option key={s} value={s}>
            {SYMBOLS[s]} {t(`zodiac.${s}`)}
          </option>
        ))}
      </Select>
    </Field>
  )

  return (
    <Card id="astro" tone="sun" icon={<Sun />} title={t('astroProfile.title')} description={t('astroProfile.subtitle')}>
      <div className="grid gap-5 sm:grid-cols-3">
        {signSelect('sun', t('astroProfile.sunSign'), <Sun className="size-4 text-[hsl(30_80%_34%)] dark:text-sun-300" aria-hidden />)}
        {signSelect('moon', t('astroProfile.moonSign'), <Moon className="size-4 text-accent" aria-hidden />)}
        {signSelect('rising', t('astroChart.risingSign'), <Sunrise className="size-4 text-[hsl(11_75%_38%)] dark:text-ember-300" aria-hidden />)}
      </div>
      <div className="grid gap-5 rounded-2xl bg-surface-sunken p-4 ring-1 ring-line sm:grid-cols-2 sm:p-5">
        <Field id={`${id}-date`} label={t('astroProfile.birthDate')} hint={t('astroProfile.birthDateHint')}>
          <input
            id={`${id}-date`}
            type="date"
            value={birth.date ?? ''}
            max="2100-12-31"
            onChange={(e) => setBirth((b) => ({ ...b, date: e.target.value || null }))}
            className={inputClass}
          />
        </Field>
        <Field id={`${id}-time`} label={t('astroProfile.birthTime')} hint={t('astroProfile.birthTimeHint')}>
          <input
            id={`${id}-time`}
            type="time"
            value={birth.time?.slice(0, 5) ?? ''}
            onChange={(e) => setBirth((b) => ({ ...b, time: e.target.value || null }))}
            className={inputClass}
          />
        </Field>
        <Field id={`${id}-place`} label={t('astroProfile.birthPlace')} hint={t('astroProfile.birthPlaceHint')} className="sm:col-span-2">
          <input
            id={`${id}-place`}
            value={birth.place ?? ''}
            maxLength={200}
            placeholder={t('astroProfile.birthPlacePlaceholder')}
            onChange={(e) => setBirth((b) => ({ ...b, place: e.target.value }))}
            className={inputClass}
          />
        </Field>
      </div>
      <div className="flex flex-col gap-3 rounded-2xl bg-accent-soft/60 p-4 ring-1 ring-accent/15 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-relaxed text-ink-muted">{t('astroProfile.profileHint')}</p>
        <Link href={href(locale, { key: 'astroProfile' })} className={buttonClass('secondary', 'sm', 'h-11 w-fit shrink-0')}>
          <Sparkles className="size-4 text-accent" aria-hidden />
          {t('astroProfile.advancedSettings')}
          <ChevronRight className="size-4" aria-hidden />
        </Link>
      </div>
      <Actions>
        <Button onClick={() => void save()} disabled={saving}>
          {saving ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> : <Check className="size-4" aria-hidden />}
          {saving ? t('common.saving') : t('profile.saveChanges')}
        </Button>
        <Status msg={msg} />
      </Actions>
    </Card>
  )
}

// ---- E-mail preferences + weekly impulse theme ----------------------------------------

export interface EmailPrefs {
  optIns: {
    weeklyImpulse: boolean
    monthlyMessage: boolean
    lunarEvents: boolean
    annualReading: boolean
    dailyHoroscope?: boolean
  }
  theme: 'general' | 'love' | 'career' | 'spirituality'
}

const OPT_INS = [
  {
    key: 'weeklyImpulse',
    label: 'settings.weeklyImpulseEmail',
    icon: Sparkles,
    tone: 'accent',
  },
  {
    key: 'monthlyMessage',
    label: 'settings.monthlyMessageEmail',
    icon: Moon,
    tone: 'ember',
  },
  {
    key: 'annualReading',
    label: 'settings.annualReadingEmail',
    icon: Star,
    tone: 'sun',
  },
  {
    key: 'lunarEvents',
    label: 'settings.lunarEventsEmail',
    icon: Moon,
    tone: 'accent',
  },
  // Label from src/features/newsletter/copy.ts (SETTINGS_COPY), not the translation tables.
  {
    key: 'dailyHoroscope',
    label: null,
    icon: Sun,
    tone: 'sun',
  },
] as const

const THEMES = [
  { value: 'general', icon: Sparkles },
  { value: 'love', icon: Heart },
  { value: 'career', icon: Briefcase },
  { value: 'spirituality', icon: Star },
] as const

/** v1: every toggle and the theme save immediately. */
export function EmailPreferences({ prefs }: { prefs: EmailPrefs }) {
  const { t, locale } = useI18n()
  const [optIns, setOptIns] = useState(prefs.optIns)
  const [theme, setTheme] = useState(prefs.theme)
  const [msg, setMsg] = useState<Msg>(null)

  const toggle = async (key: keyof EmailPrefs['optIns'], value: boolean) => {
    const before = optIns
    setOptIns({ ...optIns, [key]: value })
    setMsg(null)
    try {
      await memberApi.updateProfile({ emailOptIns: { [key]: value } })
      const option = OPT_INS.find((o) => o.key === key)
      const name = option?.label ? t(option.label) : SETTINGS_COPY[locale].label
      toast(t(value ? 'dialog.pref.on' : 'dialog.pref.off', { name }))
    } catch {
      setOptIns(before)
      setMsg({
        text: `${t('profile.errorTitle')}: ${t('profile.errorDescription')}`,
        error: true,
      })
    }
  }
  const pickTheme = async (value: EmailPrefs['theme']) => {
    if (value === theme) return
    const before = theme
    setTheme(value)
    setMsg(null)
    try {
      await memberApi.updateProfile({ weeklyImpulseTheme: value })
      toast(t('weeklyImpulse.themeChanged'))
    } catch {
      setTheme(before)
      setMsg({
        text: `${t('profile.errorTitle')}: ${t('profile.errorDescription')}`,
        error: true,
      })
    }
  }

  return (
    <Card id="email" icon={<Mail />} title={t('settings.emailPreferences')}>
      <ul className="divide-y divide-line overflow-hidden rounded-2xl ring-1 ring-line">
        {OPT_INS.map((o) => (
          <li key={o.key}>
            <label className="flex cursor-pointer items-center justify-between gap-4 bg-surface-raised p-4 transition hover:bg-surface-sunken/70 sm:px-5">
              <span className="flex min-w-0 flex-1 items-start gap-3">
                <IconTile tone={o.tone} size="sm">
                  <o.icon />
                </IconTile>
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-ink">{o.label ? t(o.label) : SETTINGS_COPY[locale].label}</span>
                  <span className="block text-xs leading-relaxed text-ink-muted">
                    {o.label ? t(`${o.label}Description`) : SETTINGS_COPY[locale].description}
                  </span>
                </span>
              </span>
              <input
                type="checkbox"
                role="switch"
                aria-checked={optIns[o.key] ?? false}
                checked={optIns[o.key] ?? false}
                onChange={(e) => void toggle(o.key, e.target.checked)}
                className="peer sr-only"
              />
              <span
                aria-hidden
                className="relative h-7 w-12 shrink-0 rounded-full bg-ink/15 shadow-inner transition peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--focus)] after:absolute after:left-1 after:top-1 after:size-5 after:rounded-full after:bg-white after:shadow-[0_1px_3px_hsl(42_80%_9%/0.3)] after:transition peer-checked:after:translate-x-5 dark:bg-white/15 dark:after:bg-ink-50 motion-reduce:transition-none motion-reduce:after:transition-none"
              />
            </label>
          </li>
        ))}
      </ul>

      <fieldset className="space-y-3">
        <legend className="font-serif text-lg text-ink">{t('settings.weeklyImpulseTheme')}</legend>
        <p className="text-sm text-ink-muted">{t('settings.weeklyImpulseThemeDescription')}</p>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t('settings.weeklyImpulseTheme')}>
          {THEMES.map(({ value, icon: Icon }) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={theme === value}
              data-on={theme === value}
              onClick={() => void pickTheme(value)}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-surface-raised px-4 text-sm font-semibold text-ink ring-1 ring-line transition hover:ring-accent/40 data-[on=true]:bg-accent data-[on=true]:text-accent-ink data-[on=true]:shadow-[var(--shadow-glow)] data-[on=true]:ring-accent"
            >
              <Icon className="size-4" aria-hidden />
              {t(`weeklyImpulse.theme.${value}`)}
            </button>
          ))}
        </div>
      </fieldset>
      <Status msg={msg} />
    </Card>
  )
}

// ---- Password ----------------------------------------------------------------------

export function PasswordChange({ locale }: { locale: Locale }) {
  const { t } = useI18n()
  const id = useId()
  const L = PASSWORD_TEXTS[locale]
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<Msg>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setMsg(null)
    if (next.length < 8) return setMsg({ text: t('auth.passwordTooShort'), error: true })
    if (next !== confirm) return setMsg({ text: t('auth.passwordsNoMatch'), error: true })
    setBusy(true)
    try {
      await memberApi.changePassword(current, next)
      setCurrent('')
      setNext('')
      setConfirm('')
      void successDialog({ icon: 'shield', title: t('dialog.password.savedTitle'), description: t('dialog.password.savedText') })
    } catch (err) {
      const code = err instanceof ApiError ? err.code : null
      setMsg({
        text: code === 'invalid_password' ? L.invalid : code === 'rate_limited' ? L.tooMany : t('auth.passwordResetError'),
        error: true,
      })
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card id="password" icon={<KeyRound />} title={L.title}>
      <form onSubmit={(e) => void submit(e)} className="space-y-6">
        <Field id={`${id}-cur`} label={L.current} className="md:max-w-[calc(50%-0.625rem)]">
          <input
            id={`${id}-cur`}
            type="password"
            autoComplete="current-password"
            required
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            className={inputClass}
          />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id={`${id}-new`} label={t('auth.newPassword')}>
            <input
              id={`${id}-new`}
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              placeholder={t('auth.newPasswordPlaceholder')}
              value={next}
              onChange={(e) => setNext(e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field id={`${id}-confirm`} label={t('auth.confirmNewPassword')}>
            <input
              id={`${id}-confirm`}
              type="password"
              autoComplete="new-password"
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className={inputClass}
            />
          </Field>
        </div>
        <Actions>
          <Button type="submit" variant="ink" disabled={busy || !current || !next}>
            {busy ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> : <KeyRound className="size-4" aria-hidden />}
            {L.title}
          </Button>
          <Status msg={msg} />
        </Actions>
      </form>
    </Card>
  )
}

// ---- Danger zone -------------------------------------------------------------------

/** Sign-out + account deletion with password confirmation (v1 delete-account). */
export function DangerZone({ locale }: { locale: Locale }) {
  const { t } = useI18n()
  const signOut = useSignOutSubmit(t('auth.logout'))
  const { user } = useAccount()
  const needsPassword = user?.hasPassword !== false
  const id = useId()
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<Msg>(null)
  const passwordRef = useRef<HTMLInputElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)

  const remove = async () => {
    if (needsPassword && !password) return setMsg({ text: t('dashboard.passwordRequired'), error: true })
    setBusy(true)
    setMsg(null)
    try {
      await memberApi.deleteAccount(password)
      setMsg({
        text: `${t('dashboard.accountDeleted')} – ${t('dashboard.accountDeletedDescription')}`,
      })
      window.location.assign(href(locale, { key: 'home' }))
    } catch (err) {
      const code = err instanceof ApiError ? err.code : null
      setMsg({
        text: code === 'invalid_password' ? PASSWORD_TEXTS[locale].invalid : t('dashboard.deleteError'),
        error: true,
      })
      setBusy(false)
    }
  }

  return (
    <Card id="danger" tone="danger" icon={<AlertTriangle />} title={t('dashboard.dangerZone')}>
      <div className="divide-y divide-line overflow-hidden rounded-2xl ring-1 ring-line">
        <div className="flex flex-col gap-3 bg-surface-raised p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="min-w-0">
            <p className="font-bold text-ink">{t('auth.logout')}</p>
            <p className="text-sm text-ink-muted">{t('dashboard.logoutDescription')}</p>
          </div>
          <form action="/api/auth/signout" method="post" onSubmit={signOut}>
            <Button type="submit" variant="secondary" className="w-fit shrink-0">
              <LogOut className="size-4" aria-hidden />
              {t('auth.logout')}
            </Button>
          </form>
        </div>

        <div className="flex flex-col gap-3 bg-[hsl(4_90%_98%)] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 dark:bg-rose-400/[0.06]">
          <div className="min-w-0">
            <p className={cn('font-bold', errorText)}>{t('dashboard.deleteAccount')}</p>
            <p className="text-sm text-ink-muted">{t('dashboard.deleteAccountDescription')}</p>
          </div>
          <Button className={cn('w-fit shrink-0', dangerButton)} aria-haspopup="dialog" onClick={() => setOpen(true)}>
            <Trash2 className="size-4" aria-hidden />
            {t('dashboard.deleteAccount')}
          </Button>
          <DialogShell
            open={open}
            onOpenChange={(o) => {
              if (busy) return
              setOpen(o)
              if (!o) {
                setPassword('')
                setMsg(null)
              }
            }}
            role="alertdialog"
            tone="danger"
            icon="trash"
            title={t('dashboard.deleteAccountConfirmTitle')}
            description={t('dashboard.deleteAccountConfirm')}
            initialFocus={needsPassword ? passwordRef : cancelRef}
          >
            <form
              className="space-y-4 text-left"
              onSubmit={(e) => {
                e.preventDefault()
                void remove()
              }}
            >
              {needsPassword ? (
                <Field id={`${id}-pw`} label={t('dashboard.enterPassword')}>
                  <input
                    ref={passwordRef}
                    id={`${id}-pw`}
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t('auth.password')}
                    className={inputClass}
                  />
                </Field>
              ) : null}
              <Status msg={msg} />
              <div className={cn(dialogActions, 'mt-2')}>
                <button type="submit" disabled={busy || (needsPassword && !password)} className={dialogButton.danger}>
                  {busy ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> : null}
                  {t('dashboard.confirmDelete')}
                </button>
                <DialogClose ref={cancelRef} className={dialogButton.secondary} disabled={busy}>
                  {t('common.cancel')}
                </DialogClose>
              </div>
            </form>
          </DialogShell>
        </div>
      </div>
    </Card>
  )
}
