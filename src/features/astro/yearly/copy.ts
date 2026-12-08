/**
 * Page chrome of the yearly horoscopes (headings, labels, the method note, the wording of the
 * computed key periods). Feature-local like the calendar copy; German only for now, because
 * the yearly pages exist only in German (src/routes/yearly.ts). A new language adds an entry
 * here and its texts in @core/data/yearlyHoroscope/.
 */
import type { SignKey } from '@/features/calendar/astro'
import type { Locale } from '@/routes/locales'
import type { EclipseType, OuterPlanet, YearPlanet } from './transits'

export interface YearlyCopy {
  nav: string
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
  related: { retrogrades: (year: number) => [string, string]; moonCalendar: [string, string]; daily: [string, string]; profile: (sign: string) => [string, string] }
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
    'Die Texte deuten diese Planetenstände für jedes Sternzeichen einzeln. Weil Jupiter, Saturn und die Finsternisse für jedes Zeichen in einen anderen Lebensbereich fallen, unterscheiden sich auch die Texte. Sie wurden von unserer Redaktion geschrieben, nicht automatisch erzeugt.',
    'Ein Sonnenzeichen-Horoskop beschreibt Stimmungen und Themen, keine Ereignisse. Es kennt weder deinen Aszendenten noch deine persönliche Lage. Lies es als Anregung zur Selbstreflexion und zur Unterhaltung, nicht als Vorhersage deines Schicksals. Für Entscheidungen über Gesundheit, Geld oder Recht frag bitte Fachleute.',
  ],
  otherSigns: (y) => `Die anderen Sternzeichen ${y}`,
  relatedTitle: 'Weiterlesen',
  related: {
    retrogrades: (y) => [`Rückläufige Planeten ${y}`, 'Alle Rückläufigkeiten mit Uhrzeit und Grad.'],
    moonCalendar: ['Mondkalender', 'Vollmond, Neumond und Mondzeichen jedes Tages.'],
    daily: ['Horoskop heute', 'Dein Tageshoroskop mit Mondstand.'],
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

const COPY: Partial<Record<Locale, YearlyCopy>> = { de: DE }

export function yearlyCopy(locale: Locale): YearlyCopy | null {
  return COPY[locale] ?? null
}

