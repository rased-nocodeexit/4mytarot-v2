import 'server-only'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { absoluteUrl } from '@/seo/site'
import { brandedEmail } from '@/server/mailer'

/**
 * Texts verbatim from v1 send-weekly-impulse-emails, send-monthly-message-emails,
 * send-new-moon-emails and generate-annual-reading, in the shared branded shell
 * (brandedEmail escapes every value, incl. AI text and display names).
 */
export const mailLocale = (raw: string | null | undefined): Locale => (raw && isLocale(raw) ? raw : 'de')
const dashboard = (locale: Locale) => absoluteUrl(href(locale, { key: 'dashboard' }))
/** v1 linked "turn off e-mails" to the account settings; v2 keeps the e-mail switches in the profile. */
const emailSettings = (locale: Locale) => `${absoluteUrl(href(locale, { key: 'profile' }))}#email`

type Mail = { subject: string; html: string }

// ── Weekly impulse ──────────────────────────────────────────────────────────
const WEEKLY: Record<Locale, Record<string, string>> = {
  de: { subject: '✨ Dein Wochenimpuls ist da!', greeting: 'Hallo', intro: 'Dein persönlicher Wochenimpuls für diese Woche wurde gerade generiert.', cardLabel: 'Deine Karte:', reversed: '(umgekehrt)', messageLabel: 'Deine Botschaft:', adviceLabel: 'Wochenimpuls:', cta: 'Im Dashboard ansehen', footer: 'Du erhältst diese E-Mail, weil du ein aktives Abonnement bei 4mytarot.com hast.', unsubscribe: 'E-Mail-Benachrichtigungen in den Profileinstellungen deaktivieren' },
  en: { subject: '✨ Your Weekly Impulse is here!', greeting: 'Hello', intro: 'Your personalized weekly impulse for this week has just been generated.', cardLabel: 'Your Card:', reversed: '(reversed)', messageLabel: 'Your Message:', adviceLabel: 'Weekly Impulse:', cta: 'View in Dashboard', footer: 'You are receiving this email because you have an active subscription at 4mytarot.com.', unsubscribe: 'Disable email notifications in your profile settings' },
  es: { subject: '✨ ¡Tu Impulso Semanal está aquí!', greeting: 'Hola', intro: 'Tu impulso semanal personalizado para esta semana ha sido generado.', cardLabel: 'Tu Carta:', reversed: '(invertida)', messageLabel: 'Tu Mensaje:', adviceLabel: 'Impulso Semanal:', cta: 'Ver en el Panel', footer: 'Recibes este correo porque tienes una suscripción activa en 4mytarot.com.', unsubscribe: 'Desactivar notificaciones por correo en la configuración de tu perfil' },
  fr: { subject: '✨ Votre Impulsion Hebdomadaire est arrivée!', greeting: 'Bonjour', intro: "Votre impulsion hebdomadaire personnalisée vient d'être générée.", cardLabel: 'Votre Carte:', reversed: '(inversée)', messageLabel: 'Votre Message:', adviceLabel: 'Impulsion Hebdomadaire:', cta: 'Voir dans le Tableau de Bord', footer: 'Vous recevez cet email car vous avez un abonnement actif sur 4mytarot.com.', unsubscribe: 'Désactiver les notifications par email dans les paramètres de votre profil' },
  it: { subject: '✨ Il tuo Impulso Settimanale è arrivato!', greeting: 'Ciao', intro: 'Il tuo impulso settimanale personalizzato è stato appena generato.', cardLabel: 'La tua Carta:', reversed: '(invertita)', messageLabel: 'Il tuo Messaggio:', adviceLabel: 'Impulso Settimanale:', cta: 'Visualizza nel Dashboard', footer: 'Ricevi questa email perché hai un abbonamento attivo su 4mytarot.com.', unsubscribe: 'Disattiva le notifiche via email nelle impostazioni del profilo' },
  tr: { subject: '✨ Haftalık İlhamın Hazır!', greeting: 'Merhaba', intro: 'Bu hafta için kişiselleştirilmiş haftalık ilhamın oluşturuldu.', cardLabel: 'Kartın:', reversed: '(ters)', messageLabel: 'Mesajın:', adviceLabel: 'Haftalık İlham:', cta: 'Panelde Görüntüle', footer: "Bu e-postayı 4mytarot.com'da aktif bir aboneliğiniz olduğu için alıyorsunuz.", unsubscribe: 'Profil ayarlarından e-posta bildirimlerini devre dışı bırakın' },
}

export function weeklyImpulseEmail(locale: Locale, displayName: string | null, impulse: { cardName: string; reversed: boolean; message: string; advice: string | null }): Mail {
  const t = WEEKLY[locale]
  const paragraphs = [t.intro, `${t.cardLabel} ${impulse.cardName}${impulse.reversed ? ` ${t.reversed}` : ''}`, `${t.messageLabel} "${impulse.message}"`]
  if (impulse.advice) paragraphs.push(`⭐ ${t.adviceLabel} ${impulse.advice}`)
  return {
    subject: t.subject,
    html: brandedEmail({
      lang: locale,
      heading: `${displayName ? `${t.greeting} ${displayName}` : t.greeting},`,
      paragraphs,
      button: { label: t.cta, url: dashboard(locale) },
      footnote: t.footer,
      footnoteLink: { label: t.unsubscribe, url: emailSettings(locale) },
    }),
  }
}

// ── Monthly message ─────────────────────────────────────────────────────────
const MONTHLY: Record<Locale, Record<string, string>> = {
  de: { subject: '🌙 Deine Monatsbotschaft für {month} ist da!', greeting: 'Hallo', intro: 'Deine persönliche Monatsbotschaft wurde gerade generiert.', focusLabel: 'Fokus des Monats:', challengeLabel: 'Herausforderung:', reversed: '(umgekehrt)', messageLabel: 'Deine Botschaft:', cta: 'Im Dashboard ansehen', footer: 'Du erhältst diese E-Mail, weil du ein aktives Abonnement bei 4mytarot.com hast.', unsubscribe: 'E-Mail-Benachrichtigungen in den Profileinstellungen deaktivieren' },
  en: { subject: '🌙 Your Monthly Message for {month} is here!', greeting: 'Hello', intro: 'Your personalized monthly message has just been generated.', focusLabel: 'Focus of the Month:', challengeLabel: 'Challenge:', reversed: '(reversed)', messageLabel: 'Your Message:', cta: 'View in Dashboard', footer: 'You are receiving this email because you have an active subscription at 4mytarot.com.', unsubscribe: 'Disable email notifications in your profile settings' },
  es: { subject: '🌙 ¡Tu Mensaje Mensual para {month} está aquí!', greeting: 'Hola', intro: 'Tu mensaje mensual personalizado acaba de ser generado.', focusLabel: 'Enfoque del Mes:', challengeLabel: 'Desafío:', reversed: '(invertida)', messageLabel: 'Tu Mensaje:', cta: 'Ver en el Panel', footer: 'Recibes este correo porque tienes una suscripción activa en 4mytarot.com.', unsubscribe: 'Desactivar notificaciones por correo en la configuración de tu perfil' },
  fr: { subject: '🌙 Votre Message Mensuel pour {month} est arrivé!', greeting: 'Bonjour', intro: "Votre message mensuel personnalisé vient d'être généré.", focusLabel: 'Focus du Mois:', challengeLabel: 'Défi:', reversed: '(inversée)', messageLabel: 'Votre Message:', cta: 'Voir dans le Tableau de Bord', footer: 'Vous recevez cet email car vous avez un abonnement actif sur 4mytarot.com.', unsubscribe: 'Désactiver les notifications par email dans les paramètres de votre profil' },
  it: { subject: '🌙 Il tuo Messaggio Mensile per {month} è arrivato!', greeting: 'Ciao', intro: 'Il tuo messaggio mensile personalizzato è stato appena generato.', focusLabel: 'Focus del Mese:', challengeLabel: 'Sfida:', reversed: '(invertita)', messageLabel: 'Il tuo Messaggio:', cta: 'Visualizza nel Dashboard', footer: 'Ricevi questa email perché hai un abbonamento attivo su 4mytarot.com.', unsubscribe: 'Disattiva le notifiche via email nelle impostazioni del profilo' },
  tr: { subject: '🌙 {month} için Aylık Mesajın Hazır!', greeting: 'Merhaba', intro: 'Kişiselleştirilmiş aylık mesajın oluşturuldu.', focusLabel: 'Ayın Odağı:', challengeLabel: 'Meydan Okuma:', reversed: '(ters)', messageLabel: 'Mesajın:', cta: 'Panelde Görüntüle', footer: "Bu e-postayı 4mytarot.com'da aktif bir aboneliğiniz olduğu için alıyorsunuz.", unsubscribe: 'Profil ayarlarından e-posta bildirimlerini devre dışı bırakın' },
}

export const MONTH_NAMES: Record<Locale, string[]> = {
  de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  es: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
  fr: ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'],
  it: ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'],
  tr: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
}

export interface MonthlyMailContent {
  monthIndex: number
  focus: { cardName: string; reversed: boolean; advice: string | null }
  challenge: { cardName: string; reversed: boolean; advice: string | null }
  message: string
}

export function monthlyMessageEmail(locale: Locale, displayName: string | null, m: MonthlyMailContent): Mail {
  const t = MONTHLY[locale]
  const subject = t.subject.replace('{month}', MONTH_NAMES[locale][m.monthIndex])
  const card = (label: string, c: MonthlyMailContent['focus']) => [`${label} ${c.cardName}${c.reversed ? ` ${t.reversed}` : ''}`, ...(c.advice ? [c.advice] : [])]
  return {
    subject,
    html: brandedEmail({
      lang: locale,
      heading: `${displayName ? `${t.greeting} ${displayName}` : t.greeting},`,
      paragraphs: [t.intro, ...card(`✨ ${t.focusLabel}`, m.focus), ...card(`⚡ ${t.challengeLabel}`, m.challenge), `${t.messageLabel} "${m.message}"`],
      button: { label: t.cta, url: dashboard(locale) },
      footnote: t.footer,
      footnoteLink: { label: t.unsubscribe, url: emailSettings(locale) },
    }),
  }
}

// ── New moon ────────────────────────────────────────────────────────────────
const NEW_MOON: Record<Locale, { title: string; button: string; subject: string; greeting: string; intro: string; ritualTitle: string; ritualSteps: string[]; intentionPrompt: string; closing: string; footer: string }> = {
  de: {
    title: 'Neumond-Erinnerung',
    button: 'Zum Dashboard',
    subject: '🌑 Neumond heute – Zeit für deine Intentionen',
    greeting: 'Liebe Seele',
    intro: 'Heute ist Neumond – ein kraftvoller Moment für Neuanfänge und das Setzen von Intentionen. Die dunkle Mondphase lädt dich ein, nach innen zu schauen und deine Wünsche für den kommenden Zyklus zu formulieren.',
    ritualTitle: 'Dein Neumond-Ritual:',
    ritualSteps: ['Finde einen ruhigen Ort und zünde eine Kerze an', 'Schließe die Augen und atme dreimal tief ein und aus', 'Schreibe deine Intentionen auf ein Blatt Papier', 'Visualisiere, wie sich deine Wünsche manifestieren'],
    intentionPrompt: 'Besuche dein Dashboard für deine personalisierte Tarot & Sterne Tagesenergie mit besonderer Neumond-Botschaft.',
    closing: 'Möge dieser Neumond dir Klarheit und neue Möglichkeiten bringen.',
    footer: 'Diese E-Mail wurde gesendet, weil du Neumond-Erinnerungen aktiviert hast.',
  },
  en: {
    title: 'New Moon Reminder',
    button: 'Go to Dashboard',
    subject: '🌑 New Moon Today – Time for Your Intentions',
    greeting: 'Dear Soul',
    intro: 'Today is the New Moon – a powerful moment for new beginnings and setting intentions. The dark moon phase invites you to look inward and formulate your wishes for the coming cycle.',
    ritualTitle: 'Your New Moon Ritual:',
    ritualSteps: ['Find a quiet place and light a candle', 'Close your eyes and take three deep breaths', 'Write your intentions on a piece of paper', 'Visualize your wishes manifesting'],
    intentionPrompt: 'Visit your dashboard for your personalized Tarot & Stars daily energy with a special New Moon message.',
    closing: 'May this New Moon bring you clarity and new possibilities.',
    footer: 'This email was sent because you enabled New Moon reminders.',
  },
  es: {
    title: 'Recordatorio de Luna Nueva',
    button: 'Ir al Panel',
    subject: '🌑 Luna Nueva Hoy – Tiempo para tus Intenciones',
    greeting: 'Querida Alma',
    intro: 'Hoy es Luna Nueva – un momento poderoso para nuevos comienzos y establecer intenciones. La fase de luna oscura te invita a mirar hacia adentro y formular tus deseos para el próximo ciclo.',
    ritualTitle: 'Tu Ritual de Luna Nueva:',
    ritualSteps: ['Encuentra un lugar tranquilo y enciende una vela', 'Cierra los ojos y respira profundamente tres veces', 'Escribe tus intenciones en un papel', 'Visualiza cómo se manifiestan tus deseos'],
    intentionPrompt: 'Visita tu panel para tu energía diaria personalizada de Tarot y Estrellas con un mensaje especial de Luna Nueva.',
    closing: 'Que esta Luna Nueva te traiga claridad y nuevas posibilidades.',
    footer: 'Este correo fue enviado porque activaste los recordatorios de Luna Nueva.',
  },
  fr: {
    title: 'Rappel Nouvelle Lune',
    button: 'Aller au Tableau de Bord',
    subject: "🌑 Nouvelle Lune Aujourd'hui – Temps pour vos Intentions",
    greeting: 'Chère Âme',
    intro: "Aujourd'hui c'est la Nouvelle Lune – un moment puissant pour les nouveaux départs et la définition d'intentions. La phase de lune sombre vous invite à regarder en vous-même et à formuler vos souhaits pour le cycle à venir.",
    ritualTitle: 'Votre Rituel de Nouvelle Lune:',
    ritualSteps: ['Trouvez un endroit calme et allumez une bougie', 'Fermez les yeux et prenez trois grandes respirations', 'Écrivez vos intentions sur une feuille de papier', 'Visualisez vos souhaits se manifester'],
    intentionPrompt: 'Visitez votre tableau de bord pour votre énergie quotidienne personnalisée Tarot & Étoiles avec un message spécial Nouvelle Lune.',
    closing: 'Que cette Nouvelle Lune vous apporte clarté et nouvelles possibilités.',
    footer: 'Cet email a été envoyé car vous avez activé les rappels de Nouvelle Lune.',
  },
  it: {
    title: 'Promemoria Luna Nuova',
    button: 'Vai alla Dashboard',
    subject: '🌑 Luna Nuova Oggi – Tempo per le tue Intenzioni',
    greeting: 'Cara Anima',
    intro: 'Oggi è Luna Nuova – un momento potente per nuovi inizi e stabilire intenzioni. La fase di luna oscura ti invita a guardare dentro di te e formulare i tuoi desideri per il ciclo che viene.',
    ritualTitle: 'Il tuo Rituale di Luna Nuova:',
    ritualSteps: ['Trova un posto tranquillo e accendi una candela', 'Chiudi gli occhi e fai tre respiri profondi', 'Scrivi le tue intenzioni su un foglio di carta', 'Visualizza i tuoi desideri che si manifestano'],
    intentionPrompt: 'Visita la tua dashboard per la tua energia giornaliera personalizzata Tarot & Stelle con un messaggio speciale di Luna Nuova.',
    closing: 'Che questa Luna Nuova ti porti chiarezza e nuove possibilità.',
    footer: 'Questa email è stata inviata perché hai attivato i promemoria di Luna Nuova.',
  },
  tr: {
    title: 'Yeni Ay Hatırlatması',
    button: 'Panele Git',
    subject: '🌑 Bugün Yeni Ay – Niyetlerin için Zaman',
    greeting: 'Sevgili Ruh',
    intro: 'Bugün Yeni Ay – yeni başlangıçlar ve niyet belirleme için güçlü bir an. Karanlık ay fazı seni içe bakmaya ve gelecek döngü için dileklerini formüle etmeye davet ediyor.',
    ritualTitle: 'Yeni Ay Ritüelin:',
    ritualSteps: ['Sessiz bir yer bul ve bir mum yak', 'Gözlerini kapat ve üç kez derin nefes al', 'Niyetlerini bir kağıda yaz', 'Dileklerinin gerçekleştiğini görselleştir'],
    intentionPrompt: 'Özel Yeni Ay mesajıyla kişiselleştirilmiş Tarot & Yıldızlar günlük enerjin için panelini ziyaret et.',
    closing: 'Bu Yeni Ay sana netlik ve yeni olanaklar getirsin.',
    footer: 'Bu e-posta, Yeni Ay hatırlatmalarını etkinleştirdiğiniz için gönderildi.',
  },
}

export function newMoonEmail(locale: Locale): Mail {
  const t = NEW_MOON[locale]
  return {
    subject: t.subject,
    html: brandedEmail({
      lang: locale,
      heading: `🌑 ${t.title}`,
      paragraphs: [`${t.greeting},`, t.intro, `✨ ${t.ritualTitle}`, ...t.ritualSteps.map((s, i) => `${i + 1}. ${s}`), t.intentionPrompt, t.closing],
      button: { label: t.button, url: dashboard(locale) },
      footnote: t.footer,
    }),
  }
}

// ── Annual reading (sent when the reading is generated, v1 generate-annual-reading) ──
const ANNUAL: Record<Locale, Record<string, string>> = {
  de: { subject: 'Deine Jahreslegung {year} ist bereit! ✨', greeting: 'Hallo{name},', intro: 'Deine persönliche Jahreslegung für {year} wurde soeben erstellt. 12 Karten der Großen Arkana begleiten dich durch die kommenden Monate.', themeLabel: 'Dein Jahresthema', ctaButton: 'Jahreslegung ansehen', footer: 'Diese E-Mail wurde gesendet, weil du Jahreslegung-Benachrichtigungen aktiviert hast.', unsubscribe: 'Du kannst diese Benachrichtigungen in deinem Profil deaktivieren.' },
  en: { subject: 'Your Annual Reading {year} is ready! ✨', greeting: 'Hello{name},', intro: 'Your personalized annual reading for {year} has just been created. 12 Major Arcana cards will guide you through the coming months.', themeLabel: 'Your Year Theme', ctaButton: 'View Annual Reading', footer: 'This email was sent because you have annual reading notifications enabled.', unsubscribe: 'You can disable these notifications in your profile.' },
  es: { subject: '¡Tu Lectura Anual {year} está lista! ✨', greeting: 'Hola{name},', intro: 'Tu lectura anual personalizada para {year} ha sido creada. 12 cartas del Arcano Mayor te guiarán durante los próximos meses.', themeLabel: 'Tu Tema del Año', ctaButton: 'Ver Lectura Anual', footer: 'Este correo fue enviado porque tienes las notificaciones de lectura anual activadas.', unsubscribe: 'Puedes desactivar estas notificaciones en tu perfil.' },
  fr: { subject: 'Votre Lecture Annuelle {year} est prête ! ✨', greeting: 'Bonjour{name},', intro: "Votre lecture annuelle personnalisée pour {year} vient d'être créée. 12 cartes des Arcanes Majeurs vous guideront au cours des prochains mois.", themeLabel: "Votre Thème de l'Année", ctaButton: 'Voir la Lecture Annuelle', footer: 'Cet e-mail a été envoyé car vous avez activé les notifications de lecture annuelle.', unsubscribe: 'Vous pouvez désactiver ces notifications dans votre profil.' },
  it: { subject: 'La tua Lettura Annuale {year} è pronta! ✨', greeting: 'Ciao{name},', intro: 'La tua lettura annuale personalizzata per il {year} è stata creata. 12 carte degli Arcani Maggiori ti guideranno nei prossimi mesi.', themeLabel: "Il Tuo Tema dell'Anno", ctaButton: 'Vedi Lettura Annuale', footer: 'Questa email è stata inviata perché hai abilitato le notifiche della lettura annuale.', unsubscribe: 'Puoi disabilitare queste notifiche nel tuo profilo.' },
  tr: { subject: 'Yıllık Okuman {year} hazır! ✨', greeting: 'Merhaba{name},', intro: '{year} için kişiselleştirilmiş yıllık okuman oluşturuldu. 12 Büyük Arcana kartı önümüzdeki aylarda sana rehberlik edecek.', themeLabel: 'Yıllık Teman', ctaButton: 'Yıllık Okumayı Gör', footer: 'Bu e-posta, yıllık okuma bildirimlerini etkinleştirdiğiniz için gönderildi.', unsubscribe: 'Bu bildirimleri profilinizden devre dışı bırakabilirsiniz.' },
}

export function annualReadingEmail(locale: Locale, year: number, displayName: string | null, overallTheme: string): Mail {
  const t = ANNUAL[locale]
  const y = String(year)
  return {
    subject: t.subject.replace('{year}', y),
    html: brandedEmail({
      lang: locale,
      heading: t.greeting.replace('{name}', displayName ? ` ${displayName}` : ''),
      paragraphs: [`✨ ${y} ✨`, t.intro.replace('{year}', y), `${t.themeLabel}: "${overallTheme}"`],
      button: { label: t.ctaButton, url: dashboard(locale) },
      footnote: `${t.footer} ${t.unsubscribe}`,
    }),
  }
}
