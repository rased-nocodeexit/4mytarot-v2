/**
 * Page chrome of the monthly horoscope (headings, labels, the method note, the wording of the
 * computed sky). German only, because the pages exist only in German (src/routes/monthly.ts).
 * Planet names and "im Löwen"-style sign phrases come from the yearly copy, so both features
 * name the sky the same way.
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
/** "in den Steinbock", "in die Jungfrau" (where a planet moves to). */
const intoSign = (s: SignKey) => inSign(s).replace(/^im /, 'in den ').replace(/^in der /, 'in die ')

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
    'Die Texte deuten diesen Himmel für jedes Sternzeichen einzeln: Ein Neumond im Steinbock fällt für jedes Zeichen in einen anderen Lebensbereich. Sie wurden von unserer Redaktion für jeden Monat neu geschrieben, nicht automatisch erzeugt.',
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

const COPY: Partial<Record<Locale, MonthlyCopy>> = { de: DE }

export function monthlyCopy(locale: Locale): MonthlyCopy | null {
  return COPY[locale] ?? null
}
