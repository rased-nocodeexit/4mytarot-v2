/**
 * Partner/affiliate transactional e-mails in all six languages (texts verbatim from v1
 * supabase/functions/common/partnerEmails.ts), rendered with the shared branded shell.
 * Every caller value (name from the public form, code, links) is escaped by brandedEmail.
 */
import 'server-only'
import { isLocale, type Locale } from '@/routes/locales'
import { brandedEmail } from '@/server/mailer'

export interface PartnerEmail {
  subject: string
  html: string
}

export const partnerLang = (l?: string | null): Locale => (l && isLocale(l) ? l : 'de')

const RECEIVED: Record<Locale, { subject: string; heading: (n: string) => string; intro: string; outro: string }> = {
  de: {
    subject: 'Wir haben deine Partner-Bewerbung erhalten',
    heading: (n) => `Danke, ${n}!`,
    intro: 'Wir haben deine Bewerbung für das 4mytarot.com Partnerprogramm erhalten und prüfen sie in Kürze. Nach der Freischaltung erhältst du eine weitere E-Mail mit deinem persönlichen Rabattcode und einem Link, um dein Passwort festzulegen.',
    outro: 'Falls du diese Bewerbung nicht abgeschickt hast, kannst du diese E-Mail ignorieren.',
  },
  en: {
    subject: 'We received your partner application',
    heading: (n) => `Thanks, ${n}!`,
    intro: 'We have received your application for the 4mytarot.com partner program and will review it shortly. Once approved, you will get another email with your personal discount code and a link to set your password.',
    outro: 'If you did not submit this application, you can ignore this email.',
  },
  es: {
    subject: 'Hemos recibido tu solicitud de socio',
    heading: (n) => `¡Gracias, ${n}!`,
    intro: 'Hemos recibido tu solicitud para el programa de socios de 4mytarot.com y la revisaremos en breve. Una vez aprobada, recibirás otro correo con tu código de descuento personal y un enlace para establecer tu contraseña.',
    outro: 'Si no enviaste esta solicitud, puedes ignorar este correo.',
  },
  it: {
    subject: 'Abbiamo ricevuto la tua candidatura partner',
    heading: (n) => `Grazie, ${n}!`,
    intro: 'Abbiamo ricevuto la tua candidatura per il programma partner di 4mytarot.com e la esamineremo a breve. Dopo l’approvazione riceverai un’altra e-mail con il tuo codice sconto personale e un link per impostare la password.',
    outro: 'Se non hai inviato tu questa candidatura, puoi ignorare questa e-mail.',
  },
  fr: {
    subject: 'Nous avons bien reçu votre candidature partenaire',
    heading: (n) => `Merci, ${n} !`,
    intro: 'Nous avons bien reçu votre candidature au programme partenaire de 4mytarot.com et l’examinerons prochainement. Une fois approuvée, vous recevrez un autre e-mail avec votre code de réduction personnel et un lien pour définir votre mot de passe.',
    outro: 'Si vous n’êtes pas à l’origine de cette candidature, vous pouvez ignorer cet e-mail.',
  },
  tr: {
    subject: 'Ortaklık başvurunuzu aldık',
    heading: (n) => `Teşekkürler, ${n}!`,
    intro: '4mytarot.com ortaklık programına yaptığınız başvuruyu aldık ve kısa süre içinde inceleyeceğiz. Onaylandığında, kişisel indirim kodunuzu ve şifrenizi belirlemeniz için bir bağlantı içeren başka bir e-posta alacaksınız.',
    outro: 'Bu başvuruyu siz yapmadıysanız, bu e-postayı yok sayabilirsiniz.',
  },
}

export function receivedEmail(lang: string | null | undefined, firstName: string): PartnerEmail {
  const l = partnerLang(lang)
  const t = RECEIVED[l]
  return { subject: t.subject, html: brandedEmail({ lang: l, heading: t.heading(firstName), paragraphs: [t.intro], footnote: t.outro }) }
}

const APPROVED: Record<Locale, { subject: string; heading: (n: string) => string; intro: string; codeLabel: string; linkLabel: string; cta: string; outro: string }> = {
  de: {
    subject: 'Dein 4mytarot Partner-Konto ist freigeschaltet',
    heading: (n) => `Willkommen an Bord, ${n}!`,
    intro: 'Deine Partner-Bewerbung wurde freigeschaltet. Hier sind deine Daten:',
    codeLabel: 'Dein Rabattcode',
    linkLabel: 'Dein persönlicher Link',
    cta: 'Passwort festlegen',
    outro: 'Klicke oben, um dein Passwort festzulegen und auf dein Partner-Dashboard zuzugreifen.',
  },
  en: {
    subject: 'Your 4mytarot partner account is approved',
    heading: (n) => `Welcome aboard, ${n}!`,
    intro: 'Your partner application has been approved. Here are your details:',
    codeLabel: 'Your discount code',
    linkLabel: 'Your personal link',
    cta: 'Set your password',
    outro: 'Click the button above to set your password and access your partner dashboard.',
  },
  es: {
    subject: 'Tu cuenta de socio de 4mytarot está aprobada',
    heading: (n) => `¡Bienvenido a bordo, ${n}!`,
    intro: 'Tu solicitud de socio ha sido aprobada. Estos son tus datos:',
    codeLabel: 'Tu código de descuento',
    linkLabel: 'Tu enlace personal',
    cta: 'Establecer tu contraseña',
    outro: 'Haz clic en el botón de arriba para establecer tu contraseña y acceder a tu panel de socio.',
  },
  it: {
    subject: 'Il tuo account partner 4mytarot è stato approvato',
    heading: (n) => `Benvenuto a bordo, ${n}!`,
    intro: 'La tua candidatura partner è stata approvata. Ecco i tuoi dati:',
    codeLabel: 'Il tuo codice sconto',
    linkLabel: 'Il tuo link personale',
    cta: 'Imposta la password',
    outro: 'Clicca sul pulsante qui sopra per impostare la password e accedere alla tua dashboard partner.',
  },
  fr: {
    subject: 'Votre compte partenaire 4mytarot est approuvé',
    heading: (n) => `Bienvenue à bord, ${n} !`,
    intro: 'Votre candidature partenaire a été approuvée. Voici vos informations :',
    codeLabel: 'Votre code de réduction',
    linkLabel: 'Votre lien personnel',
    cta: 'Définir votre mot de passe',
    outro: 'Cliquez sur le bouton ci-dessus pour définir votre mot de passe et accéder à votre tableau de bord partenaire.',
  },
  tr: {
    subject: '4mytarot ortak hesabınız onaylandı',
    heading: (n) => `Aramıza hoş geldin, ${n}!`,
    intro: 'Ortaklık başvurunuz onaylandı. İşte bilgileriniz:',
    codeLabel: 'İndirim kodunuz',
    linkLabel: 'Kişisel bağlantınız',
    cta: 'Şifrenizi belirleyin',
    outro: 'Şifrenizi belirlemek ve ortak panelinize erişmek için yukarıdaki düğmeye tıklayın.',
  },
}

export const trackingLinkFor = (siteUrl: string, code: string) => `${siteUrl.replace(/\/$/, '')}/?code=${encodeURIComponent(code)}`

export function approvedEmail(lang: string | null | undefined, firstName: string, code: string, setPasswordUrl: string, siteUrl: string): PartnerEmail {
  const l = partnerLang(lang)
  const t = APPROVED[l]
  return {
    subject: t.subject,
    html: brandedEmail({
      lang: l,
      heading: t.heading(firstName),
      paragraphs: [t.intro, `${t.codeLabel}:`],
      code,
      button: { label: t.cta, url: setPasswordUrl },
      footnote: `${t.linkLabel}: ${trackingLinkFor(siteUrl, code)} — ${t.outro}`,
    }),
  }
}

const REJECTED: Record<Locale, { subject: string; heading: (n: string) => string; intro: string; outro: string }> = {
  de: {
    subject: 'Zu deiner 4mytarot Partner-Bewerbung',
    heading: (n) => `Hallo ${n},`,
    intro: 'vielen Dank für dein Interesse am 4mytarot Partnerprogramm. Nach Prüfung können wir deine Bewerbung derzeit leider nicht freischalten.',
    outro: 'Bei Fragen antworte einfach auf diese E-Mail.',
  },
  en: {
    subject: 'Update on your 4mytarot partner application',
    heading: (n) => `Hello ${n},`,
    intro: 'thank you for your interest in the 4mytarot partner program. After review, we are unable to approve your application at this time.',
    outro: 'If you have any questions, just reply to this email.',
  },
  es: {
    subject: 'Sobre tu solicitud de socio de 4mytarot',
    heading: (n) => `Hola ${n},`,
    intro: 'gracias por tu interés en el programa de socios de 4mytarot. Tras la revisión, no podemos aprobar tu solicitud en este momento.',
    outro: 'Si tienes alguna pregunta, responde a este correo.',
  },
  it: {
    subject: 'Aggiornamento sulla tua candidatura partner 4mytarot',
    heading: (n) => `Ciao ${n},`,
    intro: 'grazie per il tuo interesse nel programma partner di 4mytarot. Dopo la valutazione, al momento non possiamo approvare la tua candidatura.',
    outro: 'Per qualsiasi domanda, rispondi semplicemente a questa e-mail.',
  },
  fr: {
    subject: 'Concernant votre candidature partenaire 4mytarot',
    heading: (n) => `Bonjour ${n},`,
    intro: 'merci de votre intérêt pour le programme partenaire de 4mytarot. Après examen, nous ne sommes pas en mesure d’approuver votre candidature pour le moment.',
    outro: 'Pour toute question, répondez simplement à cet e-mail.',
  },
  tr: {
    subject: '4mytarot ortaklık başvurunuz hakkında',
    heading: (n) => `Merhaba ${n},`,
    intro: '4mytarot ortaklık programına gösterdiğiniz ilgi için teşekkür ederiz. İnceleme sonrasında başvurunuzu şu anda onaylayamıyoruz.',
    outro: 'Sorularınız için bu e-postayı yanıtlamanız yeterlidir.',
  },
}

export function rejectedEmail(lang: string | null | undefined, firstName: string): PartnerEmail {
  const l = partnerLang(lang)
  const t = REJECTED[l]
  return { subject: t.subject, html: brandedEmail({ lang: l, heading: t.heading(firstName), paragraphs: [t.intro], footnote: t.outro }) }
}

const PAUSED: Record<Locale, { subject: string; heading: (n: string) => string; intro: string; outro: string }> = {
  de: {
    subject: 'Dein 4mytarot Partner-Konto wurde pausiert',
    heading: (n) => `Hallo ${n},`,
    intro: 'dein Partner-Konto wurde vorübergehend pausiert. Dein Rabattcode ist derzeit inaktiv. Wir melden uns, falls sich etwas ändert.',
    outro: 'Bei Fragen antworte einfach auf diese E-Mail.',
  },
  en: {
    subject: 'Your 4mytarot partner account has been paused',
    heading: (n) => `Hello ${n},`,
    intro: 'your partner account has been temporarily paused. Your discount code is currently inactive. We will let you know if anything changes.',
    outro: 'If you have any questions, just reply to this email.',
  },
  es: {
    subject: 'Tu cuenta de socio de 4mytarot ha sido pausada',
    heading: (n) => `Hola ${n},`,
    intro: 'tu cuenta de socio ha sido pausada temporalmente. Tu código de descuento está inactivo por ahora. Te avisaremos si algo cambia.',
    outro: 'Si tienes alguna pregunta, responde a este correo.',
  },
  it: {
    subject: 'Il tuo account partner 4mytarot è stato sospeso',
    heading: (n) => `Ciao ${n},`,
    intro: 'il tuo account partner è stato temporaneamente sospeso. Il tuo codice sconto è attualmente inattivo. Ti avviseremo se qualcosa cambia.',
    outro: 'Per qualsiasi domanda, rispondi semplicemente a questa e-mail.',
  },
  fr: {
    subject: 'Votre compte partenaire 4mytarot a été suspendu',
    heading: (n) => `Bonjour ${n},`,
    intro: 'votre compte partenaire a été temporairement suspendu. Votre code de réduction est actuellement inactif. Nous vous préviendrons en cas de changement.',
    outro: 'Pour toute question, répondez simplement à cet e-mail.',
  },
  tr: {
    subject: '4mytarot ortak hesabınız duraklatıldı',
    heading: (n) => `Merhaba ${n},`,
    intro: 'ortak hesabınız geçici olarak duraklatıldı. İndirim kodunuz şu anda etkin değil. Bir değişiklik olursa sizi bilgilendireceğiz.',
    outro: 'Sorularınız için bu e-postayı yanıtlamanız yeterlidir.',
  },
}

export function pausedEmail(lang: string | null | undefined, firstName: string): PartnerEmail {
  const l = partnerLang(lang)
  const t = PAUSED[l]
  return { subject: t.subject, html: brandedEmail({ lang: l, heading: t.heading(firstName), paragraphs: [t.intro], footnote: t.outro }) }
}

const REACTIVATED: Record<Locale, { subject: string; heading: (n: string) => string; intro: string; codeLabel: string; linkLabel: string; outro: string }> = {
  de: {
    subject: 'Dein 4mytarot Partner-Konto ist wieder aktiv',
    heading: (n) => `Willkommen zurück, ${n}!`,
    intro: 'dein Partner-Konto wurde wieder aktiviert und dein Rabattcode ist erneut aktiv.',
    codeLabel: 'Dein Rabattcode',
    linkLabel: 'Dein persönlicher Link',
    outro: 'Du kannst jederzeit auf dein Partner-Dashboard zugreifen.',
  },
  en: {
    subject: 'Your 4mytarot partner account is active again',
    heading: (n) => `Welcome back, ${n}!`,
    intro: 'your partner account has been reactivated and your discount code is active again.',
    codeLabel: 'Your discount code',
    linkLabel: 'Your personal link',
    outro: 'You can access your partner dashboard anytime.',
  },
  es: {
    subject: 'Tu cuenta de socio de 4mytarot vuelve a estar activa',
    heading: (n) => `¡Bienvenido de nuevo, ${n}!`,
    intro: 'tu cuenta de socio ha sido reactivada y tu código de descuento vuelve a estar activo.',
    codeLabel: 'Tu código de descuento',
    linkLabel: 'Tu enlace personal',
    outro: 'Puedes acceder a tu panel de socio cuando quieras.',
  },
  it: {
    subject: 'Il tuo account partner 4mytarot è di nuovo attivo',
    heading: (n) => `Bentornato, ${n}!`,
    intro: 'il tuo account partner è stato riattivato e il tuo codice sconto è di nuovo attivo.',
    codeLabel: 'Il tuo codice sconto',
    linkLabel: 'Il tuo link personale',
    outro: 'Puoi accedere alla tua dashboard partner in qualsiasi momento.',
  },
  fr: {
    subject: 'Votre compte partenaire 4mytarot est de nouveau actif',
    heading: (n) => `Bon retour, ${n} !`,
    intro: 'votre compte partenaire a été réactivé et votre code de réduction est de nouveau actif.',
    codeLabel: 'Votre code de réduction',
    linkLabel: 'Votre lien personnel',
    outro: 'Vous pouvez accéder à votre tableau de bord partenaire à tout moment.',
  },
  tr: {
    subject: '4mytarot ortak hesabınız yeniden aktif',
    heading: (n) => `Tekrar hoş geldin, ${n}!`,
    intro: 'ortak hesabınız yeniden etkinleştirildi ve indirim kodunuz tekrar aktif.',
    codeLabel: 'İndirim kodunuz',
    linkLabel: 'Kişisel bağlantınız',
    outro: 'Ortak panelinize istediğiniz zaman erişebilirsiniz.',
  },
}

export function reactivatedEmail(lang: string | null | undefined, firstName: string, code: string | null, siteUrl: string): PartnerEmail {
  const l = partnerLang(lang)
  const t = REACTIVATED[l]
  return {
    subject: t.subject,
    html: brandedEmail({
      lang: l,
      heading: t.heading(firstName),
      paragraphs: code ? [t.intro, `${t.codeLabel}:`] : [t.intro],
      code: code ?? undefined,
      footnote: code ? `${t.linkLabel}: ${trackingLinkFor(siteUrl, code)} — ${t.outro}` : t.outro,
    }),
  }
}

const PAYOUT_CHANGED: Record<Locale, { subject: string; heading: (n: string) => string; intro: string; outro: string }> = {
  de: {
    subject: 'Deine Auszahlungsdaten wurden geändert',
    heading: (n) => `Hallo ${n},`,
    intro: 'die Auszahlungsdaten (IBAN bzw. PayPal) in deinem 4mytarot Partner-Konto wurden soeben geändert.',
    outro: 'Warst du das nicht? Dann antworte bitte sofort auf diese E-Mail und ändere dein Passwort.',
  },
  en: {
    subject: 'Your payout details were changed',
    heading: (n) => `Hi ${n},`,
    intro: 'the payout details (IBAN or PayPal) of your 4mytarot partner account have just been changed.',
    outro: 'Was this not you? Please reply to this e-mail right away and change your password.',
  },
  es: {
    subject: 'Tus datos de pago han cambiado',
    heading: (n) => `Hola ${n}:`,
    intro: 'los datos de pago (IBAN o PayPal) de tu cuenta de socio de 4mytarot acaban de cambiar.',
    outro: '¿No fuiste tú? Responde enseguida a este correo y cambia tu contraseña.',
  },
  it: {
    subject: 'I tuoi dati di pagamento sono stati modificati',
    heading: (n) => `Ciao ${n},`,
    intro: 'i dati di pagamento (IBAN o PayPal) del tuo account partner 4mytarot sono appena stati modificati.',
    outro: 'Non sei stato tu? Rispondi subito a questa e-mail e cambia la password.',
  },
  fr: {
    subject: 'Tes coordonnées de paiement ont été modifiées',
    heading: (n) => `Bonjour ${n},`,
    intro: 'les coordonnées de paiement (IBAN ou PayPal) de ton compte partenaire 4mytarot viennent d’être modifiées.',
    outro: 'Ce n’était pas toi ? Réponds tout de suite à cet e-mail et change ton mot de passe.',
  },
  tr: {
    subject: 'Ödeme bilgilerin değiştirildi',
    heading: (n) => `Merhaba ${n},`,
    intro: '4mytarot iş ortağı hesabındaki ödeme bilgileri (IBAN veya PayPal) az önce değiştirildi.',
    outro: 'Bunu sen yapmadıysan lütfen hemen bu e-postayı yanıtla ve şifreni değiştir.',
  },
}

/** Sent to the partner whenever the payout target changes (a stolen session cannot redirect a payout unnoticed). */
export function payoutChangedEmail(lang: string | null | undefined, firstName: string): PartnerEmail {
  const l = partnerLang(lang)
  const t = PAYOUT_CHANGED[l]
  return { subject: t.subject, html: brandedEmail({ lang: l, heading: t.heading(firstName), paragraphs: [t.intro], footnote: t.outro }) }
}
