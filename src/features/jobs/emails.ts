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
  en: { subject: '✨ Your Weekly Insight is here!', greeting: 'Hello', intro: 'Your personalized insight for this week is ready.', cardLabel: 'Your card:', reversed: '(reversed)', messageLabel: 'Your message:', adviceLabel: 'Your insight for the week:', cta: 'View in your dashboard', footer: 'You are receiving this email because you have an active subscription to 4mytarot.com.', unsubscribe: 'Turn off email notifications in your profile settings' },
  es: { subject: '✨ ¡Ya tienes tu impulso semanal!', greeting: 'Hola', intro: 'Ya está listo tu impulso personal para esta semana.', cardLabel: 'Tu carta:', reversed: '(invertida)', messageLabel: 'Tu mensaje:', adviceLabel: 'Impulso de la semana:', cta: 'Ver en mi panel', footer: 'Recibes este correo porque tienes una suscripción activa en 4mytarot.com.', unsubscribe: 'Desactivar notificaciones por correo en la configuración de tu perfil' },
  fr: { subject: '✨ Ton inspiration de la semaine est arrivée !', greeting: 'Bonjour', intro: "Ton inspiration personnelle pour cette semaine vient d'être créée.", cardLabel: 'Ta carte :', reversed: '(inversée)', messageLabel: 'Ton message :', adviceLabel: 'Inspiration de la semaine :', cta: 'Voir dans mon tableau de bord', footer: 'Tu reçois cet e-mail parce que tu as un abonnement actif sur 4mytarot.com.', unsubscribe: 'Désactiver les notifications par e-mail dans les paramètres de ton profil' },
  it: { subject: '✨ È arrivata la tua ispirazione della settimana!', greeting: 'Ciao', intro: 'La tua ispirazione personale per questa settimana è pronta.', cardLabel: 'La tua carta:', reversed: '(rovesciata)', messageLabel: 'Il tuo messaggio:', adviceLabel: 'Ispirazione della settimana:', cta: 'Apri nella dashboard', footer: 'Ricevi questa email perché hai un abbonamento attivo su 4mytarot.com.', unsubscribe: 'Puoi disattivare le notifiche via email nelle impostazioni del profilo' },
  tr: { subject: '✨ Haftalık İlhamın Hazır!', greeting: 'Merhaba', intro: 'Bu haftaya özel ilhamın hazırlandı.', cardLabel: 'Kartın:', reversed: '(ters)', messageLabel: 'Mesajın:', adviceLabel: 'Haftalık İlham:', cta: 'Panelde Gör', footer: "Bu e-postayı 4mytarot.com'da aktif bir aboneliğin olduğu için alıyorsun.", unsubscribe: 'E-posta bildirimlerini profil ayarlarından kapatabilirsin' },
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
  en: { subject: '🌙 Your Monthly Message for {month} is here!', greeting: 'Hello', intro: 'Your personalized monthly message is ready.', focusLabel: 'Focus of the month:', challengeLabel: 'Challenge:', reversed: '(reversed)', messageLabel: 'Your message:', cta: 'View in your dashboard', footer: 'You are receiving this email because you have an active subscription to 4mytarot.com.', unsubscribe: 'Turn off email notifications in your profile settings' },
  es: { subject: '🌙 ¡Ya tienes tu mensaje de {month}!', greeting: 'Hola', intro: 'Ya está listo tu mensaje personal para este mes.', focusLabel: 'Tema del mes:', challengeLabel: 'Desafío:', reversed: '(invertida)', messageLabel: 'Tu mensaje:', cta: 'Ver en mi panel', footer: 'Recibes este correo porque tienes una suscripción activa en 4mytarot.com.', unsubscribe: 'Desactivar notificaciones por correo en la configuración de tu perfil' },
  fr: { subject: '🌙 Ton message pour {month} est arrivé !', greeting: 'Bonjour', intro: "Ton message personnel du mois vient d'être créé.", focusLabel: 'Thème du mois :', challengeLabel: 'Défi :', reversed: '(inversée)', messageLabel: 'Ton message :', cta: 'Voir dans mon tableau de bord', footer: 'Tu reçois cet e-mail parce que tu as un abonnement actif sur 4mytarot.com.', unsubscribe: 'Désactiver les notifications par e-mail dans les paramètres de ton profil' },
  it: { subject: '🌙 È arrivato il tuo messaggio per {month}!', greeting: 'Ciao', intro: 'Il tuo messaggio personale per il nuovo mese è pronto.', focusLabel: 'Focus del mese:', challengeLabel: 'Sfida:', reversed: '(rovesciata)', messageLabel: 'Il tuo messaggio:', cta: 'Apri nella dashboard', footer: 'Ricevi questa email perché hai un abbonamento attivo su 4mytarot.com.', unsubscribe: 'Puoi disattivare le notifiche via email nelle impostazioni del profilo' },
  tr: { subject: '🌙 {month} için Aylık Mesajın Hazır!', greeting: 'Merhaba', intro: 'Bu aya özel mesajın hazırlandı.', focusLabel: 'Ayın Odağı:', challengeLabel: 'Zorluk:', reversed: '(ters)', messageLabel: 'Mesajın:', cta: 'Panelde Gör', footer: "Bu e-postayı 4mytarot.com'da aktif bir aboneliğin olduğu için alıyorsun.", unsubscribe: 'E-posta bildirimlerini profil ayarlarından kapatabilirsin' },
}

export const MONTH_NAMES: Record<Locale, string[]> = {
  de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  es: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
  fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
  it: ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'],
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
    greeting: 'Hello',
    intro: 'Today is the New Moon – a powerful moment for new beginnings and setting intentions. The dark phase of the moon invites you to look inward and put your wishes for the coming cycle into words.',
    ritualTitle: 'Your New Moon Ritual:',
    ritualSteps: ['Find a quiet place and light a candle', 'Close your eyes and take three deep breaths', 'Write your intentions on a piece of paper', 'Visualize your wishes manifesting'],
    intentionPrompt: 'Visit your dashboard for your personalized Tarot & Stars daily energy, with a special New Moon message.',
    closing: 'May this New Moon bring you clarity and new possibilities.',
    footer: 'You are receiving this email because you turned on New Moon reminders.',
  },
  es: {
    title: 'Recordatorio de luna nueva',
    button: 'Ir a mi panel',
    subject: '🌑 Hoy hay luna nueva: momento de fijar tus intenciones',
    greeting: 'Hola',
    intro: 'Hoy hay luna nueva, un buen momento para empezar de nuevo y fijar intenciones. La fase de luna oscura te invita a mirar hacia dentro y a formular tus deseos para el próximo ciclo.',
    ritualTitle: 'Tu ritual de luna nueva:',
    ritualSteps: ['Encuentra un lugar tranquilo y enciende una vela', 'Cierra los ojos y respira profundamente tres veces', 'Escribe tus intenciones en un papel', 'Visualiza cómo se manifiestan tus deseos'],
    intentionPrompt: 'Entra en tu panel para ver tu energía del día personalizada, con tarot, astrología y un mensaje especial de luna nueva.',
    closing: 'Que esta luna nueva te traiga claridad y nuevas posibilidades.',
    footer: 'Recibes este correo porque activaste los recordatorios de luna nueva.',
  },
  fr: {
    title: 'Rappel nouvelle lune',
    button: 'Aller au tableau de bord',
    subject: "🌑 Nouvelle lune aujourd'hui – le moment de poser tes intentions",
    greeting: 'Chère âme',
    intro: "Aujourd'hui, c'est la nouvelle lune : un moment fort pour les nouveaux départs et pour poser tes intentions. Cette phase de lune noire t'invite à regarder en toi et à formuler tes souhaits pour le cycle qui commence.",
    ritualTitle: 'Ton rituel de nouvelle lune :',
    ritualSteps: ['Trouve un endroit calme et allume une bougie', 'Ferme les yeux et respire profondément trois fois', 'Écris tes intentions sur une feuille de papier', 'Visualise tes souhaits en train de se réaliser'],
    intentionPrompt: 'Rends-toi sur ton tableau de bord pour découvrir ton énergie du jour Tarot & Étoiles, avec un message spécial nouvelle lune.',
    closing: 'Que cette nouvelle lune t’apporte clarté et nouvelles possibilités.',
    footer: 'Tu reçois cet e-mail parce que tu as activé les rappels de nouvelle lune.',
  },
  it: {
    title: 'Promemoria Luna Nuova',
    button: 'Vai alla dashboard',
    subject: '🌑 Oggi è Luna Nuova: il momento delle tue intenzioni',
    greeting: 'Cara anima',
    intro: 'Oggi è Luna Nuova: un momento intenso per i nuovi inizi e per fissare le tue intenzioni. La fase di luna nera ti invita a guardarti dentro e a dare forma ai tuoi desideri per il ciclo che comincia.',
    ritualTitle: 'Il tuo rituale di Luna Nuova:',
    ritualSteps: ['Trova un posto tranquillo e accendi una candela', 'Chiudi gli occhi e fai tre respiri profondi', 'Scrivi le tue intenzioni su un foglio', 'Immagina i tuoi desideri che si realizzano'],
    intentionPrompt: 'Apri la tua dashboard: ti aspetta la tua energia del giorno personalizzata, tra tarocchi e stelle, con un messaggio speciale per la Luna Nuova.',
    closing: 'Che questa Luna Nuova ti porti chiarezza e nuove possibilità.',
    footer: 'Questa email è stata inviata perché hai attivato i promemoria di Luna Nuova.',
  },
  tr: {
    title: 'Yeni Ay Hatırlatması',
    button: 'Panele Git',
    subject: '🌑 Bugün Yeni Ay – Niyetlerini Belirleme Zamanı',
    greeting: 'Merhaba',
    intro: 'Bugün Yeni Ay – yeni başlangıçlar ve niyet belirleme için güçlü bir an. Ayın karanlık evresi seni içine bakmaya ve yeni döngü için dileklerini netleştirmeye davet ediyor.',
    ritualTitle: 'Yeni Ay Ritüelin:',
    ritualSteps: ['Sessiz bir yer bul ve bir mum yak', 'Gözlerini kapat ve üç kez derin nefes al', 'Niyetlerini bir kâğıda yaz', 'Dileklerinin gerçekleştiğini görselleştir'],
    intentionPrompt: 'Yeni Ay’a özel mesajın ve Tarot & Yıldızlar günlük enerjin için paneline göz at.',
    closing: 'Bu Yeni Ay sana netlik ve yeni olanaklar getirsin.',
    footer: 'Bu e-postayı, Yeni Ay hatırlatmalarını açtığın için alıyorsun.',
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
  en: { subject: 'Your {year} Annual Reading is ready! ✨', greeting: 'Hello{name},', intro: 'Your personalized annual reading for {year} is ready. 12 Major Arcana cards will accompany you through the coming months.', themeLabel: 'Your theme for the year', ctaButton: 'View Annual Reading', footer: 'You are receiving this email because you have annual reading notifications turned on.', unsubscribe: 'You can disable these notifications in your profile.' },
  es: { subject: '¡Tu lectura anual {year} está lista! ✨', greeting: 'Hola{name},', intro: 'Ya está lista tu lectura anual personalizada para {year}. Doce cartas de los Arcanos Mayores te acompañarán durante los próximos meses.', themeLabel: 'Tu tema del año', ctaButton: 'Ver lectura anual', footer: 'Recibes este correo porque tienes activadas las notificaciones de la lectura anual.', unsubscribe: 'Puedes desactivar estas notificaciones en tu perfil.' },
  fr: { subject: 'Ton tirage annuel {year} est prêt ! ✨', greeting: 'Bonjour{name},', intro: "Ton tirage annuel personnalisé pour {year} vient d'être créé. 12 cartes des Arcanes majeurs t'accompagneront au fil des prochains mois.", themeLabel: "Ton thème de l'année", ctaButton: 'Voir mon tirage annuel', footer: 'Tu reçois cet e-mail parce que tu as activé les notifications du tirage annuel.', unsubscribe: 'Tu peux désactiver ces notifications dans ton profil.' },
  it: { subject: 'La tua lettura annuale {year} è pronta! ✨', greeting: 'Ciao{name},', intro: 'La tua lettura annuale personale per il {year} è pronta. 12 carte degli Arcani Maggiori ti accompagneranno nei prossimi mesi.', themeLabel: "Il tuo tema dell'anno", ctaButton: 'Vedi la lettura annuale', footer: 'Ricevi questa email perché hai attivato le notifiche della lettura annuale.', unsubscribe: 'Puoi disabilitare queste notifiche nel tuo profilo.' },
  tr: { subject: 'Yıllık Okuman {year} hazır! ✨', greeting: 'Merhaba{name},', intro: '{year} için kişiselleştirilmiş yıllık okuman oluşturuldu. 12 Büyük Arkana kartı önümüzdeki aylarda sana eşlik edecek.', themeLabel: 'Yıllık Teman', ctaButton: 'Yıllık Okumayı Gör', footer: 'Bu e-postayı, yıllık okuma bildirimlerini açtığın için alıyorsun.', unsubscribe: 'Bu bildirimleri profilinden kapatabilirsin.' },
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
