/**
 * Page chrome of the monthly horoscope (headings, labels, the method note, the wording of the
 * computed sky), in every language with monthly pages (src/routes/monthly.ts). German planet
 * names and "im Löwen"-style sign phrases come from the yearly copy, so both features name the
 * sky the same way; the other languages use the site's sign names (WESTERN_SIGN_NAMES) and the
 * titles follow each market's search terms ("monthly horoscope January 2027", "horoscope
 * janvier 2027", "oroscopo gennaio 2027", "horóscopo enero 2027", "Ocak 2027 burç yorumu").
 * Times are Central European Time everywhere (the site computes the sky for Zurich).
 */
import type { QuarterKey, SignKey } from '@/features/calendar/astro'
import { yearlyCopy } from '@/features/astro/yearly/copy'
import { WESTERN_SIGN_NAMES } from '@/routes/astro'
import type { Locale } from '@/routes/locales'
import type { SkyBody } from './sky'

export interface MonthlyCopy {
  monthName: (month: number) => string
  /** Hub h1 and breadcrumb: "Monatshoroskop Januar 2027". */
  hubTitle: (year: number, month: number) => string
  hubMetaTitle: (year: number, month: number) => string
  hubMetaDescription: (year: number, month: number) => string
  /** Sign page h1: "Monatshoroskop Widder: Januar 2027". */
  signTitle: (year: number, month: number, sign: string) => string
  /** Sign page title tag: "Monatshoroskop Widder Januar 2027: Liebe & Beruf". */
  signMetaTitle: (year: number, month: number, sign: string) => string
  /** Month-free label and teaser of links from pages that do not read the clock. */
  linkLabel: (sign: string) => string
  linkTeaser: string
  hubLinkLabel: string
  hubLinkTeaser: string
  /** Button from the horoscope hub to the monthly hub. */
  hubCta: string
  /** Label of the period switcher tab. */
  tab: string
  eyebrow: string
  monthPill: (year: number, month: number) => string
  /** Shown while the issue's month has not begun (the first issue goes live early) or is over. */
  earlyNote: (year: number, month: number) => string
  lateNote: (year: number, month: number, currentYear: number, currentMonth: number) => string
  overviewTitle: (month: number) => string
  loveTitle: string
  careerTitle: string
  wellbeingTitle: string
  keyDaysTitle: (month: number) => string
  keyDaysIntro: string
  skyTitle: (year: number, month: number) => string
  skyIntro: string
  skyLink: (month: number) => string
  backgroundTitle: string
  signsTitle: (month: number) => string
  signsIntro: string
  readMore: (sign: string) => string
  methodTitle: string
  method: string[]
  otherSigns: string
  relatedTitle: string
  related: {
    yearly: (year: number) => [string, string]
    moonMonth: (year: number, month: number) => [string, string]
    weekly: [string, string]
    profile: (sign: string) => [string, string]
  }
  backToHub: string
  /** Computed sky rows. */
  quarter: Record<QuarterKey, (sign: SignKey) => string>
  ingress: (body: SkyBody, sign: SignKey) => string
  station: (body: SkyBody, direction: 'retrograde' | 'direct', sign: SignKey, degree: number) => string
  retrograde: (body: SkyBody, sign: SignKey) => string
  /** "seit 13. Dezember 2026, bis 13. April" or "ab 10. Januar, bis 1. April". */
  period: (start: string, startedBefore: boolean, end: string) => string
  standsIn: (body: SkyBody, sign: SignKey) => string
}

const MONTHS_DE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']

/** Dative sign phrase: "im Steinbock", "in der Jungfrau". */
const Y = yearlyCopy('de')!
const inSign = (s: SignKey) => Y.inSign[s]
const body = (b: SkyBody) => (b === 'sun' ? 'Sonne' : Y.planets[b])
/** "in den Steinbock", "in die Jungfrau", "in die Fische" (where a planet moves to). */
const intoSign = (s: SignKey) =>
  s === 'pisces' ? 'in die Fische' : s === 'gemini' ? 'in die Zwillinge' : inSign(s).replace(/^im /, 'in den ').replace(/^in der /, 'in die ')

const DE: MonthlyCopy = {
  monthName: (m) => MONTHS_DE[m - 1],
  hubTitle: (y, m) => `Monatshoroskop ${MONTHS_DE[m - 1]} ${y}`,
  hubMetaTitle: (y, m) => `Monatshoroskop ${MONTHS_DE[m - 1]} ${y}: alle 12 Sternzeichen`,
  hubMetaDescription: (y, m) =>
    `Monatshoroskop ${MONTHS_DE[m - 1]} ${y} für alle 12 Sternzeichen: Liebe, Beruf und Geld, Wohlbefinden und die wichtigen Tage, gedeutet aus dem berechneten Himmel.`,
  signTitle: (y, m, s) => `Monatshoroskop ${s}: ${MONTHS_DE[m - 1]} ${y}`,
  signMetaTitle: (y, m, s) => `Monatshoroskop ${s} ${MONTHS_DE[m - 1]} ${y}: Liebe & Beruf`,
  linkLabel: (s) => `Monatshoroskop ${s}`,
  linkTeaser: 'Liebe, Beruf und Geld, Wohlbefinden und die wichtigen Tage des Monats, aus dem berechneten Himmel.',
  hubLinkLabel: 'Monatshoroskop',
  hubLinkTeaser: 'Der aktuelle Monat für alle 12 Sternzeichen: Liebe, Beruf und Geld, Wohlbefinden und die wichtigen Tage.',
  hubCta: 'Zum Monatshoroskop',
  tab: 'Monatshoroskop',
  eyebrow: 'Monatshoroskop',
  monthPill: (y, m) => `1. – ${new Date(Date.UTC(y, m, 0)).getUTCDate()}. ${MONTHS_DE[m - 1]} ${y}`,
  earlyNote: (y, m) => `Vorab online: Diese Ausgabe gilt ab dem 1. ${MONTHS_DE[m - 1]} ${y}.`,
  lateNote: (y, m, cy, cm) => `Das ist die Ausgabe für ${MONTHS_DE[m - 1]} ${y}. Die Ausgabe für ${MONTHS_DE[cm - 1]} ${cy} folgt in Kürze.`,
  overviewTitle: (m) => `Dein ${MONTHS_DE[m - 1]} im Überblick`,
  loveTitle: 'Liebe',
  careerTitle: 'Beruf & Geld',
  wellbeingTitle: 'Wohlbefinden',
  keyDaysTitle: (m) => `Wichtige Tage im ${MONTHS_DE[m - 1]}`,
  keyDaysIntro: 'Die Daten sind berechnet, in Schweizer Zeit. Was sie für dich bedeuten können, ist eine Deutung, keine Vorhersage.',
  skyTitle: (y, m) => `Der Himmel im ${MONTHS_DE[m - 1]} ${y}`,
  skyIntro: 'Diese Ereignisse gelten für alle Sternzeichen. Berechnet, Zeiten in Schweizer Zeit.',
  skyLink: (m) => `Der ganze Himmel im ${MONTHS_DE[m - 1]}`,
  backgroundTitle: 'Den ganzen Monat',
  signsTitle: (m) => `Die 12 Sternzeichen im ${MONTHS_DE[m - 1]}`,
  signsIntro: 'Wähle dein Sternzeichen. Jede Seite deutet denselben Himmel aus der Sicht dieses Zeichens.',
  readMore: (s) => `${s} lesen`,
  methodTitle: 'So entstehen diese Texte',
  method: [
    'Die Daten sind berechnet, nicht geschätzt: Mondphasen, Zeichenwechsel und Stillstände der Planeten stammen aus der astronomischen Bibliothek astronomy-engine, geozentrisch und im tropischen Tierkreis, so wie die westliche Astrologie rechnet. Alle Zeiten sind Schweizer Zeit.',
    'Die Texte deuten diesen Himmel für jedes Sternzeichen einzeln: Ein Neumond im Steinbock fällt für jedes Zeichen in einen anderen Lebensbereich. Sie werden für jeden Monat KI-gestützt aus diesen Daten geschrieben; jedes genannte Datum wird automatisch mit dem berechneten Himmel verglichen.',
    'Ein Sonnenzeichen-Horoskop beschreibt Stimmungen und Themen, keine Ereignisse. Es kennt weder deinen Aszendenten noch deine Lage. Lies es als Anregung zur Selbstreflexion und zur Unterhaltung, nicht als Vorhersage. Bei Fragen zu Gesundheit, Geld oder Recht frag bitte Fachleute.',
  ],
  otherSigns: 'Die anderen Sternzeichen',
  relatedTitle: 'Weiterlesen',
  related: {
    yearly: (y) => [`Jahreshoroskop ${y}`, 'Das ganze Jahr mit Liebe, Beruf und Geld.'],
    moonMonth: (y, m) => [`Mondkalender ${MONTHS_DE[m - 1]} ${y}`, 'Mondphasen und das Mondzeichen jedes Tages.'],
    weekly: ['Wochenhoroskop', 'Deine Woche mit den Läufen des Mondes.'],
    profile: (s) => [`Sternzeichen ${s}`, 'Eigenschaften, Liebe und Beruf.'],
  },
  backToHub: 'Alle Sternzeichen',
  quarter: {
    newMoon: (s) => `Neumond ${inSign(s)}`,
    firstQuarter: (s) => `Zunehmender Halbmond ${inSign(s)}`,
    fullMoon: (s) => `Vollmond ${inSign(s)}`,
    lastQuarter: (s) => `Abnehmender Halbmond ${inSign(s)}`,
  },
  ingress: (b, s) => `${body(b)} wechselt ${intoSign(s)}`,
  station: (b, d, s, deg) => `${body(b)} wird ${d === 'retrograde' ? 'rückläufig' : 'wieder direktläufig'} (${deg}° ${WESTERN_SIGN_NAMES.de[s]})`,
  retrograde: (b, s) => `${body(b)} rückläufig ${inSign(s)}`,
  period: (start, before, end) => `${before ? 'seit' : 'ab'} ${start}, bis ${end}`,
  standsIn: (b, s) => `${body(b)} ${inSign(s)}`,
}

/** Last day of a month (1-based month). */
const lastDay = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate()

const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const PLANETS_EN: Record<SkyBody, string> = {
  sun: 'Sun', mercury: 'Mercury', venus: 'Venus', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune', pluto: 'Pluto',
}
const signEn = (s: SignKey) => WESTERN_SIGN_NAMES.en[s]

const EN: MonthlyCopy = {
  monthName: (m) => MONTHS_EN[m - 1],
  hubTitle: (y, m) => `Monthly Horoscope ${MONTHS_EN[m - 1]} ${y}`,
  hubMetaTitle: (y, m) => `Monthly Horoscope ${MONTHS_EN[m - 1]} ${y}: All 12 Zodiac Signs`,
  hubMetaDescription: (y, m) =>
    `Monthly horoscope ${MONTHS_EN[m - 1]} ${y} for all 12 zodiac signs: love, career and money, wellbeing and the key dates, read from the month’s calculated sky.`,
  signTitle: (y, m, s) => `${s} Monthly Horoscope: ${MONTHS_EN[m - 1]} ${y}`,
  signMetaTitle: (y, m, s) => `${s} Monthly Horoscope ${MONTHS_EN[m - 1]} ${y}: Love & Career`,
  linkLabel: (s) => `${s} Monthly Horoscope`,
  linkTeaser: 'Love, career and money, wellbeing and the key dates of the month, read from the calculated sky.',
  hubLinkLabel: 'Monthly Horoscope',
  hubLinkTeaser: 'The current month for all 12 zodiac signs: love, career and money, wellbeing and the key dates.',
  hubCta: 'Read the monthly horoscope',
  tab: 'Monthly Horoscope',
  eyebrow: 'Monthly Horoscope',
  monthPill: (y, m) => `${MONTHS_EN[m - 1]} 1–${lastDay(y, m)}, ${y}`,
  earlyNote: (y, m) => `Published early: this issue covers ${MONTHS_EN[m - 1]} ${y} and applies from ${MONTHS_EN[m - 1]} 1.`,
  lateNote: (y, m, cy, cm) => `This is the ${MONTHS_EN[m - 1]} ${y} issue. The ${MONTHS_EN[cm - 1]} ${cy} issue is coming soon.`,
  overviewTitle: (m) => `Your ${MONTHS_EN[m - 1]} at a glance`,
  loveTitle: 'Love',
  careerTitle: 'Career & Money',
  wellbeingTitle: 'Wellbeing',
  keyDaysTitle: (m) => `Key dates in ${MONTHS_EN[m - 1]}`,
  keyDaysIntro: 'The dates are calculated, in Central European Time (CET). What they can mean for you is an interpretation, not a prediction.',
  skyTitle: (y, m) => `The sky in ${MONTHS_EN[m - 1]} ${y}`,
  skyIntro: 'These events apply to every sign. Calculated, times in Central European Time (CET).',
  skyLink: (m) => `The whole sky in ${MONTHS_EN[m - 1]}`,
  backgroundTitle: 'All month long',
  signsTitle: (m) => `The 12 signs in ${MONTHS_EN[m - 1]}`,
  signsIntro: 'Choose your sign. Each page reads the same sky from that sign’s point of view.',
  readMore: (s) => `Read ${s}`,
  methodTitle: 'How these texts are made',
  method: [
    'The dates are calculated, not estimated: moon phases, sign changes and planetary stations come from the astronomical library astronomy-engine, geocentric and in the tropical zodiac, the way Western astrology works. All times are Central European Time (CET), which is six hours ahead of New York.',
    'The texts read this sky for each sign separately: a New Moon in Capricorn falls into a different area of life for every sign. They are written anew every month with AI assistance from these data, and every date they mention is checked automatically against the calculated sky.',
    'A sun-sign horoscope describes moods and themes, not events. It knows neither your rising sign nor your situation. Read it as a prompt for self-reflection and for fun, not as a prediction. For questions about health, money or legal matters, please ask a professional.',
  ],
  otherSigns: 'The other signs',
  relatedTitle: 'Keep reading',
  related: {
    yearly: (y) => [`${y} Yearly Horoscope`, 'The whole year with love, career and money.'],
    moonMonth: (y, m) => [`Moon Calendar ${MONTHS_EN[m - 1]} ${y}`, 'Moon phases and the moon sign of every day.'],
    weekly: ['Weekly Horoscope', 'Your week with the movements of the Moon.'],
    profile: (s) => [`${s} Zodiac Sign`, 'Traits, love and career.'],
  },
  backToHub: 'All signs',
  quarter: {
    newMoon: (s) => `New Moon in ${signEn(s)}`,
    firstQuarter: (s) => `First Quarter Moon in ${signEn(s)}`,
    fullMoon: (s) => `Full Moon in ${signEn(s)}`,
    lastQuarter: (s) => `Last Quarter Moon in ${signEn(s)}`,
  },
  ingress: (b, s) => `${PLANETS_EN[b]} enters ${signEn(s)}`,
  station: (b, d, s, deg) => `${PLANETS_EN[b]} turns ${d === 'retrograde' ? 'retrograde' : 'direct'} (${deg}° ${signEn(s)})`,
  retrograde: (b, s) => `${PLANETS_EN[b]} retrograde in ${signEn(s)}`,
  period: (start, before, end) => (before ? `since ${start}, until ${end}` : `from ${start} to ${end}`),
  standsIn: (b, s) => `${PLANETS_EN[b]} in ${signEn(s)}`,
}

const MONTHS_FR = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
const PLANETS_FR: Record<SkyBody, string> = {
  sun: 'Soleil', mercury: 'Mercure', venus: 'Vénus', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturne', uranus: 'Uranus', neptune: 'Neptune', pluto: 'Pluton',
}
const signFr = (s: SignKey) => WESTERN_SIGN_NAMES.fr[s]
/** "le Soleil", but "Vénus" (planets other than the Sun take no article). */
const bodyFr = (b: SkyBody) => (b === 'sun' ? 'Le Soleil' : PLANETS_FR[b])
/** "de janvier", "d'avril". */
const deFr = (m: number) => (/^[aeiouéè]/.test(MONTHS_FR[m - 1]) ? `d'${MONTHS_FR[m - 1]}` : `de ${MONTHS_FR[m - 1]}`)
const NB = ' '

const FR: MonthlyCopy = {
  monthName: (m) => MONTHS_FR[m - 1],
  hubTitle: (y, m) => `Horoscope du mois${NB}: ${MONTHS_FR[m - 1]} ${y}`,
  hubMetaTitle: (y, m) => `Horoscope ${MONTHS_FR[m - 1]} ${y}${NB}: les 12 signes du zodiaque`,
  hubMetaDescription: (y, m) =>
    `Horoscope ${MONTHS_FR[m - 1]} ${y} pour les 12 signes${NB}: amour, travail et argent, bien-être et dates clés, lus dans le ciel calculé du mois.`,
  signTitle: (y, m, s) => `Horoscope ${s}${NB}: ${MONTHS_FR[m - 1]} ${y}`,
  signMetaTitle: (y, m, s) => `Horoscope ${s} ${MONTHS_FR[m - 1]} ${y}${NB}: amour et travail`,
  linkLabel: (s) => `Horoscope du mois ${s}`,
  linkTeaser: 'Amour, travail et argent, bien-être et dates clés du mois, lus dans le ciel calculé.',
  hubLinkLabel: 'Horoscope du mois',
  hubLinkTeaser: `Le mois en cours pour les 12 signes du zodiaque${NB}: amour, travail et argent, bien-être et dates clés.`,
  hubCta: "Lire l'horoscope du mois",
  tab: 'Horoscope du mois',
  eyebrow: 'Horoscope du mois',
  monthPill: (y, m) => `1er – ${lastDay(y, m)} ${MONTHS_FR[m - 1]} ${y}`,
  earlyNote: (y, m) => `En ligne en avance${NB}: cette édition vaut à partir du 1er ${MONTHS_FR[m - 1]} ${y}.`,
  lateNote: (y, m, cy, cm) => `Voici l'édition ${deFr(m)} ${y}. Celle ${deFr(cm)} ${cy} arrive très bientôt.`,
  overviewTitle: (m) => `Ton mois ${deFr(m)} en bref`,
  loveTitle: 'Amour',
  careerTitle: 'Travail et argent',
  wellbeingTitle: 'Bien-être',
  keyDaysTitle: (m) => `Les dates clés ${deFr(m)}`,
  keyDaysIntro: "Les dates sont calculées, à l'heure d'Europe centrale. Ce qu'elles peuvent signifier pour toi est une interprétation, pas une prédiction.",
  skyTitle: (y, m) => `Le ciel ${deFr(m)} ${y}`,
  skyIntro: "Ces événements valent pour tous les signes. Calculés, heures d'Europe centrale (CET).",
  skyLink: (m) => `Tout le ciel ${deFr(m)}`,
  backgroundTitle: 'Tout le mois',
  signsTitle: (m) => `Les 12 signes en ${MONTHS_FR[m - 1]}`,
  signsIntro: 'Choisis ton signe. Chaque page lit le même ciel du point de vue de ce signe.',
  readMore: (s) => `Lire ${s}`,
  methodTitle: 'Comment ces textes sont écrits',
  method: [
    `Les dates sont calculées, pas estimées${NB}: phases de la Lune, changements de signe et stations des planètes proviennent de la bibliothèque astronomique astronomy-engine, en géocentrique et dans le zodiaque tropical, comme le veut l'astrologie occidentale. Toutes les heures sont à l'heure d'Europe centrale (CET), la même qu'en France, en Belgique et en Suisse.`,
    `Les textes lisent ce ciel pour chaque signe séparément${NB}: une nouvelle lune en Capricorne touche un domaine de vie différent pour chaque signe. Ils sont écrits chaque mois avec l’aide de l’IA à partir de ces données, et chaque date citée est comparée automatiquement au ciel calculé.`,
    "Un horoscope du signe solaire décrit des ambiances et des thèmes, pas des événements. Il ne connaît ni ton ascendant ni ta situation. Lis-le comme une invitation à réfléchir et pour le plaisir, pas comme une prédiction. Pour toute question de santé, d'argent ou de droit, adresse-toi à un professionnel.",
  ],
  otherSigns: 'Les autres signes',
  relatedTitle: 'À lire aussi',
  related: {
    yearly: (y) => [`Horoscope ${y}`, "Toute l'année avec l'amour, le travail et l'argent."],
    moonMonth: (y, m) => [`Calendrier lunaire ${MONTHS_FR[m - 1]} ${y}`, 'Les phases de la Lune et le signe lunaire de chaque jour.'],
    weekly: ['Horoscope de la semaine', 'Ta semaine au rythme de la Lune.'],
    profile: (s) => [`Signe ${s}`, 'Caractère, amour et travail.'],
  },
  backToHub: 'Tous les signes',
  quarter: {
    newMoon: (s) => `Nouvelle lune en ${signFr(s)}`,
    firstQuarter: (s) => `Premier quartier en ${signFr(s)}`,
    fullMoon: (s) => `Pleine lune en ${signFr(s)}`,
    lastQuarter: (s) => `Dernier quartier en ${signFr(s)}`,
  },
  ingress: (b, s) => `${bodyFr(b)} entre en ${signFr(s)}`,
  station: (b, d, s, deg) => `${bodyFr(b)} ${d === 'retrograde' ? 'devient rétrograde' : 'redevient direct'} (${deg}° ${signFr(s)})`,
  retrograde: (b, s) => `${bodyFr(b)} rétrograde en ${signFr(s)}`,
  period: (start, before, end) => (before ? `depuis le ${start}, jusqu'au ${end}` : `du ${start} au ${end}`),
  standsIn: (b, s) => `${bodyFr(b)} en ${signFr(s)}`,
}

const MONTHS_IT = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre']
const PLANETS_IT: Record<SkyBody, string> = {
  sun: 'Sole', mercury: 'Mercurio', venus: 'Venere', mars: 'Marte', jupiter: 'Giove', saturn: 'Saturno', uranus: 'Urano', neptune: 'Nettuno', pluto: 'Plutone',
}
const signIt = (s: SignKey) => WESTERN_SIGN_NAMES.it[s]
const bodyIt = (b: SkyBody) => (b === 'sun' ? 'Il Sole' : PLANETS_IT[b])
/** "dal 13 dicembre", "dall'8 febbraio", "al 1° aprile": Italian articles before a day. */
const dayIt = (prep: 'da' | 'a', day: string) => {
  const d = day.replace(/^1 /, '1° ')
  return /^(8|11)\D/.test(d) ? `${prep}ll'${d}` : `${prep}l ${d}`
}

const IT: MonthlyCopy = {
  monthName: (m) => MONTHS_IT[m - 1],
  hubTitle: (y, m) => `Oroscopo del mese: ${MONTHS_IT[m - 1]} ${y}`,
  hubMetaTitle: (y, m) => `Oroscopo ${MONTHS_IT[m - 1]} ${y}: tutti i 12 segni zodiacali`,
  hubMetaDescription: (y, m) =>
    `Oroscopo ${MONTHS_IT[m - 1]} ${y} per tutti i 12 segni: amore, lavoro e soldi, benessere e giorni chiave, letti nel cielo del mese calcolato con precisione.`,
  signTitle: (y, m, s) => `Oroscopo ${s}: ${MONTHS_IT[m - 1]} ${y}`,
  signMetaTitle: (y, m, s) => `Oroscopo ${s} ${MONTHS_IT[m - 1]} ${y}: amore e lavoro`,
  linkLabel: (s) => `Oroscopo del mese ${s}`,
  linkTeaser: 'Amore, lavoro e soldi, benessere e giorni chiave del mese, letti nel cielo calcolato.',
  hubLinkLabel: 'Oroscopo del mese',
  hubLinkTeaser: 'Il mese in corso per tutti i 12 segni: amore, lavoro e soldi, benessere e giorni chiave.',
  hubCta: "Leggi l'oroscopo del mese",
  tab: 'Oroscopo del mese',
  eyebrow: 'Oroscopo del mese',
  monthPill: (y, m) => `1–${lastDay(y, m)} ${MONTHS_IT[m - 1]} ${y}`,
  earlyNote: (y, m) => `Online in anticipo: questa edizione vale dal 1° ${MONTHS_IT[m - 1]} ${y}.`,
  lateNote: (y, m, cy, cm) => `Questa è l'edizione di ${MONTHS_IT[m - 1]} ${y}. Quella di ${MONTHS_IT[cm - 1]} ${cy} arriva a breve.`,
  overviewTitle: (m) => `Il tuo ${MONTHS_IT[m - 1]} in sintesi`,
  loveTitle: 'Amore',
  careerTitle: 'Lavoro e soldi',
  wellbeingTitle: 'Benessere',
  keyDaysTitle: (m) => `I giorni chiave di ${MONTHS_IT[m - 1]}`,
  keyDaysIntro: "Le date sono calcolate, nell'ora dell'Europa centrale. Ciò che possono significare per te è un'interpretazione, non una previsione.",
  skyTitle: (y, m) => `Il cielo di ${MONTHS_IT[m - 1]} ${y}`,
  skyIntro: "Questi eventi valgono per tutti i segni. Calcolati, orari dell'Europa centrale (CET).",
  skyLink: (m) => `Tutto il cielo di ${MONTHS_IT[m - 1]}`,
  backgroundTitle: 'Per tutto il mese',
  signsTitle: (m) => `I 12 segni a ${MONTHS_IT[m - 1]}`,
  signsIntro: 'Scegli il tuo segno. Ogni pagina legge lo stesso cielo dal punto di vista di quel segno.',
  readMore: (s) => `Leggi ${s}`,
  methodTitle: 'Come nascono questi testi',
  method: [
    "Le date sono calcolate, non stimate: fasi lunari, cambi di segno e stazioni dei pianeti provengono dalla libreria astronomica astronomy-engine, in prospettiva geocentrica e nello zodiaco tropicale, come vuole l'astrologia occidentale. Tutti gli orari sono nell'ora dell'Europa centrale (CET), la stessa dell'Italia.",
    "I testi leggono questo cielo per ogni segno separatamente: una luna nuova in Capricorno tocca per ciascun segno un ambito di vita diverso. Vengono scritti ogni mese con l’aiuto dell’IA a partire da questi dati, e ogni data citata viene confrontata automaticamente con il cielo calcolato.",
    "Un oroscopo del segno solare descrive atmosfere e temi, non eventi. Non conosce il tuo ascendente né la tua situazione. Leggilo come uno spunto per riflettere e per divertirti, non come una previsione. Per questioni di salute, soldi o diritto rivolgiti a un professionista.",
  ],
  otherSigns: 'Gli altri segni',
  relatedTitle: 'Continua a leggere',
  related: {
    yearly: (y) => [`Oroscopo ${y}`, "Tutto l'anno tra amore, lavoro e soldi."],
    moonMonth: (y, m) => [`Calendario lunare ${MONTHS_IT[m - 1]} ${y}`, 'Le fasi lunari e il segno della Luna giorno per giorno.'],
    weekly: ['Oroscopo settimanale', 'La tua settimana con i passaggi della Luna.'],
    profile: (s) => [`Segno ${s}`, 'Carattere, amore e lavoro.'],
  },
  backToHub: 'Tutti i segni',
  quarter: {
    newMoon: (s) => `Luna nuova in ${signIt(s)}`,
    firstQuarter: (s) => `Primo quarto in ${signIt(s)}`,
    fullMoon: (s) => `Luna piena in ${signIt(s)}`,
    lastQuarter: (s) => `Ultimo quarto in ${signIt(s)}`,
  },
  ingress: (b, s) => `${bodyIt(b)} entra in ${signIt(s)}`,
  station: (b, d, s, deg) => `${bodyIt(b)} ${d === 'retrograde' ? 'diventa retrogrado' : 'torna diretto'} (${deg}° ${signIt(s)})`,
  retrograde: (b, s) => `${bodyIt(b)} retrogrado in ${signIt(s)}`,
  period: (start, before, end) => (before ? `${dayIt('da', start)}, fino ${dayIt('a', end)}` : `${dayIt('da', start)} ${dayIt('a', end)}`),
  standsIn: (b, s) => `${bodyIt(b)} in ${signIt(s)}`,
}

const MONTHS_ES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const PLANETS_ES: Record<SkyBody, string> = {
  sun: 'Sol', mercury: 'Mercurio', venus: 'Venus', mars: 'Marte', jupiter: 'Júpiter', saturn: 'Saturno', uranus: 'Urano', neptune: 'Neptuno', pluto: 'Plutón',
}
const signEs = (s: SignKey) => WESTERN_SIGN_NAMES.es[s]
const bodyEs = (b: SkyBody) => (b === 'sun' ? 'El Sol' : PLANETS_ES[b])

const ES: MonthlyCopy = {
  monthName: (m) => MONTHS_ES[m - 1],
  hubTitle: (y, m) => `Horóscopo mensual: ${MONTHS_ES[m - 1]} de ${y}`,
  hubMetaTitle: (y, m) => `Horóscopo ${MONTHS_ES[m - 1]} ${y}: los 12 signos del zodiaco`,
  hubMetaDescription: (y, m) =>
    `Horóscopo ${MONTHS_ES[m - 1]} ${y} para los 12 signos: amor, trabajo y dinero, bienestar y días clave, interpretados a partir del cielo calculado del mes.`,
  signTitle: (y, m, s) => `Horóscopo mensual de ${s}: ${MONTHS_ES[m - 1]} de ${y}`,
  signMetaTitle: (y, m, s) => `Horóscopo de ${s} ${MONTHS_ES[m - 1]} ${y}: amor y trabajo`,
  linkLabel: (s) => `Horóscopo mensual de ${s}`,
  linkTeaser: 'Amor, trabajo y dinero, bienestar y los días clave del mes, a partir del cielo calculado.',
  hubLinkLabel: 'Horóscopo mensual',
  hubLinkTeaser: 'El mes en curso para los 12 signos del zodiaco: amor, trabajo y dinero, bienestar y días clave.',
  hubCta: 'Leer el horóscopo mensual',
  tab: 'Horóscopo mensual',
  eyebrow: 'Horóscopo mensual',
  monthPill: (y, m) => `1–${lastDay(y, m)} de ${MONTHS_ES[m - 1]} de ${y}`,
  earlyNote: (y, m) => `Publicado por adelantado: esta edición es válida desde el 1 de ${MONTHS_ES[m - 1]} de ${y}.`,
  lateNote: (y, m, cy, cm) => `Esta es la edición de ${MONTHS_ES[m - 1]} de ${y}. La de ${MONTHS_ES[cm - 1]} de ${cy} llega muy pronto.`,
  overviewTitle: (m) => `Tu ${MONTHS_ES[m - 1]} de un vistazo`,
  loveTitle: 'Amor',
  careerTitle: 'Trabajo y dinero',
  wellbeingTitle: 'Bienestar',
  keyDaysTitle: (m) => `Días clave de ${MONTHS_ES[m - 1]}`,
  keyDaysIntro: 'Las fechas están calculadas, en hora de Europa Central. Lo que pueden significar para ti es una interpretación, no una predicción.',
  skyTitle: (y, m) => `El cielo de ${MONTHS_ES[m - 1]} de ${y}`,
  skyIntro: 'Estos eventos valen para todos los signos. Calculados, horas de Europa Central (CET).',
  skyLink: (m) => `Todo el cielo de ${MONTHS_ES[m - 1]}`,
  backgroundTitle: 'Todo el mes',
  signsTitle: (m) => `Los 12 signos en ${MONTHS_ES[m - 1]}`,
  signsIntro: 'Elige tu signo. Cada página lee el mismo cielo desde el punto de vista de ese signo.',
  readMore: (s) => `Leer ${s}`,
  methodTitle: 'Cómo se escriben estos textos',
  method: [
    'Las fechas están calculadas, no estimadas: las fases lunares, los cambios de signo y las estaciones de los planetas proceden de la biblioteca astronómica astronomy-engine, en perspectiva geocéntrica y en el zodiaco tropical, como trabaja la astrología occidental. Todas las horas están en hora de Europa Central (CET), la misma que la hora peninsular de España.',
    'Los textos interpretan este cielo para cada signo por separado: una luna nueva en Capricornio cae en un área de la vida distinta para cada signo. Se escriben cada mes con ayuda de IA a partir de estos datos, y cada fecha citada se compara automáticamente con el cielo calculado.',
    'Un horóscopo del signo solar describe estados de ánimo y temas, no acontecimientos. No conoce tu ascendente ni tu situación. Léelo como una invitación a reflexionar y como entretenimiento, no como una predicción. Para cuestiones de salud, dinero o derecho, consulta a un profesional.',
  ],
  otherSigns: 'Los demás signos',
  relatedTitle: 'Sigue leyendo',
  related: {
    yearly: (y) => [`Horóscopo ${y}`, 'Todo el año con amor, trabajo y dinero.'],
    moonMonth: (y, m) => [`Calendario lunar ${MONTHS_ES[m - 1]} ${y}`, 'Las fases lunares y el signo de la Luna de cada día.'],
    weekly: ['Horóscopo semanal', 'Tu semana al ritmo de la Luna.'],
    profile: (s) => [`Signo ${s}`, 'Carácter, amor y trabajo.'],
  },
  backToHub: 'Todos los signos',
  quarter: {
    newMoon: (s) => `Luna nueva en ${signEs(s)}`,
    firstQuarter: (s) => `Cuarto creciente en ${signEs(s)}`,
    fullMoon: (s) => `Luna llena en ${signEs(s)}`,
    lastQuarter: (s) => `Cuarto menguante en ${signEs(s)}`,
  },
  ingress: (b, s) => `${bodyEs(b)} entra en ${signEs(s)}`,
  station: (b, d, s, deg) => `${bodyEs(b)} ${d === 'retrograde' ? 'inicia su retrogradación' : 'retoma su marcha directa'} (${deg}° ${signEs(s)})`,
  retrograde: (b, s) => `${bodyEs(b)} retrógrado en ${signEs(s)}`,
  period: (start, before, end) => (before ? `desde el ${start}, hasta el ${end}` : `del ${start} al ${end}`),
  standsIn: (b, s) => `${bodyEs(b)} en ${signEs(s)}`,
}

const MONTHS_TR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık']
const PLANETS_TR: Record<SkyBody, string> = {
  sun: 'Güneş', mercury: 'Merkür', venus: 'Venüs', mars: 'Mars', jupiter: 'Jüpiter', saturn: 'Satürn', uranus: 'Uranüs', neptune: 'Neptün', pluto: 'Plüton',
}
/** "Oğlak burcunda" / "Oğlak burcuna": the "burç" construction needs no vowel harmony on the name. */
const inTr = (s: SignKey) => `${WESTERN_SIGN_NAMES.tr[s]} burcunda`
const intoTr = (s: SignKey) => `${WESTERN_SIGN_NAMES.tr[s]} burcuna`

const TR: MonthlyCopy = {
  monthName: (m) => MONTHS_TR[m - 1],
  hubTitle: (y, m) => `${MONTHS_TR[m - 1]} ${y} Aylık Burç Yorumları`,
  hubMetaTitle: (y, m) => `${MONTHS_TR[m - 1]} ${y} Aylık Burç Yorumları: Tüm Burçlar`,
  hubMetaDescription: (y, m) =>
    `${MONTHS_TR[m - 1]} ${y} burç yorumları: 12 burç için aşk, kariyer ve para, iç denge ve önemli günler; ayın hesaplanmış gökyüzüne göre yorumlandı.`,
  signTitle: (y, m, s) => `${s} Burcu Aylık Yorum: ${MONTHS_TR[m - 1]} ${y}`,
  signMetaTitle: (y, m, s) => `${s} Burcu ${MONTHS_TR[m - 1]} ${y} Aylık Yorumu: Aşk ve Kariyer`,
  linkLabel: (s) => `${s} burcu aylık yorum`,
  linkTeaser: 'Ayın aşk, kariyer ve para, iç denge ve önemli günleri; hesaplanmış gökyüzüne göre.',
  hubLinkLabel: 'Aylık Burç Yorumları',
  hubLinkTeaser: 'İçinde bulunduğumuz ay, 12 burcun hepsi için: aşk, kariyer ve para, iç denge ve önemli günler.',
  hubCta: 'Aylık burç yorumlarına git',
  tab: 'Aylık Burç Yorumu',
  eyebrow: 'Aylık Burç Yorumu',
  monthPill: (y, m) => `1–${lastDay(y, m)} ${MONTHS_TR[m - 1]} ${y}`,
  earlyNote: (y, m) => `Erken yayında: Bu sayı 1 ${MONTHS_TR[m - 1]} ${y} tarihinden itibaren geçerli.`,
  lateNote: (y, m, cy, cm) => `Bu, ${MONTHS_TR[m - 1]} ${y} sayısı. ${MONTHS_TR[cm - 1]} ${cy} sayısı çok yakında yayında.`,
  overviewTitle: (m) => `${MONTHS_TR[m - 1]} ayına genel bakış`,
  loveTitle: 'Aşk',
  careerTitle: 'Kariyer ve para',
  wellbeingTitle: 'İç denge',
  keyDaysTitle: (m) => `${MONTHS_TR[m - 1]} ayının önemli günleri`,
  keyDaysIntro: 'Tarihler hesaplanmıştır ve Türkiye saatine göredir. Senin için ne anlama gelebilecekleri bir yorumdur, kehanet değil.',
  skyTitle: (y, m) => `${MONTHS_TR[m - 1]} ${y} gökyüzü`,
  skyIntro: 'Bu olaylar tüm burçlar için geçerlidir. Hesaplanmıştır; tüm saatler Türkiye saatidir (TSİ).',
  skyLink: (m) => `${MONTHS_TR[m - 1]} ayının tüm gökyüzü`,
  backgroundTitle: 'Bütün ay boyunca',
  signsTitle: (m) => `${MONTHS_TR[m - 1]} ayında 12 burç`,
  signsIntro: 'Burcunu seç. Her sayfa aynı gökyüzünü o burcun bakış açısından yorumlar.',
  readMore: (s) => `${s} yorumunu oku`,
  methodTitle: 'Bu metinler nasıl hazırlanıyor',
  method: [
    'Tarihler tahmin değil, hesaplamadır: Ay evreleri, burç geçişleri ve gezegenlerin duraklamaları astronomy-engine adlı astronomi kütüphanesinden gelir; Batı astrolojisinin yaptığı gibi yer merkezli ve tropikal zodyakta hesaplanır. Tüm saatler Türkiye saatidir (TSİ, UTC+3).',
    'Metinler bu gökyüzünü her burç için ayrı ayrı yorumlar: Oğlak burcundaki bir yeni ay, her burç için hayatın başka bir alanına düşer. Metinler her ay bu verilerden yapay zekâ desteğiyle yazılır; geçen her tarih, hesaplanan gökyüzüyle otomatik olarak karşılaştırılır.',
    'Güneş burcuna dayalı bir yorum olayları değil, ruh hâllerini ve temaları anlatır. Ne yükselen burcunu ne de içinde bulunduğun durumu bilir. Onu kehanet olarak değil, kendini düşünmek için bir ilham ve keyifli bir okuma olarak gör. Sağlık, para ya da hukukla ilgili sorularda lütfen bir uzmana danış.',
  ],
  otherSigns: 'Diğer burçlar',
  relatedTitle: 'Okumaya devam et',
  related: {
    yearly: (y) => [`${y} burç yorumları`, 'Aşk, kariyer ve parayla bütün yıl.'],
    moonMonth: (y, m) => [`${MONTHS_TR[m - 1]} ${y} ay takvimi`, 'Ay evreleri ve her günün Ay burcu.'],
    weekly: ['Haftalık Burç Yorumu', 'Ay’ın hareketleriyle senin haftan.'],
    profile: (s) => [`${s} burcu`, 'Özellikler, aşk ve kariyer.'],
  },
  backToHub: 'Tüm burçlar',
  quarter: {
    newMoon: (s) => `${inTr(s)} yeni ay`,
    firstQuarter: (s) => `${inTr(s)} ilk dördün`,
    fullMoon: (s) => `${inTr(s)} dolunay`,
    lastQuarter: (s) => `${inTr(s)} son dördün`,
  },
  ingress: (b, s) => `${PLANETS_TR[b]} ${intoTr(s)} geçiyor`,
  station: (b, d, s, deg) => `${PLANETS_TR[b]} ${d === 'retrograde' ? 'geri harekete başlıyor' : 'yeniden ileri harekete geçiyor'} (${deg}° ${WESTERN_SIGN_NAMES.tr[s]})`,
  retrograde: (b, s) => `${PLANETS_TR[b]} ${inTr(s)} geri hareket ediyor`,
  period: (start, before, end) => (before ? `${start} tarihinden beri, ${end} tarihine kadar` : `${start} – ${end}`),
  standsIn: (b, s) => `${PLANETS_TR[b]} ${inTr(s)}`,
}

const COPY: Record<Locale, MonthlyCopy> = { de: DE, en: EN, fr: FR, it: IT, es: ES, tr: TR }

export function monthlyCopy(locale: Locale): MonthlyCopy | null {
  return COPY[locale] ?? null
}
