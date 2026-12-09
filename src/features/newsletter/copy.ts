/**
 * Every user-visible text of the free daily horoscope by e-mail (sign-up form, result
 * notices, member switch, confirmation and daily mails) in the six site languages.
 * Separate top-level exports so a client bundle only pulls in what it imports.
 */
import type { Locale } from '@/routes/locales'

/**
 * Version of the consent text (FORM_COPY.consent*), stored with every sign-up as proof of
 * what the person agreed to. Bump it whenever the meaning of the consent text changes.
 */
export const CONSENT_VERSION = 'daily-horoscope-2026-12-09'

export interface FormCopy {
  eyebrow: string
  title: string
  intro: string
  emailLabel: string
  emailPlaceholder: string
  signLabel: string
  signPlaceholder: string
  /** Consent checkbox: before + link to the privacy policy + after. */
  consentBefore: string
  consentLink: string
  consentAfter: string
  submit: string
  submitting: string
  successTitle: string
  successText: string
  errorTitle: string
  errorText: string
  rateLimitedText: string
  close: string
  notice: Record<'confirmed' | 'unsubscribed' | 'invalid', { title: string; text: string }>
}

export const FORM_COPY: Record<Locale, FormCopy> = {
  de: {
    eyebrow: 'Kostenlos per E-Mail',
    title: 'Dein Tageshoroskop jeden Morgen im Postfach',
    intro:
      'Das Horoskop für dein Sternzeichen, der Mond des Tages und deine Tarotkarte – einmal täglich, ohne Konto und jederzeit mit einem Klick abbestellbar.',
    emailLabel: 'E-Mail-Adresse',
    emailPlaceholder: 'du@beispiel.ch',
    signLabel: 'Dein Sternzeichen',
    signPlaceholder: 'Sternzeichen wählen',
    consentBefore: 'Ja, schickt mir täglich mein kostenloses Horoskop per E-Mail. Ich kann es jederzeit mit einem Klick abbestellen. Details in der ',
    consentLink: 'Datenschutzerklärung',
    consentAfter: '.',
    submit: 'Kostenlos abonnieren',
    submitting: 'Wird gesendet …',
    successTitle: 'Fast geschafft – bitte bestätige deine Adresse',
    successText:
      'Wir haben dir eine E-Mail geschickt. Klicke auf den Link darin, damit dein Tageshoroskop starten kann. Keine Mail da? Schau im Spam-Ordner nach.',
    errorTitle: 'Das hat leider nicht geklappt',
    errorText: 'Bitte prüfe deine Angaben und versuche es noch einmal.',
    rateLimitedText: 'Zu viele Versuche in kurzer Zeit. Bitte versuche es in einer Stunde noch einmal.',
    close: 'Hinweis schließen',
    notice: {
      confirmed: { title: 'Dein Tageshoroskop ist aktiviert', text: 'Ab morgen früh findest du dein Horoskop in deinem Postfach. Viel Freude damit!' },
      unsubscribed: {
        title: 'Du bist abgemeldet',
        text: 'Du erhältst ab sofort kein Tageshoroskop mehr per E-Mail. Du kannst es hier jederzeit wieder bestellen.',
      },
      invalid: {
        title: 'Dieser Link ist nicht mehr gültig',
        text: 'Bestätigungslinks gelten 7 Tage. Melde dich einfach noch einmal an – das dauert nur einen Moment.',
      },
    },
  },
  en: {
    eyebrow: 'Free by email',
    title: 'Your daily horoscope in your inbox every morning',
    intro:
      'The horoscope for your zodiac sign, today’s Moon and your tarot card – once a day, no account needed, and you can unsubscribe anytime with one click.',
    emailLabel: 'Email address',
    emailPlaceholder: 'you@example.com',
    signLabel: 'Your zodiac sign',
    signPlaceholder: 'Choose your sign',
    consentBefore: 'Yes, send me my free horoscope by email every day. I can unsubscribe anytime with one click. Details in the ',
    consentLink: 'privacy policy',
    consentAfter: '.',
    submit: 'Subscribe for free',
    submitting: 'Sending…',
    successTitle: 'Almost done – please confirm your address',
    successText: 'We’ve sent you an email. Click the link inside to start your daily horoscope. Can’t find it? Check your spam folder.',
    errorTitle: 'Something went wrong',
    errorText: 'Please check your details and try again.',
    rateLimitedText: 'Too many attempts in a short time. Please try again in an hour.',
    close: 'Close notice',
    notice: {
      confirmed: { title: 'Your daily horoscope is activated', text: 'Starting tomorrow morning, you’ll find your horoscope in your inbox. Enjoy!' },
      unsubscribed: {
        title: 'You’ve been unsubscribed',
        text: 'You will no longer receive the daily horoscope by email. You can sign up again here anytime.',
      },
      invalid: { title: 'This link is no longer valid', text: 'Confirmation links are valid for 7 days. Simply sign up again – it only takes a moment.' },
    },
  },
  es: {
    eyebrow: 'Gratis por correo',
    title: 'Tu horóscopo diario, cada mañana en tu correo',
    intro: 'El horóscopo de tu signo, la Luna del día y tu carta del tarot: una vez al día, sin crear una cuenta y con la opción de darte de baja con un clic cuando quieras.',
    emailLabel: 'Correo electrónico',
    emailPlaceholder: 'tu@ejemplo.com',
    signLabel: 'Tu signo del zodiaco',
    signPlaceholder: 'Elige tu signo',
    consentBefore: 'Sí, quiero recibir cada día mi horóscopo gratuito por correo. Puedo darme de baja en cualquier momento con un clic. Más información en la ',
    consentLink: 'política de privacidad',
    consentAfter: '.',
    submit: 'Suscribirme gratis',
    submitting: 'Enviando…',
    successTitle: 'Casi listo: confirma tu dirección',
    successText: 'Te hemos enviado un correo. Haz clic en el enlace para activar tu horóscopo diario. ¿No lo ves? Revisa la carpeta de spam.',
    errorTitle: 'Algo no ha funcionado',
    errorText: 'Revisa tus datos e inténtalo de nuevo.',
    rateLimitedText: 'Demasiados intentos en poco tiempo. Inténtalo de nuevo dentro de una hora.',
    close: 'Cerrar aviso',
    notice: {
      confirmed: {
        title: 'Tu horóscopo diario está activado',
        text: 'A partir de mañana por la mañana encontrarás tu horóscopo en tu bandeja de entrada. ¡Que lo disfrutes!',
      },
      unsubscribed: { title: 'Te has dado de baja', text: 'Ya no recibirás el horóscopo diario por correo. Puedes volver a suscribirte aquí cuando quieras.' },
      invalid: {
        title: 'Este enlace ya no es válido',
        text: 'Los enlaces de confirmación son válidos durante 7 días. Suscríbete de nuevo: solo lleva un momento.',
      },
    },
  },
  it: {
    eyebrow: 'Gratis via e-mail',
    title: 'Il tuo oroscopo del giorno nella casella di posta ogni mattina',
    intro:
      "L'oroscopo del tuo segno, la Luna del giorno e la tua carta dei tarocchi: una volta al giorno, senza account e con disiscrizione in un clic in qualsiasi momento.",
    emailLabel: 'Indirizzo e-mail',
    emailPlaceholder: 'tu@esempio.it',
    signLabel: 'Il tuo segno zodiacale',
    signPlaceholder: 'Scegli il tuo segno',
    consentBefore: "Sì, inviatemi ogni giorno il mio oroscopo gratuito via e-mail. Posso disiscrivermi in qualsiasi momento con un clic. Dettagli nell'",
    consentLink: 'informativa sulla privacy',
    consentAfter: '.',
    submit: 'Iscriviti gratis',
    submitting: 'Invio in corso…',
    successTitle: 'Quasi fatto: conferma il tuo indirizzo',
    successText: "Ti abbiamo inviato un'e-mail. Clicca sul link per attivare il tuo oroscopo del giorno. Non la trovi? Controlla la cartella spam.",
    errorTitle: 'Qualcosa è andato storto',
    errorText: 'Controlla i tuoi dati e riprova.',
    rateLimitedText: "Troppi tentativi in poco tempo. Riprova tra un'ora.",
    close: 'Chiudi avviso',
    notice: {
      confirmed: { title: 'Il tuo oroscopo del giorno è attivo', text: 'Da domani mattina troverai il tuo oroscopo nella casella di posta. Buona lettura!' },
      unsubscribed: {
        title: 'Disiscrizione completata',
        text: "Non riceverai più l'oroscopo del giorno via e-mail. Puoi iscriverti di nuovo qui in qualsiasi momento.",
      },
      invalid: { title: 'Questo link non è più valido', text: 'I link di conferma valgono 7 giorni. Iscriviti di nuovo: ci vuole solo un attimo.' },
    },
  },
  fr: {
    eyebrow: 'Gratuit par e-mail',
    title: 'Ton horoscope du jour dans ta boîte mail chaque matin',
    intro: "L'horoscope de ton signe, la Lune du jour et ta carte de tarot : une fois par jour, sans compte, et désinscription en un clic à tout moment.",
    emailLabel: 'Adresse e-mail',
    emailPlaceholder: 'toi@exemple.fr',
    signLabel: 'Ton signe du zodiaque',
    signPlaceholder: 'Choisis ton signe',
    consentBefore: 'Oui, envoyez-moi chaque jour mon horoscope gratuit par e-mail. Je peux me désinscrire à tout moment en un clic. Détails dans la ',
    consentLink: 'politique de confidentialité',
    consentAfter: '.',
    submit: "M'abonner gratuitement",
    submitting: 'Envoi en cours…',
    successTitle: 'Presque terminé : confirme ton adresse',
    successText: "Nous t'avons envoyé un e-mail. Clique sur le lien qu'il contient pour activer ton horoscope du jour. Rien reçu ? Regarde dans tes spams.",
    errorTitle: "Ça n'a pas fonctionné",
    errorText: 'Vérifie tes informations et réessaie.',
    rateLimitedText: 'Trop de tentatives en peu de temps. Réessaie dans une heure.',
    close: "Fermer l'avis",
    notice: {
      confirmed: { title: 'Ton horoscope du jour est activé', text: 'Dès demain matin, tu trouveras ton horoscope dans ta boîte mail. Bonne lecture !' },
      unsubscribed: { title: 'Désinscription confirmée', text: "Tu ne recevras plus l'horoscope du jour par e-mail. Tu peux t'abonner à nouveau ici à tout moment." },
      invalid: {
        title: "Ce lien n'est plus valable",
        text: "Les liens de confirmation sont valables 7 jours. Inscris-toi simplement à nouveau : ça ne prend qu'un instant.",
      },
    },
  },
  tr: {
    eyebrow: 'E-postayla ücretsiz',
    title: 'Günlük burç yorumun her sabah e-posta kutunda',
    intro: 'Burcunun yorumu, günün Ay’ı ve tarot kartın: günde bir kez, hesap gerekmeden ve istediğin an tek tıkla abonelikten çıkabilirsin.',
    emailLabel: 'E-posta adresi',
    emailPlaceholder: 'sen@ornek.com',
    signLabel: 'Burcun',
    signPlaceholder: 'Burcunu seç',
    consentBefore: 'Evet, ücretsiz burç yorumumu her gün e-postayla gönderin. İstediğim zaman tek tıkla abonelikten çıkabilirim. Ayrıntılar ',
    consentLink: 'gizlilik politikasında',
    consentAfter: '.',
    submit: 'Ücretsiz abone ol',
    submitting: 'Gönderiliyor…',
    successTitle: 'Neredeyse tamam – lütfen adresini onayla',
    successText: 'Sana bir e-posta gönderdik. Günlük burç yorumunu başlatmak için içindeki bağlantıya tıkla. Göremiyor musun? Spam klasörüne bak.',
    errorTitle: 'Bir şeyler ters gitti',
    errorText: 'Lütfen bilgilerini kontrol edip tekrar dene.',
    rateLimitedText: 'Kısa sürede çok fazla deneme. Lütfen bir saat sonra tekrar dene.',
    close: 'Bildirimi kapat',
    notice: {
      confirmed: { title: 'Günlük burç yorumun etkinleştirildi', text: 'Yarın sabahtan itibaren burç yorumun e-posta kutunda olacak. Keyifli okumalar!' },
      unsubscribed: {
        title: 'Abonelikten çıktın',
        text: 'Artık günlük burç yorumunu e-postayla almayacaksın. İstediğin zaman buradan yeniden abone olabilirsin.',
      },
      invalid: { title: 'Bu bağlantı artık geçerli değil', text: 'Onay bağlantıları 7 gün geçerlidir. Yeniden abone olman yeterli – sadece bir dakika sürer.' },
    },
  },
}

/** The member switch in the e-mail preferences (Settings.client.tsx EmailPreferences). */
export const SETTINGS_COPY: Record<Locale, { label: string; description: string }> = {
  de: {
    label: 'Tageshoroskop per E-Mail',
    description: 'Jeden Morgen das kostenlose Horoskop für dein Sonnenzeichen (aus deinem Astro-Profil bzw. Geburtsdatum).',
  },
  en: {
    label: 'Daily horoscope by email',
    description: 'The free horoscope for your sun sign every morning (taken from your astro profile or date of birth).',
  },
  es: {
    label: 'Horóscopo diario por correo',
    description: 'Cada mañana, el horóscopo gratuito de tu signo solar (según tu perfil astral o tu fecha de nacimiento).',
  },
  it: {
    label: 'Oroscopo del giorno via e-mail',
    description: "Ogni mattina l'oroscopo gratuito del tuo segno solare (dal tuo profilo astrale o dalla data di nascita).",
  },
  fr: {
    label: 'Horoscope du jour par e-mail',
    description: "Chaque matin, l'horoscope gratuit de ton signe solaire (d'après ton profil astral ou ta date de naissance).",
  },
  tr: {
    label: 'E-postayla günlük burç yorumu',
    description: 'Her sabah güneş burcun için ücretsiz burç yorumu (astro profilinden veya doğum tarihinden alınır).',
  },
}

export interface ConfirmMailCopy {
  subject: string
  heading: string
  intro: (sign: string) => string
  action: string
  validity: string
  button: string
  footnote: string
}

export const CONFIRM_MAIL_COPY: Record<Locale, ConfirmMailCopy> = {
  de: {
    subject: 'Bitte bestätige dein kostenloses Tageshoroskop',
    heading: 'Nur noch ein Klick',
    intro: (s) => `Du hast auf 4mytarot.com das kostenlose Tageshoroskop für ${s} bestellt.`,
    action: 'Bitte bestätige deine E-Mail-Adresse mit dem Button unten. Erst danach schicken wir dir dein Horoskop – jeden Morgen, bis du es abbestellst.',
    validity: 'Der Link ist 7 Tage gültig.',
    button: 'Abo bestätigen',
    footnote:
      'Du hast dich nicht angemeldet? Dann ignoriere diese E-Mail einfach. Ohne Bestätigung erhältst du nichts von uns, und die Adresse wird automatisch gelöscht.',
  },
  en: {
    subject: 'Please confirm your free daily horoscope',
    heading: 'Just one more click',
    intro: (s) => `You signed up for the free daily horoscope for ${s} on 4mytarot.com.`,
    action: 'Please confirm your email address using the button below. Once you do, we’ll send you your horoscope every morning until you unsubscribe.',
    validity: 'The link is valid for 7 days.',
    button: 'Confirm subscription',
    footnote: "Didn't sign up? Just ignore this email. Without confirmation, you won't receive anything from us, and your address will be deleted automatically.",
  },
  es: {
    subject: 'Confirma tu horóscopo diario gratuito',
    heading: 'Solo falta un clic',
    intro: (s) => `Te has suscrito en 4mytarot.com al horóscopo diario gratuito de ${s}.`,
    action: 'Confirma tu dirección de correo con el botón de abajo. Solo entonces te enviaremos tu horóscopo: cada mañana, hasta que te des de baja.',
    validity: 'El enlace es válido durante 7 días.',
    button: 'Confirmar suscripción',
    footnote: '¿No te has suscrito? Ignora este correo. Sin confirmación no recibirás nada de nosotros y la dirección se eliminará automáticamente.',
  },
  it: {
    subject: 'Conferma il tuo oroscopo del giorno gratuito',
    heading: 'Manca solo un clic',
    intro: (s) => `Ti sei iscritto su 4mytarot.com all'oroscopo del giorno gratuito per ${s}.`,
    action: 'Conferma il tuo indirizzo e-mail con il pulsante qui sotto. Solo allora ti invieremo il tuo oroscopo: ogni mattina, finché non ti disiscrivi.',
    validity: 'Il link è valido per 7 giorni.',
    button: 'Conferma iscrizione',
    footnote:
      "Non ti sei iscritto? Ignora semplicemente questa e-mail. Senza conferma non riceverai nulla da noi e l'indirizzo verrà eliminato automaticamente.",
  },
  fr: {
    subject: 'Confirme ton horoscope du jour gratuit',
    heading: 'Plus qu’un clic',
    intro: (s) => `Tu as demandé sur 4mytarot.com à recevoir l'horoscope du jour gratuit pour ${s}.`,
    action:
      "Confirme ton adresse e-mail avec le bouton ci-dessous. Ce n'est qu'ensuite que nous t'enverrons ton horoscope – chaque matin, jusqu'à ta désinscription.",
    validity: 'Le lien est valable 7 jours.',
    button: "Confirmer l'abonnement",
    footnote:
      "Ce n'est pas toi qui as fait cette demande ? Ignore simplement cet e-mail. Sans confirmation, tu ne recevras rien de notre part et l'adresse sera supprimée automatiquement.",
  },
  tr: {
    subject: 'Lütfen ücretsiz günlük burç yorumunu onayla',
    heading: 'Sadece bir tık kaldı',
    intro: (s) => `4mytarot.com’da ${s} için ücretsiz günlük burç yorumuna abone oldun.`,
    action: 'Lütfen aşağıdaki düğmeyle e-posta adresini onayla. Burç yorumunu ancak bundan sonra göndeririz – abonelikten çıkana kadar her sabah.',
    validity: 'Bağlantı 7 gün geçerlidir.',
    button: 'Aboneliği onayla',
    footnote: 'Abone olmadın mı? Bu e-postayı görmezden gelmen yeterli. Onay olmadan bizden hiçbir şey almazsın ve adres otomatik olarak silinir.',
  },
}

/**
 * The page behind the confirmation link (GET only shows it; the button's POST confirms, so
 * mail scanners that open links cannot subscribe anyone).
 */
export const CONFIRM_PAGE_COPY: Record<Locale, { title: string; text: (sign: string) => string; button: string; back: string }> = {
  de: {
    title: 'Tageshoroskop bestätigen',
    text: (s) => `Ein Klick noch: Bestätige, dass du das kostenlose Tageshoroskop für ${s} jeden Morgen per E-Mail erhalten möchtest.`,
    button: 'Abo bestätigen',
    back: 'Zurück zu den Horoskopen',
  },
  en: {
    title: 'Confirm your daily horoscope',
    text: (s) => `One last click: confirm that you’d like to receive the free daily horoscope for ${s} by email every morning.`,
    button: 'Confirm subscription',
    back: 'Back to the horoscopes',
  },
  es: {
    title: 'Confirma tu horóscopo diario',
    text: (s) => `Un último clic: confirma que quieres recibir cada mañana por correo el horóscopo diario gratuito de ${s}.`,
    button: 'Confirmar suscripción',
    back: 'Volver a los horóscopos',
  },
  it: {
    title: 'Conferma il tuo oroscopo del giorno',
    text: (s) => `Un ultimo clic: conferma di voler ricevere ogni mattina via e-mail l'oroscopo del giorno gratuito per ${s}.`,
    button: 'Conferma iscrizione',
    back: 'Torna agli oroscopi',
  },
  fr: {
    title: 'Confirme ton horoscope du jour',
    text: (s) => `Un dernier clic : confirme que tu souhaites recevoir chaque matin par e-mail l'horoscope du jour gratuit pour ${s}.`,
    button: "Confirmer l'abonnement",
    back: 'Retour aux horoscopes',
  },
  tr: {
    title: 'Günlük burç yorumunu onayla',
    text: (s) => `Son bir tık: ${s} için ücretsiz günlük burç yorumunu her sabah e-postayla almak istediğini onayla.`,
    button: 'Aboneliği onayla',
    back: 'Burç yorumlarına dön',
  },
}

export interface DailyMailCopy {
  subject: (sign: string, date: string) => string
  heading: (sign: string) => string
  focusLabel: string
  adviceLabel: string
  cardLabel: string
  button: string
  teaser: string
  teaserLink: string
  footnoteSubscriber: string
  footnoteMember: string
  unsubscribe: string
}

export const DAILY_MAIL_COPY: Record<Locale, DailyMailCopy> = {
  de: {
    subject: (s, d) => `${s}: Dein Horoskop für ${d}`,
    heading: (s) => `Dein Tageshoroskop für ${s}`,
    focusLabel: 'Fokus des Tages:',
    adviceLabel: 'Tipp des Tages:',
    cardLabel: 'Deine Tarotkarte des Tages:',
    button: 'Ganzes Horoskop lesen',
    teaser:
      'Lust auf mehr? Mit Premium bekommst du jeden Tag ein persönliches Horoskop, das aus deinem Geburtshoroskop für genau dich geschrieben wird – 7 Tage lang testen:',
    teaserLink: 'Persönliches Horoskop entdecken',
    footnoteSubscriber: 'Du erhältst diese E-Mail, weil du das kostenlose Tageshoroskop auf 4mytarot.com abonniert und bestätigt hast.',
    footnoteMember: 'Du erhältst diese E-Mail, weil du das Tageshoroskop in deinem 4mytarot.com-Konto aktiviert hast.',
    unsubscribe: 'Mit einem Klick abbestellen',
  },
  en: {
    subject: (s, d) => `${s}: your horoscope for ${d}`,
    heading: (s) => `Your daily horoscope for ${s}`,
    focusLabel: 'Focus of the day:',
    adviceLabel: 'Tip of the day:',
    cardLabel: 'Your tarot card of the day:',
    button: 'Read the full horoscope',
    teaser: 'Want more? With Premium, you get a personal horoscope every day, written just for you from your birth chart – try it for 7 days:',
    teaserLink: 'Discover your personal horoscope',
    footnoteSubscriber: 'You’re receiving this email because you subscribed to and confirmed the free daily horoscope on 4mytarot.com.',
    footnoteMember: 'You’re receiving this email because you turned on the daily horoscope in your 4mytarot.com account.',
    unsubscribe: 'Unsubscribe with one click',
  },
  es: {
    subject: (s, d) => `${s}: tu horóscopo para el ${d}`,
    heading: (s) => `Tu horóscopo diario de ${s}`,
    focusLabel: 'Tema del día:',
    adviceLabel: 'Consejo del día:',
    cardLabel: 'Tu carta del tarot del día:',
    button: 'Leer el horóscopo completo',
    teaser: '¿Quieres más? Con Premium recibes cada día un horóscopo personal, escrito para ti a partir de tu carta natal. Pruébalo 7 días:',
    teaserLink: 'Descubre tu horóscopo personal',
    footnoteSubscriber: 'Recibes este correo porque te suscribiste al horóscopo diario gratuito de 4mytarot.com y lo confirmaste.',
    footnoteMember: 'Recibes este correo porque activaste el horóscopo diario en tu cuenta de 4mytarot.com.',
    unsubscribe: 'Darme de baja con un clic',
  },
  it: {
    subject: (s, d) => `${s}: il tuo oroscopo di ${d}`,
    heading: (s) => `Il tuo oroscopo del giorno per ${s}`,
    focusLabel: 'Focus del giorno:',
    adviceLabel: 'Consiglio del giorno:',
    cardLabel: 'La tua carta dei tarocchi del giorno:',
    button: "Leggi l'oroscopo completo",
    teaser: 'Vuoi di più? Con Premium ricevi ogni giorno un oroscopo personale, scritto per te a partire dal tuo tema natale. Provalo per 7 giorni:',
    teaserLink: 'Scopri il tuo oroscopo personale',
    footnoteSubscriber: "Ricevi questa e-mail perché ti sei iscritto all'oroscopo del giorno gratuito su 4mytarot.com e hai confermato l'iscrizione.",
    footnoteMember: "Ricevi questa e-mail perché hai attivato l'oroscopo del giorno nel tuo account 4mytarot.com.",
    unsubscribe: 'Disiscriviti con un clic',
  },
  fr: {
    subject: (s, d) => `${s} : ton horoscope du ${d}`,
    heading: (s) => `Ton horoscope du jour pour ${s}`,
    focusLabel: 'Thème du jour :',
    adviceLabel: 'Conseil du jour :',
    cardLabel: 'Ta carte de tarot du jour :',
    button: "Lire l'horoscope complet",
    teaser:
      'Envie de plus ? Avec Premium, tu reçois chaque jour un horoscope personnel, écrit pour toi à partir de ton thème natal. Essaie-le pendant 7 jours :',
    teaserLink: 'Découvrir ton horoscope personnel',
    footnoteSubscriber: "Tu reçois cet e-mail parce que tu as souscrit à l'horoscope du jour gratuit sur 4mytarot.com et confirmé ton abonnement.",
    footnoteMember: "Tu reçois cet e-mail parce que tu as activé l'horoscope du jour dans ton compte 4mytarot.com.",
    unsubscribe: 'Me désinscrire en un clic',
  },
  tr: {
    subject: (s, d) => `${s}: ${d} burç yorumun`,
    heading: (s) => `${s} için günlük burç yorumun`,
    focusLabel: 'Günün odağı:',
    adviceLabel: 'Günün tavsiyesi:',
    cardLabel: 'Günün tarot kartın:',
    button: 'Burç yorumunun tamamını oku',
    teaser: 'Daha fazlasını mı istiyorsun? Premium ile her gün doğum haritandan sadece senin için yazılan kişisel bir burç yorumu alırsın – 7 gün dene:',
    teaserLink: 'Kişisel burç yorumunu keşfet',
    footnoteSubscriber: 'Bu e-postayı, 4mytarot.com’daki ücretsiz günlük burç yorumuna abone olup onayladığın için alıyorsun.',
    footnoteMember: 'Bu e-postayı, 4mytarot.com hesabında günlük burç yorumunu etkinleştirdiğin için alıyorsun.',
    unsubscribe: 'Tek tıkla abonelikten çık',
  },
}
