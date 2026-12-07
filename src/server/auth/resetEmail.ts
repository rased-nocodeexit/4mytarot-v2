// Password reset e-mail. Texts ported verbatim from v1 supabase/functions/send-password-reset
// (6 languages); the HTML is the shared Lumen mail layout (brandedEmail), like every other system mail.
import { brandedEmail } from '@/server/mailer'

const TEXTS: Record<string, { subject: string; heading: string; paragraphs: string[]; button: string; note: string }> = {
  de: {
    subject: 'Passwort zurücksetzen – 4mytarot.com',
    heading: 'Passwort zurücksetzen',
    paragraphs: [
      'Sie haben eine Anfrage zum Zurücksetzen Ihres Passworts gestellt. Klicken Sie auf den Button unten, um ein neues Passwort zu wählen.',
      'Falls Sie diese Anfrage nicht gestellt haben, können Sie diese E-Mail ignorieren.',
    ],
    button: 'Neues Passwort wählen',
    note: 'Dieser Link ist 1 Stunde gültig. Falls der Button nicht funktioniert, kopieren Sie diesen Link in Ihren Browser:',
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
    subject: 'Restablecer su contraseña – 4mytarot.com',
    heading: 'Restablecer su contraseña',
    paragraphs: [
      'Ha solicitado restablecer su contraseña. Haga clic en el botón de abajo para elegir una nueva contraseña.',
      'Si no realizó esta solicitud, puede ignorar este correo electrónico.',
    ],
    button: 'Elegir nueva contraseña',
    note: 'Este enlace caduca en 1 hora. Si el botón no funciona, copie este enlace en su navegador:',
  },
  it: {
    subject: 'Reimposta la tua password – 4mytarot.com',
    heading: 'Reimposta la tua password',
    paragraphs: [
      'Hai richiesto di reimpostare la tua password. Clicca sul pulsante qui sotto per scegliere una nuova password.',
      'Se non hai effettuato questa richiesta, puoi ignorare questa email.',
    ],
    button: 'Scegli nuova password',
    note: 'Questo link scade tra 1 ora. Se il pulsante non funziona, copia questo link nel tuo browser:',
  },
  fr: {
    subject: 'Réinitialiser votre mot de passe – 4mytarot.com',
    heading: 'Réinitialiser votre mot de passe',
    paragraphs: [
      'Vous avez demandé à réinitialiser votre mot de passe. Cliquez sur le bouton ci-dessous pour choisir un nouveau mot de passe.',
      "Si vous n'avez pas fait cette demande, vous pouvez ignorer cet e-mail.",
    ],
    button: 'Choisir un nouveau mot de passe',
    note: 'Ce lien expire dans 1 heure. Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur:',
  },
  tr: {
    subject: 'Şifrenizi sıfırlayın – 4mytarot.com',
    heading: 'Şifrenizi sıfırlayın',
    paragraphs: [
      'Şifrenizi sıfırlamak için bir talep gönderdiniz. Yeni bir şifre seçmek için aşağıdaki butona tıklayın.',
      'Bu talebi siz yapmadıysanız, bu e-postayı görmezden gelebilirsiniz.',
    ],
    button: 'Yeni şifre seç',
    note: 'Bu bağlantı 1 saat içinde geçersiz olacaktır. Buton çalışmıyorsa, bu bağlantıyı tarayıcınıza kopyalayın:',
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
