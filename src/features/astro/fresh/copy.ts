/**
 * Wording of the generated daily / weekly / tomorrow horoscopes in all six languages: the
 * computed sky as plain lines (fed to the AI prompt and shown in the page's sky box), the
 * solar houses, and the page chrome (dated h1, titles, notes, section labels).
 *
 * Planet ingresses, stations, quarters and retrogrades reuse the monthly horoscope's phrasing
 * (./monthly/copy.ts), so every page names the sky the same way. Houses are "Bereich" in
 * German (as on the yearly and monthly pages), "house", "maison", "casa", "ev" elsewhere.
 *
 * Pure module.
 */
import { MOON_PHASE_LABELS, MOON_PHASE_PREFIX, type MoonPhase } from '@core/lib/astroDay'
import { zurichParts, type PhaseKey, type SignKey } from '@/features/calendar/astro'
import { monthlyCopy } from '@/features/astro/monthly/copy'
import { WESTERN_SIGN_NAMES } from '@/routes/astro'
import type { Locale } from '@/routes/locales'
import type { HoroscopeFacts, MoonStayFact } from './sky'

export const SECTION_KEYS = ['overview', 'love', 'career', 'money', 'wellbeing', 'tip'] as const
export type SectionKey = (typeof SECTION_KEYS)[number]
export type HoroscopeSections = Record<SectionKey, string>

/** Intl tag for dates (German as de-DE, like the rest of the site). */
export const intlTag = (locale: Locale) => (locale === 'de' ? 'de-DE' : locale)

/** "15. Dezember 2026", "December 15, 2026", "15 de diciembre de 2026", … */
export function longDate(locale: Locale, key: string, weekday = false): string {
  return new Intl.DateTimeFormat(intlTag(locale), {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    ...(weekday ? { weekday: 'long' as const } : {}),
  }).format(new Date(`${key}T12:00:00Z`))
}

/** "14.–20. Dezember 2026" style week range, via Intl's range formatter. */
export function weekRange(locale: Locale, monday: string, sunday: string): string {
  const f = new Intl.DateTimeFormat(intlTag(locale), { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' })
  return f.formatRange(new Date(`${monday}T12:00:00Z`), new Date(`${sunday}T12:00:00Z`))
}

const shortWeekday = (locale: Locale, iso: string) => {
  const p = zurichParts(new Date(iso))
  const key = `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`
  return new Intl.DateTimeFormat(intlTag(locale), { timeZone: 'UTC', weekday: 'short' }).format(new Date(`${key}T12:00:00Z`)).replace(/\.$/, '')
}

const hhmm = (iso: string) => {
  const p = zurichParts(new Date(iso))
  return { h: p.hour, m: p.minute, text: `${String(p.hour).padStart(2, '0')}:${String(p.minute).padStart(2, '0')}` }
}

const PHASE_TO_ASTRODAY: Record<PhaseKey, MoonPhase> = {
  newMoon: 'new',
  waxingCrescent: 'waxingCrescent',
  firstQuarter: 'firstQuarter',
  waxingGibbous: 'waxingGibbous',
  fullMoon: 'full',
  waningGibbous: 'waningGibbous',
  lastQuarter: 'lastQuarter',
  waningCrescent: 'waningCrescent',
}

const HOUSE_THEMES: Record<Locale, string[]> = {
  de: [
    'du selbst, dein Auftreten und Neubeginn',
    'Geld, Besitz und Selbstwert',
    'Kommunikation, Lernen und Alltagswege',
    'Zuhause, Familie und Wurzeln',
    'Liebe, Flirt, Kreativität und Freude',
    'Arbeitsalltag, Routinen und Wohlbefinden',
    'Partnerschaft und enge Beziehungen',
    'Nähe, gemeinsame Ressourcen und Wandel',
    'Reisen, Weiterbildung und Weltbild',
    'Beruf, Ziele und Ansehen',
    'Freundschaften, Netzwerke und Pläne',
    'Rückzug, Erholung und Innenschau',
  ],
  en: [
    'yourself, your image and fresh starts',
    'money, possessions and self-worth',
    'communication, learning and everyday errands',
    'home, family and roots',
    'love, play, creativity and joy',
    'daily work, routines and wellbeing',
    'partnership and close relationships',
    'intimacy, shared resources and change',
    'travel, study and your worldview',
    'career, goals and reputation',
    'friendships, networks and plans',
    'retreat, rest and your inner life',
  ],
  fr: [
    'toi-même, ton image et les nouveaux départs',
    "l'argent, les biens et l'estime de soi",
    "la communication, l'apprentissage et le quotidien",
    'le foyer, la famille et les racines',
    "l'amour, le jeu, la créativité et la joie",
    'le travail quotidien, les routines et le bien-être',
    'le couple et les relations proches',
    "l'intimité, les ressources partagées et la transformation",
    'les voyages, les études et ta vision du monde',
    'la carrière, les objectifs et la réputation',
    'les amitiés, les réseaux et les projets',
    'le retrait, le repos et la vie intérieure',
  ],
  it: [
    'te stesso, la tua immagine e i nuovi inizi',
    'denaro, beni e autostima',
    'comunicazione, studio e spostamenti quotidiani',
    'casa, famiglia e radici',
    'amore, gioco, creatività e gioia',
    'lavoro quotidiano, routine e benessere',
    'coppia e relazioni strette',
    'intimità, risorse condivise e trasformazione',
    'viaggi, studi e visione del mondo',
    'carriera, obiettivi e reputazione',
    'amicizie, reti e progetti',
    'ritiro, riposo e vita interiore',
  ],
  es: [
    'tú, tu imagen y los nuevos comienzos',
    'el dinero, las posesiones y la autoestima',
    'la comunicación, el aprendizaje y el día a día',
    'el hogar, la familia y las raíces',
    'el amor, el juego, la creatividad y la alegría',
    'el trabajo diario, las rutinas y el bienestar',
    'la pareja y las relaciones cercanas',
    'la intimidad, los recursos compartidos y la transformación',
    'los viajes, los estudios y tu visión del mundo',
    'la carrera, las metas y la reputación',
    'las amistades, las redes y los proyectos',
    'el retiro, el descanso y la vida interior',
  ],
  tr: [
    'kendin, imajın ve yeni başlangıçlar',
    'para, sahip oldukların ve öz değerin',
    'iletişim, öğrenme ve gündelik işler',
    'ev, aile ve kökler',
    'aşk, oyun, yaratıcılık ve neşe',
    'günlük iş, rutinler ve iyi oluş',
    'ortaklık ve yakın ilişkiler',
    'yakınlık, ortak kaynaklar ve dönüşüm',
    'seyahat, öğrenim ve dünya görüşü',
    'kariyer, hedefler ve itibar',
    'arkadaşlıklar, çevre ve planlar',
    'geri çekilme, dinlenme ve iç dünya',
  ],
}

const enOrdinal = (n: number) => `${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'}`

/** "7. Bereich", "7th house", "maison 7", "casa 7", "7. ev": the form the texts must quote. */
export const HOUSE_LABEL: Record<Locale, (n: number) => string> = {
  de: (n) => `${n}. Bereich`,
  en: (n) => `${enOrdinal(n)} house`,
  fr: (n) => `maison ${n}`,
  it: (n) => `casa ${n}`,
  es: (n) => `casa ${n}`,
  tr: (n) => `${n}. ev`,
}

export const houseTheme = (locale: Locale, n: number) => HOUSE_THEMES[locale][n - 1]
/** French puts a space before the colon. */
const colon = (locale: Locale) => (locale === 'fr' ? ' : ' : ': ')
const houseText = (locale: Locale, n: number) => `${HOUSE_LABEL[locale](n)}${colon(locale)}${houseTheme(locale, n)}`

const DE_IN: Record<SignKey, string> = {
  aries: 'im Widder', taurus: 'im Stier', gemini: 'in den Zwillingen', cancer: 'im Krebs', leo: 'im Löwen', virgo: 'in der Jungfrau',
  libra: 'in der Waage', scorpio: 'im Skorpion', sagittarius: 'im Schützen', capricorn: 'im Steinbock', aquarius: 'im Wassermann', pisces: 'in den Fischen',
}

/** "in Aquarius", "im Wassermann", "Kova burcunda" (where the Moon stands). */
const IN_SIGN: Record<Locale, (s: SignKey) => string> = {
  de: (s) => DE_IN[s],
  en: (s) => `in ${WESTERN_SIGN_NAMES.en[s]}`,
  fr: (s) => `en ${WESTERN_SIGN_NAMES.fr[s]}`,
  it: (s) => `in ${WESTERN_SIGN_NAMES.it[s]}`,
  es: (s) => `en ${WESTERN_SIGN_NAMES.es[s]}`,
  tr: (s) => `${WESTERN_SIGN_NAMES.tr[s]} burcunda`,
}

const MOON_WORD: Record<Locale, string> = { de: 'Mond', en: 'Moon', fr: 'Lune', it: 'Luna', es: 'Luna', tr: 'Ay' }

/** Point in time inside the period: "05:35 Uhr" (daily) or "Di 05:35 Uhr" (weekly). */
function when(locale: Locale, iso: string, weekly: boolean): string {
  const t = hhmm(iso)
  const day = weekly ? `${shortWeekday(locale, iso)} ` : ''
  switch (locale) {
    case 'de':
      return `${day}${t.text} Uhr`
    case 'fr':
      return `${day}${t.h}h${String(t.m).padStart(2, '0')}`
    default:
      return `${day}${t.text}`
  }
}

/** "from 05:35" / "ab 05:35 Uhr" — the start of a later Moon stay. */
function fromWhen(locale: Locale, iso: string, weekly: boolean): string {
  const w = when(locale, iso, weekly)
  switch (locale) {
    case 'de':
      return `ab ${w}`
    case 'en':
      return `from ${w}`
    case 'fr':
      return `à partir de ${w}`
    case 'it':
      return weekly ? `da ${w}` : `dalle ore ${w}`
    case 'es':
      return weekly ? `desde el ${w}` : `a partir de ${hhmm(iso).h === 1 ? 'la' : 'las'} ${w}`
    case 'tr':
      return `${w} itibarıyla`
  }
}

const ALL_DAY: Record<Locale, string> = { de: 'den ganzen Tag', en: 'all day', fr: 'toute la journée', it: 'per tutta la giornata', es: 'todo el día', tr: 'gün boyunca' }
const WEEK_START: Record<Locale, string> = { de: 'zu Wochenbeginn', en: 'at the start of the week', fr: 'en début de semaine', it: "all'inizio della settimana", es: 'al comienzo de la semana', tr: 'hafta başında' }
const RETRO_TITLE: Record<Locale, string> = { de: 'Rückläufig', en: 'Retrograde', fr: 'Rétrogrades', it: 'Retrogradi', es: 'Retrógrados', tr: 'Geri hareket' }
const KEY_DAYS_TITLE: Record<Locale, string> = { de: 'Wichtige Tage für dich', en: 'Key days for you', fr: 'Jours clés pour toi', it: 'Giorni chiave per te', es: 'Días clave para ti', tr: 'Senin için önemli günler' }

function illuminated(locale: Locale, pct: number): string {
  switch (locale) {
    case 'de':
      return `${pct} % beleuchtet`
    case 'en':
      return `${pct}% lit`
    case 'fr':
      return `éclairée à ${pct} %`
    case 'it':
      return `illuminata al ${pct}%`
    case 'es':
      return `${pct} % iluminada`
    case 'tr':
      return `%${pct} aydınlık`
  }
}

function moonLine(locale: Locale, stays: (MoonStayFact & { house: number })[], weekly: boolean): string {
  const parts = stays.map((s, i) => {
    const where = `${IN_SIGN[locale](s.sign)} (${houseText(locale, s.house)})`
    return i === 0 ? `${MOON_WORD[locale]} ${where}` : `${fromWhen(locale, s.start, weekly)} ${where}`
  })
  const line = parts.join(", ")
  return stays.length === 1 && !weekly ? `${line}, ${ALL_DAY[locale]}` : line
}

/**
 * The period's sky for one sign as short lines in the page language: the Moon's signs and
 * houses, the phase, the events with time and house, the retrograde planets, and for a week
 * the key days. The prompt quotes them; the page shows them in its sky box.
 */
export function factLines(locale: Locale, facts: HoroscopeFacts): string[] {
  const { sky, forSign } = facts
  const weekly = sky.kind === 'weekly'
  const m = monthlyCopy(locale)
  const lines: string[] = [moonLine(locale, forSign.moon, weekly)]
  const label = MOON_PHASE_LABELS[locale][PHASE_TO_ASTRODAY[sky.phase]]
  lines.push(`${MOON_PHASE_PREFIX[locale]} ${label}${weekly ? ` ${WEEK_START[locale]}` : ''} (${illuminated(locale, sky.illumination)})`)
  for (const e of forSign.events) {
    if (!m) break
    const text = e.kind === 'quarter' ? m.quarter[e.phase](e.sign) : e.kind === 'ingress' ? m.ingress(e.body, e.sign) : m.station(e.body, e.direction, e.sign, e.degree)
    lines.push(`${text} – ${when(locale, e.time, weekly)} (${houseText(locale, e.house)})`)
  }
  if (forSign.retrogrades.length && m) {
    lines.push(`${RETRO_TITLE[locale]}${colon(locale)}${forSign.retrogrades.map((r) => `${m.standsIn(r.planet, r.sign)} (${HOUSE_LABEL[locale](r.house)})`).join(', ')}`)
  }
  if (weekly && forSign.keyDays.length) {
    const fmt = new Intl.DateTimeFormat(intlTag(locale), { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' })
    lines.push(`${KEY_DAYS_TITLE[locale]}${colon(locale)}${forSign.keyDays.map((d) => fmt.format(new Date(`${d}T12:00:00Z`))).join(', ')}`)
  }
  return lines
}

/** Words the text must contain to prove it read the facts: the Moon word and the house numbers / sign names. */
export function factAnchors(locale: Locale, facts: HoroscopeFacts): { moon: string; signs: string[]; houses: number[] } {
  return {
    moon: MOON_WORD[locale],
    signs: facts.forSign.moon.map((m) => WESTERN_SIGN_NAMES[locale][m.sign]),
    houses: facts.forSign.moon.map((m) => m.house),
  }
}

// ---------------------------------------------------------------------------
// Page chrome
// ---------------------------------------------------------------------------

export interface FreshCopy {
  /** Dated h1 of the daily page: "Widder Horoskop heute, 15. Dezember 2026". */
  dailyH1: (sign: string, date: string) => string
  weeklyH1: (sign: string, range: string) => string
  tomorrowH1: (sign: string, date: string) => string
  /** <title> of a tomorrow page, keyword first, at most 60 characters. */
  tomorrowTitle: (sign: string) => string
  tomorrowDescription: (sign: string, date: string) => string
  tomorrowHubH1: (date: string) => string
  tomorrowHubTitle: string
  tomorrowHubDescription: (date: string) => string
  tomorrowHubIntro: string
  /** Eyebrow / section name of the tomorrow pages. */
  tomorrowLabel: string
  /** Shown while tomorrow's text is not written yet (the page is noindex then). */
  tomorrowPending: string
  toToday: (sign: string) => string
  toTomorrow: (sign: string) => string
  /** Section on the daily pages and the horoscope hub. */
  tomorrowTeaserTitle: string
  tomorrowTeaser: string
  tomorrowHubCta: string
  sections: Record<SectionKey, string>
  weeklySections: Record<SectionKey, string>
  skyTitle: string
  skyTitleWeek: string
  skyNote: string
  /** Transparency line under a generated text. */
  method: string
  readMore: string
}

const DE: FreshCopy = {
  dailyH1: (s, d) => `${s} Horoskop heute, ${d}`,
  weeklyH1: (s, r) => `${s} Wochenhoroskop, ${r}`,
  tomorrowH1: (s, d) => `${s} Horoskop morgen, ${d}`,
  tomorrowTitle: (s) => `Horoskop morgen ${s}: Liebe, Beruf & Tagesenergie`,
  tomorrowDescription: (s, d) => `Horoskop morgen für ${s} (${d}): Mond, Liebe, Beruf, Geld und Wohlbefinden – aus dem berechneten Himmel des Tages, mit einem Impuls für dich.`,
  tomorrowHubH1: (d) => `Horoskop morgen, ${d}`,
  tomorrowHubTitle: 'Horoskop morgen: alle 12 Sternzeichen im Überblick',
  tomorrowHubDescription: (d) => `Horoskop für morgen (${d}) für alle 12 Sternzeichen: Mondstand, Liebe, Beruf und ein Impuls für den Tag – vom berechneten Himmel abgeleitet.`,
  tomorrowHubIntro: 'Wie wird der morgige Tag für dein Sternzeichen? Hier findest du das Tageshoroskop für morgen – schon heute. Die Himmelsdaten sind berechnet; die Deutung ist eine Einladung zum Nachdenken, keine Vorhersage.',
  tomorrowLabel: 'Horoskop morgen',
  tomorrowPending: 'Das Horoskop für morgen wird gerade vorbereitet und erscheint in den frühen Morgenstunden. Bis dahin findest du hier dein Horoskop für heute.',
  toToday: (s) => `Horoskop heute ${s}`,
  toTomorrow: (s) => `Horoskop morgen ${s}`,
  tomorrowTeaserTitle: 'Schon an morgen denken?',
  tomorrowTeaser: 'Das Tageshoroskop für morgen steht jeden Tag ab den frühen Morgenstunden bereit.',
  tomorrowHubCta: 'Alle Horoskope für morgen',
  sections: { overview: 'Tagesenergie', love: 'Liebe', career: 'Beruf', money: 'Geld & Ressourcen', wellbeing: 'Wohlbefinden', tip: 'Impuls des Tages' },
  weeklySections: { overview: 'Die Woche im Überblick', love: 'Liebe', career: 'Beruf', money: 'Geld & Ressourcen', wellbeing: 'Wohlbefinden', tip: 'Impuls der Woche' },
  skyTitle: 'Der Himmel des Tages',
  skyTitleWeek: 'Der Himmel der Woche',
  skyNote: 'Berechnet für Zürich (MEZ); Bereiche = Häuser ab deinem Sonnenzeichen.',
  method: 'Die Himmelsdaten sind astronomisch berechnet; der Text wird daraus für jedes Zeichen KI-gestützt neu geschrieben. Ein Sonnenzeichen-Horoskop ist eine Einladung zur Reflexion, keine Vorhersage.',
  readMore: 'Weiterlesen',
}

const EN: FreshCopy = {
  dailyH1: (s, d) => `${s} horoscope today, ${d}`,
  weeklyH1: (s, r) => `${s} weekly horoscope, ${r}`,
  tomorrowH1: (s, d) => `${s} horoscope tomorrow, ${d}`,
  tomorrowTitle: (s) => `${s} Horoscope Tomorrow: Love, Career & Energy`,
  tomorrowDescription: (s, d) => `${s} horoscope for tomorrow (${d}): the Moon, love, career, money and wellbeing, read from the day's calculated sky, plus one tip for you.`,
  tomorrowHubH1: (d) => `Horoscope tomorrow, ${d}`,
  tomorrowHubTitle: "Tomorrow's Horoscope for All 12 Zodiac Signs",
  tomorrowHubDescription: (d) => `Tomorrow's horoscope (${d}) for all 12 zodiac signs: where the Moon is, love, career and a tip for the day, read from the calculated sky.`,
  tomorrowHubIntro: "Curious how tomorrow feels for your sign? Here is tomorrow's daily horoscope, a day early. The sky data are calculated; the reading is an invitation to reflect, not a prediction.",
  tomorrowLabel: 'Horoscope tomorrow',
  tomorrowPending: "Tomorrow's horoscope is being prepared and appears in the early hours. Until then, here is your horoscope for today.",
  toToday: (s) => `${s} horoscope today`,
  toTomorrow: (s) => `${s} horoscope tomorrow`,
  tomorrowTeaserTitle: 'Thinking ahead?',
  tomorrowTeaser: "Tomorrow's daily horoscope is ready every day from the early hours.",
  tomorrowHubCta: "All horoscopes for tomorrow",
  sections: { overview: "Today's energy", love: 'Love', career: 'Career', money: 'Money & resources', wellbeing: 'Wellbeing', tip: 'Tip of the day' },
  weeklySections: { overview: 'The week at a glance', love: 'Love', career: 'Career', money: 'Money & resources', wellbeing: 'Wellbeing', tip: 'Tip of the week' },
  skyTitle: "Today's sky",
  skyTitleWeek: "This week's sky",
  skyNote: 'Calculated for Central European Time; houses are counted from your sun sign.',
  method: 'The sky data are calculated astronomically; the text is written fresh for each sign from them with AI assistance. A sun-sign horoscope is an invitation to reflect, not a prediction.',
  readMore: 'Read more',
}

const FR: FreshCopy = {
  dailyH1: (s, d) => `Horoscope du jour ${s}, ${d}`,
  weeklyH1: (s, r) => `Horoscope de la semaine ${s}, ${r}`,
  tomorrowH1: (s, d) => `Horoscope de demain ${s}, ${d}`,
  tomorrowTitle: (s) => `Horoscope de demain ${s} : amour, travail, énergie`,
  tomorrowDescription: (s, d) => `Horoscope de demain ${s} (${d}) : la Lune, l'amour, le travail, l'argent et le bien-être, lus dans le ciel calculé du jour, avec un conseil pour toi.`,
  tomorrowHubH1: (d) => `Horoscope de demain, ${d}`,
  tomorrowHubTitle: 'Horoscope de demain pour les 12 signes',
  tomorrowHubDescription: (d) => `Horoscope de demain (${d}) pour les 12 signes : position de la Lune, amour, travail et un conseil pour la journée, d'après le ciel calculé.`,
  tomorrowHubIntro: "Comment s'annonce demain pour ton signe ? Voici l'horoscope du jour de demain, avec un jour d'avance. Les données du ciel sont calculées ; la lecture est une invitation à réfléchir, pas une prédiction.",
  tomorrowLabel: 'Horoscope de demain',
  tomorrowPending: "L'horoscope de demain est en préparation et paraît tôt le matin. En attendant, voici ton horoscope du jour.",
  toToday: (s) => `Horoscope du jour ${s}`,
  toTomorrow: (s) => `Horoscope de demain ${s}`,
  tomorrowTeaserTitle: 'Déjà demain en tête ?',
  tomorrowTeaser: "L'horoscope de demain est prêt chaque jour dès les premières heures.",
  tomorrowHubCta: 'Tous les horoscopes de demain',
  sections: { overview: 'Énergie du jour', love: 'Amour', career: 'Travail', money: 'Argent & ressources', wellbeing: 'Bien-être', tip: 'Conseil du jour' },
  weeklySections: { overview: 'La semaine en bref', love: 'Amour', career: 'Travail', money: 'Argent & ressources', wellbeing: 'Bien-être', tip: 'Conseil de la semaine' },
  skyTitle: 'Le ciel du jour',
  skyTitleWeek: 'Le ciel de la semaine',
  skyNote: "Calculé à l'heure d'Europe centrale ; les maisons sont comptées à partir de ton signe solaire.",
  method: "Les données du ciel sont calculées astronomiquement ; le texte est rédigé à partir d'elles pour chaque signe, avec l'aide de l'IA. Un horoscope solaire est une invitation à réfléchir, pas une prédiction.",
  readMore: 'Lire la suite',
}

const IT: FreshCopy = {
  dailyH1: (s, d) => `Oroscopo di oggi ${s}, ${d}`,
  weeklyH1: (s, r) => `Oroscopo della settimana ${s}, ${r}`,
  tomorrowH1: (s, d) => `Oroscopo di domani ${s}, ${d}`,
  tomorrowTitle: (s) => `Oroscopo di domani ${s}: amore, lavoro ed energia`,
  tomorrowDescription: (s, d) => `Oroscopo di domani ${s} (${d}): la Luna, amore, lavoro, denaro e benessere, letti nel cielo calcolato del giorno, con un consiglio per te.`,
  tomorrowHubH1: (d) => `Oroscopo di domani, ${d}`,
  tomorrowHubTitle: 'Oroscopo di domani per tutti i 12 segni',
  tomorrowHubDescription: (d) => `Oroscopo di domani (${d}) per tutti i 12 segni: posizione della Luna, amore, lavoro e un consiglio per la giornata, dal cielo calcolato.`,
  tomorrowHubIntro: "Come sarà domani per il tuo segno? Ecco l'oroscopo di domani, con un giorno di anticipo. I dati del cielo sono calcolati; la lettura è un invito a riflettere, non una previsione.",
  tomorrowLabel: 'Oroscopo di domani',
  tomorrowPending: "L'oroscopo di domani è in preparazione e sarà online nelle prime ore del mattino. Nel frattempo, ecco il tuo oroscopo di oggi.",
  toToday: (s) => `Oroscopo di oggi ${s}`,
  toTomorrow: (s) => `Oroscopo di domani ${s}`,
  tomorrowTeaserTitle: 'Pensi già a domani?',
  tomorrowTeaser: "L'oroscopo di domani è pronto ogni giorno dalle prime ore del mattino.",
  tomorrowHubCta: 'Tutti gli oroscopi di domani',
  sections: { overview: 'Energia del giorno', love: 'Amore', career: 'Lavoro', money: 'Denaro e risorse', wellbeing: 'Benessere', tip: 'Consiglio del giorno' },
  weeklySections: { overview: 'La settimana in breve', love: 'Amore', career: 'Lavoro', money: 'Denaro e risorse', wellbeing: 'Benessere', tip: 'Consiglio della settimana' },
  skyTitle: 'Il cielo di oggi',
  skyTitleWeek: 'Il cielo della settimana',
  skyNote: "Calcolato sull'ora dell'Europa centrale; le case sono contate dal tuo segno solare.",
  method: "I dati del cielo sono calcolati astronomicamente; il testo viene scritto a partire da essi per ogni segno, con l'aiuto dell'IA. Un oroscopo solare è un invito a riflettere, non una previsione.",
  readMore: 'Continua a leggere',
}

const ES: FreshCopy = {
  dailyH1: (s, d) => `Horóscopo de hoy ${s}, ${d}`,
  weeklyH1: (s, r) => `Horóscopo semanal ${s}, ${r}`,
  tomorrowH1: (s, d) => `Horóscopo de mañana ${s}, ${d}`,
  tomorrowTitle: (s) => `Horóscopo de mañana ${s}: amor, trabajo y energía`,
  tomorrowDescription: (s, d) => `Horóscopo de mañana para ${s} (${d}): la Luna, el amor, el trabajo, el dinero y el bienestar, leídos en el cielo calculado del día, con un consejo para ti.`,
  tomorrowHubH1: (d) => `Horóscopo de mañana, ${d}`,
  tomorrowHubTitle: 'Horóscopo de mañana para los 12 signos',
  tomorrowHubDescription: (d) => `Horóscopo de mañana (${d}) para los 12 signos: posición de la Luna, amor, trabajo y un consejo para el día, según el cielo calculado.`,
  tomorrowHubIntro: '¿Cómo será mañana para tu signo? Aquí tienes el horóscopo de mañana con un día de antelación. Los datos del cielo son calculados; la lectura es una invitación a reflexionar, no una predicción.',
  tomorrowLabel: 'Horóscopo de mañana',
  tomorrowPending: 'El horóscopo de mañana se está preparando y aparece de madrugada. Mientras tanto, aquí tienes tu horóscopo de hoy.',
  toToday: (s) => `Horóscopo de hoy ${s}`,
  toTomorrow: (s) => `Horóscopo de mañana ${s}`,
  tomorrowTeaserTitle: '¿Ya piensas en mañana?',
  tomorrowTeaser: 'El horóscopo de mañana está listo cada día desde la madrugada.',
  tomorrowHubCta: 'Todos los horóscopos de mañana',
  sections: { overview: 'Energía del día', love: 'Amor', career: 'Trabajo', money: 'Dinero y recursos', wellbeing: 'Bienestar', tip: 'Consejo del día' },
  weeklySections: { overview: 'La semana de un vistazo', love: 'Amor', career: 'Trabajo', money: 'Dinero y recursos', wellbeing: 'Bienestar', tip: 'Consejo de la semana' },
  skyTitle: 'El cielo de hoy',
  skyTitleWeek: 'El cielo de la semana',
  skyNote: 'Calculado en hora de Europa central; las casas se cuentan desde tu signo solar.',
  method: 'Los datos del cielo se calculan astronómicamente; el texto se escribe a partir de ellos para cada signo con ayuda de la IA. Un horóscopo solar es una invitación a reflexionar, no una predicción.',
  readMore: 'Seguir leyendo',
}

const TR: FreshCopy = {
  dailyH1: (s, d) => `${s} burcu günlük yorumu, ${d}`,
  weeklyH1: (s, r) => `${s} burcu haftalık yorumu, ${r}`,
  tomorrowH1: (s, d) => `${s} burcu yarın, ${d}`,
  tomorrowTitle: (s) => `Yarın ${s} Burcu Yorumu: Aşk, Kariyer ve Enerji`,
  tomorrowDescription: (s, d) => `${s} burcu için yarının yorumu (${d}): Ay, aşk, kariyer, para ve iyi oluş, günün hesaplanmış gökyüzüne göre, sana bir öneriyle.`,
  tomorrowHubH1: (d) => `Yarın burç yorumları, ${d}`,
  tomorrowHubTitle: 'Yarın Burç Yorumları: 12 Burç',
  tomorrowHubDescription: (d) => `Yarın (${d}) için 12 burcun yorumu: Ay'ın konumu, aşk, kariyer ve gün için bir öneri, hesaplanmış gökyüzüne göre.`,
  tomorrowHubIntro: 'Yarın burcun için nasıl geçecek? Burada yarının günlük yorumunu bir gün önceden bulursun. Gökyüzü verileri hesaplanır; yorum bir tahmin değil, düşünmeye bir davettir.',
  tomorrowLabel: 'Yarın burç yorumu',
  tomorrowPending: 'Yarının yorumu hazırlanıyor ve sabahın erken saatlerinde yayınlanır. O zamana kadar bugünkü yorumuna bakabilirsin.',
  toToday: (s) => `${s} burcu bugün`,
  toTomorrow: (s) => `${s} burcu yarın`,
  tomorrowTeaserTitle: 'Şimdiden yarını mı düşünüyorsun?',
  tomorrowTeaser: 'Yarının günlük yorumu her gün sabahın erken saatlerinden itibaren hazır.',
  tomorrowHubCta: 'Yarın için tüm yorumlar',
  sections: { overview: 'Günün enerjisi', love: 'Aşk', career: 'Kariyer', money: 'Para ve kaynaklar', wellbeing: 'İyi oluş', tip: 'Günün önerisi' },
  weeklySections: { overview: 'Haftaya genel bakış', love: 'Aşk', career: 'Kariyer', money: 'Para ve kaynaklar', wellbeing: 'İyi oluş', tip: 'Haftanın önerisi' },
  skyTitle: 'Bugünün gökyüzü',
  skyTitleWeek: 'Haftanın gökyüzü',
  skyNote: 'Orta Avrupa saatine göre hesaplandı; evler güneş burcundan itibaren sayılır.',
  method: 'Gökyüzü verileri astronomik olarak hesaplanır; metin bu verilerden her burç için yapay zekâ desteğiyle yeniden yazılır. Güneş burcu yorumu bir tahmin değil, düşünmeye bir davettir.',
  readMore: 'Devamını oku',
}

const COPY: Record<Locale, FreshCopy> = { de: DE, en: EN, fr: FR, it: IT, es: ES, tr: TR }

export const freshCopy = (locale: Locale): FreshCopy => COPY[locale]

/** Sky-box title for a tomorrow page: the day after today is not "today's sky". */
export function skyTitleFor(locale: Locale, kind: 'daily' | 'weekly' | 'tomorrow', date: string): string {
  const c = COPY[locale]
  if (kind === 'weekly') return c.skyTitleWeek
  if (kind === 'daily') return c.skyTitle
  const word = { de: 'Der Himmel am', en: 'The sky on', fr: 'Le ciel du', it: 'Il cielo del', es: 'El cielo del', tr: 'Gökyüzü:' }[locale]
  return `${word} ${date}`
}

/** First sentence(s) of a text, cut to `max` characters at a word (for teasers and meta descriptions). */
export function teaser(text: string, max = 155): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  // Not after a number: "im 12. Bereich" is no sentence end.
  const sentence = clean.slice(0, max).match(/^.*[^\d\s][.!?](?=\s)/)?.[0]
  if (sentence && sentence.length >= max * 0.5) return sentence
  const cut = clean.slice(0, max - 1)
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:–-]+$/, '')}…`
}
