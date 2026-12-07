import 'server-only'
import type { User } from '@/db/schemas/users'
import type { Locale } from '@/routes/locales'
import { absoluteUrl } from '@/seo/site'
import { brandedEmail, sendMail } from '@/server/mailer'
import { passwordLinkPath } from './linkToken'
import { getResetEmailContent } from './resetEmail'

const VERIFY: Record<Locale, { subject: string; heading: string; intro: string; codeHint: string; button: string; foot: string }> = {
  de: {
    subject: 'Bestätige deine E-Mail-Adresse – 4mytarot.com',
    heading: 'Willkommen bei 4mytarot',
    intro: 'Bitte bestätige deine E-Mail-Adresse, damit wir dein Konto aktivieren können.',
    codeHint: 'Gib diesen Code auf der Website ein oder klicke auf den Button:',
    button: 'E-Mail bestätigen',
    foot: 'Der Link und der Code sind 24 Stunden gültig. Falls du dich nicht registriert hast, kannst du diese E-Mail ignorieren.',
  },
  en: {
    subject: 'Confirm your email address – 4mytarot.com',
    heading: 'Welcome to 4mytarot',
    intro: 'Please confirm your email address so we can activate your account.',
    codeHint: 'Enter this code on the website or click the button:',
    button: 'Confirm email',
    foot: 'The link and code are valid for 24 hours. If you did not sign up, you can ignore this email.',
  },
  es: {
    subject: 'Confirma tu dirección de correo – 4mytarot.com',
    heading: 'Bienvenido a 4mytarot',
    intro: 'Confirma tu dirección de correo para que podamos activar tu cuenta.',
    codeHint: 'Introduce este código en la web o haz clic en el botón:',
    button: 'Confirmar correo',
    foot: 'El enlace y el código son válidos durante 24 horas. Si no te has registrado, ignora este correo.',
  },
  it: {
    subject: 'Conferma il tuo indirizzo email – 4mytarot.com',
    heading: 'Benvenuto su 4mytarot',
    intro: 'Conferma il tuo indirizzo email per attivare il tuo account.',
    codeHint: 'Inserisci questo codice sul sito o clicca sul pulsante:',
    button: 'Conferma email',
    foot: 'Il link e il codice sono validi per 24 ore. Se non ti sei registrato, ignora questa email.',
  },
  fr: {
    subject: 'Confirmez votre adresse e-mail – 4mytarot.com',
    heading: 'Bienvenue sur 4mytarot',
    intro: 'Merci de confirmer votre adresse e-mail pour activer votre compte.',
    codeHint: 'Saisissez ce code sur le site ou cliquez sur le bouton :',
    button: 'Confirmer l’e-mail',
    foot: 'Le lien et le code sont valables 24 heures. Si vous ne vous êtes pas inscrit, ignorez cet e-mail.',
  },
  tr: {
    subject: 'E-posta adresini onayla – 4mytarot.com',
    heading: '4mytarot’a hoş geldin',
    intro: 'Hesabını etkinleştirebilmemiz için lütfen e-posta adresini onayla.',
    codeHint: 'Bu kodu web sitesine gir veya butona tıkla:',
    button: 'E-postayı onayla',
    foot: 'Bağlantı ve kod 24 saat geçerlidir. Kayıt olmadıysan bu e-postayı yok sayabilirsin.',
  },
}

/** Subject, HTML and text of the verification mail (also used by the admin preview). */
export function verificationEmail(locale: Locale, token: string, code: string) {
  const T = VERIFY[locale]
  const url = absoluteUrl(`/api/auth/verify/?token=${encodeURIComponent(token)}&lang=${locale}`)
  return {
    subject: T.subject,
    html: brandedEmail({ lang: locale, heading: T.heading, paragraphs: [T.intro, T.codeHint], code, button: { label: T.button, url }, footnote: T.foot }),
    text: `${T.intro}\n\n${code}\n\n${url}\n\n${T.foot}`,
  }
}

export async function sendVerificationEmail(user: User, locale: Locale, token: string, code: string) {
  return sendMail({ type: 'email_verification', to: user.email, userId: user._id, ...verificationEmail(locale, token, code) })
}

export async function sendPasswordResetEmail(user: User, locale: Locale, token: string) {
  const link = absoluteUrl(passwordLinkPath('reset', token, locale))
  const content = getResetEmailContent(locale, link)
  return sendMail({ type: 'password_reset', to: user.email, userId: user._id, subject: content.subject, html: content.html })
}
