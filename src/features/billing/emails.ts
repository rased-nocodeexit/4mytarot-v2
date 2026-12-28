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
    subject: '🎉 Your subscription is now active – welcome to 4mytarot!',
    greeting: 'Hello',
    title: 'Your trial is now a regular subscription',
    body: 'Your 7-day trial has ended and your regular monthly subscription is now active. You now have unlimited access to all premium features.',
    features_title: 'What awaits you:',
    feature1: 'Unlimited tarot readings with AI interpretation',
    feature2: 'Weekly & monthly insights',
    feature3: 'Personal astro profile & horoscopes',
    feature4: 'Exclusive annual reading',
    cta: 'Go to Dashboard',
    manage: 'You can manage your subscription anytime in your profile.',
    footer: 'You are receiving this email because your 4mytarot.com trial has become a regular subscription.',
  },
  fr: {
    subject: '🎉 Ton abonnement est actif – bienvenue chez 4mytarot !',
    greeting: 'Bonjour',
    title: 'Ton essai est devenu un abonnement',
    body: 'Ton essai de 7 jours est terminé et ton abonnement mensuel est désormais actif. Tu as maintenant un accès illimité à toutes les fonctionnalités Premium.',
    features_title: 'Ce qui t’attend :',
    feature1: 'Tirages de tarot illimités avec interprétation par IA',
    feature2: 'Inspirations de la semaine et du mois',
    feature3: 'Profil astrologique personnel et horoscopes',
    feature4: 'Tirage annuel exclusif',
    cta: 'Aller au tableau de bord',
    manage: 'Tu peux gérer ton abonnement à tout moment dans ton profil.',
    footer: 'Tu reçois cet e-mail parce que ton essai sur 4mytarot.com est devenu un abonnement.',
  },
  es: {
    subject: '🎉 Tu suscripción está activa: ¡te damos la bienvenida a 4mytarot!',
    greeting: 'Hola',
    title: 'Tu periodo de prueba ha pasado a ser una suscripción',
    body: 'Tus 7 días de prueba han terminado y tu suscripción mensual ya está activa. Ahora tienes acceso ilimitado a todas las funciones Premium.',
    features_title: 'Lo que te espera:',
    feature1: 'Tiradas de tarot ilimitadas con interpretación por IA',
    feature2: 'Mensajes semanales y mensuales',
    feature3: 'Perfil astrológico personal y horóscopos',
    feature4: 'Lectura anual exclusiva',
    cta: 'Ir al panel',
    manage: 'Puedes gestionar tu suscripción en cualquier momento desde tu perfil.',
    footer: 'Recibes este correo porque tu periodo de prueba en 4mytarot.com ha pasado a ser una suscripción.',
  },
  it: {
    subject: '🎉 Il tuo abbonamento è attivo: benvenuto su 4mytarot!',
    greeting: 'Ciao',
    title: 'Il tuo periodo di prova è diventato un abbonamento',
    body: 'I tuoi 7 giorni di prova sono terminati e ora è attivo il tuo abbonamento mensile. Hai accesso illimitato a tutte le funzioni Premium.',
    features_title: 'Cosa ti aspetta:',
    feature1: 'Letture di tarocchi illimitate con interpretazione IA',
    feature2: 'Ispirazioni settimanali e mensili',
    feature3: 'Profilo astro personale e oroscopi',
    feature4: 'Lettura annuale esclusiva',
    cta: 'Vai alla dashboard',
    manage: 'Puoi gestire il tuo abbonamento in qualsiasi momento dal tuo profilo.',
    footer: 'Ricevi questa email perché il tuo periodo di prova su 4mytarot.com è diventato un abbonamento.',
  },
  tr: {
    subject: "🎉 Aboneliğin artık aktif – 4mytarot'a hoş geldin!",
    greeting: 'Merhaba',
    title: 'Deneme aboneliğin başarıyla normal aboneliğe dönüştü',
    body: '7 günlük deneme süren sona erdi ve aylık aboneliğin artık aktif. Tüm premium özelliklere sınırsız erişimin var.',
    features_title: 'Seni neler bekliyor:',
    feature1: 'Yapay zekâ destekli yorumlarla sınırsız tarot açılımı',
    feature2: 'Haftalık ve aylık ilham mesajları',
    feature3: 'Kişisel astro profili ve burç yorumları',
    feature4: 'Özel yıllık açılım',
    cta: 'Panele git',
    manage: 'Aboneliğini istediğin zaman profilinden yönetebilirsin.',
    footer: "Bu e-postayı, 4mytarot.com'daki deneme aboneliğin normal aboneliğe dönüştüğü için alıyorsun.",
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
    subject: '⚠️ Payment failed – your subscription is at risk',
    greeting: 'Hello',
    intro: 'Unfortunately, your last subscription payment could not be processed.',
    explanation: 'Your access to premium content is temporarily restricted until the payment is successfully processed.',
    ctaLabel: 'Update payment method',
    helpText: 'If you have any questions, simply reply to this email.',
    footer: 'You are receiving this email because you have a subscription at 4mytarot.com.',
  },
  es: {
    subject: '⚠️ No se pudo cobrar el pago: tu suscripción está en riesgo',
    greeting: 'Hola',
    intro: 'Lamentablemente, no se pudo procesar tu último pago de suscripción.',
    explanation: 'Tu acceso al contenido Premium queda restringido temporalmente hasta que el pago se procese correctamente.',
    ctaLabel: 'Actualizar método de pago',
    helpText: 'Si tienes alguna pregunta, simplemente responde a este correo.',
    footer: 'Recibes este correo porque tienes una suscripción en 4mytarot.com.',
  },
  fr: {
    subject: '⚠️ Échec du paiement – ton abonnement est menacé',
    greeting: 'Bonjour',
    intro: "Malheureusement, le dernier paiement de ton abonnement n'a pas pu être effectué.",
    explanation: "Ton accès aux contenus Premium est temporairement limité jusqu'à ce que le paiement aboutisse.",
    ctaLabel: 'Mettre à jour mon moyen de paiement',
    helpText: 'Une question ? Réponds simplement à cet e-mail.',
    footer: 'Tu reçois cet e-mail parce que tu as un abonnement sur 4mytarot.com.',
  },
  it: {
    subject: '⚠️ Pagamento non riuscito: il tuo abbonamento è a rischio',
    greeting: 'Ciao',
    intro: "Purtroppo l'ultimo pagamento del tuo abbonamento non è andato a buon fine.",
    explanation: 'Il tuo accesso ai contenuti Premium resta limitato finché il pagamento non andrà a buon fine.',
    ctaLabel: 'Aggiorna il metodo di pagamento',
    helpText: 'Se hai domande, rispondi semplicemente a questa email.',
    footer: 'Ricevi questa email perché hai un abbonamento su 4mytarot.com.',
  },
  tr: {
    subject: '⚠️ Ödeme başarısız – Aboneliğin risk altında',
    greeting: 'Merhaba',
    intro: 'Maalesef son abonelik ödemen alınamadı.',
    explanation: 'Ödeme başarıyla alınana kadar premium içeriklere erişimin geçici olarak kısıtlandı.',
    ctaLabel: 'Ödeme yöntemini güncelle',
    helpText: 'Soruların varsa bu e-postayı yanıtlaman yeterli.',
    footer: "Bu e-postayı 4mytarot.com'da bir aboneliğin olduğu için alıyorsun.",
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
