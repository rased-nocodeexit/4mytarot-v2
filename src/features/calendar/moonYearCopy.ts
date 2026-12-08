/**
 * Visible text of the moon-calendar year page (/de/mondkalender/2027/) and the "next full moon"
 * page (/de/vollmond/), in the six site languages. Same editorial line as ./copy.ts: astronomy
 * stated as fact, symbolism offered as reflection, no predictions. Every number on these pages
 * is computed (./moonYear.ts); the texts only frame it.
 */
import type { Locale } from '@/routes/locales'
import type { LunarEclipseKind, SolarEclipseKind, Visibility } from './moonYear'

type YearText = (year: number) => string
type Faq = { question: string; answer: string }[]

export interface YearFacts {
  year: number
  fullMoons: number
  newMoons: number
  /** Month names with two full moons. */
  blueMoonMonths: string[]
  /** "20./21. Februar: Halbschatten-Mondfinsternis" style lines for eclipses visible from Switzerland. */
  visibleEclipses: string[]
  supermoonDates: string[]
}

export interface MoonYearCopy {
  /** Link and site-map label of the next-full-moon page. */
  navFullMoon: string
  /** "Mondkalender 2027": breadcrumb, links, site map. */
  yearLabel: YearText
  /** Time-zone abbreviation for UTC+1 / UTC+2. */
  zone: { winter: string; summer: string }
  /** Appended to a time ("13:17 Uhr"); empty where the language writes none. */
  oClock: string
  km: string
  th: { date: string; time: string; sign: string; distance: string; notes: string }
  supermoon: string
  blueMoon: string
  lunarEclipse: Record<LunarEclipseKind, string>
  solarEclipse: Record<SolarEclipseKind, string>
  year: {
    metaTitle: YearText
    metaDescription: YearText
    title: YearText
    intro: YearText
    facts: { fullMoons: string; newMoons: string; eclipses: string; supermoons: string }
    print: string
    fullTitle: YearText
    fullIntro: string
    fullCaption: YearText
    newTitle: YearText
    newIntro: string
    newCaption: YearText
    eclipsesTitle: YearText
    eclipsesIntro: string
    lunarTitle: string
    solarTitle: string
    peak: string
    duration: string
    worldwidePeak: string
    lunarVisibility: Record<Visibility, string>
    penumbralNote: string
    solarSeen: (percent: number, time: string) => string
    solarPartly: (percent: number, time: string) => string
    solarNone: string
    /** "in der Schweiz bis 55 % bedeckt": for a solar eclipse in the FAQ. */
    localCoverage: (percent: number) => string
    solarSafety: string
    supermoonTitle: YearText
    supermoonDefinition: string
    supermoonList: (year: number, dates: string) => string
    supermoonNone: YearText
    nearFar: (near: string, far: string) => string
    monthsTitle: YearText
    monthsIntro: string
    otherYears: string
    methodTitle: string
    methodText: string
    faqTitle: YearText
    faq: (facts: YearFacts) => Faq
  }
  next: {
    metaTitle: string
    metaDescription: string
    title: string
    answer: (date: string, time: string, zone: string, sign: string) => string
    today: (time: string, zone: string, sign: string) => string
    countdown: (days: number) => string
    after: string
    openMonth: (month: string, year: number) => string
    listTitle: string
    listCaption: string
    whatTitle: string
    whatText: string[]
    zoneTitle: string
    zoneText: string
    yearsTitle: string
    yearsIntro: string
  }
}

const list = (items: string[], and: string) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} ${and} ${items[items.length - 1]}`)

const de: MoonYearCopy = {
  navFullMoon: 'Nächster Vollmond',
  yearLabel: (y) => `Mondkalender ${y}`,
  zone: { winter: 'MEZ', summer: 'MESZ' },
  oClock: ' Uhr',
  km: 'km',
  th: { date: 'Datum', time: 'Uhrzeit', sign: 'Mondzeichen', distance: 'Abstand zur Erde', notes: 'Besonderheit' },
  supermoon: 'Supermond',
  blueMoon: 'Zweiter Vollmond im Monat (Blue Moon)',
  lunarEclipse: { penumbral: 'Halbschatten-Mondfinsternis', partial: 'Partielle Mondfinsternis', total: 'Totale Mondfinsternis' },
  solarEclipse: { partial: 'Partielle Sonnenfinsternis', annular: 'Ringförmige Sonnenfinsternis', total: 'Totale Sonnenfinsternis' },
  year: {
    metaTitle: (y) => `Mondkalender ${y} Schweiz: Vollmond, Neumond & Mondphasen`,
    metaDescription: (y) =>
      `Mondkalender ${y} für die Schweiz: alle Vollmonde und Neumonde mit Datum und Uhrzeit (MEZ/MESZ), Finsternisse und Mondzeichen. Zum Ausdrucken.`,
    title: (y) => `Mondkalender ${y} für die Schweiz`,
    intro: (y) =>
      `Alle Vollmonde und Neumonde ${y} mit Datum, Uhrzeit in Schweizer Zeit und dem Zeichen, in dem der Mond steht. Dazu die Finsternisse des Jahres und was davon in der Schweiz zu sehen ist. Astronomisch berechnet und zum Ausdrucken gedacht.`,
    facts: { fullMoons: 'Vollmonde', newMoons: 'Neumonde', eclipses: 'Finsternisse', supermoons: 'Supermonde' },
    print: 'Seite drucken',
    fullTitle: (y) => `Vollmond ${y}: alle Termine`,
    fullIntro:
      'Vollmond ist ein Moment, kein ganzer Tag: Sonne und Mond stehen sich genau gegenüber. Die Uhrzeit zeigt diesen Moment in Schweizer Zeit. In der Nacht davor und danach wirkt der Mond fast gleich voll.',
    fullCaption: (y) => `Alle Vollmonde ${y} mit Datum, Uhrzeit (MEZ/MESZ), Mondzeichen und Abstand zur Erde`,
    newTitle: (y) => `Neumond ${y}: alle Termine`,
    newIntro:
      'Beim Neumond steht der Mond zwischen Erde und Sonne und bleibt unsichtbar. Viele nutzen diesen Moment, um eine Absicht für den kommenden Mondzyklus zu formulieren.',
    newCaption: (y) => `Alle Neumonde ${y} mit Datum, Uhrzeit (MEZ/MESZ) und Mondzeichen`,
    eclipsesTitle: (y) => `Finsternisse ${y}`,
    eclipsesIntro:
      'Eine Mondfinsternis gibt es nur bei Vollmond, eine Sonnenfinsternis nur bei Neumond. Ob sie in der Schweiz zu sehen ist, hängt davon ab, ob Mond oder Sonne gerade über dem Horizont stehen. Das rechnen wir für Zürich.',
    lunarTitle: 'Mondfinsternisse',
    solarTitle: 'Sonnenfinsternisse',
    peak: 'Maximum',
    duration: 'Dauer',
    worldwidePeak: 'Maximum weltweit',
    lunarVisibility: {
      visible: 'In der Schweiz sichtbar: Der Mond steht während der ganzen Finsternis über dem Horizont.',
      partly: 'In der Schweiz teilweise sichtbar: Der Mond geht während der Finsternis auf oder unter.',
      none: 'In der Schweiz nicht sichtbar: Der Mond steht dann unter dem Horizont.',
    },
    penumbralNote: 'Eine Halbschatten-Finsternis ist von bloßem Auge kaum zu erkennen: Der Mond wirkt nur etwas matter.',
    solarSeen: (p, t) => `In der Schweiz sichtbar: Bis zu ${p} % der Sonnenfläche sind bedeckt, am meisten um ${t} Uhr.`,
    solarPartly: (p, t) =>
      `In der Schweiz teilweise sichtbar, weil die Sonne während der Finsternis auf- oder untergeht. Größte Bedeckung um ${t} Uhr: ${p} % der Sonnenfläche.`,
    solarNone: 'In der Schweiz nicht sichtbar.',
    localCoverage: (p) => `in der Schweiz bis ${p} % bedeckt`,
    solarSafety: 'Schau nie ohne geprüfte Sonnenfinsternis-Brille in die Sonne, auch nicht bei einer teilweisen Finsternis.',
    supermoonTitle: (y) => `Supermond ${y}`,
    supermoonDefinition:
      'Einen offiziellen Begriff gibt es nicht. Wir nennen einen Vollmond Supermond, wenn der Mond im Moment des Vollmonds weniger als 360 000 km von der Erde entfernt ist (Mittelpunkt zu Mittelpunkt). Ohne Vergleichsbild ist der Unterschied zu einem gewöhnlichen Vollmond am Himmel kaum zu sehen.',
    supermoonList: (y, d) => `Supermond ${y}: ${d}.`,
    supermoonNone: (y) => `${y} kommt nach dieser Definition kein Vollmond der Erde so nahe.`,
    nearFar: (n, f) => `Am nächsten ist der Vollmond am ${n}, am weitesten entfernt am ${f}.`,
    monthsTitle: (y) => `Mondkalender ${y} nach Monaten`,
    monthsIntro: 'Jeder Monat Tag für Tag: Mondphase, Beleuchtung, Mondzeichen, Zeichenwechsel und Mondpausen.',
    otherYears: 'Andere Jahre',
    methodTitle: 'So ist der Kalender berechnet',
    methodText:
      'Alle Zeiten stammen aus einem astronomischen Ephemeriden-Modell und stimmen mit veröffentlichten Tabellen auf etwa eine Minute überein. Das Mondzeichen ist die Position des Mondes im tropischen Tierkreis im Moment der Phase. Alle Zeiten gelten für die Zeitzone Europa/Zürich, mit Winterzeit (MEZ) und Sommerzeit (MESZ).',
    faqTitle: (y) => `Fragen zum Mondkalender ${y}`,
    faq: (f) => [
      {
        question: `Wie viele Vollmonde gibt es ${f.year}?`,
        answer: `${f.year} gibt es ${f.fullMoons} Vollmonde und ${f.newMoons} Neumonde. ${
          f.blueMoonMonths.length
            ? `Im ${list(f.blueMoonMonths, 'und')} fallen zwei Vollmonde in denselben Monat; den zweiten nennt man Blue Moon.`
            : 'Kein Monat hat zwei Vollmonde, es gibt also keinen Blue Moon.'
        }`,
      },
      {
        question: `Welche Finsternisse sind ${f.year} in der Schweiz zu sehen?`,
        answer: f.visibleEclipses.length
          ? `Von der Schweiz aus zu sehen: ${f.visibleEclipses.join('; ')}. Die übrigen Finsternisse des Jahres finden statt, während Sonne oder Mond hier unter dem Horizont stehen.`
          : `${f.year} ist von der Schweiz aus keine Finsternis zu sehen: Sonne oder Mond stehen dann jeweils unter dem Horizont.`,
      },
      {
        question: `Gibt es ${f.year} einen Supermond?`,
        answer: f.supermoonDates.length
          ? `Ja: ${list(f.supermoonDates, 'und')}. Als Supermond zählen wir einen Vollmond, der weniger als 360 000 km von der Erde entfernt ist.`
          : `Nein, nach unserer Definition (Vollmond näher als 360 000 km) nicht.`,
      },
    ],
  },
  next: {
    metaTitle: 'Nächster Vollmond: Datum & Uhrzeit für die Schweiz',
    metaDescription:
      'Wann ist der nächste Vollmond? Datum, Uhrzeit in Schweizer Zeit (MEZ/MESZ) und Mondzeichen, dazu die nächsten 12 Vollmonde mit Supermonden und Finsternissen.',
    title: 'Wann ist der nächste Vollmond?',
    answer: (d, t, z, s) => `Der nächste Vollmond ist am ${d} um ${t} Uhr (${z}), im Zeichen ${s}.`,
    today: (t, z, s) => `Heute ist Vollmond: genau um ${t} Uhr (${z}), im Zeichen ${s}.`,
    countdown: (n) => (n === 0 ? 'Heute' : n === 1 ? 'Morgen' : `In ${n} Tagen`),
    after: 'Der Vollmond danach',
    openMonth: (m, y) => `Mondkalender ${m} ${y}`,
    listTitle: 'Die nächsten 12 Vollmonde',
    listCaption: 'Die nächsten 12 Vollmonde mit Datum, Uhrzeit (MEZ/MESZ), Mondzeichen und Besonderheiten',
    whatTitle: 'Was genau ist Vollmond?',
    whatText: [
      'Vollmond ist der Moment, in dem Sonne und Mond von der Erde aus gesehen genau gegenüberstehen. Dieser Moment ist überall auf der Welt derselbe; nur die Uhrzeit hängt von der Zeitzone ab.',
      'Rund um diesen Moment ist der Mond zwei bis drei Nächte lang fast ganz beleuchtet. Bei Vollmond geht er etwa dann auf, wenn die Sonne untergeht, und steht um Mitternacht am höchsten.',
      'Von Vollmond zu Vollmond vergehen im Mittel 29,5 Tage. Darum gibt es meist zwölf, manchmal dreizehn Vollmonde im Jahr.',
    ],
    zoneTitle: 'Uhrzeit für die Schweiz',
    zoneText:
      'Alle Zeiten gelten für die Zeitzone Europa/Zürich: im Winter MEZ (UTC+1), im Sommer MESZ (UTC+2). Deutschland, Österreich und Liechtenstein haben dieselbe Zeit.',
    yearsTitle: 'Vollmond und Neumond im ganzen Jahr',
    yearsIntro: 'Alle Vollmonde, Neumonde und Finsternisse eines Jahres auf einer Seite, zum Nachschlagen und Ausdrucken.',
  },
}

const en: MoonYearCopy = {
  navFullMoon: 'Next full moon',
  yearLabel: (y) => `Moon calendar ${y}`,
  zone: { winter: 'CET', summer: 'CEST' },
  oClock: '',
  km: 'km',
  th: { date: 'Date', time: 'Time', sign: 'Moon sign', distance: 'Distance from Earth', notes: 'Note' },
  supermoon: 'Supermoon',
  blueMoon: 'Second full moon in the month (blue moon)',
  lunarEclipse: { penumbral: 'Penumbral lunar eclipse', partial: 'Partial lunar eclipse', total: 'Total lunar eclipse' },
  solarEclipse: { partial: 'Partial solar eclipse', annular: 'Annular solar eclipse', total: 'Total solar eclipse' },
  year: {
    metaTitle: (y) => `Moon calendar ${y}: full moons, new moons & eclipses`,
    metaDescription: (y) =>
      `Moon calendar ${y}: every full moon and new moon with date and time (Central European Time), the eclipses of the year and the moon sign. Printable.`,
    title: (y) => `Moon calendar ${y}`,
    intro: (y) =>
      `Every full moon and new moon of ${y} with date, time in Central European Time and the sign the Moon is in, plus the year's eclipses and which of them can be seen from Switzerland. Calculated astronomically and made to print.`,
    facts: { fullMoons: 'Full moons', newMoons: 'New moons', eclipses: 'Eclipses', supermoons: 'Supermoons' },
    print: 'Print this page',
    fullTitle: (y) => `Full moons ${y}: all dates`,
    fullIntro:
      'A full moon is a moment, not a whole day: the Sun and the Moon stand exactly opposite each other. The time shows that moment in Central European Time. The night before and the night after, the Moon looks almost as full.',
    fullCaption: (y) => `All full moons of ${y} with date, time (CET/CEST), moon sign and distance from Earth`,
    newTitle: (y) => `New moons ${y}: all dates`,
    newIntro:
      'At new moon the Moon stands between the Earth and the Sun and cannot be seen. Many people use this moment to set an intention for the coming lunar cycle.',
    newCaption: (y) => `All new moons of ${y} with date, time (CET/CEST) and moon sign`,
    eclipsesTitle: (y) => `Eclipses ${y}`,
    eclipsesIntro:
      'A lunar eclipse can only happen at full moon, a solar eclipse only at new moon. Whether one can be seen depends on whether the Moon or the Sun is above the horizon at the time. We calculate this for Zurich, Switzerland.',
    lunarTitle: 'Lunar eclipses',
    solarTitle: 'Solar eclipses',
    peak: 'Maximum',
    duration: 'Duration',
    worldwidePeak: 'Maximum worldwide',
    lunarVisibility: {
      visible: 'Visible from Switzerland: the Moon is above the horizon for the whole eclipse.',
      partly: 'Partly visible from Switzerland: the Moon rises or sets during the eclipse.',
      none: 'Not visible from Switzerland: the Moon is below the horizon.',
    },
    penumbralNote: 'A penumbral eclipse is hard to notice with the naked eye: the Moon only looks slightly dimmer.',
    solarSeen: (p, t) => `Visible from Switzerland: up to ${p}% of the Sun's area is covered, most at ${t}.`,
    solarPartly: (p, t) => `Partly visible from Switzerland, as the Sun rises or sets during the eclipse. Greatest coverage at ${t}: ${p}% of the Sun's area.`,
    solarNone: 'Not visible from Switzerland.',
    localCoverage: (p) => `up to ${p}% covered in Switzerland`,
    solarSafety: 'Never look at the Sun without certified eclipse glasses, not even during a partial eclipse.',
    supermoonTitle: (y) => `Supermoons ${y}`,
    supermoonDefinition:
      'There is no official definition. We call a full moon a supermoon when the Moon is less than 360,000 km from the Earth (centre to centre) at the moment of full moon. Without a picture to compare, the difference from an ordinary full moon is hard to see in the sky.',
    supermoonList: (y, d) => `Supermoons ${y}: ${d}.`,
    supermoonNone: (y) => `In ${y}, no full moon comes that close to the Earth by this definition.`,
    nearFar: (n, f) => `The closest full moon is on ${n}, the most distant on ${f}.`,
    monthsTitle: (y) => `Moon calendar ${y} by month`,
    monthsIntro: 'Every month day by day: moon phase, illumination, moon sign, sign changes and void-of-course Moon.',
    otherYears: 'Other years',
    methodTitle: 'How this calendar is calculated',
    methodText:
      'All times come from an astronomical ephemeris model and agree with published tables to about a minute. The moon sign is the Moon’s position in the tropical zodiac at the moment of the phase. All times are for the Europe/Zurich time zone, with winter time (CET) and summer time (CEST).',
    faqTitle: (y) => `Questions about the moon calendar ${y}`,
    faq: (f) => [
      {
        question: `How many full moons are there in ${f.year}?`,
        answer: `${f.year} has ${f.fullMoons} full moons and ${f.newMoons} new moons. ${
          f.blueMoonMonths.length
            ? `In ${list(f.blueMoonMonths, 'and')}, two full moons fall in the same month; the second is called a blue moon.`
            : 'No month has two full moons, so there is no blue moon.'
        }`,
      },
      {
        question: `Which eclipses can be seen from Switzerland in ${f.year}?`,
        answer: f.visibleEclipses.length
          ? `Visible from Switzerland: ${f.visibleEclipses.join('; ')}. The other eclipses of the year happen while the Sun or the Moon is below the horizon there.`
          : `No eclipse of ${f.year} can be seen from Switzerland: the Sun or the Moon is below the horizon each time.`,
      },
      {
        question: `Is there a supermoon in ${f.year}?`,
        answer: f.supermoonDates.length
          ? `Yes: ${list(f.supermoonDates, 'and')}. We count a full moon as a supermoon when it is less than 360,000 km from the Earth.`
          : 'No, not by our definition (a full moon closer than 360,000 km).',
      },
    ],
  },
  next: {
    metaTitle: 'Next full moon: date & time (Central European Time)',
    metaDescription:
      'When is the next full moon? Date, time in Central European Time (CET/CEST) and moon sign, plus the next 12 full moons with supermoons and eclipses.',
    title: 'When is the next full moon?',
    answer: (d, t, z, s) => `The next full moon is on ${d} at ${t} (${z}), in ${s}.`,
    today: (t, z, s) => `Today is full moon: exactly at ${t} (${z}), in ${s}.`,
    countdown: (n) => (n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : `In ${n} days`),
    after: 'The full moon after that',
    openMonth: (m, y) => `Moon calendar ${m} ${y}`,
    listTitle: 'The next 12 full moons',
    listCaption: 'The next 12 full moons with date, time (CET/CEST), moon sign and notes',
    whatTitle: 'What exactly is a full moon?',
    whatText: [
      'Full moon is the moment when the Sun and the Moon, seen from the Earth, stand exactly opposite each other. That moment is the same everywhere in the world; only the clock time depends on the time zone.',
      'Around that moment the Moon looks almost fully lit for two or three nights. At full moon it rises at about sunset and is highest around midnight.',
      'On average 29.5 days pass from one full moon to the next, so a year usually has twelve full moons and sometimes thirteen.',
    ],
    zoneTitle: 'Time zone',
    zoneText:
      'All times are for the Europe/Zurich time zone: CET (UTC+1) in winter, CEST (UTC+2) in summer. Most of continental Western and Central Europe uses the same time.',
    yearsTitle: 'Full and new moons for the whole year',
    yearsIntro: 'Every full moon, new moon and eclipse of a year on one page, to look up and to print.',
  },
}

const es: MoonYearCopy = {
  navFullMoon: 'Próxima luna llena',
  yearLabel: (y) => `Calendario lunar ${y}`,
  zone: { winter: 'CET', summer: 'CEST' },
  oClock: ' h',
  km: 'km',
  th: { date: 'Fecha', time: 'Hora', sign: 'Signo lunar', distance: 'Distancia a la Tierra', notes: 'Nota' },
  supermoon: 'Superluna',
  blueMoon: 'Segunda luna llena del mes (luna azul)',
  lunarEclipse: { penumbral: 'Eclipse lunar penumbral', partial: 'Eclipse lunar parcial', total: 'Eclipse lunar total' },
  solarEclipse: { partial: 'Eclipse solar parcial', annular: 'Eclipse solar anular', total: 'Eclipse solar total' },
  year: {
    metaTitle: (y) => `Calendario lunar ${y}: lunas llenas, lunas nuevas y eclipses`,
    metaDescription: (y) =>
      `Calendario lunar ${y}: todas las lunas llenas y nuevas con fecha y hora (hora de Europa Central), los eclipses del año y el signo lunar. Para imprimir.`,
    title: (y) => `Calendario lunar ${y}`,
    intro: (y) =>
      `Todas las lunas llenas y nuevas de ${y} con fecha, hora de Europa Central y el signo en el que está la Luna, además de los eclipses del año y cuáles se ven desde Suiza. Calculado astronómicamente y pensado para imprimir.`,
    facts: { fullMoons: 'Lunas llenas', newMoons: 'Lunas nuevas', eclipses: 'Eclipses', supermoons: 'Superlunas' },
    print: 'Imprimir la página',
    fullTitle: (y) => `Luna llena ${y}: todas las fechas`,
    fullIntro:
      'La luna llena es un momento, no un día entero: el Sol y la Luna quedan exactamente opuestos. La hora indica ese momento en hora de Europa Central. La noche anterior y la siguiente, la Luna se ve casi igual de llena.',
    fullCaption: (y) => `Todas las lunas llenas de ${y} con fecha, hora (CET/CEST), signo lunar y distancia a la Tierra`,
    newTitle: (y) => `Luna nueva ${y}: todas las fechas`,
    newIntro:
      'En luna nueva, la Luna está entre la Tierra y el Sol y no se ve. Mucha gente aprovecha ese momento para formular una intención para el ciclo lunar que empieza.',
    newCaption: (y) => `Todas las lunas nuevas de ${y} con fecha, hora (CET/CEST) y signo lunar`,
    eclipsesTitle: (y) => `Eclipses ${y}`,
    eclipsesIntro:
      'Un eclipse de Luna solo ocurre en luna llena y uno de Sol solo en luna nueva. Que se vea o no depende de si la Luna o el Sol están sobre el horizonte en ese momento. Lo calculamos para Zúrich (Suiza).',
    lunarTitle: 'Eclipses de Luna',
    solarTitle: 'Eclipses de Sol',
    peak: 'Máximo',
    duration: 'Duración',
    worldwidePeak: 'Máximo mundial',
    lunarVisibility: {
      visible: 'Visible desde Suiza: la Luna está sobre el horizonte durante todo el eclipse.',
      partly: 'Visible en parte desde Suiza: la Luna sale o se pone durante el eclipse.',
      none: 'No visible desde Suiza: la Luna está bajo el horizonte.',
    },
    penumbralNote: 'Un eclipse penumbral apenas se nota a simple vista: la Luna solo se ve algo más apagada.',
    solarSeen: (p, t) => `Visible desde Suiza: se cubre hasta el ${p} % de la superficie del Sol, con el máximo a las ${t} h.`,
    solarPartly: (p, t) => `Visible en parte desde Suiza, porque el Sol sale o se pone durante el eclipse. Máxima cobertura a las ${t} h: ${p} % del Sol.`,
    solarNone: 'No visible desde Suiza.',
    localCoverage: (p) => `hasta el ${p} % cubierto en Suiza`,
    solarSafety: 'No mires nunca al Sol sin gafas homologadas para eclipses, tampoco durante un eclipse parcial.',
    supermoonTitle: (y) => `Superluna ${y}`,
    supermoonDefinition:
      'No existe una definición oficial. Llamamos superluna a una luna llena cuando, en el momento exacto, la Luna está a menos de 360 000 km de la Tierra (de centro a centro). Sin una foto para comparar, la diferencia con una luna llena normal apenas se aprecia en el cielo.',
    supermoonList: (y, d) => `Superlunas ${y}: ${d}.`,
    supermoonNone: (y) => `En ${y}, según esta definición, ninguna luna llena se acerca tanto a la Tierra.`,
    nearFar: (n, f) => `La luna llena más cercana es la del ${n}; la más lejana, la del ${f}.`,
    monthsTitle: (y) => `Calendario lunar ${y} por meses`,
    monthsIntro: 'Cada mes día a día: fase lunar, iluminación, signo lunar, cambios de signo y Luna vacía de curso.',
    otherYears: 'Otros años',
    methodTitle: 'Cómo se calcula este calendario',
    methodText:
      'Todas las horas proceden de un modelo de efemérides astronómicas y coinciden con las tablas publicadas en aproximadamente un minuto. El signo lunar es la posición de la Luna en el zodiaco tropical en el momento de la fase. Todas las horas corresponden a la zona horaria Europa/Zúrich, con horario de invierno (CET) y de verano (CEST).',
    faqTitle: (y) => `Preguntas sobre el calendario lunar ${y}`,
    faq: (f) => [
      {
        question: `¿Cuántas lunas llenas hay en ${f.year}?`,
        answer: `En ${f.year} hay ${f.fullMoons} lunas llenas y ${f.newMoons} lunas nuevas. ${
          f.blueMoonMonths.length
            ? `En ${list(f.blueMoonMonths, 'y')} caen dos lunas llenas en el mismo mes; a la segunda se la llama luna azul.`
            : 'Ningún mes tiene dos lunas llenas, así que no hay luna azul.'
        }`,
      },
      {
        question: `¿Qué eclipses se ven desde Suiza en ${f.year}?`,
        answer: f.visibleEclipses.length
          ? `Visibles desde Suiza: ${f.visibleEclipses.join('; ')}. Los demás eclipses del año ocurren con el Sol o la Luna bajo el horizonte allí.`
          : `Ningún eclipse de ${f.year} se ve desde Suiza: el Sol o la Luna están bajo el horizonte en cada caso.`,
      },
      {
        question: `¿Hay superluna en ${f.year}?`,
        answer: f.supermoonDates.length
          ? `Sí: ${list(f.supermoonDates, 'y')}. Contamos como superluna una luna llena a menos de 360 000 km de la Tierra.`
          : 'No según nuestra definición (luna llena a menos de 360 000 km).',
      },
    ],
  },
  next: {
    metaTitle: 'Próxima luna llena: fecha y hora (hora de Europa Central)',
    metaDescription:
      '¿Cuándo es la próxima luna llena? Fecha, hora de Europa Central (CET/CEST) y signo lunar, además de las próximas 12 lunas llenas con superlunas y eclipses.',
    title: '¿Cuándo es la próxima luna llena?',
    answer: (d, t, z, s) => `La próxima luna llena es el ${d} a las ${t} h (${z}), en ${s}.`,
    today: (t, z, s) => `Hoy es luna llena: exactamente a las ${t} h (${z}), en ${s}.`,
    countdown: (n) => (n === 0 ? 'Hoy' : n === 1 ? 'Mañana' : `Dentro de ${n} días`),
    after: 'La luna llena siguiente',
    openMonth: (m, y) => `Calendario lunar de ${m} ${y}`,
    listTitle: 'Las próximas 12 lunas llenas',
    listCaption: 'Las próximas 12 lunas llenas con fecha, hora (CET/CEST), signo lunar y notas',
    whatTitle: '¿Qué es exactamente la luna llena?',
    whatText: [
      'La luna llena es el momento en que el Sol y la Luna, vistos desde la Tierra, quedan exactamente opuestos. Ese momento es el mismo en todo el mundo; solo la hora del reloj depende de la zona horaria.',
      'Alrededor de ese momento, la Luna se ve casi completamente iluminada durante dos o tres noches. En luna llena sale más o menos cuando se pone el Sol y está en lo más alto hacia la medianoche.',
      'De una luna llena a la siguiente pasan de media 29,5 días; por eso un año suele tener doce lunas llenas y a veces trece.',
    ],
    zoneTitle: 'Zona horaria',
    zoneText:
      'Todas las horas corresponden a la zona Europa/Zúrich: CET (UTC+1) en invierno y CEST (UTC+2) en verano, la misma hora peninsular de España.',
    yearsTitle: 'Lunas llenas y nuevas de todo el año',
    yearsIntro: 'Todas las lunas llenas, lunas nuevas y eclipses de un año en una sola página, para consultar e imprimir.',
  },
}

const it: MoonYearCopy = {
  navFullMoon: 'Prossima luna piena',
  yearLabel: (y) => `Calendario lunare ${y}`,
  zone: { winter: 'CET', summer: 'CEST' },
  oClock: '',
  km: 'km',
  th: { date: 'Data', time: 'Ora', sign: 'Segno lunare', distance: 'Distanza dalla Terra', notes: 'Nota' },
  supermoon: 'Superluna',
  blueMoon: 'Seconda luna piena del mese (luna blu)',
  lunarEclipse: { penumbral: 'Eclissi lunare di penombra', partial: 'Eclissi lunare parziale', total: 'Eclissi lunare totale' },
  solarEclipse: { partial: 'Eclissi solare parziale', annular: 'Eclissi solare anulare', total: 'Eclissi solare totale' },
  year: {
    metaTitle: (y) => `Calendario lunare ${y}: lune piene, lune nuove ed eclissi`,
    metaDescription: (y) =>
      `Calendario lunare ${y}: tutte le lune piene e nuove con data e ora (ora dell'Europa centrale), le eclissi dell'anno e il segno lunare. Da stampare.`,
    title: (y) => `Calendario lunare ${y}`,
    intro: (y) =>
      `Tutte le lune piene e nuove del ${y} con data, ora dell'Europa centrale e il segno in cui si trova la Luna, più le eclissi dell'anno e quali si vedono dalla Svizzera. Calcolato astronomicamente e pensato per la stampa.`,
    facts: { fullMoons: 'Lune piene', newMoons: 'Lune nuove', eclipses: 'Eclissi', supermoons: 'Superlune' },
    print: 'Stampa la pagina',
    fullTitle: (y) => `Luna piena ${y}: tutte le date`,
    fullIntro:
      "La luna piena è un istante, non un giorno intero: il Sole e la Luna si trovano esattamente opposti. L'ora indica quell'istante in ora dell'Europa centrale. La notte prima e quella dopo, la Luna appare quasi altrettanto piena.",
    fullCaption: (y) => `Tutte le lune piene del ${y} con data, ora (CET/CEST), segno lunare e distanza dalla Terra`,
    newTitle: (y) => `Luna nuova ${y}: tutte le date`,
    newIntro:
      "Con la luna nuova la Luna si trova tra la Terra e il Sole e non si vede. Molti usano questo momento per formulare un'intenzione per il ciclo lunare che comincia.",
    newCaption: (y) => `Tutte le lune nuove del ${y} con data, ora (CET/CEST) e segno lunare`,
    eclipsesTitle: (y) => `Eclissi ${y}`,
    eclipsesIntro:
      "Un'eclissi di Luna avviene solo con la luna piena, un'eclissi di Sole solo con la luna nuova. Se sia visibile dipende dal fatto che la Luna o il Sole siano sopra l'orizzonte. Lo calcoliamo per Zurigo (Svizzera).",
    lunarTitle: 'Eclissi di Luna',
    solarTitle: 'Eclissi di Sole',
    peak: 'Massimo',
    duration: 'Durata',
    worldwidePeak: 'Massimo mondiale',
    lunarVisibility: {
      visible: "Visibile dalla Svizzera: la Luna è sopra l'orizzonte per tutta l'eclissi.",
      partly: "Visibile in parte dalla Svizzera: la Luna sorge o tramonta durante l'eclissi.",
      none: "Non visibile dalla Svizzera: la Luna è sotto l'orizzonte.",
    },
    penumbralNote: "Un'eclissi di penombra si nota appena a occhio nudo: la Luna appare solo un po' più spenta.",
    solarSeen: (p, t) => `Visibile dalla Svizzera: è coperto fino al ${p}% della superficie del Sole, con il massimo alle ${t}.`,
    solarPartly: (p, t) => `Visibile in parte dalla Svizzera, perché il Sole sorge o tramonta durante l'eclissi. Copertura massima alle ${t}: ${p}% del Sole.`,
    solarNone: 'Non visibile dalla Svizzera.',
    localCoverage: (p) => `coperto fino al ${p}% in Svizzera`,
    solarSafety: "Non guardare mai il Sole senza occhiali certificati per eclissi, nemmeno durante un'eclissi parziale.",
    supermoonTitle: (y) => `Superluna ${y}`,
    supermoonDefinition:
      "Non esiste una definizione ufficiale. Chiamiamo superluna una luna piena quando, nell'istante esatto, la Luna è a meno di 360.000 km dalla Terra (da centro a centro). Senza un'immagine di confronto, la differenza rispetto a una luna piena normale in cielo si vede appena.",
    supermoonList: (y, d) => `Superlune ${y}: ${d}.`,
    supermoonNone: (y) => `Nel ${y}, secondo questa definizione, nessuna luna piena si avvicina tanto alla Terra.`,
    nearFar: (n, f) => `La luna piena più vicina è quella del ${n}, la più lontana quella del ${f}.`,
    monthsTitle: (y) => `Calendario lunare ${y} mese per mese`,
    monthsIntro: 'Ogni mese giorno per giorno: fase lunare, illuminazione, segno lunare, cambi di segno e Luna vuota di corso.',
    otherYears: 'Altri anni',
    methodTitle: 'Come è calcolato questo calendario',
    methodText:
      "Tutti gli orari derivano da un modello astronomico di effemeridi e coincidono con le tabelle pubblicate entro circa un minuto. Il segno lunare è la posizione della Luna nello zodiaco tropicale nell'istante della fase. Tutti gli orari valgono per il fuso Europa/Zurigo, con ora solare (CET) e ora legale (CEST).",
    faqTitle: (y) => `Domande sul calendario lunare ${y}`,
    faq: (f) => [
      {
        question: `Quante lune piene ci sono nel ${f.year}?`,
        answer: `Nel ${f.year} ci sono ${f.fullMoons} lune piene e ${f.newMoons} lune nuove. ${
          f.blueMoonMonths.length
            ? `A ${list(f.blueMoonMonths, 'e')} cadono due lune piene nello stesso mese; la seconda si chiama luna blu.`
            : 'Nessun mese ha due lune piene, quindi non c’è una luna blu.'
        }`,
      },
      {
        question: `Quali eclissi si vedono dalla Svizzera nel ${f.year}?`,
        answer: f.visibleEclipses.length
          ? `Visibili dalla Svizzera: ${f.visibleEclipses.join('; ')}. Le altre eclissi dell'anno avvengono quando lì il Sole o la Luna sono sotto l'orizzonte.`
          : `Nessuna eclissi del ${f.year} è visibile dalla Svizzera: il Sole o la Luna sono ogni volta sotto l'orizzonte.`,
      },
      {
        question: `C'è una superluna nel ${f.year}?`,
        answer: f.supermoonDates.length
          ? `Sì: ${list(f.supermoonDates, 'e')}. Consideriamo superluna una luna piena a meno di 360.000 km dalla Terra.`
          : 'No, non secondo la nostra definizione (luna piena a meno di 360.000 km).',
      },
    ],
  },
  next: {
    metaTitle: "Prossima luna piena: data e ora (ora dell'Europa centrale)",
    metaDescription:
      "Quando è la prossima luna piena? Data, ora dell'Europa centrale (CET/CEST) e segno lunare, più le prossime 12 lune piene con superlune ed eclissi.",
    title: 'Quando è la prossima luna piena?',
    answer: (d, t, z, s) => `La prossima luna piena è ${d} alle ${t} (${z}), in ${s}.`,
    today: (t, z, s) => `Oggi è luna piena: esattamente alle ${t} (${z}), in ${s}.`,
    countdown: (n) => (n === 0 ? 'Oggi' : n === 1 ? 'Domani' : `Tra ${n} giorni`),
    after: 'La luna piena successiva',
    openMonth: (m, y) => `Calendario lunare ${m} ${y}`,
    listTitle: 'Le prossime 12 lune piene',
    listCaption: 'Le prossime 12 lune piene con data, ora (CET/CEST), segno lunare e note',
    whatTitle: "Che cos'è esattamente la luna piena?",
    whatText: [
      "La luna piena è l'istante in cui il Sole e la Luna, visti dalla Terra, si trovano esattamente opposti. Quell'istante è lo stesso in tutto il mondo; cambia solo l'ora segnata dall'orologio, a seconda del fuso.",
      "Intorno a quell'istante la Luna appare quasi del tutto illuminata per due o tre notti. Con la luna piena sorge più o meno al tramonto del Sole ed è più alta verso mezzanotte.",
      'Da una luna piena alla successiva passano in media 29,5 giorni: per questo un anno ha di solito dodici lune piene, a volte tredici.',
    ],
    zoneTitle: 'Fuso orario',
    zoneText: "Tutti gli orari valgono per il fuso Europa/Zurigo: CET (UTC+1) in inverno, CEST (UTC+2) in estate, la stessa ora dell'Italia.",
    yearsTitle: "Lune piene e nuove di tutto l'anno",
    yearsIntro: "Tutte le lune piene, le lune nuove e le eclissi di un anno in una pagina, da consultare e stampare.",
  },
}

const fr: MoonYearCopy = {
  navFullMoon: 'Prochaine pleine lune',
  yearLabel: (y) => `Calendrier lunaire ${y}`,
  zone: { winter: 'CET', summer: 'CEST' },
  oClock: '',
  km: 'km',
  th: { date: 'Date', time: 'Heure', sign: 'Signe lunaire', distance: 'Distance à la Terre', notes: 'Remarque' },
  supermoon: 'Super lune',
  blueMoon: 'Deuxième pleine lune du mois (lune bleue)',
  lunarEclipse: { penumbral: 'Éclipse lunaire par la pénombre', partial: 'Éclipse lunaire partielle', total: 'Éclipse lunaire totale' },
  solarEclipse: { partial: 'Éclipse solaire partielle', annular: 'Éclipse solaire annulaire', total: 'Éclipse solaire totale' },
  year: {
    metaTitle: (y) => `Calendrier lunaire ${y} : pleines lunes, nouvelles lunes, éclipses`,
    metaDescription: (y) =>
      `Calendrier lunaire ${y} : toutes les pleines et nouvelles lunes avec date et heure (heure d'Europe centrale), les éclipses de l'année et le signe lunaire. À imprimer.`,
    title: (y) => `Calendrier lunaire ${y}`,
    intro: (y) =>
      `Toutes les pleines et nouvelles lunes de ${y} avec la date, l'heure d'Europe centrale et le signe où se trouve la Lune, ainsi que les éclipses de l'année et celles que l'on voit depuis la Suisse. Calculé astronomiquement et pensé pour l'impression.`,
    facts: { fullMoons: 'Pleines lunes', newMoons: 'Nouvelles lunes', eclipses: 'Éclipses', supermoons: 'Super lunes' },
    print: 'Imprimer la page',
    fullTitle: (y) => `Pleine lune ${y} : toutes les dates`,
    fullIntro:
      "La pleine lune est un instant, pas une journée entière : le Soleil et la Lune sont exactement opposés. L'heure indique cet instant en heure d'Europe centrale. La nuit d'avant et celle d'après, la Lune paraît presque aussi pleine.",
    fullCaption: (y) => `Toutes les pleines lunes de ${y} avec date, heure (CET/CEST), signe lunaire et distance à la Terre`,
    newTitle: (y) => `Nouvelle lune ${y} : toutes les dates`,
    newIntro:
      "À la nouvelle lune, la Lune se trouve entre la Terre et le Soleil et reste invisible. Beaucoup profitent de ce moment pour formuler une intention pour le cycle lunaire qui commence.",
    newCaption: (y) => `Toutes les nouvelles lunes de ${y} avec date, heure (CET/CEST) et signe lunaire`,
    eclipsesTitle: (y) => `Éclipses ${y}`,
    eclipsesIntro:
      "Une éclipse de Lune n'a lieu qu'à la pleine lune, une éclipse de Soleil qu'à la nouvelle lune. Qu'on la voie ou non dépend de la position de la Lune ou du Soleil au-dessus de l'horizon. Nous le calculons pour Zurich (Suisse).",
    lunarTitle: 'Éclipses de Lune',
    solarTitle: 'Éclipses de Soleil',
    peak: 'Maximum',
    duration: 'Durée',
    worldwidePeak: 'Maximum mondial',
    lunarVisibility: {
      visible: "Visible depuis la Suisse : la Lune est au-dessus de l'horizon pendant toute l'éclipse.",
      partly: "Visible en partie depuis la Suisse : la Lune se lève ou se couche pendant l'éclipse.",
      none: "Invisible depuis la Suisse : la Lune est sous l'horizon.",
    },
    penumbralNote: "Une éclipse par la pénombre se remarque à peine à l'œil nu : la Lune paraît seulement un peu plus terne.",
    solarSeen: (p, t) => `Visible depuis la Suisse : jusqu'à ${p} % de la surface du Soleil est masquée, au maximum à ${t}.`,
    solarPartly: (p, t) =>
      `Visible en partie depuis la Suisse, car le Soleil se lève ou se couche pendant l'éclipse. Couverture maximale à ${t} : ${p} % du Soleil.`,
    solarNone: 'Invisible depuis la Suisse.',
    localCoverage: (p) => `jusqu'à ${p} % masqué en Suisse`,
    solarSafety: "Ne regardez jamais le Soleil sans lunettes d'éclipse certifiées, même pendant une éclipse partielle.",
    supermoonTitle: (y) => `Super lune ${y}`,
    supermoonDefinition:
      "Il n'existe pas de définition officielle. Nous appelons super lune une pleine lune lorsque, à l'instant exact, la Lune est à moins de 360 000 km de la Terre (de centre à centre). Sans image de comparaison, la différence avec une pleine lune ordinaire se voit à peine dans le ciel.",
    supermoonList: (y, d) => `Super lunes ${y} : ${d}.`,
    supermoonNone: (y) => `En ${y}, selon cette définition, aucune pleine lune ne s'approche autant de la Terre.`,
    nearFar: (n, f) => `La pleine lune la plus proche est celle du ${n}, la plus lointaine celle du ${f}.`,
    monthsTitle: (y) => `Calendrier lunaire ${y} mois par mois`,
    monthsIntro: 'Chaque mois jour par jour : phase lunaire, éclairement, signe lunaire, changements de signe et Lune vide de course.',
    otherYears: 'Autres années',
    methodTitle: 'Comment ce calendrier est calculé',
    methodText:
      "Toutes les heures proviennent d'un modèle d'éphémérides astronomiques et concordent avec les tables publiées à environ une minute près. Le signe lunaire est la position de la Lune dans le zodiaque tropical à l'instant de la phase. Toutes les heures valent pour le fuseau Europe/Zurich, avec heure d'hiver (CET) et heure d'été (CEST).",
    faqTitle: (y) => `Questions sur le calendrier lunaire ${y}`,
    faq: (f) => [
      {
        question: `Combien y a-t-il de pleines lunes en ${f.year} ?`,
        answer: `En ${f.year}, il y a ${f.fullMoons} pleines lunes et ${f.newMoons} nouvelles lunes. ${
          f.blueMoonMonths.length
            ? `En ${list(f.blueMoonMonths, 'et')}, deux pleines lunes tombent dans le même mois ; la seconde s'appelle lune bleue.`
            : "Aucun mois n'a deux pleines lunes : il n'y a donc pas de lune bleue."
        }`,
      },
      {
        question: `Quelles éclipses voit-on depuis la Suisse en ${f.year} ?`,
        answer: f.visibleEclipses.length
          ? `Visibles depuis la Suisse : ${f.visibleEclipses.join(' ; ')}. Les autres éclipses de l'année ont lieu quand le Soleil ou la Lune y sont sous l'horizon.`
          : `Aucune éclipse de ${f.year} n'est visible depuis la Suisse : le Soleil ou la Lune sont chaque fois sous l'horizon.`,
      },
      {
        question: `Y a-t-il une super lune en ${f.year} ?`,
        answer: f.supermoonDates.length
          ? `Oui : ${list(f.supermoonDates, 'et')}. Nous comptons comme super lune une pleine lune à moins de 360 000 km de la Terre.`
          : 'Non, pas selon notre définition (pleine lune à moins de 360 000 km).',
      },
    ],
  },
  next: {
    metaTitle: "Prochaine pleine lune : date et heure (heure d'Europe centrale)",
    metaDescription:
      "Quand a lieu la prochaine pleine lune ? Date, heure d'Europe centrale (CET/CEST) et signe lunaire, plus les 12 prochaines pleines lunes avec super lunes et éclipses.",
    title: 'Quand a lieu la prochaine pleine lune ?',
    answer: (d, t, z, s) => `La prochaine pleine lune a lieu le ${d} à ${t} (${z}), en ${s}.`,
    today: (t, z, s) => `Aujourd'hui, c'est la pleine lune : exactement à ${t} (${z}), en ${s}.`,
    countdown: (n) => (n === 0 ? "Aujourd'hui" : n === 1 ? 'Demain' : `Dans ${n} jours`),
    after: 'La pleine lune suivante',
    openMonth: (m, y) => `Calendrier lunaire ${m} ${y}`,
    listTitle: 'Les 12 prochaines pleines lunes',
    listCaption: 'Les 12 prochaines pleines lunes avec date, heure (CET/CEST), signe lunaire et remarques',
    whatTitle: "Qu'est-ce que la pleine lune, exactement ?",
    whatText: [
      "La pleine lune est l'instant où le Soleil et la Lune, vus de la Terre, sont exactement opposés. Cet instant est le même partout dans le monde ; seule l'heure affichée dépend du fuseau horaire.",
      "Autour de cet instant, la Lune paraît presque entièrement éclairée pendant deux ou trois nuits. À la pleine lune, elle se lève à peu près au coucher du Soleil et culmine vers minuit.",
      "D'une pleine lune à la suivante, il s'écoule en moyenne 29,5 jours : une année compte donc le plus souvent douze pleines lunes, parfois treize.",
    ],
    zoneTitle: 'Fuseau horaire',
    zoneText:
      "Toutes les heures valent pour le fuseau Europe/Zurich : CET (UTC+1) en hiver, CEST (UTC+2) en été, la même heure qu'en France métropolitaine, en Belgique et en Suisse romande.",
    yearsTitle: "Pleines et nouvelles lunes de toute l'année",
    yearsIntro: "Toutes les pleines lunes, nouvelles lunes et éclipses d'une année sur une page, à consulter et à imprimer.",
  },
}

const tr: MoonYearCopy = {
  navFullMoon: 'Bir sonraki dolunay',
  yearLabel: (y) => `${y} ay takvimi`,
  zone: { winter: 'CET', summer: 'CEST' },
  oClock: '',
  km: 'km',
  th: { date: 'Tarih', time: 'Saat', sign: 'Ay burcu', distance: 'Dünya’ya uzaklık', notes: 'Not' },
  supermoon: 'Süper ay',
  blueMoon: 'Ayın ikinci dolunayı (mavi ay)',
  lunarEclipse: { penumbral: 'Yarı gölge ay tutulması', partial: 'Parçalı ay tutulması', total: 'Tam ay tutulması' },
  solarEclipse: { partial: 'Parçalı güneş tutulması', annular: 'Halkalı güneş tutulması', total: 'Tam güneş tutulması' },
  year: {
    metaTitle: (y) => `${y} ay takvimi: dolunaylar, yeni aylar ve tutulmalar`,
    metaDescription: (y) =>
      `${y} ay takvimi: tüm dolunaylar ve yeni aylar tarih ve saatleriyle (Orta Avrupa saati), yılın tutulmaları ve Ay burcu. Yazdırılabilir.`,
    title: (y) => `${y} ay takvimi`,
    intro: (y) =>
      `${y} yılının tüm dolunayları ve yeni ayları; tarih, Orta Avrupa saatiyle saat ve Ay’ın bulunduğu burçla birlikte. Ayrıca yılın tutulmaları ve bunlardan hangilerinin İsviçre’den görüldüğü. Astronomik olarak hesaplanmıştır ve yazdırmak için hazırlanmıştır.`,
    facts: { fullMoons: 'Dolunay', newMoons: 'Yeni ay', eclipses: 'Tutulma', supermoons: 'Süper ay' },
    print: 'Sayfayı yazdır',
    fullTitle: (y) => `${y} dolunay tarihleri`,
    fullIntro:
      'Dolunay bütün bir gün değil, bir andır: Güneş ile Ay tam karşı karşıya gelir. Saat, bu anı Orta Avrupa saatiyle gösterir. Bir gece önce ve bir gece sonra Ay neredeyse aynı dolgunlukta görünür. Türkiye saati için CET’e 2 saat, CEST’e 1 saat ekleyin.',
    fullCaption: (y) => `${y} yılının tüm dolunayları: tarih, saat (CET/CEST), Ay burcu ve Dünya’ya uzaklık`,
    newTitle: (y) => `${y} yeni ay tarihleri`,
    newIntro:
      'Yeni ayda Ay, Dünya ile Güneş arasında durur ve görünmez. Birçok kişi bu anı, başlayan ay döngüsü için bir niyet belirlemek üzere kullanır.',
    newCaption: (y) => `${y} yılının tüm yeni ayları: tarih, saat (CET/CEST) ve Ay burcu`,
    eclipsesTitle: (y) => `${y} tutulmaları`,
    eclipsesIntro:
      'Ay tutulması yalnızca dolunayda, güneş tutulması yalnızca yeni ayda olur. Görülüp görülmeyeceği, o sırada Ay’ın ya da Güneş’in ufkun üstünde olup olmadığına bağlıdır. Bunu İsviçre’de Zürih için hesaplıyoruz.',
    lunarTitle: 'Ay tutulmaları',
    solarTitle: 'Güneş tutulmaları',
    peak: 'En yüksek an',
    duration: 'Süre',
    worldwidePeak: 'Dünya genelinde en yüksek an',
    lunarVisibility: {
      visible: 'İsviçre’den görülür: Ay, tutulma boyunca ufkun üstündedir.',
      partly: 'İsviçre’den kısmen görülür: Ay, tutulma sırasında doğar ya da batar.',
      none: 'İsviçre’den görülmez: Ay o sırada ufkun altındadır.',
    },
    penumbralNote: 'Yarı gölge tutulması çıplak gözle zor fark edilir: Ay yalnızca biraz daha soluk görünür.',
    solarSeen: (p, t) => `İsviçre’den görülür: Güneş yüzeyinin %${p} kadarı kapanır (en yoğun an: saat ${t}).`,
    solarPartly: (p, t) => `İsviçre’den kısmen görülür, çünkü Güneş tutulma sırasında doğar ya da batar. En fazla kapanma: Güneş’in %${p} kadarı (saat ${t}).`,
    solarNone: 'İsviçre’den görülmez.',
    localCoverage: (p) => `İsviçre’de %${p} kadar kapanır`,
    solarSafety: 'Parçalı bir tutulmada bile Güneş’e asla onaylı tutulma gözlüğü olmadan bakmayın.',
    supermoonTitle: (y) => `${y} süper ayları`,
    supermoonDefinition:
      'Resmî bir tanımı yoktur. Dolunay anında Ay’ın Dünya’ya uzaklığı (merkezden merkeze) 360.000 km’den azsa o dolunaya süper ay diyoruz. Karşılaştıracak bir fotoğraf olmadan gökyüzünde sıradan bir dolunaydan farkı pek görülmez.',
    supermoonList: (y, d) => `${y} süper ayları: ${d}.`,
    supermoonNone: (y) => `Bu tanıma göre ${y} yılında hiçbir dolunay Dünya’ya bu kadar yaklaşmıyor.`,
    nearFar: (n, f) => `En yakın dolunay ${n}, en uzak dolunay ${f} tarihinde.`,
    monthsTitle: (y) => `Aylara göre ${y} ay takvimi`,
    monthsIntro: 'Her ay gün gün: Ay evresi, aydınlanma, Ay burcu, burç geçişleri ve boşluktaki Ay.',
    otherYears: 'Diğer yıllar',
    methodTitle: 'Bu takvim nasıl hesaplanıyor?',
    methodText:
      'Tüm saatler astronomik bir efemeris modelinden gelir ve yayımlanmış tablolarla yaklaşık bir dakika içinde örtüşür. Ay burcu, evre anında Ay’ın tropikal zodyaktaki konumudur. Tüm saatler kış saati (CET) ve yaz saatiyle (CEST) Avrupa/Zürih saat dilimine göredir.',
    faqTitle: (y) => `${y} ay takvimi hakkında sorular`,
    faq: (f) => [
      {
        question: `${f.year} yılında kaç dolunay var?`,
        answer: `${f.year} yılında ${f.fullMoons} dolunay ve ${f.newMoons} yeni ay var. ${
          f.blueMoonMonths.length
            ? `${list(f.blueMoonMonths, 've')} ayında iki dolunay aynı aya düşüyor; ikincisine mavi ay denir.`
            : 'Hiçbir ayda iki dolunay yok, yani mavi ay yok.'
        }`,
      },
      {
        question: `${f.year} yılında İsviçre’den hangi tutulmalar görülür?`,
        answer: f.visibleEclipses.length
          ? `İsviçre’den görülenler: ${f.visibleEclipses.join('; ')}. Yılın diğer tutulmaları, Güneş ya da Ay orada ufkun altındayken gerçekleşir.`
          : `${f.year} yılının hiçbir tutulması İsviçre’den görülmez: Güneş ya da Ay her seferinde ufkun altındadır.`,
      },
      {
        question: `${f.year} yılında süper ay var mı?`,
        answer: f.supermoonDates.length
          ? `Evet: ${list(f.supermoonDates, 've')}. Dünya’ya 360.000 km’den yakın olan dolunayı süper ay sayıyoruz.`
          : 'Tanımımıza göre (360.000 km’den yakın dolunay) hayır.',
      },
    ],
  },
  next: {
    metaTitle: 'Bir sonraki dolunay: tarih ve saat (Orta Avrupa saati)',
    metaDescription:
      'Bir sonraki dolunay ne zaman? Tarih, Orta Avrupa saatiyle (CET/CEST) saat ve Ay burcu; ayrıca süper aylar ve tutulmalarla birlikte sonraki 12 dolunay.',
    title: 'Bir sonraki dolunay ne zaman?',
    answer: (d, t, z, s) => `Bir sonraki dolunay ${d}, saat ${t} (${z}), ${s} burcunda.`,
    today: (t, z, s) => `Bugün dolunay: tam olarak saat ${t} (${z}), ${s} burcunda.`,
    countdown: (n) => (n === 0 ? 'Bugün' : n === 1 ? 'Yarın' : `${n} gün sonra`),
    after: 'Ondan sonraki dolunay',
    openMonth: (m, y) => `${m} ${y} ay takvimi`,
    listTitle: 'Sonraki 12 dolunay',
    listCaption: 'Sonraki 12 dolunay: tarih, saat (CET/CEST), Ay burcu ve notlar',
    whatTitle: 'Dolunay tam olarak nedir?',
    whatText: [
      'Dolunay, Dünya’dan bakıldığında Güneş ile Ay’ın tam karşı karşıya geldiği andır. Bu an dünyanın her yerinde aynıdır; yalnızca saat, saat dilimine göre değişir.',
      'Bu anın çevresinde Ay iki üç gece boyunca neredeyse tamamen aydınlık görünür. Dolunayda Ay aşağı yukarı gün batımında doğar ve gece yarısı en yüksek noktasındadır.',
      'Bir dolunaydan ötekine ortalama 29,5 gün geçer. Bu yüzden bir yılda genellikle on iki, bazen on üç dolunay olur.',
    ],
    zoneTitle: 'Saat dilimi',
    zoneText:
      'Tüm saatler Avrupa/Zürih saat dilimine göredir: kışın CET (UTC+1), yazın CEST (UTC+2). Türkiye saati (UTC+3) için kışın 2, yazın 1 saat ekleyin.',
    yearsTitle: 'Tüm yılın dolunayları ve yeni ayları',
    yearsIntro: 'Bir yılın tüm dolunayları, yeni ayları ve tutulmaları tek sayfada; bakmak ve yazdırmak için.',
  },
}

export const MOON_YEAR_COPY: Record<Locale, MoonYearCopy> = { de, en, es, it, fr, tr }

export const moonYearCopy = (locale: Locale): MoonYearCopy => MOON_YEAR_COPY[locale]
