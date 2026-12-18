/**
 * Copy of the public "delete your account and data" page (app/[lang]/(site)/delete-account), one
 * entry per language. Google Play requires such a page, reachable without the app; the app and
 * the store listings link to it.
 *
 * Keep every statement true to the code:
 *   - what is deleted / kept: deleteAccountData() in src/features/member/account.ts
 *   - password confirmation: DELETE /api/me (src/app/api/me/route.ts)
 *   - app labels: mobile/src/i18n/strings/<lang>.ts (features/ui.ts ui.account, settings.account,
 *     account.deleteTitle, account.deleteButton); the website labels are read from the
 *     translation tables at render time ({dangerZone}, {deleteButton}, {confirmButton})
 *   - retention periods: the privacy policy (src/features/legal/privacy/<lang>.ts)
 *
 * Placeholders, filled by the page: {profile} (link to the profile page), {dangerZone},
 * {deleteButton}, {confirmButton} (website labels), {email} (mail link), {privacy} and {link}
 * (links to the privacy policy and to this page).
 */
import type { Locale } from '@/routes/locales'

export interface AccountDeletionCopy {
  meta: { title: string; description: string }
  title: string
  intro: string
  app: { title: string; steps: readonly string[]; noPassword: string }
  web: { title: string; steps: readonly string[]; profileLink: string }
  email: { title: string; text: string; subject: string }
  deleted: { title: string; intro: string; items: readonly string[] }
  kept: { title: string; items: readonly string[] }
  subscriptions: {
    title: string
    web: string
    store: string
    ios: { label: string; path: string }
    android: { label: string; path: string }
  }
  /** Closing line with {privacy}. */
  privacy: string
  privacyLink: string
  /** Line on the privacy policy page that links here, with {link}. */
  privacyHint: string
}

/** Address for data-protection requests (privacy policy, section 1 and "your rights"). */
export const PRIVACY_EMAIL = 'datenschutz@4mytarot.com'

export const ACCOUNT_DELETION: Record<Locale, AccountDeletionCopy> = {
  de: {
    meta: {
      title: 'Konto und Daten löschen – so geht’s | 4mytarot',
      description:
        'So löschst du dein 4mytarot-Konto und alle Daten: in der App, auf der Website oder per E-Mail. Was gelöscht wird, was bleibt und was mit Abos passiert.',
    },
    title: 'Konto und Daten löschen',
    intro:
      'Du kannst dein 4mytarot-Konto jederzeit selbst löschen – in der App oder auf der Website. Dabei löschen wir alle Daten, die zu deinem Konto gehören. Das lässt sich nicht rückgängig machen.',
    app: {
      title: 'In der App löschen',
      steps: [
        'Öffne die 4mytarot-App und tippe oben rechts auf den runden Knopf „Konto und Einstellungen“.',
        'Tippe im Bereich „Konto“ auf „Konto löschen“.',
        'Gib dein Passwort ein, tippe auf „Mein Konto endgültig löschen“ und bestätige noch einmal.',
      ],
      noPassword: 'Hat dein Konto kein Passwort (zum Beispiel, weil du dich mit Apple oder Google anmeldest), bestätigst du ohne Passwort.',
    },
    web: {
      title: 'Auf der Website löschen',
      steps: [
        'Melde dich auf 4mytarot.com an und öffne {profile}.',
        'Scrolle zum Bereich „{dangerZone}“ und klicke auf „{deleteButton}“.',
        'Gib dein Passwort ein und klicke auf „{confirmButton}“. Bei einem Konto ohne Passwort genügt der Klick.',
      ],
      profileLink: 'dein Profil',
    },
    email: {
      title: 'Ohne Zugang zur App oder Website',
      text: 'Schreib uns von der E-Mail-Adresse deines Kontos an {email}, Betreff „Konto löschen“. Wir löschen dein Konto unverzüglich, spätestens innerhalb eines Monats, und bestätigen dir die Löschung per E-Mail.',
      subject: 'Konto löschen',
    },
    deleted: {
      title: 'Was gelöscht wird',
      intro: 'Sofort und endgültig gelöscht werden:',
      items: [
        'Dein Konto: E-Mail-Adresse, Name, Passwort sowie deine Sprach- und E-Mail-Einstellungen',
        'Dein Profil mit Sternzeichen und Geburtsdaten',
        'Deine gespeicherten Legungen mit Fragen, Deutungen und allem, was du dazu notiert hast',
        'Dein Tagebuch mit den gezogenen Tageskarten',
        'Deine persönlichen Horoskope und Texte, Astro-Profile und Kompatibilitätsanalysen – geteilte Links darauf funktionieren nicht mehr',
        'Käufe, Abos und eingelöste Gutscheine in deinem Konto',
        'Deine Anmeldungen auf allen Geräten (Website und App) und die Push-Mitteilungen der App',
        'Unser Protokoll der E-Mails, die wir dir geschickt haben',
      ],
    },
    kept: {
      title: 'Was bleibt',
      items: [
        'Zahlungs- und Buchhaltungsbelege, die wir von Gesetzes wegen 10 Jahre aufbewahren müssen (bei unserem Zahlungsdienst Stripe und in der Buchhaltung).',
        'Eine anonyme Statistik, welche Legungen gezogen wurden – ohne Bezug zu dir.',
        'Bist du über einen Partner-Link zu uns gekommen, bleibt die Provisionsabrechnung des Partners; deine E-Mail-Adresse steht darin nur noch gekürzt.',
        'Server-Protokolle löschen sich nach 14 Tagen von selbst.',
        'Den Newsletter und das tägliche Horoskop per E-Mail abonnierst du unabhängig vom Konto. Abmelden kannst du dich mit einem Klick über den Link in jeder E-Mail.',
        'Apple und Google führen über Käufe in ihren Stores eigene Unterlagen, die wir nicht löschen können.',
      ],
    },
    subscriptions: {
      title: 'Was mit deinem Abo passiert',
      web: 'Ein Abo, das du auf der Website abgeschlossen hast, kündigen wir beim Löschen sofort. Es verlängert sich nicht mehr, und Premium endet mit dem Konto.',
      store:
        'Ein Abo aus dem App Store oder von Google Play kannst nur du in deinem Apple- oder Google-Konto kündigen – wir können das nicht. Kündige es bitte selbst, am besten vor dem Löschen, sonst verlängert es sich weiter. Die App zu löschen beendet das Abo nicht.',
      ios: { label: 'iPhone oder iPad', path: 'Einstellungen → dein Name → Abonnements → 4mytarot → „Abonnement kündigen“' },
      android: { label: 'Android', path: 'Google Play Store → Profilbild → „Zahlungen und Abos“ → „Abos“ → 4mytarot → „Kündigen“' },
    },
    privacy: 'Welche Daten wir speichern und wie lange, steht in unserer {privacy}.',
    privacyLink: 'Datenschutzerklärung',
    privacyHint: 'Dein Konto und alle zugehörigen Daten kannst du jederzeit selbst löschen: {link}.',
  },
  en: {
    meta: {
      title: 'Delete your account and data | 4mytarot',
      description:
        'How to delete your 4mytarot account and all its data: in the app, on the website or by email. What is deleted, what is kept and what happens to subscriptions.',
    },
    title: 'Delete your account and data',
    intro:
      'You can delete your 4mytarot account yourself at any time, in the app or on the website. This deletes all data that belongs to your account. It cannot be undone.',
    app: {
      title: 'Delete in the app',
      steps: [
        'Open the 4mytarot app and tap the round “Account and settings” button at the top right.',
        'Under “Account”, tap “Delete account”.',
        'Enter your password, tap “Delete my account permanently” and confirm once more.',
      ],
      noPassword: 'If your account has no password (for example because you sign in with Apple or Google), you confirm without one.',
    },
    web: {
      title: 'Delete on the website',
      steps: [
        'Log in on 4mytarot.com and open {profile}.',
        'Scroll to “{dangerZone}” and click “{deleteButton}”.',
        'Enter your password and click “{confirmButton}”. For an account without a password, the click is enough.',
      ],
      profileLink: 'your profile',
    },
    email: {
      title: 'No access to the app or website?',
      text: 'Email {email} from the address of your account with the subject “Delete account”. We delete your account without undue delay, within one month at the latest, and confirm the deletion by email.',
      subject: 'Delete account',
    },
    deleted: {
      title: 'What is deleted',
      intro: 'Deleted immediately and permanently:',
      items: [
        'Your account: email address, name, password, and your language and email settings',
        'Your profile with your zodiac signs and birth details',
        'Your saved readings with their questions, interpretations and everything you noted about them',
        'Your journal with the daily cards you drew',
        'Your personal horoscopes and texts, astro profiles and compatibility analyses – shared links to them stop working',
        'Purchases, subscriptions and redeemed coupons in your account',
        'Your sign-ins on all devices (website and app) and the app’s push notifications',
        'Our log of the emails we sent you',
      ],
    },
    kept: {
      title: 'What is kept',
      items: [
        'Payment and accounting records, which the law requires us to keep for 10 years (with our payment provider Stripe and in our bookkeeping).',
        'An anonymous count of which readings were drawn, with no link to you.',
        'If you came to us through a partner link, the partner’s commission statement stays; your email address appears in it only shortened.',
        'Server logs delete themselves after 14 days.',
        'The newsletter and the daily horoscope by email are separate from your account. You can unsubscribe with one click using the link in every email.',
        'Apple and Google keep their own records of purchases in their stores, which we cannot delete.',
      ],
    },
    subscriptions: {
      title: 'What happens to your subscription',
      web: 'A subscription you took out on the website is cancelled immediately when you delete your account. It will not renew, and Premium ends with the account.',
      store:
        'Only you can cancel an App Store or Google Play subscription, in your Apple or Google account – we cannot do it for you. Please cancel it yourself, ideally before deleting your account, or it will keep renewing. Deleting the app does not end it.',
      ios: { label: 'iPhone or iPad', path: 'Settings → your name → Subscriptions → 4mytarot → “Cancel Subscription”' },
      android: { label: 'Android', path: 'Google Play Store → profile picture → “Payments & subscriptions” → “Subscriptions” → 4mytarot → “Cancel subscription”' },
    },
    privacy: 'Which data we store and for how long is explained in our {privacy}.',
    privacyLink: 'privacy policy',
    privacyHint: 'You can delete your account and all its data yourself at any time: {link}.',
  },
  es: {
    meta: {
      title: 'Eliminar tu cuenta y tus datos | 4mytarot',
      description:
        'Cómo eliminar tu cuenta de 4mytarot y todos tus datos: en la app, en la web o por correo. Qué se elimina, qué se conserva y qué pasa con tu suscripción.',
    },
    title: 'Eliminar tu cuenta y tus datos',
    intro:
      'Puedes eliminar tu cuenta de 4mytarot cuando quieras, en la app o en la web. Al hacerlo, eliminamos todos los datos de tu cuenta. No se puede deshacer.',
    app: {
      title: 'Eliminarla en la app',
      steps: [
        'Abre la app de 4mytarot y toca el botón redondo «Cuenta y ajustes», arriba a la derecha.',
        'En «Cuenta», toca «Eliminar cuenta».',
        'Escribe tu contraseña, toca «Eliminar mi cuenta para siempre» y confirma una vez más.',
      ],
      noPassword: 'Si tu cuenta no tiene contraseña (por ejemplo, porque inicias sesión con Apple o Google), confirmas sin ella.',
    },
    web: {
      title: 'Eliminarla en la web',
      steps: [
        'Inicia sesión en 4mytarot.com y abre {profile}.',
        'Baja hasta «{dangerZone}» y haz clic en «{deleteButton}».',
        'Escribe tu contraseña y haz clic en «{confirmButton}». Si tu cuenta no tiene contraseña, basta con el clic.',
      ],
      profileLink: 'tu perfil',
    },
    email: {
      title: '¿Sin acceso a la app ni a la web?',
      text: 'Escríbenos a {email} desde la dirección de tu cuenta con el asunto «Eliminar cuenta». Eliminamos tu cuenta sin dilación indebida, como máximo en un mes, y te confirmamos la eliminación por correo.',
      subject: 'Eliminar cuenta',
    },
    deleted: {
      title: 'Qué se elimina',
      intro: 'Se elimina de inmediato y para siempre:',
      items: [
        'Tu cuenta: correo electrónico, nombre, contraseña y tus ajustes de idioma y de correo',
        'Tu perfil con tus signos y tus datos de nacimiento',
        'Tus tiradas guardadas con sus preguntas, interpretaciones y todo lo que anotaste sobre ellas',
        'Tu diario con las cartas del día que sacaste',
        'Tus horóscopos y textos personales, perfiles astrológicos y análisis de compatibilidad; los enlaces compartidos dejan de funcionar',
        'Compras, suscripciones y cupones canjeados en tu cuenta',
        'Tus sesiones en todos los dispositivos (web y app) y las notificaciones push de la app',
        'Nuestro registro de los correos que te enviamos',
      ],
    },
    kept: {
      title: 'Qué se conserva',
      items: [
        'Los justificantes de pago y contables, que la ley nos obliga a conservar 10 años (en nuestro proveedor de pagos Stripe y en la contabilidad).',
        'Una estadística anónima de qué tiradas se hicieron, sin relación contigo.',
        'Si llegaste a través del enlace de un partner, se conserva su liquidación de comisiones; tu correo aparece en ella solo abreviado.',
        'Los registros del servidor se borran solos a los 14 días.',
        'La newsletter y el horóscopo diario por correo son independientes de tu cuenta. Puedes darte de baja con un clic en el enlace de cada correo.',
        'Apple y Google guardan sus propios registros de las compras en sus tiendas, que nosotros no podemos eliminar.',
      ],
    },
    subscriptions: {
      title: 'Qué pasa con tu suscripción',
      web: 'Si contrataste la suscripción en la web, la cancelamos de inmediato al eliminar tu cuenta. No se renueva y Premium termina con la cuenta.',
      store:
        'Una suscripción de App Store o Google Play solo puedes cancelarla tú, en tu cuenta de Apple o Google; nosotros no podemos hacerlo. Cancélala tú, mejor antes de eliminar la cuenta, o se seguirá renovando. Borrar la app no la cancela.',
      ios: { label: 'iPhone o iPad', path: 'Ajustes → tu nombre → Suscripciones → 4mytarot → «Cancelar suscripción»' },
      android: { label: 'Android', path: 'Google Play Store → foto de perfil → «Pagos y suscripciones» → «Suscripciones» → 4mytarot → «Cancelar suscripción»' },
    },
    privacy: 'Qué datos guardamos y durante cuánto tiempo lo explica nuestra {privacy}.',
    privacyLink: 'política de privacidad',
    privacyHint: 'Puedes eliminar tu cuenta y todos sus datos cuando quieras: {link}.',
  },
  it: {
    meta: {
      title: 'Eliminare l’account e i tuoi dati | 4mytarot',
      description:
        'Come eliminare il tuo account 4mytarot e tutti i dati: nell’app, sul sito o via e-mail. Cosa viene eliminato, cosa resta e cosa succede all’abbonamento.',
    },
    title: 'Eliminare l’account e i tuoi dati',
    intro:
      'Puoi eliminare il tuo account 4mytarot in qualsiasi momento, nell’app o sul sito. Così vengono eliminati tutti i dati legati al tuo account. L’operazione non si può annullare.',
    app: {
      title: 'Eliminarlo nell’app',
      steps: [
        'Apri l’app 4mytarot e tocca il pulsante rotondo «Account e impostazioni» in alto a destra.',
        'Nella sezione «Account», tocca «Elimina account».',
        'Inserisci la password, tocca «Elimina definitivamente il mio account» e conferma ancora una volta.',
      ],
      noPassword: 'Se il tuo account non ha una password (per esempio perché accedi con Apple o Google), confermi senza.',
    },
    web: {
      title: 'Eliminarlo sul sito',
      steps: [
        'Accedi su 4mytarot.com e apri {profile}.',
        'Scorri fino a «{dangerZone}» e clicca su «{deleteButton}».',
        'Inserisci la password e clicca su «{confirmButton}». Per un account senza password basta il clic.',
      ],
      profileLink: 'il tuo profilo',
    },
    email: {
      title: 'Non hai accesso all’app né al sito?',
      text: 'Scrivi a {email} dall’indirizzo del tuo account con oggetto «Elimina account». Eliminiamo il tuo account senza ingiustificato ritardo, al più tardi entro un mese, e ti confermiamo l’eliminazione via e-mail.',
      subject: 'Elimina account',
    },
    deleted: {
      title: 'Cosa viene eliminato',
      intro: 'Viene eliminato subito e per sempre:',
      items: [
        'Il tuo account: indirizzo e-mail, nome, password e impostazioni di lingua ed e-mail',
        'Il tuo profilo con i segni zodiacali e i dati di nascita',
        'Le stese salvate con le domande, le interpretazioni e tutto ciò che hai annotato',
        'Il tuo diario con le carte del giorno pescate',
        'Oroscopi e testi personali, profili astrologici e analisi di compatibilità – i link condivisi smettono di funzionare',
        'Acquisti, abbonamenti e coupon riscattati nel tuo account',
        'Gli accessi su tutti i dispositivi (sito e app) e le notifiche push dell’app',
        'Il nostro registro delle e-mail che ti abbiamo inviato',
      ],
    },
    kept: {
      title: 'Cosa resta',
      items: [
        'Le ricevute di pagamento e i documenti contabili, che per legge dobbiamo conservare 10 anni (presso il nostro fornitore di pagamenti Stripe e nella contabilità).',
        'Una statistica anonima delle stese fatte, senza alcun legame con te.',
        'In caso di iscrizione tramite il link di un partner, resta il suo rendiconto delle provvigioni; il tuo indirizzo e-mail vi compare solo abbreviato.',
        'I log del server si cancellano da soli dopo 14 giorni.',
        'La newsletter e l’oroscopo del giorno via e-mail sono indipendenti dall’account. Puoi disiscriverti con un clic dal link presente in ogni e-mail.',
        'Apple e Google conservano i propri dati sugli acquisti nei loro store, che noi non possiamo eliminare.',
      ],
    },
    subscriptions: {
      title: 'Cosa succede all’abbonamento',
      web: 'Un abbonamento sottoscritto sul sito viene disdetto subito quando elimini l’account. Non si rinnova più e Premium termina con l’account.',
      store:
        'Un abbonamento dell’App Store o di Google Play si può disdire solo nel tuo account Apple o Google: noi non possiamo farlo. Disdicilo tu, meglio prima di eliminare l’account, altrimenti continua a rinnovarsi. Eliminare l’app non lo disdice.',
      ios: { label: 'iPhone o iPad', path: 'Impostazioni → il tuo nome → Abbonamenti → 4mytarot → «Annulla abbonamento»' },
      android: { label: 'Android', path: 'Google Play Store → immagine del profilo → «Pagamenti e abbonamenti» → «Abbonamenti» → 4mytarot → «Annulla abbonamento»' },
    },
    privacy: 'Quali dati conserviamo e per quanto tempo lo spiega la nostra {privacy}.',
    privacyLink: 'informativa sulla privacy',
    privacyHint: 'Puoi eliminare il tuo account e tutti i suoi dati in qualsiasi momento: {link}.',
  },
  fr: {
    meta: {
      title: 'Supprimer ton compte et tes données | 4mytarot',
      description:
        'Comment supprimer ton compte 4mytarot et toutes tes données : dans l’app, sur le site ou par e-mail. Ce qui est supprimé, ce qui reste et ton abonnement.',
    },
    title: 'Supprimer ton compte et tes données',
    intro:
      'Tu peux supprimer ton compte 4mytarot à tout moment, dans l’app ou sur le site. Toutes les données liées à ton compte sont alors supprimées. C’est irréversible.',
    app: {
      title: 'Le supprimer dans l’app',
      steps: [
        'Ouvre l’app 4mytarot et touche le bouton rond « Compte et réglages » en haut à droite.',
        'Dans « Compte », touche « Supprimer le compte ».',
        'Saisis ton mot de passe, touche « Supprimer définitivement mon compte » et confirme encore une fois.',
      ],
      noPassword: 'Si ton compte n’a pas de mot de passe (par exemple parce que tu te connectes avec Apple ou Google), tu confirmes sans.',
    },
    web: {
      title: 'Le supprimer sur le site',
      steps: [
        'Connecte-toi sur 4mytarot.com et ouvre {profile}.',
        'Descends jusqu’à « {dangerZone} » et clique sur « {deleteButton} ».',
        'Saisis ton mot de passe et clique sur « {confirmButton} ». Pour un compte sans mot de passe, le clic suffit.',
      ],
      profileLink: 'ton profil',
    },
    email: {
      title: 'Pas d’accès à l’app ni au site ?',
      text: 'Écris à {email} depuis l’adresse de ton compte, objet « Supprimer mon compte ». Nous supprimons ton compte dans les meilleurs délais, au plus tard sous un mois, et te confirmons la suppression par e-mail.',
      subject: 'Supprimer mon compte',
    },
    deleted: {
      title: 'Ce qui est supprimé',
      intro: 'Supprimé immédiatement et définitivement :',
      items: [
        'Ton compte : adresse e-mail, nom, mot de passe et tes réglages de langue et d’e-mail',
        'Ton profil avec tes signes et tes données de naissance',
        'Tes tirages enregistrés avec leurs questions, leurs interprétations et tout ce que tu y as noté',
        'Ton journal avec les cartes du jour tirées',
        'Tes horoscopes et textes personnels, profils astrologiques et analyses de compatibilité – les liens partagés ne fonctionnent plus',
        'Achats, abonnements et codes promo utilisés dans ton compte',
        'Tes connexions sur tous les appareils (site et app) et les notifications push de l’app',
        'Notre historique des e-mails que nous t’avons envoyés',
      ],
    },
    kept: {
      title: 'Ce qui reste',
      items: [
        'Les justificatifs de paiement et comptables, que la loi nous oblige à conserver 10 ans (chez notre prestataire de paiement Stripe et dans notre comptabilité).',
        'Une statistique anonyme des tirages effectués, sans lien avec toi.',
        'Après une inscription via le lien d’un partenaire, son relevé de commissions reste ; ton adresse e-mail n’y figure plus qu’en abrégé.',
        'Les journaux du serveur s’effacent d’eux-mêmes après 14 jours.',
        'La newsletter et l’horoscope du jour par e-mail sont indépendants de ton compte. Tu peux te désinscrire en un clic grâce au lien présent dans chaque e-mail.',
        'Apple et Google conservent leurs propres données sur les achats faits dans leurs stores ; nous ne pouvons pas les supprimer.',
      ],
    },
    subscriptions: {
      title: 'Et ton abonnement ?',
      web: 'Un abonnement souscrit sur le site est résilié immédiatement à la suppression du compte. Il ne se renouvelle plus et Premium prend fin avec le compte.',
      store:
        'Un abonnement App Store ou Google Play ne peut être résilié que dans ton compte Apple ou Google – nous ne pouvons pas le faire pour toi. Résilie-le toi-même, de préférence avant de supprimer ton compte, sinon il continue de se renouveler. Supprimer l’app ne le résilie pas.',
      ios: { label: 'iPhone ou iPad', path: 'Réglages → ton nom → Abonnements → 4mytarot → « Annuler l’abonnement »' },
      android: { label: 'Android', path: 'Google Play Store → photo de profil → « Paiements et abonnements » → « Abonnements » → 4mytarot → « Résilier l’abonnement »' },
    },
    privacy: 'Quelles données nous conservons, et combien de temps : tout est expliqué dans notre {privacy}.',
    privacyLink: 'politique de confidentialité',
    privacyHint: 'Tu peux supprimer ton compte et toutes ses données à tout moment : {link}.',
  },
  tr: {
    meta: {
      title: 'Hesabını ve verilerini silme | 4mytarot',
      description:
        '4mytarot hesabını ve tüm verilerini nasıl silersin: uygulamada, web sitesinde veya e-postayla. Neler silinir, neler kalır, aboneliğine ne olur?',
    },
    title: 'Hesabını ve verilerini silme',
    intro:
      '4mytarot hesabını istediğin zaman kendin silebilirsin: uygulamada veya web sitesinde. Bu işlemle hesabına ait tüm veriler silinir. İşlem geri alınamaz.',
    app: {
      title: 'Uygulamada silme',
      steps: [
        '4mytarot uygulamasını aç ve sağ üstteki yuvarlak “Hesap ve ayarlar” düğmesine dokun.',
        '“Hesap” bölümünde “Hesabı sil” seçeneğine dokun.',
        'Şifreni gir, “Hesabımı kalıcı olarak sil” düğmesine dokun ve bir kez daha onayla.',
      ],
      noPassword: 'Hesabının şifresi yoksa (örneğin Apple veya Google ile giriş yapıyorsan) şifre girmeden onaylarsın.',
    },
    web: {
      title: 'Web sitesinde silme',
      steps: [
        '4mytarot.com’da giriş yap ve {profile} sayfasını aç.',
        '“{dangerZone}” bölümüne in ve “{deleteButton}” düğmesine tıkla.',
        'Şifreni gir ve “{confirmButton}” düğmesine tıkla. Şifresiz bir hesapta tıklamak yeterli.',
      ],
      profileLink: 'profil',
    },
    email: {
      title: 'Uygulamaya veya web sitesine erişimin yok mu?',
      text: 'Hesabının e-posta adresinden {email} adresine “Hesap silme” konulu bir e-posta gönder. Hesabını gecikmeden, en geç bir ay içinde siler ve silindiğini sana e-postayla bildiririz.',
      subject: 'Hesap silme',
    },
    deleted: {
      title: 'Neler silinir',
      intro: 'Hemen ve kalıcı olarak silinenler:',
      items: [
        'Hesabın: e-posta adresi, ad, şifre, dil ve e-posta ayarların',
        'Burçlarını ve doğum bilgilerini içeren profilin',
        'Kayıtlı açılımların: soruları, yorumları ve onlara eklediğin her not',
        'Çektiğin günün kartlarıyla günlüğün',
        'Kişisel burç yorumların ve metinlerin, astro profillerin ve uyum analizlerin – paylaşılan bağlantılar artık çalışmaz',
        'Hesabındaki satın alımlar, abonelikler ve kullanılan kuponlar',
        'Tüm cihazlardaki oturumların (web sitesi ve uygulama) ve uygulamanın anlık bildirimleri',
        'Sana gönderdiğimiz e-postaların kaydı',
      ],
    },
    kept: {
      title: 'Neler kalır',
      items: [
        'Yasa gereği 10 yıl saklamak zorunda olduğumuz ödeme ve muhasebe belgeleri (ödeme hizmetimiz Stripe’ta ve muhasebemizde).',
        'Hangi açılımların yapıldığına dair, seninle bağlantısı olmayan anonim bir istatistik.',
        'Bir ortak bağlantısıyla geldiysen ortağın komisyon dökümü kalır; e-posta adresin orada yalnızca kısaltılmış olarak görünür.',
        'Sunucu kayıtları 14 gün sonra kendiliğinden silinir.',
        'Bülten ve e-postayla gelen günlük burç yorumu hesabından bağımsızdır. Her e-postadaki bağlantıyla tek tıkla abonelikten çıkabilirsin.',
        'Apple ve Google, mağazalarındaki satın alımlarla ilgili kendi kayıtlarını tutar; bunları biz silemeyiz.',
      ],
    },
    subscriptions: {
      title: 'Aboneliğine ne olur',
      web: 'Web sitesinde aldığın bir aboneliği, hesabını sildiğinde hemen iptal ederiz. Abonelik yenilenmez ve Premium hesapla birlikte sona erer.',
      store:
        'App Store veya Google Play aboneliğini yalnızca sen, Apple ya da Google hesabından iptal edebilirsin – biz iptal edemeyiz. Lütfen kendin iptal et, en iyisi hesabını silmeden önce; yoksa yenilenmeye devam eder. Uygulamayı silmek aboneliği bitirmez.',
      ios: { label: 'iPhone veya iPad', path: 'Ayarlar → adın → Abonelikler → 4mytarot → “Aboneliği İptal Et”' },
      android: { label: 'Android', path: 'Google Play Store → profil resmi → “Ödemeler ve abonelikler” → “Abonelikler” → 4mytarot → “Aboneliği iptal et”' },
    },
    privacy: 'Hangi verileri ne kadar süre sakladığımızı {privacy} açıklıyor.',
    privacyLink: 'gizlilik politikamız',
    privacyHint: 'Hesabını ve tüm verilerini istediğin zaman kendin silebilirsin: {link}.',
  },
}
