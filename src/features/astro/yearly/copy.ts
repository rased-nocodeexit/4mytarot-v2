/**
 * Page chrome of the yearly horoscopes (headings, labels, the method note, the wording of the
 * computed key periods). Feature-local like the calendar copy, in every language with yearly
 * pages (src/routes/yearly.ts); the texts themselves live in @core/data/yearlyHoroscope/.
 * Titles follow each market's search terms: "Jahreshoroskop 2027 Widder", "Aries horoscope
 * 2027", "horoscope Bélier 2027", "oroscopo Ariete 2027", "horóscopo Aries 2027", "Koç burcu
 * 2027 yorumu". The non-German languages use the site's sign names (WESTERN_SIGN_NAMES).
 */
import type { SignKey } from '@/features/calendar/astro'
import { WESTERN_SIGN_NAMES } from '@/routes/astro'
import type { Locale } from '@/routes/locales'
import type { EclipseType, OuterPlanet, YearPlanet } from './transits'

export interface YearlyCopy {
  nav: string
  /** Local touch-up of a formatted day ("1 avril" → "1er avril"); identity in most languages. */
  day: (formatted: string) => string
  hubTitle: (year: number) => string
  hubMetaTitle: (year: number) => string
  hubMetaDescription: (year: number) => string
  signTitle: (year: number, sign: string) => string
  signMetaTitle: (year: number, sign: string) => string
  /** Anchor text of links to a sign page (sign profile, daily and weekly pages). */
  linkLabel: (year: number, sign: string) => string
  linkTeaser: (year: number) => string
  eyebrow: string
  yearPill: (year: number) => string
  yearTab: (year: number) => string
  skyTitle: (year: number) => string
  skyIntro: string
  signsTitle: (year: number) => string
  signsIntro: string
  readMore: (sign: string, year: number) => string
  summaryTitle: (year: number) => string
  loveTitle: (year: number) => string
  careerTitle: (year: number) => string
  halvesTitle: string
  firstHalfTitle: string
  secondHalfTitle: string
  periodsTitle: (year: number) => string
  periodsIntro: string
  th: { when: string; what: string; forYou: string }
  noVenusRetro: (year: number) => string
  methodTitle: string
  method: string[]
  otherSigns: (year: number) => string
  relatedTitle: string
  related: { retrogrades: (year: number) => [string, string]; moonCalendar: [string, string]; daily: [string, string]; yearCard: (year: number) => [string, string]; profile: (sign: string) => [string, string] }
  backToHub: (year: number) => string
  hubCta: (year: number) => string
  planets: Record<YearPlanet | OuterPlanet, string>
  /** "im Löwen", "in der Jungfrau" (where a planet stands). */
  inSign: Record<SignKey, string>
  houses: Record<number, string>
  aspects: Record<'conjunction' | 'sextile' | 'square' | 'trine' | 'opposition', string>
  eclipse: (body: 'sun' | 'moon', type: EclipseType) => string
  wholeYear: string
  until: (date: string) => string
  from: (date: string) => string
  retrograde: (planet: string) => string
  retroWord: string
  visit: (planet: string) => string
  houseLabel: (house: number) => string
  houseShift: (a: number, b: number) => string
  skyFacts: {
    jupiter: string
    saturn: string
    mercury: string
    venus: string
    mars: string
    eclipses: string
    outer: string
  }
}

const DE_SIGN_DATIVE: Record<SignKey, string> = {
  aries: 'im Widder',
  taurus: 'im Stier',
  gemini: 'in den Zwillingen',
  cancer: 'im Krebs',
  leo: 'im Löwen',
  virgo: 'in der Jungfrau',
  libra: 'in der Waage',
  scorpio: 'im Skorpion',
  sagittarius: 'im Schützen',
  capricorn: 'im Steinbock',
  aquarius: 'im Wassermann',
  pisces: 'in den Fischen',
}

const DE: YearlyCopy = {
  nav: 'Jahreshoroskop',
  day: (d) => d,
  hubTitle: (y) => `Jahreshoroskop ${y}`,
  hubMetaTitle: (y) => `Jahreshoroskop ${y}: alle 12 Sternzeichen im Überblick`,
  hubMetaDescription: (y) =>
    `Jahreshoroskop ${y} für alle 12 Sternzeichen: Liebe, Beruf und Geld, die wichtigen Zeiträume des Jahres und wie die Texte berechnet wurden.`,
  signTitle: (y, s) => `Jahreshoroskop ${y} für ${s}`,
  signMetaTitle: (y, s) => `Jahreshoroskop ${y} ${s}: Liebe, Beruf & Geld`,
  linkLabel: (y, s) => `Jahreshoroskop ${y} für ${s}`,
  linkTeaser: (y) => `Liebe, Beruf und Geld, die zwei Halbjahre und die wichtigen Zeiträume ${y}, aus berechneten Planetenständen.`,
  eyebrow: 'Jahreshoroskop',
  yearPill: (y) => `1. Januar – 31. Dezember ${y}`,
  yearTab: (y) => `Jahr ${y}`,
  skyTitle: (y) => `Der Himmel ${y} im Überblick`,
  skyIntro: 'Diese Planetenstände gelten für alle Sternzeichen. Berechnet, in Schweizer Zeit.',
  signsTitle: (y) => `Die 12 Sternzeichen ${y}`,
  signsIntro: 'Wähle dein Sternzeichen. Jede Seite deutet dieselben Planetenstände aus der Sicht dieses Zeichens.',
  readMore: (s, y) => `${s} ${y} lesen`,
  summaryTitle: (y) => `Dein Jahr ${y} in drei Sätzen`,
  loveTitle: (y) => `Liebe ${y}`,
  careerTitle: (y) => `Beruf und Geld ${y}`,
  halvesTitle: 'Erstes und zweites Halbjahr',
  firstHalfTitle: 'Januar bis Juni',
  secondHalfTitle: 'Juli bis Dezember',
  periodsTitle: (y) => `Wichtige Zeiträume ${y}`,
  periodsIntro:
    'Berechnet aus den Planetenständen, Daten in Schweizer Zeit. Die Bereiche sind „Solarhäuser“: Dein Sternzeichen ist der erste Bereich, das Zeichen danach der zweite, und so weiter.',
  th: { when: 'Wann', what: 'Was am Himmel geschieht', forYou: 'Bereich für dich' },
  noVenusRetro: (y) => `Venus läuft ${y} nicht rückläufig.`,
  methodTitle: 'So entstehen diese Texte',
  method: [
    'Die Daten auf dieser Seite sind berechnet, nicht geschätzt: Die Positionen von Sonne, Mond und Planeten stammen aus der astronomischen Bibliothek astronomy-engine, geozentrisch und im tropischen Tierkreis, so wie die westliche Astrologie rechnet. Wir haben die Ergebnisse mit veröffentlichten Ephemeriden und den Finsternistabellen der NASA abgeglichen.',
    'Die Texte deuten diese Planetenstände für jedes Sternzeichen einzeln. Weil Jupiter, Saturn und die Finsternisse für jedes Zeichen in einen anderen Lebensbereich fallen, unterscheiden sich auch die Texte. Sie wurden KI-gestützt aus diesen Daten geschrieben; jedes genannte Datum wird automatisch mit dem berechneten Himmel verglichen.',
    'Ein Sonnenzeichen-Horoskop beschreibt Stimmungen und Themen, keine Ereignisse. Es kennt weder deinen Aszendenten noch deine persönliche Lage. Lies es als Anregung zur Selbstreflexion und zur Unterhaltung, nicht als Vorhersage deines Schicksals. Für Entscheidungen über Gesundheit, Geld oder Recht frag bitte Fachleute.',
  ],
  otherSigns: (y) => `Die anderen Sternzeichen ${y}`,
  relatedTitle: 'Weiterlesen',
  related: {
    retrogrades: (y) => [`Rückläufige Planeten ${y}`, 'Alle Rückläufigkeiten mit Uhrzeit und Grad.'],
    moonCalendar: ['Mondkalender', 'Vollmond, Neumond und Mondzeichen jedes Tages.'],
    daily: ['Horoskop heute', 'Dein Tageshoroskop mit Mondstand.'],
    yearCard: (y) => [`Tarot-Jahreskarte ${y} berechnen`, 'Die Tarotkarte für dein Jahr, aus deinem Geburtstag.'],
    profile: (s) => [`Sternzeichen ${s}`, 'Eigenschaften, Liebe und Beruf.'],
  },
  backToHub: (y) => `Alle Sternzeichen ${y}`,
  hubCta: (y) => `Zum Jahresüberblick ${y}`,
  planets: {
    mercury: 'Merkur',
    venus: 'Venus',
    mars: 'Mars',
    jupiter: 'Jupiter',
    saturn: 'Saturn',
    uranus: 'Uranus',
    neptune: 'Neptun',
    pluto: 'Pluto',
  },
  inSign: DE_SIGN_DATIVE,
  houses: {
    1: 'dein eigenes Zeichen: Auftreten, Kraft, Neubeginn',
    2: 'Geld, Besitz und Selbstwert',
    3: 'Kommunikation, Lernen und Alltagswege',
    4: 'Zuhause, Familie und Wurzeln',
    5: 'Liebe, Flirt, Kreativität und Freude',
    6: 'Arbeitsalltag, Routinen und Gesundheit',
    7: 'Partnerschaft und enge Beziehungen',
    8: 'Nähe, gemeinsames Geld und Wandel',
    9: 'Reisen, Weiterbildung und Weltbild',
    10: 'Beruf, Ziele und Ansehen',
    11: 'Freundschaften, Netzwerke und Pläne',
    12: 'Rückzug, Erholung und Innenschau',
  },
  aspects: {
    conjunction: 'in deinem Zeichen',
    sextile: 'Sextil zu deinem Zeichen',
    square: 'Quadrat zu deinem Zeichen',
    trine: 'Trigon zu deinem Zeichen',
    opposition: 'in deinem Gegenzeichen',
  },
  eclipse: (body, type) => {
    if (body === 'sun') return { total: 'Totale Sonnenfinsternis', annular: 'Ringförmige Sonnenfinsternis', partial: 'Partielle Sonnenfinsternis', penumbral: 'Sonnenfinsternis' }[type]
    return { total: 'Totale Mondfinsternis', partial: 'Partielle Mondfinsternis', penumbral: 'Halbschatten-Mondfinsternis', annular: 'Mondfinsternis' }[type]
  },
  wholeYear: 'das ganze Jahr',
  until: (d) => `bis ${d}`,
  from: (d) => `ab ${d}`,
  retrograde: (p) => `${p} rückläufig`,
  retroWord: 'rückläufig',
  visit: (p) => `${p} in deinem Zeichen`,
  houseLabel: (h) => `${h}. Bereich`,
  houseShift: (a, b) => (a === b ? `${a}. Bereich` : `${a}. → ${b}. Bereich`),
  skyFacts: {
    jupiter: 'Jupiter',
    saturn: 'Saturn',
    mercury: 'Merkur rückläufig',
    venus: 'Venus',
    mars: 'Mars rückläufig',
    eclipses: 'Finsternisse',
    outer: 'Im Hintergrund',
  },
}

const NB = '\u00a0'
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']
const ordinalEn = (n: number) => `${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'}`
const signsWith = (locale: Locale, phrase: (name: string) => string) =>
  Object.fromEntries(Object.entries(WESTERN_SIGN_NAMES[locale]).map(([k, name]) => [k, phrase(name)])) as Record<SignKey, string>

const EN: YearlyCopy = {
  nav: 'Yearly Horoscope',
  day: (d) => d,
  hubTitle: (y) => `Horoscope ${y}`,
  hubMetaTitle: (y) => `Horoscope ${y}: The Year Ahead for All 12 Zodiac Signs`,
  hubMetaDescription: (y) =>
    `Horoscope ${y} for all 12 zodiac signs: love, career and money, both halves of the year and the key periods, read from the calculated sky.`,
  signTitle: (y, s) => `${s} Horoscope ${y}: Your Year Ahead`,
  signMetaTitle: (y, s) => `${s} Horoscope ${y}: Love, Career & Money`,
  linkLabel: (y, s) => `${s} Horoscope ${y}`,
  linkTeaser: (y) => `Love, career and money, both halves of the year and the key periods of ${y}, from calculated planetary positions.`,
  eyebrow: 'Yearly Horoscope',
  yearPill: (y) => `January 1 – December 31, ${y}`,
  yearTab: (y) => `Year ${y}`,
  skyTitle: (y) => `The sky of ${y} at a glance`,
  skyIntro: 'These planetary positions apply to every sign. Calculated, in Central European Time (CET).',
  signsTitle: (y) => `The 12 zodiac signs in ${y}`,
  signsIntro: 'Choose your sign. Each page reads the same planetary positions from that sign’s point of view.',
  readMore: (s, y) => `Read ${s} ${y}`,
  summaryTitle: (y) => `Your ${y} in three sentences`,
  loveTitle: (y) => `Love in ${y}`,
  careerTitle: (y) => `Career and money in ${y}`,
  halvesTitle: 'First and second half of the year',
  firstHalfTitle: 'January to June',
  secondHalfTitle: 'July to December',
  periodsTitle: (y) => `Key periods of ${y}`,
  periodsIntro:
    'Calculated from the planetary positions, dates in Central European Time (CET). The houses are “solar houses”: your sign is the 1st house, the sign after it the 2nd, and so on.',
  th: { when: 'When', what: 'What happens in the sky', forYou: 'House for you' },
  noVenusRetro: (y) => `Venus does not go retrograde in ${y}.`,
  methodTitle: 'How these texts are made',
  method: [
    'The dates on this page are calculated, not estimated: the positions of the Sun, Moon and planets come from the astronomical library astronomy-engine, geocentric and in the tropical zodiac, the way Western astrology works. We checked the results against published ephemerides and NASA’s eclipse tables. All dates are in Central European Time (CET), six hours ahead of New York.',
    'The texts read these positions for each sign separately. Because Jupiter, Saturn and the eclipses fall into a different area of life for every sign, the texts differ too. They were written with AI assistance from these data, and every date they mention is checked automatically against the calculated sky.',
    'A sun-sign horoscope describes moods and themes, not events. It knows neither your rising sign nor your personal situation. Read it as a prompt for self-reflection and for fun, not as a prediction of your fate. For decisions about health, money or legal matters, please ask a professional.',
  ],
  otherSigns: (y) => `The other signs in ${y}`,
  relatedTitle: 'Keep reading',
  related: {
    retrogrades: (y) => [`Retrograde planets ${y}`, 'Every retrograde with its time and degree.'],
    moonCalendar: ['Moon calendar', 'Full moon, new moon and the Moon’s sign for every day.'],
    daily: ['Horoscope today', 'Your daily horoscope with the position of the Moon.'],
    yearCard: (y) => [`Tarot year card ${y} calculator`, 'The tarot card for your year, worked out from your birthday.'],
    profile: (s) => [`${s} zodiac sign`, 'Traits, love and career.'],
  },
  backToHub: (y) => `All signs in ${y}`,
  hubCta: (y) => `See the ${y} overview`,
  planets: { mercury: 'Mercury', venus: 'Venus', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune', pluto: 'Pluto' },
  inSign: signsWith('en', (n) => `in ${n}`),
  houses: {
    1: 'your own sign: presence, drive, new beginnings',
    2: 'money, possessions and self-worth',
    3: 'communication, learning and everyday errands',
    4: 'home, family and roots',
    5: 'love, flirting, creativity and joy',
    6: 'daily work, routines and health',
    7: 'partnership and close relationships',
    8: 'intimacy, shared money and transformation',
    9: 'travel, study and worldview',
    10: 'career, goals and reputation',
    11: 'friendships, networks and plans',
    12: 'retreat, rest and reflection',
  },
  aspects: { conjunction: 'in your sign', sextile: 'sextile your sign', square: 'square your sign', trine: 'trine your sign', opposition: 'in your opposite sign' },
  eclipse: (body, type) => {
    if (body === 'sun') return { total: 'Total solar eclipse', annular: 'Annular solar eclipse', partial: 'Partial solar eclipse', penumbral: 'Solar eclipse' }[type]
    return { total: 'Total lunar eclipse', partial: 'Partial lunar eclipse', penumbral: 'Penumbral lunar eclipse', annular: 'Lunar eclipse' }[type]
  },
  wholeYear: 'all year',
  until: (d) => `until ${d}`,
  from: (d) => `from ${d}`,
  retrograde: (p) => `${p} retrograde`,
  retroWord: 'retrograde',
  visit: (p) => `${p} in your sign`,
  houseLabel: (h) => `${ordinalEn(h)} house`,
  houseShift: (a, b) => (a === b ? `${ordinalEn(a)} house` : `${ordinalEn(a)} → ${ordinalEn(b)} house`),
  skyFacts: { jupiter: 'Jupiter', saturn: 'Saturn', mercury: 'Mercury retrograde', venus: 'Venus', mars: 'Mars retrograde', eclipses: 'Eclipses', outer: 'In the background' },
}

const FR: YearlyCopy = {
  nav: 'Horoscope annuel',
  day: (d) => d.replace(/^1 /, '1er '),
  hubTitle: (y) => `Horoscope ${y}`,
  hubMetaTitle: (y) => `Horoscope ${y}${NB}: l’année des 12 signes du zodiaque`,
  hubMetaDescription: (y) =>
    `Horoscope ${y} pour les 12 signes${NB}: amour, travail et argent, les deux semestres et les périodes clés de l’année, lus dans le ciel calculé.`,
  signTitle: (y, s) => `Horoscope ${s} ${y}${NB}: ton année`,
  signMetaTitle: (y, s) => `Horoscope ${s} ${y}${NB}: amour, travail et argent`,
  linkLabel: (y, s) => `Horoscope ${s} ${y}`,
  linkTeaser: (y) => `Amour, travail et argent, les deux semestres et les périodes clés de ${y}, à partir des positions calculées des planètes.`,
  eyebrow: 'Horoscope annuel',
  yearPill: (y) => `1er janvier – 31 décembre ${y}`,
  yearTab: (y) => `Année ${y}`,
  skyTitle: (y) => `Le ciel de ${y} en un coup d’œil`,
  skyIntro: 'Ces positions planétaires valent pour tous les signes. Calculées, à l’heure d’Europe centrale (CET).',
  signsTitle: (y) => `Les 12 signes en ${y}`,
  signsIntro: 'Choisis ton signe. Chaque page lit les mêmes positions planétaires du point de vue de ce signe.',
  readMore: (s, y) => `Lire ${s} ${y}`,
  summaryTitle: (y) => `Ton année ${y} en trois phrases`,
  loveTitle: (y) => `Amour ${y}`,
  careerTitle: (y) => `Travail et argent ${y}`,
  halvesTitle: 'Premier et second semestre',
  firstHalfTitle: 'De janvier à juin',
  secondHalfTitle: 'De juillet à décembre',
  periodsTitle: (y) => `Les périodes clés de ${y}`,
  periodsIntro: `Calculées à partir des positions des planètes, dates à l’heure d’Europe centrale. Les maisons sont des «${NB}maisons solaires${NB}»${NB}: ton signe est la maison I, le signe suivant la maison II, et ainsi de suite.`,
  th: { when: 'Quand', what: 'Ce qui se passe dans le ciel', forYou: 'Maison pour toi' },
  noVenusRetro: (y) => `Vénus n’est pas rétrograde en ${y}.`,
  methodTitle: 'Comment ces textes sont écrits',
  method: [
    `Les dates de cette page sont calculées, pas estimées${NB}: les positions du Soleil, de la Lune et des planètes proviennent de la bibliothèque astronomique astronomy-engine, en géocentrique et dans le zodiaque tropical, comme le veut l’astrologie occidentale. Nous avons comparé les résultats aux éphémérides publiées et aux tables d’éclipses de la NASA. Toutes les dates sont à l’heure d’Europe centrale (CET), la même qu’en France, en Belgique et en Suisse.`,
    `Les textes lisent ces positions pour chaque signe séparément. Comme Jupiter, Saturne et les éclipses tombent pour chaque signe dans un autre domaine de vie, les textes diffèrent aussi. Ils ont été écrits avec l’aide de l’IA à partir de ces données, et chaque date citée est comparée automatiquement au ciel calculé.`,
    'Un horoscope du signe solaire décrit des ambiances et des thèmes, pas des événements. Il ne connaît ni ton ascendant ni ta situation personnelle. Lis-le comme une invitation à réfléchir et pour le plaisir, pas comme une prédiction de ton destin. Pour toute décision de santé, d’argent ou de droit, adresse-toi à un professionnel.',
  ],
  otherSigns: (y) => `Les autres signes en ${y}`,
  relatedTitle: 'À lire aussi',
  related: {
    retrogrades: (y) => [`Planètes rétrogrades ${y}`, 'Toutes les rétrogradations avec l’heure et le degré.'],
    moonCalendar: ['Calendrier lunaire', 'Pleine lune, nouvelle lune et signe de la Lune pour chaque jour.'],
    daily: ['Horoscope du jour', 'Ton horoscope quotidien avec la position de la Lune.'],
    yearCard: (y) => [`Carte de l’année ${y} au tarot`, 'La carte de tarot de ton année, calculée d’après ton anniversaire.'],
    profile: (s) => [`Signe ${s}`, 'Caractère, amour et travail.'],
  },
  backToHub: (y) => `Tous les signes en ${y}`,
  hubCta: (y) => `Voir l’année ${y}`,
  planets: { mercury: 'Mercure', venus: 'Vénus', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturne', uranus: 'Uranus', neptune: 'Neptune', pluto: 'Pluton' },
  inSign: signsWith('fr', (n) => `en ${n}`),
  houses: {
    1: `ton propre signe${NB}: allure, élan, nouveaux départs`,
    2: 'argent, biens et estime de soi',
    3: 'communication, apprentissage et trajets du quotidien',
    4: 'foyer, famille et racines',
    5: 'amour, séduction, créativité et plaisir',
    6: 'travail quotidien, routines et santé',
    7: 'couple et relations proches',
    8: 'intimité, argent partagé et transformation',
    9: 'voyages, études et vision du monde',
    10: 'carrière, objectifs et réputation',
    11: 'amitiés, réseaux et projets',
    12: 'retrait, repos et introspection',
  },
  aspects: { conjunction: 'dans ton signe', sextile: 'sextile à ton signe', square: 'carré à ton signe', trine: 'trigone à ton signe', opposition: 'dans ton signe opposé' },
  eclipse: (body, type) => {
    if (body === 'sun') return { total: 'Éclipse totale de Soleil', annular: 'Éclipse annulaire de Soleil', partial: 'Éclipse partielle de Soleil', penumbral: 'Éclipse de Soleil' }[type]
    return { total: 'Éclipse totale de Lune', partial: 'Éclipse partielle de Lune', penumbral: 'Éclipse pénombrale de Lune', annular: 'Éclipse de Lune' }[type]
  },
  wholeYear: 'toute l’année',
  until: (d) => `jusqu’au ${d}`,
  from: (d) => `à partir du ${d}`,
  retrograde: (p) => `${p} rétrograde`,
  retroWord: 'rétrograde',
  visit: (p) => `${p} dans ton signe`,
  houseLabel: (h) => `Maison ${ROMAN[h]}`,
  houseShift: (a, b) => (a === b ? `Maison ${ROMAN[a]}` : `Maisons ${ROMAN[a]} → ${ROMAN[b]}`),
  skyFacts: { jupiter: 'Jupiter', saturn: 'Saturne', mercury: 'Mercure rétrograde', venus: 'Vénus', mars: 'Mars rétrograde', eclipses: 'Éclipses', outer: 'En arrière-plan' },
}

/** "dal 26 luglio", "dall’8 ottobre", "fino al 1° aprile": Italian articles before a day. */
const dayIt = (prep: 'da' | 'a', day: string) => (/^(8|11)\D/.test(day) ? `${prep}ll’${day}` : `${prep}l ${day}`)

const IT: YearlyCopy = {
  nav: 'Oroscopo annuale',
  day: (d) => d.replace(/^1 /, '1° '),
  hubTitle: (y) => `Oroscopo ${y}`,
  hubMetaTitle: (y) => `Oroscopo ${y}: l’anno dei 12 segni zodiacali`,
  hubMetaDescription: (y) =>
    `Oroscopo ${y} per tutti i 12 segni: amore, lavoro e soldi, i due semestri e i periodi chiave dell’anno, letti nel cielo calcolato.`,
  signTitle: (y, s) => `Oroscopo ${s} ${y}: il tuo anno`,
  signMetaTitle: (y, s) => `Oroscopo ${s} ${y}: amore, lavoro e soldi`,
  linkLabel: (y, s) => `Oroscopo ${s} ${y}`,
  linkTeaser: (y) => `Amore, lavoro e soldi, i due semestri e i periodi chiave del ${y}, dalle posizioni calcolate dei pianeti.`,
  eyebrow: 'Oroscopo annuale',
  yearPill: (y) => `1° gennaio – 31 dicembre ${y}`,
  yearTab: (y) => `Anno ${y}`,
  skyTitle: (y) => `Il cielo del ${y} in sintesi`,
  skyIntro: 'Queste posizioni planetarie valgono per tutti i segni. Calcolate, nell’ora dell’Europa centrale (CET).',
  signsTitle: (y) => `I 12 segni nel ${y}`,
  signsIntro: 'Scegli il tuo segno. Ogni pagina legge le stesse posizioni planetarie dal punto di vista di quel segno.',
  readMore: (s, y) => `Leggi ${s} ${y}`,
  summaryTitle: (y) => `Il tuo ${y} in tre frasi`,
  loveTitle: (y) => `Amore ${y}`,
  careerTitle: (y) => `Lavoro e soldi ${y}`,
  halvesTitle: 'Primo e secondo semestre',
  firstHalfTitle: 'Da gennaio a giugno',
  secondHalfTitle: 'Da luglio a dicembre',
  periodsTitle: (y) => `I periodi chiave del ${y}`,
  periodsIntro:
    'Calcolati dalle posizioni dei pianeti, date nell’ora dell’Europa centrale. Le case sono «case solari»: il tuo segno è la 1ª casa, il segno successivo la 2ª, e così via.',
  th: { when: 'Quando', what: 'Che cosa succede in cielo', forYou: 'Casa per te' },
  noVenusRetro: (y) => `Nel ${y} Venere non è mai retrograda.`,
  methodTitle: 'Come nascono questi testi',
  method: [
    'Le date di questa pagina sono calcolate, non stimate: le posizioni di Sole, Luna e pianeti provengono dalla libreria astronomica astronomy-engine, in prospettiva geocentrica e nello zodiaco tropicale, come vuole l’astrologia occidentale. Abbiamo confrontato i risultati con le effemeridi pubblicate e con le tabelle delle eclissi della NASA. Tutte le date sono nell’ora dell’Europa centrale (CET), la stessa dell’Italia.',
    'I testi leggono queste posizioni per ogni segno separatamente. Poiché Giove, Saturno e le eclissi cadono per ciascun segno in un ambito di vita diverso, anche i testi sono diversi. Sono stati scritti con l’aiuto dell’IA a partire da questi dati, e ogni data citata viene confrontata automaticamente con il cielo calcolato.',
    'Un oroscopo del segno solare descrive atmosfere e temi, non eventi. Non conosce il tuo ascendente né la tua situazione personale. Leggilo come uno spunto per riflettere e per divertirti, non come una previsione del tuo destino. Per decisioni di salute, soldi o diritto rivolgiti a un professionista.',
  ],
  otherSigns: (y) => `Gli altri segni nel ${y}`,
  relatedTitle: 'Continua a leggere',
  related: {
    retrogrades: (y) => [`Pianeti retrogradi ${y}`, 'Tutte le retrogradazioni con ora e grado.'],
    moonCalendar: ['Calendario lunare', 'Luna piena, luna nuova e segno della Luna per ogni giorno.'],
    daily: ['Oroscopo di oggi', 'Il tuo oroscopo del giorno con la posizione della Luna.'],
    yearCard: (y) => [`Carta dell’anno dei tarocchi ${y}`, 'La carta dei tarocchi per il tuo anno, calcolata dal compleanno.'],
    profile: (s) => [`Segno ${s}`, 'Carattere, amore e lavoro.'],
  },
  backToHub: (y) => `Tutti i segni nel ${y}`,
  hubCta: (y) => `Vai all’anno ${y}`,
  planets: { mercury: 'Mercurio', venus: 'Venere', mars: 'Marte', jupiter: 'Giove', saturn: 'Saturno', uranus: 'Urano', neptune: 'Nettuno', pluto: 'Plutone' },
  inSign: signsWith('it', (n) => `in ${n}`),
  houses: {
    1: 'il tuo segno: presenza, slancio, nuovi inizi',
    2: 'soldi, beni e autostima',
    3: 'comunicazione, studio e spostamenti quotidiani',
    4: 'casa, famiglia e radici',
    5: 'amore, flirt, creatività e gioia',
    6: 'lavoro quotidiano, routine e salute',
    7: 'coppia e relazioni strette',
    8: 'intimità, soldi condivisi e trasformazione',
    9: 'viaggi, studi e visione del mondo',
    10: 'carriera, obiettivi e reputazione',
    11: 'amicizie, reti e progetti',
    12: 'ritiro, riposo e introspezione',
  },
  aspects: { conjunction: 'nel tuo segno', sextile: 'sestile al tuo segno', square: 'quadratura al tuo segno', trine: 'trigono al tuo segno', opposition: 'nel tuo segno opposto' },
  eclipse: (body, type) => {
    if (body === 'sun') return { total: 'Eclissi totale di Sole', annular: 'Eclissi anulare di Sole', partial: 'Eclissi parziale di Sole', penumbral: 'Eclissi di Sole' }[type]
    return { total: 'Eclissi totale di Luna', partial: 'Eclissi parziale di Luna', penumbral: 'Eclissi penombrale di Luna', annular: 'Eclissi di Luna' }[type]
  },
  wholeYear: 'tutto l’anno',
  until: (d) => `fino ${dayIt('a', d)}`,
  from: (d) => dayIt('da', d),
  retrograde: (p) => `${p} ${p === 'Venere' ? 'retrograda' : 'retrogrado'}`,
  retroWord: 'retrogrado',
  visit: (p) => `${p} nel tuo segno`,
  houseLabel: (h) => `${h}ª casa`,
  houseShift: (a, b) => (a === b ? `${a}ª casa` : `${a}ª → ${b}ª casa`),
  skyFacts: { jupiter: 'Giove', saturn: 'Saturno', mercury: 'Mercurio retrogrado', venus: 'Venere', mars: 'Marte retrogrado', eclipses: 'Eclissi', outer: 'Sullo sfondo' },
}

const ES: YearlyCopy = {
  nav: 'Horóscopo anual',
  day: (d) => d,
  hubTitle: (y) => `Horóscopo ${y}`,
  hubMetaTitle: (y) => `Horóscopo ${y}: el año de los 12 signos del zodiaco`,
  hubMetaDescription: (y) =>
    `Horóscopo ${y} para los 12 signos: amor, trabajo y dinero, los dos semestres y los periodos clave del año, a partir del cielo calculado.`,
  signTitle: (y, s) => `Horóscopo ${s} ${y}: tu año`,
  signMetaTitle: (y, s) => `Horóscopo ${s} ${y}: amor, trabajo y dinero`,
  linkLabel: (y, s) => `Horóscopo ${s} ${y}`,
  linkTeaser: (y) => `Amor, trabajo y dinero, los dos semestres y los periodos clave de ${y}, a partir de las posiciones calculadas de los planetas.`,
  eyebrow: 'Horóscopo anual',
  yearPill: (y) => `1 de enero – 31 de diciembre de ${y}`,
  yearTab: (y) => `Año ${y}`,
  skyTitle: (y) => `El cielo de ${y} de un vistazo`,
  skyIntro: 'Estas posiciones planetarias valen para todos los signos. Calculadas, en hora de Europa Central (CET).',
  signsTitle: (y) => `Los 12 signos en ${y}`,
  signsIntro: 'Elige tu signo. Cada página lee las mismas posiciones planetarias desde el punto de vista de ese signo.',
  readMore: (s, y) => `Leer ${s} ${y}`,
  summaryTitle: (y) => `Tu ${y} en tres frases`,
  loveTitle: (y) => `Amor en ${y}`,
  careerTitle: (y) => `Trabajo y dinero en ${y}`,
  halvesTitle: 'Primer y segundo semestre',
  firstHalfTitle: 'De enero a junio',
  secondHalfTitle: 'De julio a diciembre',
  periodsTitle: (y) => `Periodos clave de ${y}`,
  periodsIntro:
    'Calculados a partir de las posiciones de los planetas, fechas en hora de Europa Central. Las casas son «casas solares»: tu signo es la casa 1, el signo siguiente la casa 2, y así sucesivamente.',
  th: { when: 'Cuándo', what: 'Qué ocurre en el cielo', forYou: 'Casa para ti' },
  noVenusRetro: (y) => `Venus no está retrógrada en ${y}.`,
  methodTitle: 'Cómo se escriben estos textos',
  method: [
    'Las fechas de esta página están calculadas, no estimadas: las posiciones del Sol, la Luna y los planetas proceden de la biblioteca astronómica astronomy-engine, en perspectiva geocéntrica y en el zodiaco tropical, como trabaja la astrología occidental. Hemos contrastado los resultados con efemérides publicadas y con las tablas de eclipses de la NASA. Todas las fechas están en hora de Europa Central (CET), la misma que la hora peninsular de España.',
    'Los textos interpretan estas posiciones para cada signo por separado. Como Júpiter, Saturno y los eclipses caen en un área de la vida distinta para cada signo, los textos también son distintos. Se han escrito con ayuda de IA a partir de estos datos, y cada fecha citada se compara automáticamente con el cielo calculado.',
    'Un horóscopo del signo solar describe estados de ánimo y temas, no acontecimientos. No conoce tu ascendente ni tu situación personal. Léelo como una invitación a reflexionar y como entretenimiento, no como una predicción de tu destino. Para decisiones de salud, dinero o derecho, consulta a un profesional.',
  ],
  otherSigns: (y) => `Los demás signos en ${y}`,
  relatedTitle: 'Sigue leyendo',
  related: {
    retrogrades: (y) => [`Planetas retrógrados ${y}`, 'Todas las retrogradaciones con hora y grado.'],
    moonCalendar: ['Calendario lunar', 'Luna llena, luna nueva y el signo de la Luna de cada día.'],
    daily: ['Horóscopo de hoy', 'Tu horóscopo diario con la posición de la Luna.'],
    yearCard: (y) => [`Carta del año del tarot ${y}`, 'La carta del tarot para tu año, calculada con tu cumpleaños.'],
    profile: (s) => [`Signo ${s}`, 'Carácter, amor y trabajo.'],
  },
  backToHub: (y) => `Todos los signos en ${y}`,
  hubCta: (y) => `Ver el año ${y}`,
  planets: { mercury: 'Mercurio', venus: 'Venus', mars: 'Marte', jupiter: 'Júpiter', saturn: 'Saturno', uranus: 'Urano', neptune: 'Neptuno', pluto: 'Plutón' },
  inSign: signsWith('es', (n) => `en ${n}`),
  houses: {
    1: 'tu propio signo: presencia, impulso, nuevos comienzos',
    2: 'dinero, bienes y autoestima',
    3: 'comunicación, aprendizaje y trayectos cotidianos',
    4: 'hogar, familia y raíces',
    5: 'amor, coqueteo, creatividad y alegría',
    6: 'trabajo diario, rutinas y salud',
    7: 'pareja y relaciones cercanas',
    8: 'intimidad, dinero compartido y transformación',
    9: 'viajes, estudios y visión del mundo',
    10: 'carrera, metas y reputación',
    11: 'amistades, redes y proyectos',
    12: 'retiro, descanso e introspección',
  },
  aspects: { conjunction: 'en tu signo', sextile: 'sextil a tu signo', square: 'cuadratura a tu signo', trine: 'trígono a tu signo', opposition: 'en tu signo opuesto' },
  eclipse: (body, type) => {
    if (body === 'sun') return { total: 'Eclipse total de Sol', annular: 'Eclipse anular de Sol', partial: 'Eclipse parcial de Sol', penumbral: 'Eclipse de Sol' }[type]
    return { total: 'Eclipse total de Luna', partial: 'Eclipse parcial de Luna', penumbral: 'Eclipse penumbral de Luna', annular: 'Eclipse de Luna' }[type]
  },
  wholeYear: 'todo el año',
  until: (d) => `hasta el ${d}`,
  from: (d) => `desde el ${d}`,
  retrograde: (p) => `${p} ${p === 'Venus' ? 'retrógrada' : 'retrógrado'}`,
  retroWord: 'retrógrado',
  visit: (p) => `${p} en tu signo`,
  houseLabel: (h) => `Casa ${h}`,
  houseShift: (a, b) => (a === b ? `Casa ${a}` : `Casas ${a} → ${b}`),
  skyFacts: { jupiter: 'Júpiter', saturn: 'Saturno', mercury: 'Mercurio retrógrado', venus: 'Venus', mars: 'Marte retrógrado', eclipses: 'Eclipses', outer: 'En segundo plano' },
}

/** "Aslan burcunda": the "burç" construction needs no vowel harmony on the sign name. */
const TR: YearlyCopy = {
  nav: 'Yıllık Burç Yorumu',
  day: (d) => d,
  hubTitle: (y) => `${y} Burç Yorumları`,
  hubMetaTitle: (y) => `${y} Burç Yorumları: 12 Burç İçin Yıllık Yorum`,
  hubMetaDescription: (y) =>
    `${y} burç yorumları: 12 burç için aşk, kariyer ve para, yılın iki yarısı ve önemli dönemler; hesaplanmış gökyüzüne göre yorumlandı.`,
  signTitle: (y, s) => `${s} Burcu ${y} Yorumu`,
  signMetaTitle: (y, s) => `${s} Burcu ${y} Yorumu: Aşk, Kariyer ve Para`,
  linkLabel: (y, s) => `${s} burcu ${y} yorumu`,
  linkTeaser: (y) => `${y} yılının aşkı, kariyeri ve parası, iki yarıyılı ve önemli dönemleri; hesaplanmış gezegen konumlarına göre.`,
  eyebrow: 'Yıllık Burç Yorumu',
  yearPill: (y) => `1 Ocak – 31 Aralık ${y}`,
  yearTab: (y) => `${y} yılı`,
  skyTitle: (y) => `${y} gökyüzüne genel bakış`,
  skyIntro: 'Bu gezegen konumları tüm burçlar için geçerlidir. Hesaplanmıştır, Türkiye saatine göre.',
  signsTitle: (y) => `${y} yılında 12 burç`,
  signsIntro: 'Burcunu seç. Her sayfa aynı gezegen konumlarını o burcun bakış açısından yorumlar.',
  readMore: (s, y) => `${s} ${y} yorumunu oku`,
  summaryTitle: (y) => `Üç cümlede senin ${y} yılın`,
  loveTitle: (y) => `${y} yılında aşk`,
  careerTitle: (y) => `${y} yılında kariyer ve para`,
  halvesTitle: 'Yılın ilk ve ikinci yarısı',
  firstHalfTitle: 'Ocak’tan Haziran’a',
  secondHalfTitle: 'Temmuz’dan Aralık’a',
  periodsTitle: (y) => `${y} yılının önemli dönemleri`,
  periodsIntro:
    'Gezegen konumlarından hesaplanmıştır, tarihler Türkiye saatine göredir. Evler “güneş evleri”dir: Senin burcun 1. ev, ondan sonraki burç 2. ev ve bu böyle devam eder.',
  th: { when: 'Ne zaman', what: 'Gökyüzünde ne oluyor', forYou: 'Senin için ev' },
  noVenusRetro: (y) => `Venüs ${y} yılında retroya girmiyor.`,
  methodTitle: 'Bu metinler nasıl hazırlanıyor',
  method: [
    'Bu sayfadaki tarihler tahmin değil, hesaplamadır: Güneş’in, Ay’ın ve gezegenlerin konumları astronomy-engine adlı astronomi kütüphanesinden gelir; Batı astrolojisinin yaptığı gibi yer merkezli ve tropikal zodyakta hesaplanır. Sonuçları yayımlanmış efemeris tablolarıyla ve NASA’nın tutulma tablolarıyla karşılaştırdık. Tüm tarihler Türkiye saatine göredir.',
    'Metinler bu konumları her burç için ayrı ayrı yorumlar. Jüpiter, Satürn ve tutulmalar her burç için hayatın başka bir alanına düştüğünden metinler de birbirinden farklıdır. Metinler bu verilerden yapay zekâ desteğiyle yazıldı; geçen her tarih, hesaplanan gökyüzüyle otomatik olarak karşılaştırılır.',
    'Güneş burcuna dayalı bir yorum olayları değil, ruh hâllerini ve temaları anlatır. Ne yükselen burcunu ne de kişisel durumunu bilir. Onu kaderinin kehaneti olarak değil, kendini düşünmek için bir ilham ve keyifli bir okuma olarak gör. Sağlık, para ya da hukukla ilgili kararlarda lütfen bir uzmana danış.',
  ],
  otherSigns: (y) => `${y} yılında diğer burçlar`,
  relatedTitle: 'Okumaya devam et',
  related: {
    retrogrades: (y) => [`Retro gezegenler ${y}`, 'Tüm retrolar saati ve derecesiyle.'],
    moonCalendar: ['Ay takvimi', 'Dolunay, yeni ay ve her günün Ay burcu.'],
    daily: ['Günlük burç yorumu', 'Ay’ın konumuyla günlük burç yorumun.'],
    yearCard: (y) => [`Tarot yıl kartı ${y} hesaplama`, 'Doğum gününden hesaplanan, yılına eşlik eden tarot kartı.'],
    profile: (s) => [`${s} burcu`, 'Özellikler, aşk ve kariyer.'],
  },
  backToHub: (y) => `${y} yılında tüm burçlar`,
  hubCta: (y) => `${y} genel bakışına git`,
  planets: { mercury: 'Merkür', venus: 'Venüs', mars: 'Mars', jupiter: 'Jüpiter', saturn: 'Satürn', uranus: 'Uranüs', neptune: 'Neptün', pluto: 'Plüton' },
  inSign: signsWith('tr', (n) => `${n} burcunda`),
  houses: {
    1: 'kendi burcun: duruş, enerji, yeni başlangıçlar',
    2: 'para, mülk ve öz değer',
    3: 'iletişim, öğrenme ve gündelik yollar',
    4: 'ev, aile ve kökler',
    5: 'aşk, flört, yaratıcılık ve keyif',
    6: 'günlük iş, rutinler ve sağlık',
    7: 'ortaklık ve yakın ilişkiler',
    8: 'yakınlık, ortak para ve dönüşüm',
    9: 'seyahat, eğitim ve dünya görüşü',
    10: 'kariyer, hedefler ve itibar',
    11: 'arkadaşlıklar, çevre ve planlar',
    12: 'geri çekilme, dinlenme ve iç gözlem',
  },
  aspects: { conjunction: 'kendi burcunda', sextile: 'burcuna altmışlık açıda', square: 'burcuna kare açıda', trine: 'burcuna üçgen açıda', opposition: 'karşıt burcunda' },
  eclipse: (body, type) => {
    if (body === 'sun') return { total: 'Tam Güneş tutulması', annular: 'Halkalı Güneş tutulması', partial: 'Parçalı Güneş tutulması', penumbral: 'Güneş tutulması' }[type]
    return { total: 'Tam Ay tutulması', partial: 'Parçalı Ay tutulması', penumbral: 'Yarı gölge Ay tutulması', annular: 'Ay tutulması' }[type]
  },
  wholeYear: 'bütün yıl',
  until: (d) => `${d} tarihine kadar`,
  from: (d) => `${d} tarihinden itibaren`,
  retrograde: (p) => `${p} retrosu`,
  retroWord: 'retro',
  visit: (p) => `${p} senin burcunda`,
  houseLabel: (h) => `${h}. ev`,
  houseShift: (a, b) => (a === b ? `${a}. ev` : `${a}. → ${b}. ev`),
  skyFacts: { jupiter: 'Jüpiter', saturn: 'Satürn', mercury: 'Merkür retrosu', venus: 'Venüs', mars: 'Mars retrosu', eclipses: 'Tutulmalar', outer: 'Arka planda' },
}

const COPY: Record<Locale, YearlyCopy> = { de: DE, en: EN, fr: FR, it: IT, es: ES, tr: TR }

export function yearlyCopy(locale: Locale): YearlyCopy | null {
  return COPY[locale] ?? null
}

