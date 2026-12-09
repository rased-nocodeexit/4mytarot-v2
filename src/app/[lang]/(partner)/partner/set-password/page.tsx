import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { KeyRound, Loader2 } from 'lucide-react'
import { Suspense } from 'react'
import { getDb } from '@/db/client'
import { SetPasswordForm } from '@/features/affiliate/portal/SetPasswordForm.client'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { privateMetadata } from '@/seo/metadata'
import { Logo } from '@/ui/Logo'
import { passwordLinkPath, readLinkToken } from '@/server/auth/linkToken'
import { hashToken } from '@/server/auth/session'

/** v1 PartnerSetPassword texts (v1 shipped German and English only; v2 adds fr, it, es and tr). */
const STRINGS = {
  de: {
    title: 'Passwort festlegen',
    subtitle: 'Lege dein Passwort fest, um dein Partner-Dashboard zu öffnen.',
    password: 'Neues Passwort',
    confirm: 'Passwort bestätigen',
    submit: 'Passwort speichern',
    mismatch: 'Die Passwörter stimmen nicht überein.',
    tooShort: 'Das Passwort muss mindestens 8 Zeichen lang sein.',
    invalidLink: 'Dieser Link ist ungültig oder abgelaufen. Bitte fordere einen neuen an.',
    saved: 'Passwort gespeichert. Willkommen!',
    error: 'Passwort konnte nicht gespeichert werden.',
    validating: 'Link wird geprüft…',
  },
  en: {
    title: 'Set your password',
    subtitle: 'Set your password to open your partner dashboard.',
    password: 'New password',
    confirm: 'Confirm password',
    submit: 'Save password',
    mismatch: 'The passwords do not match.',
    tooShort: 'The password must be at least 8 characters.',
    invalidLink: 'This link is invalid or has expired. Please request a new one.',
    saved: 'Password saved. Welcome!',
    error: 'Could not save the password.',
    validating: 'Validating link…',
  },
  fr: {
    title: 'Définir ton mot de passe',
    subtitle: 'Définis ton mot de passe pour ouvrir ton tableau de bord partenaire.',
    password: 'Nouveau mot de passe',
    confirm: 'Confirmer le mot de passe',
    submit: 'Enregistrer le mot de passe',
    mismatch: 'Les mots de passe ne correspondent pas.',
    tooShort: 'Le mot de passe doit contenir au moins 8 caractères.',
    invalidLink: 'Ce lien n’est pas valide ou a expiré. Demande-en un nouveau.',
    saved: 'Mot de passe enregistré. Bienvenue !',
    error: 'Impossible d’enregistrer le mot de passe.',
    validating: 'Vérification du lien…',
  },
  it: {
    title: 'Imposta la tua password',
    subtitle: 'Imposta la password per aprire la tua dashboard partner.',
    password: 'Nuova password',
    confirm: 'Conferma password',
    submit: 'Salva password',
    mismatch: 'Le password non coincidono.',
    tooShort: 'La password deve contenere almeno 8 caratteri.',
    invalidLink: 'Questo link non è valido o è scaduto. Richiedine uno nuovo.',
    saved: 'Password salvata. Benvenuto!',
    error: 'Impossibile salvare la password.',
    validating: 'Verifica del link…',
  },
  es: {
    title: 'Crea tu contraseña',
    subtitle: 'Crea tu contraseña para abrir tu panel de socio.',
    password: 'Nueva contraseña',
    confirm: 'Confirmar contraseña',
    submit: 'Guardar contraseña',
    mismatch: 'Las contraseñas no coinciden.',
    tooShort: 'La contraseña debe tener al menos 8 caracteres.',
    invalidLink: 'Este enlace no es válido o ha caducado. Solicita uno nuevo.',
    saved: 'Contraseña guardada. ¡Te damos la bienvenida!',
    error: 'No se pudo guardar la contraseña.',
    validating: 'Comprobando el enlace…',
  },
  tr: {
    title: 'Şifreni belirle',
    subtitle: 'Partner panelini açmak için şifreni belirle.',
    password: 'Yeni şifre',
    confirm: 'Şifreyi onayla',
    submit: 'Şifreyi kaydet',
    mismatch: 'Şifreler eşleşmiyor.',
    tooShort: 'Şifre en az 8 karakter olmalıdır.',
    invalidLink: 'Bu bağlantı geçersiz veya süresi dolmuş. Lütfen yeni bir bağlantı iste.',
    saved: 'Şifre kaydedildi. Hoş geldin!',
    error: 'Şifre kaydedilemedi.',
    validating: 'Bağlantı kontrol ediliyor…',
  },
} satisfies Record<Locale, Record<string, string>>
const stringsFor = (locale: Locale) => STRINGS[locale]

type Props = PageProps<'/[lang]/partner/set-password'>

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang } = await props.params
  if (!isLocale(lang)) return {}
  return privateMetadata(stringsFor(lang).title)
}

/** Checks the one-time token from the approval mail without consuming it. */
async function TokenGate({ locale, searchParams }: { locale: Locale; searchParams: Props['searchParams'] }) {
  const L = stringsFor(locale)
  const sp = await searchParams
  // The token lives in the link cookie (src/server/auth/linkToken.ts), never in this URL; a
  // link from an older mail with ?token= goes through /api/auth/link/ first.
  if (typeof sp.token === 'string') redirect(passwordLinkPath('partner', sp.token, locale))
  const token = (await readLinkToken()) ?? ''
  const valid =
    token.length >= 20 &&
    Boolean(
      await (
        await getDb()
      )
        .collection<{ _id: string; type: string; expiresAt: Date }>('authTokens')
        .findOne({ _id: hashToken(token), type: 'reset_password', expiresAt: { $gt: new Date() } }, { projection: { _id: 1 } }),
    )
  if (!valid) {
    return (
      <p
        role="alert"
        className="rounded-2xl bg-[hsl(4_90%_97%)] px-4 py-5 text-center text-sm font-medium text-[hsl(4_70%_42%)] ring-1 ring-[hsl(4_70%_40%)]/15 dark:bg-rose-400/10 dark:text-rose-300 dark:ring-rose-300/20"
      >
        {L.invalidLink}
      </p>
    )
  }
  return <SetPasswordForm token={token} strings={L} dashboardHref={href(locale, { key: 'partnerArea', section: 'dashboard' })} />
}

export default async function PartnerSetPasswordPage(props: Props) {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  const L = stringsFor(lang)
  return (
    <main id="main" className="relative isolate flex min-h-dvh flex-col items-center justify-center gap-8 overflow-x-clip px-4 py-10">
      <div aria-hidden className="lumen-aurora pointer-events-none absolute -inset-x-40 -top-40 -z-10 h-[34rem] opacity-70 blur-3xl" />
      <div aria-hidden className="lumen-dots pointer-events-none absolute inset-0 -z-10 opacity-60" />
      <Logo eager />
      <div className="w-full max-w-md rounded-3xl bg-surface-raised p-6 shadow-[var(--shadow-float)] ring-1 ring-line sm:p-9">
        <header className="mb-7 text-center">
          <span className="mx-auto mb-5 grid size-14 place-items-center rounded-2xl bg-[linear-gradient(135deg,var(--color-uv-500),var(--color-uv-700))] text-white shadow-[var(--shadow-glow)] dark:bg-[linear-gradient(135deg,var(--color-uv-300),var(--color-uv-500))] dark:text-ink-950">
            <KeyRound className="size-6" aria-hidden />
          </span>
          <h1 className="text-[2.1rem] font-[450] leading-[1.05] tracking-[-0.02em] text-ink">{L.title}</h1>
          <p className="mt-2 text-ink-muted">{L.subtitle}</p>
        </header>
        <Suspense
          fallback={
            <p role="status" className="flex items-center justify-center gap-2 py-8 text-ink-muted">
              <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> {L.validating}
            </p>
          }
        >
          <TokenGate locale={lang} searchParams={props.searchParams} />
        </Suspense>
      </div>
    </main>
  )
}
