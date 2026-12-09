// Password reset e-mail. Texts ported verbatim from v1 supabase/functions/send-password-reset
// (6 languages); the HTML is the shared Lumen mail layout (brandedEmail), like every other system mail.
import { brandedEmail } from '@/server/mailer'

const TEXTS: Record<string, { subject: string; heading: string; paragraphs: string[]; button: string; note: string }> = {
  de: {
    subject: 'Passwort zurücksetzen – 4mytarot.com',
    heading: 'Passwort zurücksetzen',
    paragraphs: [
      'Du hast eine Anfrage zum Zurücksetzen deines Passworts gestellt. Klicke auf den Button unten, um ein neues Passwort zu wählen.',
      'Falls du diese Anfrage nicht gestellt hast, kannst du diese E-Mail ignorieren.',
    ],
    button: 'Neues Passwort wählen',
    note: 'Dieser Link ist 1 Stunde gültig. Falls der Button nicht funktioniert, kopiere diesen Link in deinen Browser:',
  },
  en: {
    subject: 'Reset Your Password – 4mytarot.com',
    heading: 'Reset Your Password',
    paragraphs: [
      'You requested to reset your password. Click the button below to choose a new password.',
      "If you didn't request this, you can safely ignore this email.",
    ],
    button: 'Choose New Password',
    note: "This link expires in 1 hour. If the button doesn't work, copy this link into your browser:",
  },
  es: {
    subject: 'Restablece tu contraseña – 4mytarot.com',
    heading: 'Restablece tu contraseña',
    paragraphs: [
      'Has solicitado restablecer tu contraseña. Haz clic en el botón de abajo para elegir una nueva.',
      'Si no lo has solicitado tú, puedes ignorar este correo.',
    ],
    button: 'Elegir nueva contraseña',
    note: 'Este enlace caduca en 1 hora. Si el botón no funciona, copia este enlace en tu navegador:',
  },
  it: {
    subject: 'Reimposta la tua password – 4mytarot.com',
    heading: 'Reimposta la tua password',
    paragraphs: [
      'Hai richiesto di reimpostare la tua password. Clicca sul pulsante qui sotto per scegliere una nuova password.',
      'Se non hai effettuato questa richiesta, puoi ignorare questa email.',
    ],
    button: 'Scegli una nuova password',
    note: 'Questo link scade tra 1 ora. Se il pulsante non funziona, copia questo link nel tuo browser:',
  },
  fr: {
    subject: 'Réinitialise ton mot de passe – 4mytarot.com',
    heading: 'Réinitialise ton mot de passe',
    paragraphs: [
      'Tu as demandé à réinitialiser ton mot de passe. Clique sur le bouton ci-dessous pour en choisir un nouveau.',
      "Si tu n'as pas fait cette demande, tu peux ignorer cet e-mail.",
    ],
    button: 'Choisir un nouveau mot de passe',
    note: 'Ce lien expire dans 1 heure. Si le bouton ne fonctionne pas, copie ce lien dans ton navigateur :',
  },
  tr: {
    subject: 'Şifreni sıfırla – 4mytarot.com',
    heading: 'Şifreni sıfırla',
    paragraphs: [
      'Şifreni sıfırlamak için bir talepte bulundun. Yeni bir şifre belirlemek için aşağıdaki butona tıkla.',
      'Bu talebi sen yapmadıysan bu e-postayı dikkate almayabilirsin.',
    ],
    button: 'Yeni şifre seç',
    note: 'Bu bağlantı 1 saat sonra geçerliliğini yitirir. Buton çalışmazsa bu bağlantıyı tarayıcına kopyala:',
  },
}

export const getResetEmailContent = (language: string, resetLink: string) => {
  const lang = language in TEXTS ? language : 'de'
  const x = TEXTS[lang]
  return {
    subject: x.subject,
    html: brandedEmail({ lang, heading: x.heading, paragraphs: x.paragraphs, button: { label: x.button, url: resetLink }, footnote: x.note }),
  }
}
