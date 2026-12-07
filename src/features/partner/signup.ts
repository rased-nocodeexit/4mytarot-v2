/**
 * Public partner signup (v1 Partner.tsx): the page texts, verbatim per language, the
 * client-side validation and the request body sent to POST /api/partners/register.
 * Shared by the server page (heading, intro, metadata) and the form island.
 */
import { z } from 'zod'
import type { Locale } from '@/routes/locales'

export const PARTNER_STRINGS = {
  de: {
    title: "Partner werden",
    subtitle:
      "Werde 4mytarot-Partner: Du erhältst einen persönlichen Rabattcode (20 % für deine Community) und verdienst eine Provision für jeden geworbenen Neukunden.",
    firstName: "Vorname",
    lastName: "Nachname",
    company: "Firma (optional)",
    address: "Adresse",
    country: "Land",
    email: "E-Mail",
    payout: "Auszahlung – IBAN oder PayPal (mindestens eines)",
    iban: "IBAN",
    paypal: "PayPal-E-Mail",
    social: "Social-Media-Link",
    terms: "Ich akzeptiere die Partner-AGB.",
    tax: "Ich bin allein verantwortlich für die korrekte Versteuerung meiner Provisionen in meinem Wohn- oder Geschäftssitzland.",
    submit: "Bewerbung absenden",
    successTitle: "Bewerbung erhalten!",
    successBody:
      "Danke! Deine Bewerbung wird geprüft. Nach der Freischaltung erhältst du eine E-Mail mit deinem Rabattcode und einem Link, um dein Passwort festzulegen.",
    required: "Bitte fülle alle Pflichtfelder aus.",
    payoutRequired: "Bitte gib eine IBAN oder eine PayPal-E-Mail an.",
    confirmRequired: "Bitte bestätige beide Kästchen.",
    alreadyTitle: "Bereits registriert",
    alreadyBody: "Für diese E-Mail liegt bereits eine Bewerbung vor.",
    emailExistsTitle: "E-Mail bereits vergeben",
    emailExistsBody:
      "Für diese E-Mail-Adresse besteht bereits ein Konto. Bitte verwende eine andere E-Mail-Adresse für deine Partner-Bewerbung.",
    genericError: "Etwas ist schiefgelaufen. Bitte versuche es erneut.",
    agbLink: "Partner-AGB",
  },
  en: {
    title: "Become a partner",
    subtitle:
      "Join the 4mytarot partner program: get a personal discount code (20 % off for your community) and earn a commission for every new customer you refer.",
    firstName: "First name",
    lastName: "Last name",
    company: "Company (optional)",
    address: "Address",
    country: "Country",
    email: "Email",
    payout: "Payout – IBAN or PayPal (at least one)",
    iban: "IBAN",
    paypal: "PayPal email",
    social: "Social media link",
    terms: "I accept the Affiliate Terms & Conditions.",
    tax: "I am solely responsible for the correct taxation of my commissions in my country of residence or business.",
    submit: "Submit application",
    successTitle: "Application received!",
    successBody:
      "Thank you! Your application is being reviewed. Once approved, you'll receive an email with your discount code and a link to set your password.",
    required: "Please fill in all required fields.",
    payoutRequired: "Please provide an IBAN or a PayPal email.",
    confirmRequired: "Please confirm both checkboxes.",
    alreadyTitle: "Already registered",
    alreadyBody: "There is already an application for this email address.",
    emailExistsTitle: "Email already exists",
    emailExistsBody:
      "An account already exists for this email address. Please use a different email address for your partner application.",
    genericError: "Something went wrong. Please try again.",
    agbLink: "Affiliate Terms",
  },
  es: {
    title: "Conviértete en socio",
    subtitle:
      "Únete al programa de socios de 4mytarot: obtén un código de descuento personal (20 % para tu comunidad) y gana una comisión por cada nuevo cliente que recomiendes.",
    firstName: "Nombre",
    lastName: "Apellidos",
    company: "Empresa (opcional)",
    address: "Dirección",
    country: "País",
    email: "Correo electrónico",
    payout: "Pago – IBAN o PayPal (al menos uno)",
    iban: "IBAN",
    paypal: "Correo de PayPal",
    social: "Enlace a red social",
    terms: "Acepto los Términos de Afiliación.",
    tax: "Soy el único responsable de la correcta tributación de mis comisiones en mi país de residencia o de negocio.",
    submit: "Enviar solicitud",
    successTitle: "¡Solicitud recibida!",
    successBody:
      "¡Gracias! Tu solicitud está siendo revisada. Una vez aprobada, recibirás un correo con tu código de descuento y un enlace para establecer tu contraseña.",
    required: "Por favor, completa todos los campos obligatorios.",
    payoutRequired: "Indica un IBAN o un correo de PayPal.",
    confirmRequired: "Confirma ambas casillas.",
    alreadyTitle: "Ya registrado",
    alreadyBody: "Ya existe una solicitud para esta dirección de correo electrónico.",
    emailExistsTitle: "El correo ya existe",
    emailExistsBody:
      "Ya existe una cuenta con esta dirección de correo electrónico. Usa otra dirección para tu solicitud de socio.",
    genericError: "Algo salió mal. Inténtalo de nuevo.",
    agbLink: "Términos de Afiliación",
  },
  it: {
    title: "Diventa partner",
    subtitle:
      "Unisciti al programma partner di 4mytarot: ricevi un codice sconto personale (20 % per la tua community) e guadagni una provvigione per ogni nuovo cliente che segnali.",
    firstName: "Nome",
    lastName: "Cognome",
    company: "Azienda (facoltativo)",
    address: "Indirizzo",
    country: "Paese",
    email: "E-mail",
    payout: "Pagamento – IBAN o PayPal (almeno uno)",
    iban: "IBAN",
    paypal: "E-mail PayPal",
    social: "Link ai social",
    terms: "Accetto i Termini di Affiliazione.",
    tax: "Sono l'unico responsabile della corretta tassazione delle mie provvigioni nel mio paese di residenza o di attività.",
    submit: "Invia candidatura",
    successTitle: "Candidatura ricevuta!",
    successBody:
      "Grazie! La tua candidatura è in fase di verifica. Dopo l'approvazione riceverai un'e-mail con il tuo codice sconto e un link per impostare la password.",
    required: "Compila tutti i campi obbligatori.",
    payoutRequired: "Inserisci un IBAN o un'e-mail PayPal.",
    confirmRequired: "Conferma entrambe le caselle.",
    alreadyTitle: "Già registrato",
    alreadyBody: "Esiste già una candidatura per questo indirizzo e-mail.",
    emailExistsTitle: "E-mail già esistente",
    emailExistsBody:
      "Esiste già un account con questo indirizzo e-mail. Usa un altro indirizzo per la tua candidatura partner.",
    genericError: "Qualcosa è andato storto. Riprova.",
    agbLink: "Termini di Affiliazione",
  },
  fr: {
    title: "Devenez partenaire",
    subtitle:
      "Rejoignez le programme partenaire de 4mytarot : obtenez un code de réduction personnel (20 % pour votre communauté) et gagnez une commission pour chaque nouveau client que vous parrainez.",
    firstName: "Prénom",
    lastName: "Nom",
    company: "Entreprise (facultatif)",
    address: "Adresse",
    country: "Pays",
    email: "E-mail",
    payout: "Versement – IBAN ou PayPal (au moins un)",
    iban: "IBAN",
    paypal: "E-mail PayPal",
    social: "Lien vers un réseau social",
    terms: "J'accepte les Conditions d'Affiliation.",
    tax: "Je suis seul responsable de l'imposition correcte de mes commissions dans mon pays de résidence ou d'établissement.",
    submit: "Envoyer la candidature",
    successTitle: "Candidature reçue !",
    successBody:
      "Merci ! Votre candidature est en cours d'examen. Une fois approuvée, vous recevrez un e-mail avec votre code de réduction et un lien pour définir votre mot de passe.",
    required: "Veuillez remplir tous les champs obligatoires.",
    payoutRequired: "Veuillez indiquer un IBAN ou un e-mail PayPal.",
    confirmRequired: "Veuillez cocher les deux cases.",
    alreadyTitle: "Déjà inscrit",
    alreadyBody: "Une candidature existe déjà pour cette adresse e-mail.",
    emailExistsTitle: "E-mail déjà utilisé",
    emailExistsBody:
      "Un compte existe déjà pour cette adresse e-mail. Veuillez utiliser une autre adresse pour votre candidature partenaire.",
    genericError: "Une erreur s'est produite. Veuillez réessayer.",
    agbLink: "Conditions d'Affiliation",
  },
  tr: {
    title: "Ortak olun",
    subtitle:
      "4mytarot ortaklık programına katılın: kişisel bir indirim kodu (topluluğunuz için %20 indirim) alın ve yönlendirdiğiniz her yeni müşteri için komisyon kazanın.",
    firstName: "Ad",
    lastName: "Soyad",
    company: "Şirket (isteğe bağlı)",
    address: "Adres",
    country: "Ülke",
    email: "E-posta",
    payout: "Ödeme – IBAN veya PayPal (en az biri)",
    iban: "IBAN",
    paypal: "PayPal e-postası",
    social: "Sosyal medya bağlantısı",
    terms: "Ortaklık Koşullarını kabul ediyorum.",
    tax: "İkamet ettiğim veya iş yerimin bulunduğu ülkede komisyonlarımın doğru şekilde vergilendirilmesinden yalnızca ben sorumluyum.",
    submit: "Başvuruyu gönder",
    successTitle: "Başvuru alındı!",
    successBody:
      "Teşekkürler! Başvurunuz inceleniyor. Onaylandığında, indirim kodunuzu ve şifrenizi belirlemeniz için bir bağlantı içeren bir e-posta alacaksınız.",
    required: "Lütfen tüm zorunlu alanları doldurun.",
    payoutRequired: "Lütfen bir IBAN veya PayPal e-postası girin.",
    confirmRequired: "Lütfen her iki kutucuğu da onaylayın.",
    alreadyTitle: "Zaten kayıtlı",
    alreadyBody: "Bu e-posta adresi için zaten bir başvuru mevcut.",
    emailExistsTitle: "E-posta zaten mevcut",
    emailExistsBody:
      "Bu e-posta adresiyle zaten bir hesap var. Lütfen ortaklık başvurunuz için farklı bir e-posta adresi kullanın.",
    genericError: "Bir şeyler ters gitti. Lütfen tekrar deneyin.",
    agbLink: "Ortaklık Koşulları",
  },
} satisfies Record<Locale, Record<string, string>>

export type PartnerStrings = (typeof PARTNER_STRINGS)['de']

export interface PartnerForm {
  firstName: string
  lastName: string
  company: string
  address: string
  country: string
  email: string
  iban: string
  paypalEmail: string
  socialMediaLink: string
  termsAccepted: boolean
  taxConfirmed: boolean
}

export const EMPTY_PARTNER_FORM: PartnerForm = {
  firstName: '',
  lastName: '',
  company: '',
  address: '',
  country: '',
  email: '',
  iban: '',
  paypalEmail: '',
  socialMediaLink: '',
  termsAccepted: false,
  taxConfirmed: false,
}

/** Same e-mail rule as the v1 edge function. */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const text = z.string().trim()
/**
 * Optional fields accept the form's '' and the request body's null alike: the form sends
 * this schema's own output (null for empty fields) and the API parses it again with it.
 */
const optionalMax = (max: number) =>
  z
    .union([z.string().max(max), z.null()])
    .optional()
    .transform((v) => (v == null || v.trim() === '' ? null : v.trim()))

/**
 * The request body of POST /api/partners/register. Mirrors the v1 partner-register rules:
 * names, address, country and a valid e-mail required; IBAN (spaces removed) or PayPal
 * e-mail required; both confirmations true.
 */
export const partnerRegisterSchema = z
  .object({
    // Same limits as the partner portal (PATCH /api/partners/portal).
    firstName: text.min(1).max(80),
    lastName: text.min(1).max(80),
    company: optionalMax(120),
    address: text.min(1).max(300),
    country: text.min(1).max(80),
    email: text.max(254).toLowerCase().regex(EMAIL_RE),
    iban: optionalMax(40).transform((v) => (v === null ? null : v.replace(/\s+/g, ''))),
    paypalEmail: optionalMax(200).refine((v) => v === null || EMAIL_RE.test(v), { message: 'invalid_paypal_email' }),
    socialMediaLink: optionalMax(300),
    termsAccepted: z.literal(true),
    taxConfirmed: z.literal(true),
  })
  .refine((v) => v.iban !== null || v.paypalEmail !== null, { message: 'payout_method_required', path: ['iban'] })

export type PartnerRegisterRequest = z.output<typeof partnerRegisterSchema> & { locale: Locale }

export type PartnerFormError = 'required' | 'payoutRequired' | 'confirmRequired' | 'invalidEmail'

/**
 * Checks the form in v1 order (required fields → payout → confirmations) and returns the
 * first problem, or the request body to send.
 */
export function preparePartnerRequest(
  form: PartnerForm,
  locale: Locale,
): { ok: true; body: PartnerRegisterRequest } | { ok: false; error: PartnerFormError } {
  const required = [form.firstName, form.lastName, form.address, form.country, form.email]
  if (required.some((v) => !v.trim())) return { ok: false, error: 'required' }
  if (!form.iban.trim() && !form.paypalEmail.trim()) return { ok: false, error: 'payoutRequired' }
  if (!form.termsAccepted || !form.taxConfirmed) return { ok: false, error: 'confirmRequired' }
  const parsed = partnerRegisterSchema.safeParse(form)
  if (!parsed.success) return { ok: false, error: 'invalidEmail' }
  return { ok: true, body: { ...parsed.data, locale } }
}

/** Error codes of POST /api/partners/register that get their own message (v1). */
export type PartnerRegisterError = 'already_registered' | 'email_exists' | (string & {})
