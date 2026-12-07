// Partner status emails (approved / rejected / paused / reactivated), ported verbatim from
// v1 supabase/functions/common/partnerEmails.ts (6 languages). The "received" mail belongs
// to the public signup and lives with it. Pure: no server-only imports, unit-tested.

const HTML_ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

export function escapeHtml(text: string | null | undefined): string {
  if (text === null || text === undefined) return ''
  return String(text).replace(/[&<>"']/g, (char) => HTML_ENTITIES[char] || char)
}
export type PartnerLang = 'de' | 'en' | 'es' | 'it' | 'fr' | 'tr'

const LANGS: readonly string[] = ['de', 'en', 'es', 'it', 'fr', 'tr']

/** Coerce an arbitrary value to a supported language, defaulting to German. */
export function normalizeLang(l?: string | null): PartnerLang {
  return l && LANGS.includes(l) ? (l as PartnerLang) : 'de'
}

export interface PartnerEmail {
  subject: string
  html: string
}

interface Shell {
  heading: string
  intro: string
  code?: { label: string; value: string }
  link?: { label: string; value: string }
  cta?: { label: string; url: string }
  outro?: string
}

// Everything that is not a hard-coded dictionary string is caller data: the partner's
// name comes from the PUBLIC partner-register form, the code and links come from the DB.
// It is escaped here so no caller can smuggle markup into a 4mytarot-branded mail.
function renderHtml(p: Shell): string {
  // Lumen e-mail look (same as brandedEmail in src/server/mailer.ts): porcelain page, white
  // card, serif headline, ultraviolet accents. Hex + inline styles for mail clients.
  const sans = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif"
  const label = 'margin:0 0 4px;font-family:' + sans + ';font-size:11px;font-weight:bold;color:#6b6878;text-transform:uppercase;letter-spacing:1.5px'
  const box =
    p.code || p.link
      ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:20px 0"><tr><td bgcolor="#f1edff" style="background:#f1edff;border:1px solid #dcd3ff;border-radius:16px;padding:18px 20px">
      ${p.code ? `<p style="${label}">${p.code.label}</p>
      <p style="margin:0 0 16px;font-family:'SFMono-Regular',Menlo,Consolas,monospace;font-size:24px;font-weight:bold;color:#4620b6;letter-spacing:2px">${escapeHtml(p.code.value)}</p>` : ''}
      ${p.link ? `<p style="${label}">${p.link.label}</p>
      <p style="margin:0;font-family:${sans};font-size:14px;color:#18141f;word-break:break-all">${escapeHtml(p.link.value)}</p>` : ''}
    </td></tr></table>`
      : ''
  const cta = p.cta
    ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0"><tr><td align="center" bgcolor="#582de0" style="background:#582de0;background-image:linear-gradient(135deg,#6d45f0,#4620b6);border-radius:999px">
      <a href="${escapeHtml(p.cta.url)}" style="display:inline-block;padding:14px 30px;font-family:${sans};font-size:15px;font-weight:bold;color:#ffffff;text-decoration:none;border-radius:999px">${p.cta.label}</a>
    </td></tr></table>`
    : ''
  const outro = p.outro
    ? `<p style="margin:0;font-family:${sans};line-height:1.6;color:#6b6878;font-size:13px">${p.outro}</p>`
    : ''
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head><body style="margin:0;padding:0;background:#f8f6f2;font-family:${sans};color:#18141f">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f8f6f2" style="background:#f8f6f2"><tr><td align="center" style="padding:36px 12px 40px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px"><tr><td bgcolor="#ffffff" style="background:#ffffff;border:1px solid #e4e1ec;border-radius:24px;padding:32px">
    <h1 style="margin:0 0 16px;font-family:Georgia,'Times New Roman',Times,serif;font-size:26px;line-height:1.2;font-weight:normal;letter-spacing:-0.3px;color:#18141f">${p.heading}</h1>
    <p style="margin:0;line-height:1.65;font-size:15px;color:#3b3846">${p.intro}</p>
    ${box}
    ${cta}
    ${outro}
  </td></tr>
  <tr><td align="center" style="padding:20px 12px 0;font-size:11px;color:#8f8c9b">4mytarot.com</td></tr></table>
  </td></tr></table></body></html>`
}

// ── approved ─────────────────────────────────────────────────────────────────
const APPROVED: Record<PartnerLang, { subject: string; heading: (n: string) => string; intro: string; codeLabel: string; linkLabel: string; cta: string; outro: string }> = {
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

export function approvedEmail(
  langRaw: string | null | undefined,
  firstName: string,
  code: string,
  setPasswordUrl: string,
  siteUrl: string,
): PartnerEmail {
  const t = APPROVED[normalizeLang(langRaw)]
  const trackingLink = `${siteUrl}/?code=${encodeURIComponent(code)}`
  return {
    subject: t.subject,
    html: renderHtml({
      heading: t.heading(escapeHtml(firstName)),
      intro: t.intro,
      code: { label: t.codeLabel, value: code },
      link: { label: t.linkLabel, value: trackingLink },
      cta: { label: t.cta, url: setPasswordUrl },
      outro: t.outro,
    }),
  }
}

// ── rejected ─────────────────────────────────────────────────────────────────
const REJECTED: Record<PartnerLang, { subject: string; heading: (n: string) => string; intro: string; outro: string }> = {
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

export function rejectedEmail(langRaw: string | null | undefined, firstName: string): PartnerEmail {
  const t = REJECTED[normalizeLang(langRaw)]
  return { subject: t.subject, html: renderHtml({ heading: t.heading(escapeHtml(firstName)), intro: t.intro, outro: t.outro }) }
}

// ── paused ───────────────────────────────────────────────────────────────────
const PAUSED: Record<PartnerLang, { subject: string; heading: (n: string) => string; intro: string; outro: string }> = {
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

export function pausedEmail(langRaw: string | null | undefined, firstName: string): PartnerEmail {
  const t = PAUSED[normalizeLang(langRaw)]
  return { subject: t.subject, html: renderHtml({ heading: t.heading(escapeHtml(firstName)), intro: t.intro, outro: t.outro }) }
}

// ── reactivated ──────────────────────────────────────────────────────────────
const REACTIVATED: Record<PartnerLang, { subject: string; heading: (n: string) => string; intro: string; codeLabel: string; linkLabel: string; outro: string }> = {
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

export function reactivatedEmail(
  langRaw: string | null | undefined,
  firstName: string,
  code: string | null,
  siteUrl: string,
): PartnerEmail {
  const t = REACTIVATED[normalizeLang(langRaw)]
  const shell: Shell = { heading: t.heading(escapeHtml(firstName)), intro: t.intro, outro: t.outro }
  if (code) {
    shell.code = { label: t.codeLabel, value: code }
    shell.link = { label: t.linkLabel, value: `${siteUrl}/?code=${encodeURIComponent(code)}` }
  }
  return { subject: t.subject, html: renderHtml(shell) }
}
