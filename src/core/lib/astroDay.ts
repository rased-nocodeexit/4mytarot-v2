/**
 * What is actually different about a given day or week, astrologically — so the daily,
 * weekly and life-area horoscope pages stop showing one fixed text forever (432 pages that
 * Google filed as "Crawled – currently not indexed").
 *
 *  - the Moon's zodiac sign and phase, from a low-precision lunar ephemeris (±0.5°, the
 *    usual Meeus truncation — plenty to tell which of twelve 30° signs the Moon is in)
 *  - the aspect between the Moon's sign and the reader's sun sign
 *  - a deterministic "tarot card of the day/week" per sign, from the date as seed
 *
 * Pure module: no React, no network. Same input → same output, so a page and its
 * pre-rendered snapshot agree for the same date.
 */
import type { Language } from '../i18n/types'

export const ZODIAC_ORDER = [
  'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo',
  'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces',
] as const
export type ZodiacKey = (typeof ZODIAC_ORDER)[number]

const rad = (d: number) => (d * Math.PI) / 180
const norm = (d: number) => ((d % 360) + 360) % 360

/** Days since J2000.0 (2000-01-01 12:00 UTC). */
function daysSinceJ2000(date: Date): number {
  return (date.getTime() - Date.UTC(2000, 0, 1, 12)) / 86400000
}

/** Apparent ecliptic longitudes of Sun and Moon in degrees. */
export function sunMoonLongitude(date: Date): { sun: number; moon: number } {
  const d = daysSinceJ2000(date)
  const Ms = rad(norm(357.529 + 0.98560028 * d)) // Sun mean anomaly
  const sun = norm(280.46 + 0.9856474 * d + 1.915 * Math.sin(Ms) + 0.02 * Math.sin(2 * Ms))
  const L = norm(218.316 + 13.176396 * d) // Moon mean longitude
  const M = rad(norm(134.963 + 13.064993 * d)) // Moon mean anomaly
  const D = rad(norm(297.85 + 12.190749 * d)) // mean elongation
  const F = rad(norm(93.272 + 13.22935 * d)) // argument of latitude
  const moon = norm(
    L +
      6.289 * Math.sin(M) +
      1.274 * Math.sin(2 * D - M) +
      0.658 * Math.sin(2 * D) +
      0.214 * Math.sin(2 * M) -
      0.186 * Math.sin(Ms) -
      0.114 * Math.sin(2 * F)
  )
  return { sun, moon }
}

/** Noon UTC of a calendar day — the moment a "daily" reading refers to. */
export function noonUtc(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 12))
}

export function moonSign(date: Date): ZodiacKey {
  return ZODIAC_ORDER[Math.floor(sunMoonLongitude(date).moon / 30)]
}

export type MoonPhase =
  | 'new' | 'waxingCrescent' | 'firstQuarter' | 'waxingGibbous'
  | 'full' | 'waningGibbous' | 'lastQuarter' | 'waningCrescent'
const PHASES: MoonPhase[] = [
  'new', 'waxingCrescent', 'firstQuarter', 'waxingGibbous',
  'full', 'waningGibbous', 'lastQuarter', 'waningCrescent',
]

export function moonPhase(date: Date): MoonPhase {
  const { sun, moon } = sunMoonLongitude(date)
  return PHASES[Math.floor(norm(moon - sun + 22.5) / 45) % 8]
}

export type MoonAspect = 'conjunction' | 'trine' | 'sextile' | 'square' | 'opposition' | 'minor'

/** Whole-sign aspect between the Moon's sign and a sun sign. */
export function moonAspect(sign: ZodiacKey, date: Date): MoonAspect {
  const dist = (ZODIAC_ORDER.indexOf(moonSign(date)) - ZODIAC_ORDER.indexOf(sign) + 12) % 12
  return (
    ({ 0: 'conjunction', 4: 'trine', 8: 'trine', 2: 'sextile', 10: 'sextile', 3: 'square', 9: 'square', 6: 'opposition' } as Record<number, MoonAspect>)[dist] ?? 'minor'
  )
}

/** The Moon's sign for each day of the week starting at `monday`, merged into runs. */
export function moonSignsOfWeek(monday: Date): { sign: ZodiacKey; from: Date; to: Date }[] {
  const runs: { sign: ZodiacKey; from: Date; to: Date }[] = []
  for (let i = 0; i < 7; i++) {
    const day = new Date(noonUtc(monday).getTime() + i * 86400000)
    const sign = moonSign(day)
    const last = runs[runs.length - 1]
    if (last && last.sign === sign) last.to = day
    else runs.push({ sign, from: day, to: day })
  }
  return runs
}

export function mondayOf(date: Date): Date {
  const d = noonUtc(date)
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7))
  return d
}

// ── Deterministic picks ─────────────────────────────────────────────────────

/** FNV-1a — small, stable string hash. */
export function hashString(s: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

export const dayKey = (date: Date) => noonUtc(date).toISOString().slice(0, 10)

/** Tarot card (0-77) for a sign on a day/week; `salt` separates e.g. life areas. */
export function cardFor(sign: string, periodKey: string, salt = ''): number {
  return hashString(`${periodKey}:${sign}:${salt}`) % 78
}

/** Variant index into a list of phrasings, stable for the period. */
export function variantFor(length: number, sign: string, periodKey: string, salt = ''): number {
  return length > 0 ? hashString(`v:${periodKey}:${sign}:${salt}`) % length : 0
}

// ── Texts ────────────────────────────────────────────────────────────────────


export const MOON_IN: Record<Language, (sign: string) => string> = {
  de: (s) => `Der Mond steht heute im Zeichen ${s}.`,
  en: (s) => `Today the Moon is in ${s}.`,
  es: (s) => `Hoy la Luna está en ${s}.`,
  it: (s) => `Oggi la Luna è in ${s}.`,
  fr: (s) => `Aujourd'hui, la Lune est en ${s}.`,
  tr: (s) => `Bugün Ay ${s} burcunda.`,
}

export const MOON_PHASE_PREFIX: Record<Language, string> = {
  de: 'Mondphase:', en: 'Moon phase:', es: 'Fase lunar:', it: 'Fase lunare:', fr: 'Phase de la Lune :', tr: 'Ay evresi:',
}

export const MOON_PHASE_LABELS: Record<Language, Record<MoonPhase, string>> = {
  de: { new: 'Neumond', waxingCrescent: 'zunehmende Sichel', firstQuarter: 'erstes Viertel', waxingGibbous: 'zunehmender Mond', full: 'Vollmond', waningGibbous: 'abnehmender Mond', lastQuarter: 'letztes Viertel', waningCrescent: 'abnehmende Sichel' },
  en: { new: 'New Moon', waxingCrescent: 'waxing crescent', firstQuarter: 'first quarter', waxingGibbous: 'waxing gibbous', full: 'Full Moon', waningGibbous: 'waning gibbous', lastQuarter: 'last quarter', waningCrescent: 'waning crescent' },
  es: { new: 'Luna nueva', waxingCrescent: 'luna creciente', firstQuarter: 'cuarto creciente', waxingGibbous: 'luna gibosa creciente', full: 'Luna llena', waningGibbous: 'luna gibosa menguante', lastQuarter: 'cuarto menguante', waningCrescent: 'luna menguante' },
  it: { new: 'Luna nuova', waxingCrescent: 'Luna crescente', firstQuarter: 'primo quarto', waxingGibbous: 'Luna gibbosa crescente', full: 'Luna piena', waningGibbous: 'Luna gibbosa calante', lastQuarter: 'ultimo quarto', waningCrescent: 'Luna calante' },
  fr: { new: 'Nouvelle Lune', waxingCrescent: 'premier croissant', firstQuarter: 'premier quartier', waxingGibbous: 'lune gibbeuse croissante', full: 'Pleine Lune', waningGibbous: 'lune gibbeuse décroissante', lastQuarter: 'dernier quartier', waningCrescent: 'dernier croissant' },
  tr: { new: 'Yeni Ay', waxingCrescent: 'büyüyen hilal', firstQuarter: 'ilk dördün', waxingGibbous: 'büyüyen şişkin ay', full: 'Dolunay', waningGibbous: 'küçülen şişkin ay', lastQuarter: 'son dördün', waningCrescent: 'küçülen hilal' },
}

/** What the phase invites — reflection, not prediction. */
export const MOON_PHASE_MEANING: Record<Language, Record<MoonPhase, string>> = {
  de: {
    new: 'Neumond ist Zeit für Absichten: Notiere, was du in den nächsten Wochen beginnen möchtest.',
    waxingCrescent: 'Die zunehmende Sichel unterstützt erste Schritte – klein anfangen ist heute genug.',
    firstQuarter: 'Im ersten Viertel zeigen sich Hindernisse. Sie sind ein Hinweis, wo du nachjustieren kannst.',
    waxingGibbous: 'Der zunehmende Mond lädt zum Verfeinern ein: Was fehlt noch, damit dein Vorhaben rund wird?',
    full: 'Vollmond bringt Klarheit und Gefühle an die Oberfläche. Beobachte, was dich heute besonders bewegt.',
    waningGibbous: 'Der abnehmende Mond ist eine Zeit für Dankbarkeit und Austausch: Teile, was du gelernt hast.',
    lastQuarter: 'Im letzten Viertel fällt Loslassen leichter. Was darfst du hinter dir lassen?',
    waningCrescent: 'Die abnehmende Sichel lädt zu Ruhe und Rückzug ein, bevor ein neuer Zyklus beginnt.',
  },
  en: {
    new: 'The New Moon is a time for intentions: write down what you want to begin in the coming weeks.',
    waxingCrescent: 'The waxing crescent supports first steps – starting small is enough today.',
    firstQuarter: 'At the first quarter, obstacles show up. They point to where you can adjust.',
    waxingGibbous: 'The waxing gibbous Moon invites fine-tuning: what is still missing to round off your plan?',
    full: 'The Full Moon brings clarity and feelings to the surface. Notice what moves you most today.',
    waningGibbous: 'The waning gibbous Moon is a time for gratitude and sharing: pass on what you have learned.',
    lastQuarter: 'At the last quarter, letting go comes more easily. What can you leave behind?',
    waningCrescent: 'The waning crescent invites rest and retreat before a new cycle begins.',
  },
  es: {
    new: 'La Luna nueva es momento de intenciones: anota lo que quieres empezar en las próximas semanas.',
    waxingCrescent: 'La luna creciente apoya los primeros pasos: hoy basta con empezar en pequeño.',
    firstQuarter: 'En el cuarto creciente aparecen obstáculos. Te muestran qué puedes ajustar.',
    waxingGibbous: 'La Luna gibosa creciente invita a pulir: ¿qué le falta a tu proyecto para estar completo?',
    full: 'La Luna llena trae claridad y saca a la luz las emociones. Observa qué es lo que más te conmueve hoy.',
    waningGibbous: 'La Luna gibosa menguante es un momento de gratitud e intercambio: comparte lo que has aprendido.',
    lastQuarter: 'En el cuarto menguante es más fácil soltar. ¿Qué puedes dejar atrás?',
    waningCrescent: 'La luna menguante invita al descanso y al recogimiento antes de un nuevo ciclo.',
  },
  it: {
    new: 'La Luna nuova è il momento delle intenzioni: annota ciò che vuoi iniziare nelle prossime settimane.',
    waxingCrescent: 'La Luna crescente sostiene i primi passi: oggi basta iniziare in piccolo.',
    firstQuarter: 'Al primo quarto emergono ostacoli. Ti indicano dove puoi correggere la rotta.',
    waxingGibbous: 'La Luna gibbosa crescente invita a rifinire: cosa manca ancora al tuo progetto?',
    full: 'La Luna piena porta in superficie chiarezza ed emozioni. Osserva cosa ti tocca di più oggi.',
    waningGibbous: 'La Luna gibbosa calante è il momento della gratitudine e della condivisione: trasmetti ciò che hai imparato.',
    lastQuarter: "All'ultimo quarto lasciar andare è più facile. Cosa puoi lasciarti alle spalle?",
    waningCrescent: "L'ultima falce di Luna invita al riposo e al raccoglimento prima di un nuovo ciclo.",
  },
  fr: {
    new: 'La Nouvelle Lune est le moment des intentions : note ce que tu veux commencer dans les semaines à venir.',
    waxingCrescent: 'Le premier croissant soutient les premiers pas – commencer petit suffit aujourd’hui.',
    firstQuarter: 'Au premier quartier, les obstacles apparaissent. Ils te montrent ce que tu peux ajuster.',
    waxingGibbous: 'La lune gibbeuse croissante invite à peaufiner : que manque-t-il encore à ton projet ?',
    full: 'La Pleine Lune apporte de la clarté et fait remonter les émotions. Observe ce qui te touche le plus aujourd’hui.',
    waningGibbous: 'La lune gibbeuse décroissante est un temps de gratitude et de partage : transmets ce que tu as appris.',
    lastQuarter: 'Au dernier quartier, lâcher prise devient plus facile. Que peux-tu laisser derrière toi ?',
    waningCrescent: 'Le dernier croissant invite au repos et au recueillement avant un nouveau cycle.',
  },
  tr: {
    new: 'Yeni Ay niyet zamanıdır: Önümüzdeki haftalarda neye başlamak istediğini yaz.',
    waxingCrescent: 'Büyüyen hilal ilk adımları destekler – bugün küçük başlamak yeterli.',
    firstQuarter: 'İlk dördün evresinde engeller ortaya çıkar. Bunlar sana nerede ayar yapabileceğini gösterir.',
    waxingGibbous: 'Büyüyen Ay seni ince ayara davet eder: Planının tamamlanması için ne eksik?',
    full: 'Dolunay netliği ve duyguları yüzeye çıkarır. Bugün seni en çok neyin etkilediğini gözlemle.',
    waningGibbous: 'Küçülen Ay şükran ve paylaşım zamanıdır: Öğrendiklerini aktar.',
    lastQuarter: 'Son dördün evresinde bırakmak daha kolaydır. Neyi geride bırakabilirsin?',
    waningCrescent: 'Küçülen hilal, yeni bir döngü başlamadan önce seni dinlenmeye ve içe dönmeye davet eder.',
  },
}

export const MOON_ASPECT_TEXT: Record<Language, Record<MoonAspect, (sign: string) => string>> = {
  de: {
    conjunction: (s) => `Der Mond in deinem eigenen Zeichen ${s} verstärkt deine Gefühle: ein guter Tag, um auf dein Bauchgefühl zu hören und dir selbst etwas Gutes zu tun.`,
    trine: (s) => `Der Mond steht im harmonischen Trigon zu ${s}. Gefühl und Handeln fließen leichter zusammen – nutze den Rückenwind für das, was dir wichtig ist.`,
    sextile: (s) => `Ein Sextil zwischen Mond und ${s} öffnet kleine Türen: Gespräche und Begegnungen laufen angenehm, wenn du den ersten Schritt machst.`,
    square: (s) => `Der Mond bildet ein Quadrat zu ${s}. Reibung zeigt dir, wo du feststeckst – reagiere nicht vorschnell, sondern frage dich, was dich wirklich stört.`,
    opposition: (s) => `Der Mond steht ${s} gegenüber. Andere spiegeln dir heute deine Bedürfnisse; Beziehungen brauchen Ausgleich statt Rückzug.`,
    minor: (s) => `Der Mond steht in einem leisen Winkel zu ${s}. Der Tag hat wenig Druck – ideal, um Routinen zu pflegen und Kleines abzuschließen.`,
  },
  en: {
    conjunction: (s) => `With the Moon in your own sign, ${s}, your feelings are amplified: a good day to trust your gut and look after yourself.`,
    trine: (s) => `The Moon forms a harmonious trine to ${s}. Feelings and actions line up more easily – use this momentum for what matters to you.`,
    sextile: (s) => `A sextile between the Moon and ${s} opens small doors: conversations and encounters go smoothly if you take the first step.`,
    square: (s) => `The Moon squares ${s}. Friction shows you where you feel stuck – don't react too fast; ask what is really bothering you.`,
    opposition: (s) => `The Moon opposes ${s}. Other people mirror your needs today; relationships need balance rather than withdrawal.`,
    minor: (s) => `The Moon forms only a minor aspect to ${s}. There is little pressure today – ideal for routines and wrapping up small tasks.`,
  },
  es: {
    conjunction: (s) => `Con la Luna en tu propio signo, ${s}, tus emociones se intensifican: un buen día para escuchar tu intuición y cuidarte.`,
    trine: (s) => `La Luna forma un trígono armónico con ${s}. Sentir y actuar fluyen mejor: aprovecha el impulso para lo que te importa.`,
    sextile: (s) => `Un sextil entre la Luna y ${s} abre pequeñas puertas: las conversaciones y los encuentros fluyen si das el primer paso.`,
    square: (s) => `La Luna forma una cuadratura con ${s}. La fricción te muestra dónde te atascas: no reacciones deprisa; pregúntate qué te molesta de verdad.`,
    opposition: (s) => `La Luna está en oposición a ${s}. Hoy los demás reflejan tus necesidades; las relaciones piden equilibrio, no retirada.`,
    minor: (s) => `La Luna forma solo un ángulo suave con ${s}. Poca presión hoy: ideal para rutinas y para cerrar asuntos pequeños.`,
  },
  it: {
    conjunction: (s) => `Con la Luna nel tuo segno, ${s}, le emozioni si amplificano: giornata ideale per ascoltare l'istinto e prenderti cura di te.`,
    trine: (s) => `La Luna forma un trigono armonico con ${s}. Emozioni e azioni vanno più facilmente d'accordo: sfrutta la spinta per ciò che conta per te.`,
    sextile: (s) => `Un sestile tra la Luna e ${s} apre piccole porte: conversazioni e incontri scorrono bene se fai tu il primo passo.`,
    square: (s) => `La Luna è in quadratura con ${s}. L'attrito ti mostra dove sei bloccato: non reagire d'impulso, chiediti cosa ti disturba davvero.`,
    opposition: (s) => `La Luna è in opposizione a ${s}. Oggi gli altri rispecchiano i tuoi bisogni; le relazioni chiedono equilibrio, non chiusura.`,
    minor: (s) => `La Luna forma solo un aspetto minore con ${s}. Oggi la pressione è poca: ideale per la routine e per sbrigare le piccole faccende.`,
  },
  fr: {
    conjunction: (s) => `Avec la Lune dans ton propre signe, ${s}, tes émotions sont amplifiées : une bonne journée pour écouter ton intuition et prendre soin de toi.`,
    trine: (s) => `La Lune forme un trigone harmonieux avec ton signe, ${s}. Émotions et actions s'accordent plus facilement – profite de cet élan pour ce qui compte à tes yeux.`,
    sextile: (s) => `Un sextile entre la Lune et ton signe, ${s}, entrouvre des portes : échanges et rencontres se passent bien si tu fais le premier pas.`,
    square: (s) => `La Lune est en carré avec ton signe, ${s}. Les frictions te montrent où tu bloques – ne réagis pas trop vite, demande-toi ce qui te dérange vraiment.`,
    opposition: (s) => `La Lune est en opposition avec ton signe, ${s}. Aujourd'hui, les autres te renvoient l'image de tes besoins ; tes relations demandent de l'équilibre plutôt que du repli.`,
    minor: (s) => `La Lune ne forme qu'un aspect discret avec ton signe, ${s}. Peu de pression aujourd'hui – idéal pour tes routines et pour boucler les petites tâches.`,
  },
  tr: {
    conjunction: (s) => `Ay bugün kendi burcunda, ${s} burcunda ve duygularını güçlendiriyor: İç sesine kulak vermek ve kendine iyi bakmak için güzel bir gün.`,
    trine: (s) => `Ay, ${s} ile uyumlu bir üçgen açı yapıyor. Duygularınla eylemlerin daha kolay uyum sağlıyor – bu desteği senin için önemli olana yönelt.`,
    sextile: (s) => `Ay ile ${s} arasındaki sekstil açı küçük kapılar aralıyor: İlk adımı sen atarsan sohbetler ve karşılaşmalar keyifli geçer.`,
    square: (s) => `Ay, ${s} ile kare açı yapıyor. Sürtünme nerede takıldığını gösteriyor – aceleyle tepki verme, kendine seni asıl neyin rahatsız ettiğini sor.`,
    opposition: (s) => `Ay, ${s} burcunun karşısında. Bugün başkaları sana kendi ihtiyaçlarını yansıtıyor; ilişkiler geri çekilmeyi değil, dengeyi istiyor.`,
    minor: (s) => `Ay, ${s} ile yalnızca hafif bir açı yapıyor. Bugün baskı az – rutinlerine bakmak ve küçük işleri bitirmek için ideal.`,
  },
}

export const ASTRO_DAY_LABELS: Record<
  Language,
  { moonToday: string; cardOfDay: (sign: string) => string; cardOfWeek: (sign: string) => string; moonThisWeek: string; moreAboutCard: string }
> = {
  de: { moonToday: 'Der Mond heute', cardOfDay: (s) => `Tarotkarte des Tages für ${s}`, cardOfWeek: (s) => `Tarotkarte der Woche für ${s}`, moonThisWeek: 'Der Mond in dieser Woche', moreAboutCard: 'Mehr zur Bedeutung dieser Karte' },
  en: { moonToday: 'The Moon today', cardOfDay: (s) => `Tarot card of the day for ${s}`, cardOfWeek: (s) => `Tarot card of the week for ${s}`, moonThisWeek: 'The Moon this week', moreAboutCard: 'More about this card' },
  es: { moonToday: 'La Luna hoy', cardOfDay: (s) => `Carta del tarot del día para ${s}`, cardOfWeek: (s) => `Carta del tarot de la semana para ${s}`, moonThisWeek: 'La Luna esta semana', moreAboutCard: 'Más sobre esta carta' },
  it: { moonToday: 'La Luna oggi', cardOfDay: (s) => `Carta dei tarocchi del giorno per ${s}`, cardOfWeek: (s) => `Carta dei tarocchi della settimana per ${s}`, moonThisWeek: 'La Luna questa settimana', moreAboutCard: 'Scopri di più su questa carta' },
  fr: { moonToday: 'La Lune aujourd’hui', cardOfDay: (s) => `Carte de tarot du jour – ${s}`, cardOfWeek: (s) => `Carte de tarot de la semaine – ${s}`, moonThisWeek: 'La Lune cette semaine', moreAboutCard: 'En savoir plus sur cette carte' },
  tr: { moonToday: 'Bugün Ay', cardOfDay: (s) => `${s} için günün tarot kartı`, cardOfWeek: (s) => `${s} için haftanın tarot kartı`, moonThisWeek: 'Bu hafta Ay', moreAboutCard: 'Bu kart hakkında daha fazlası' },
}

