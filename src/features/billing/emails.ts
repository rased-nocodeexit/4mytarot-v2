import 'server-only'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { absoluteUrl } from '@/seo/site'
import { brandedEmail } from '@/server/mailer'

/** Texts verbatim from v1 convert-trial-subscriptions and send-payment-failed-emails. */
export const asLocale = (raw: string | null | undefined): Locale => (raw && isLocale(raw) ? raw : 'de')

const CONVERSION: Record<Locale, Record<string, string>> = {
  de: {
    subject: '🎉 Dein Abo ist jetzt aktiv – Willkommen bei 4mytarot!',
    greeting: 'Hallo',
    title: 'Dein Testabo wurde erfolgreich in ein reguläres Abo umgewandelt',
    body: 'Dein 7-tägiges Testabo ist abgeschlossen und dein reguläres Monatsabo ist jetzt aktiv. Ab sofort hast du uneingeschränkten Zugang zu allen Premium-Funktionen.',
    features_title: 'Das erwartet dich:',
    feature1: 'Unbegrenzte Tarot-Legungen mit KI-Deutung',
    feature2: 'Wöchentliche & monatliche Impulse',
    feature3: 'Persönliches Astro-Profil & Horoskope',
    feature4: 'Exklusive Jahreslegung',
    cta: 'Zum Dashboard',
    manage: 'Du kannst dein Abo jederzeit in deinem Profil verwalten.',
    footer: 'Du erhältst diese E-Mail, weil dein Testabo bei 4mytarot.com in ein reguläres Abo umgewandelt wurde.',
  },
  en: {
    subject: '🎉 Your subscription is now active – Welcome to 4mytarot!',
    greeting: 'Hello',
    title: 'Your trial has been successfully converted to a regular subscription',
    body: 'Your 7-day trial has ended and your regular monthly subscription is now active. You now have unlimited access to all premium features.',
    features_title: 'What awaits you:',
    feature1: 'Unlimited tarot readings with AI interpretation',
    feature2: 'Weekly & monthly impulses',
    feature3: 'Personal astro profile & horoscopes',
    feature4: 'Exclusive annual reading',
    cta: 'Go to Dashboard',
    manage: 'You can manage your subscription at any time in your profile.',
    footer: 'You are receiving this email because your trial at 4mytarot.com has been converted to a regular subscription.',
  },
  fr: {
    subject: '🎉 Votre abonnement est maintenant actif – Bienvenue chez 4mytarot !',
    greeting: 'Bonjour',
    title: 'Votre essai a été converti avec succès en abonnement régulier',
    body: 'Votre essai de 7 jours est terminé et votre abonnement mensuel régulier est maintenant actif. Vous avez désormais un accès illimité à toutes les fonctionnalités premium.',
    features_title: 'Ce qui vous attend :',
    feature1: 'Tirages de tarot illimités avec interprétation IA',
    feature2: 'Impulsions hebdomadaires et mensuelles',
    feature3: 'Profil astro personnel et horoscopes',
    feature4: 'Tirage annuel exclusif',
    cta: 'Aller au tableau de bord',
    manage: 'Vous pouvez gérer votre abonnement à tout moment dans votre profil.',
    footer: 'Vous recevez cet e-mail car votre essai sur 4mytarot.com a été converti en abonnement régulier.',
  },
  es: {
    subject: '🎉 Tu suscripción está activa – ¡Bienvenido a 4mytarot!',
    greeting: 'Hola',
    title: 'Tu prueba se ha convertido exitosamente en una suscripción regular',
    body: 'Tu prueba de 7 días ha terminado y tu suscripción mensual regular está activa. Ahora tienes acceso ilimitado a todas las funciones premium.',
    features_title: 'Lo que te espera:',
    feature1: 'Lecturas de tarot ilimitadas con interpretación IA',
    feature2: 'Impulsos semanales y mensuales',
    feature3: 'Perfil astro personal y horóscopos',
    feature4: 'Lectura anual exclusiva',
    cta: 'Ir al panel',
    manage: 'Puedes gestionar tu suscripción en cualquier momento desde tu perfil.',
    footer: 'Recibes este correo porque tu prueba en 4mytarot.com se ha convertido en una suscripción regular.',
  },
  it: {
    subject: '🎉 Il tuo abbonamento è ora attivo – Benvenuto su 4mytarot!',
    greeting: 'Ciao',
    title: 'Il tuo periodo di prova è stato convertito in un abbonamento regolare',
    body: 'Il tuo periodo di prova di 7 giorni è terminato e il tuo abbonamento mensile regolare è ora attivo. Ora hai accesso illimitato a tutte le funzionalità premium.',
    features_title: 'Cosa ti aspetta:',
    feature1: 'Letture di tarocchi illimitate con interpretazione IA',
    feature2: 'Impulsi settimanali e mensili',
    feature3: 'Profilo astro personale e oroscopi',
    feature4: 'Lettura annuale esclusiva',
    cta: 'Vai alla dashboard',
    manage: 'Puoi gestire il tuo abbonamento in qualsiasi momento dal tuo profilo.',
    footer: 'Ricevi questa email perché il tuo periodo di prova su 4mytarot.com è stato convertito in un abbonamento regolare.',
  },
  tr: {
    subject: "🎉 Aboneliğiniz artık aktif – 4mytarot'a hoş geldiniz!",
    greeting: 'Merhaba',
    title: 'Deneme aboneliğiniz başarıyla düzenli aboneliğe dönüştürüldü',
    body: '7 günlük deneme süreniz sona erdi ve düzenli aylık aboneliğiniz artık aktif. Tüm premium özelliklere sınırsız erişiminiz var.',
    features_title: 'Sizi neler bekliyor:',
    feature1: 'AI yorumuyla sınırsız tarot okumaları',
    feature2: 'Haftalık ve aylık dürtüler',
    feature3: 'Kişisel astro profili ve burç yorumları',
    feature4: 'Özel yıllık okuma',
    cta: 'Panele git',
    manage: 'Aboneliğinizi istediğiniz zaman profilinizden yönetebilirsiniz.',
    footer: "Bu e-postayı, 4mytarot.com'daki deneme aboneliğiniz düzenli aboneliğe dönüştürüldüğü için alıyorsunuz.",
  },
}

export const dashboardUrl = (locale: Locale) => absoluteUrl(href(locale, { key: 'dashboard' }))

export function conversionEmail(localeRaw: string | null | undefined, displayName: string | null) {
  const locale = asLocale(localeRaw)
  const t = CONVERSION[locale]
  return {
    subject: t.subject,
    html: brandedEmail({
      lang: locale,
      heading: `${displayName ? `${t.greeting} ${displayName}` : t.greeting},`,
      paragraphs: [t.title, t.body, t.features_title, `✨ ${t.feature1}`, `🌙 ${t.feature2}`, `⭐ ${t.feature3}`, `🔮 ${t.feature4}`, t.manage],
      button: { label: t.cta, url: dashboardUrl(locale) },
      footnote: t.footer,
    }),
  }
}

const PAYMENT_FAILED: Record<Locale, Record<string, string>> = {
  de: {
    subject: '⚠️ Zahlung fehlgeschlagen – Dein Abo ist gefährdet',
    greeting: 'Hallo',
    intro: 'Leider konnte deine letzte Abo-Zahlung nicht verarbeitet werden.',
    explanation: 'Dein Zugang zu Premium-Inhalten ist vorübergehend eingeschränkt, bis die Zahlung erfolgreich verarbeitet wurde.',
    ctaLabel: 'Zahlungsmethode aktualisieren',
    helpText: 'Wenn du Fragen hast, antworte einfach auf diese E-Mail.',
    footer: 'Du erhältst diese E-Mail, weil du ein Abonnement bei 4mytarot.com hast.',
  },
  en: {
    subject: '⚠️ Payment failed – Your subscription is at risk',
    greeting: 'Hello',
    intro: 'Unfortunately, your last subscription payment could not be processed.',
    explanation: 'Your access to premium content is temporarily restricted until the payment is successfully processed.',
    ctaLabel: 'Update payment method',
    helpText: 'If you have any questions, simply reply to this email.',
    footer: 'You are receiving this email because you have a subscription at 4mytarot.com.',
  },
  es: {
    subject: '⚠️ Pago fallido – Tu suscripción está en riesgo',
    greeting: 'Hola',
    intro: 'Lamentablemente, no se pudo procesar tu último pago de suscripción.',
    explanation: 'Tu acceso al contenido premium está temporalmente restringido hasta que el pago se procese correctamente.',
    ctaLabel: 'Actualizar método de pago',
    helpText: 'Si tienes alguna pregunta, simplemente responde a este correo.',
    footer: 'Recibes este correo porque tienes una suscripción en 4mytarot.com.',
  },
  fr: {
    subject: '⚠️ Paiement échoué – Votre abonnement est en danger',
    greeting: 'Bonjour',
    intro: "Malheureusement, votre dernier paiement d'abonnement n'a pas pu être traité.",
    explanation: "Votre accès au contenu premium est temporairement restreint jusqu'à ce que le paiement soit traité avec succès.",
    ctaLabel: 'Mettre à jour le moyen de paiement',
    helpText: 'Si vous avez des questions, répondez simplement à cet e-mail.',
    footer: 'Vous recevez cet e-mail car vous avez un abonnement chez 4mytarot.com.',
  },
  it: {
    subject: '⚠️ Pagamento fallito – Il tuo abbonamento è a rischio',
    greeting: 'Ciao',
    intro: "Purtroppo, il tuo ultimo pagamento dell'abbonamento non è andato a buon fine.",
    explanation: 'Il tuo accesso ai contenuti premium è temporaneamente limitato fino a quando il pagamento non verrà elaborato con successo.',
    ctaLabel: 'Aggiorna metodo di pagamento',
    helpText: 'Se hai domande, rispondi semplicemente a questa email.',
    footer: 'Ricevi questa email perché hai un abbonamento su 4mytarot.com.',
  },
  tr: {
    subject: '⚠️ Ödeme başarısız – Aboneliğiniz risk altında',
    greeting: 'Merhaba',
    intro: 'Maalesef son abonelik ödemeniz işlenemedi.',
    explanation: 'Ödeme başarıyla işlenene kadar premium içeriğe erişiminiz geçici olarak kısıtlanmıştır.',
    ctaLabel: 'Ödeme yöntemini güncelle',
    helpText: 'Sorularınız varsa bu e-postayı yanıtlamanız yeterlidir.',
    footer: "Bu e-postayı 4mytarot.com'da bir aboneliğiniz olduğu için alıyorsunuz.",
  },
}

export function paymentFailedEmail(localeRaw: string | null | undefined, displayName: string | null, portalUrl: string) {
  const locale = asLocale(localeRaw)
  const t = PAYMENT_FAILED[locale]
  return {
    subject: t.subject,
    html: brandedEmail({
      lang: locale,
      heading: `${displayName ? `${t.greeting} ${displayName}` : t.greeting},`,
      paragraphs: [`⚠️ ${t.intro}`, t.explanation, t.helpText],
      button: { label: t.ctaLabel, url: portalUrl },
      footnote: t.footer,
    }),
  }
}
