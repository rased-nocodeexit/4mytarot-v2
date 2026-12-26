/**
 * All visible text of the moon calendar and the retrograde calendar, in the six site
 * languages. Feature-local on purpose (not in the shared translation tables): the pages are
 * new in v2 and their copy belongs to the feature.
 *
 * Editorial line: astrology as a reflection tool. The texts describe moods and offer
 * journaling questions; they never predict events and never give health, money or legal
 * advice. The hair-cutting days (./hairCopy.ts) are shown as folk tradition, not as advice.
 */
import type { Locale } from '@/routes/locales'
import type { PhaseKey, PlanetKey, SignKey } from './astro'

type Faq = { question: string; answer: string }[]
type MonthText = (month: string, year: number) => string
type YearText = (year: number) => string

export interface CalendarCopy {
  navMoonCalendar: string
  navRetrogrades: string
  /** Display names of the months (titles and running text). */
  months: readonly string[]
  timeNote: string
  related: {
    title: string
    moonSigns: [string, string]
    horoscopes: [string, string]
    reading: [string, string]
    moonCalendar: [string, string]
    retrogrades: [string, string]
  }
  moon: {
    hubTitle: string
    hubMetaTitle: YearText
    hubMetaDescription: string
    hubIntro: string
    monthTitle: MonthText
    monthMetaTitle: MonthText
    monthMetaDescription: MonthText
    monthIntro: MonthText
    todayTitle: string
    phase: string
    sign: string
    illumination: string
    nextFull: string
    nextNew: string
    question: string
    mainPhasesTitle: MonthText
    phaseInSign: (phase: string, sign: string) => string
    tableTitle: MonthText
    tableCaption: MonthText
    th: { day: string; phase: string; sign: string; notes: string }
    enters: string
    voidFrom: string
    currentMonthTitle: MonthText
    openMonth: MonthText
    prevMonth: string
    nextMonth: string
    monthsOfYear: YearText
    nextMonthsTitle: string
    phasesTitle: string
    phasesIntro: string
    phases: Record<PhaseKey, { name: string; text: string; question: string }>
    signsTitle: string
    signsIntro: string
    signs: Record<SignKey, { text: string; question: string }>
    voidTitle: string
    voidText: string
    faqTitle: string
    faq: Faq
    ctaTitle: string
    ctaText: string
    ctaButton: string
  }
  retro: {
    hubTitle: string
    hubMetaTitle: YearText
    hubMetaDescription: string
    hubIntro: string
    yearTitle: YearText
    yearMetaTitle: YearText
    yearMetaDescription: YearText
    yearIntro: YearText
    nowTitle: string
    nowNone: string
    until: string
    whatTitle: string
    whatText: string[]
    planetsTitle: string
    planets: Record<PlanetKey, { name: string; note: string }>
    overviewTitle: YearText
    tableCaption: YearText
    th: { planet: string; retrograde: string; direct: string }
    stationRetrograde: string
    stationDirect: string
    none: YearText
    openYear: YearText
    yearsTitle: string
    prevYear: string
    nextYear: string
    faqTitle: string
    faq: Faq
    ctaTitle: string
    ctaText: string
    ctaButton: string
  }
}

const de: CalendarCopy = {
  navMoonCalendar: 'Mondkalender',
  navRetrogrades: 'Rückläufige Planeten',
  months: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
  timeNote: 'Alle Zeiten in Schweizer Zeit (MEZ/MESZ), astronomisch berechnet.',
  related: {
    title: 'Weiter entdecken',
    moonSigns: ['Mondzeichen', 'Was dein Mondzeichen über deine Gefühlswelt erzählt.'],
    horoscopes: ['Horoskope', 'Tages- und Wochenhoroskop für alle zwölf Zeichen.'],
    reading: ['Tarot-Legung', 'Ziehe Karten zu deiner Frage und reflektiere sie.'],
    moonCalendar: ['Mondkalender', 'Mondphasen und Mondzeichen für jeden Tag.'],
    retrogrades: ['Rückläufige Planeten', 'Wann Merkur, Venus & Co. rückläufig sind.'],
  },
  moon: {
    hubTitle: 'Mondkalender',
    hubMetaTitle: () => `Mondkalender Schweiz: Mond heute, Vollmond & Neumond`,
    hubMetaDescription:
      'Mondkalender für die Schweiz: Mond heute, nächster Vollmond und Neumond mit Uhrzeit (MEZ/MESZ) und das Mondzeichen jedes Tages, astronomisch berechnet.',
    hubIntro:
      'Wo steht der Mond heute, wann ist der nächste Vollmond, in welchem Zeichen wandert er gerade? Unser Mondkalender ist astronomisch berechnet – und lädt dich ein, den Mondzyklus als Spiegel für deine Stimmungen und Absichten zu nutzen.',
    monthTitle: (m, y) => `Mondkalender ${m} ${y}`,
    monthMetaTitle: (m, y) => `Vollmond ${m} ${y}: Datum, Uhrzeit & Mondkalender`,
    monthMetaDescription: (m, y) =>
      `Vollmond im ${m} ${y} mit Datum und Uhrzeit (Schweizer Zeit), Neumond, Mondzeichen jedes Tages und die günstigen Tage zum Haareschneiden.`,
    monthIntro: (m, y) =>
      `Alle Mondphasen und Mondzeichen im ${m} ${y}, Tag für Tag. Die Hauptphasen sind mit genauer Uhrzeit markiert, Zeichenwechsel und Mondpausen in der letzten Spalte.`,
    todayTitle: 'Der Mond heute',
    phase: 'Mondphase',
    sign: 'Mondzeichen',
    illumination: 'beleuchtet',
    nextFull: 'Nächster Vollmond',
    nextNew: 'Nächster Neumond',
    question: 'Frage für dein Journal',
    mainPhasesTitle: (m, y) => `Die Hauptphasen im ${m} ${y}`,
    phaseInSign: (p, s) => `${p} im Zeichen ${s}`,
    tableTitle: (m, y) => `Der Mond im ${m} ${y}, Tag für Tag`,
    tableCaption: (m, y) => `Mondphase, Beleuchtung und Mondzeichen für jeden Tag im ${m} ${y}`,
    th: { day: 'Tag', phase: 'Mondphase', sign: 'Mondzeichen', notes: 'Wechsel & Mondpause' },
    enters: 'Eintritt',
    voidFrom: 'Mondpause ab',
    currentMonthTitle: (m, y) => `Mondkalender ${m} ${y}`,
    openMonth: (m, y) => `Ganzer Monat ${m} ${y}`,
    prevMonth: 'Vorheriger Monat',
    nextMonth: 'Nächster Monat',
    monthsOfYear: (y) => `Alle Monate ${y}`,
    nextMonthsTitle: 'Die nächsten zwölf Monate',
    phasesTitle: 'Die acht Mondphasen',
    phasesIntro: 'In rund 29,5 Tagen durchläuft der Mond einmal alle Phasen. Jede Phase ist ein Bild – und eine Frage, die du dir stellen kannst.',
    phases: {
      newMoon: {
        name: 'Neumond',
        text: 'Der Mond steht zwischen Erde und Sonne und bleibt unsichtbar. Viele nutzen diese dunkle Phase wie eine leere Seite: innehalten und eine Absicht formulieren, ohne schon etwas beweisen zu müssen.',
        question: 'Was möchte ich in den nächsten vier Wochen bewusst pflegen?',
      },
      waxingCrescent: {
        name: 'Zunehmende Sichel',
        text: 'Die erste schmale Sichel erscheint am Abendhimmel. Symbolisch die Phase der ersten Schritte: Ideen nehmen Form an, sind aber noch zart.',
        question: 'Welcher kleine Schritt würde meine Absicht heute sichtbar machen?',
      },
      firstQuarter: {
        name: 'Erstes Viertel',
        text: 'Die halbe Scheibe ist beleuchtet. Im Bild des Mondzyklus ein Moment der Entscheidung: Wo Widerstand auftaucht, zeigt sich, was dir wirklich wichtig ist.',
        question: 'Woran halte ich fest, obwohl es mich bremst?',
      },
      waxingGibbous: {
        name: 'Zunehmender Dreiviertelmond',
        text: 'Der Mond ist fast voll. Eine Phase zum Nachjustieren: prüfen, verfeinern, dranbleiben.',
        question: 'Was braucht noch etwas Feinschliff, bevor ich es loslasse?',
      },
      fullMoon: {
        name: 'Vollmond',
        text: 'Sonne und Mond stehen sich gegenüber, die ganze Scheibe leuchtet. Symbolisch ein Moment der Klarheit: Gefühle und Zusammenhänge treten deutlicher hervor.',
        question: 'Was ist mir in den letzten zwei Wochen klar geworden?',
      },
      waningGibbous: {
        name: 'Abnehmender Dreiviertelmond',
        text: 'Das Licht nimmt wieder ab. Eine Phase zum Teilen und Einordnen: Was du erlebt hast, darf sich setzen.',
        question: 'Welche Erkenntnis möchte ich mit jemandem teilen?',
      },
      lastQuarter: {
        name: 'Letztes Viertel',
        text: 'Wieder ist die halbe Scheibe hell, diesmal die andere Seite. Ein Bild für Bilanz und Aufräumen.',
        question: 'Was darf ich abschließen oder loslassen?',
      },
      waningCrescent: {
        name: 'Abnehmende Sichel',
        text: 'Nur noch eine feine Sichel am Morgenhimmel. Symbolisch die stille Zeit vor dem Neubeginn: Ruhe, Rückschau, Leere zulassen.',
        question: 'Wofür bin ich in diesem Zyklus dankbar?',
      },
    },
    signsTitle: 'Der Mond in den zwölf Zeichen',
    signsIntro:
      'Alle zwei bis drei Tage wechselt der Mond das Tierkreiszeichen. Astrologisch färbt das Zeichen die Stimmung – nutze es als Anregung, nicht als Vorgabe.',
    signs: {
      aries: {
        text: 'Antrieb und Direktheit. Impulse kommen schnell – ein guter Moment, sie bewusst wahrzunehmen, bevor du handelst.',
        question: 'Wofür möchte ich heute mutig einstehen?',
      },
      taurus: {
        text: 'Ruhe, Sinnlichkeit und Beständigkeit. Eine Einladung, langsamer zu werden und auf das zu achten, was dir Halt gibt.',
        question: 'Was gibt mir gerade Sicherheit?',
      },
      gemini: {
        text: 'Neugier, Austausch und viele Gedanken zugleich. Gut, um Ideen aufzuschreiben und Gespräche nachklingen zu lassen.',
        question: 'Welche Frage beschäftigt mich gerade am meisten?',
      },
      cancer: {
        text: 'Im eigenen Zeichen steht der Mond für Gefühl, Zuhause und Fürsorge. Ein Moment, um nach innen zu hören.',
        question: 'Wo und mit wem fühle ich mich geborgen?',
      },
      leo: { text: 'Ausdruck, Herzenswärme und der Wunsch, gesehen zu werden.', question: 'Was möchte ich zeigen, das ich sonst zurückhalte?' },
      virgo: { text: 'Der Blick wandert zu Ordnung, Details und dem Alltag.', question: 'Welche kleine Gewohnheit tut mir gut – und welche nicht mehr?' },
      libra: { text: 'Beziehungen, Ausgleich und Schönheit rücken in den Fokus.', question: 'Wo wünsche ich mir mehr Balance zwischen Geben und Nehmen?' },
      scorpio: { text: 'Tiefe, Intensität und Ehrlichkeit mit dir selbst.', question: 'Welches Gefühl möchte ich mir ehrlich eingestehen?' },
      sagittarius: { text: 'Weite, Sinnfragen und Lust auf Neues.', question: 'Was gibt meinem Alltag gerade Sinn?' },
      capricorn: { text: 'Struktur, Verantwortung und langfristige Ziele.', question: 'Welches Ziel verdient heute meine Geduld?' },
      aquarius: { text: 'Freiheit, Ideen, Gemeinschaft und ein frischer Blick von außen.', question: 'Wo möchte ich etwas anders machen als gewohnt?' },
      pisces: { text: 'Fantasie, Mitgefühl und Träume.', question: 'Was zeigen mir meine Träume oder Tagträume gerade?' },
    },
    voidTitle: 'Was ist eine Mondpause?',
    voidText:
      'Die Mondpause (englisch »void of course«) reicht vom letzten exakten Hauptaspekt des Mondes – Konjunktion, Sextil, Quadrat, Trigon oder Opposition zu Sonne oder einem Planeten bis Pluto – bis zu seinem Eintritt ins nächste Zeichen. Traditionell gilt sie als Zeit zum Innehalten statt für Neuanfänge. Verstehe das als Einladung, nicht als Regel.',
    faqTitle: 'Häufige Fragen zum Mondkalender',
    faq: [
      {
        question: 'Wie wird der Mondkalender berechnet?',
        answer:
          'Alle Werte werden astronomisch berechnet, nicht von Hand oder von einer KI geschrieben: Mondphasen, Beleuchtung und Mondzeichen stammen aus einem präzisen Ephemeriden-Modell. Das Mondzeichen ist die Position des Mondes im tropischen Tierkreis. Alle Zeiten gelten für die Zeitzone Europa/Zürich (MEZ/MESZ).',
      },
      {
        question: 'Was bedeutet das Mondzeichen eines Tages?',
        answer:
          'Der Mond wandert in etwa 27,3 Tagen durch alle zwölf Tierkreiszeichen und wechselt alle zwei bis drei Tage das Zeichen. In der Astrologie färbt das Zeichen die Stimmung des Tages. Wir nutzen es als Anregung zur Selbstreflexion – mit einer Frage für dein Journal.',
      },
      {
        question: 'Was ist eine Mondpause?',
        answer:
          'So nennt man die Zeit zwischen dem letzten exakten Hauptaspekt des Mondes zu Sonne oder einem Planeten und seinem Eintritt ins nächste Zeichen. Sie dauert wenige Minuten bis über einen Tag. Traditionell gilt sie als Phase zum Innehalten – betrachte das als Einladung, nicht als Regel.',
      },
      {
        question: 'Kann mir der Mondkalender sagen, was passieren wird?',
        answer:
          'Nein. Er zeigt, wo der Mond steht. Was das bedeutet, ist symbolisch: Wir verstehen Astrologie und Tarot als Spiegel für deine Gedanken, nicht als Vorhersage. Bei Fragen zu Gesundheit, Geld oder Recht ersetzt er keine fachliche Beratung.',
      },
      {
        question: 'Warum weichen die Zeiten von anderen Kalendern ab?',
        answer:
          'Viele Kalender rechnen in einer anderen Zeitzone (etwa UTC oder US-Zeit) oder definieren die Mondpause anders. Unsere Zeiten gelten für Mitteleuropa – Zürich, Berlin, Wien – inklusive Sommerzeit.',
      },
    ],
    ctaTitle: 'Bring deine Frage mit',
    ctaText: 'Der Mond gibt die Stimmung, die Karten geben Bilder dazu. Ziehe Karten zu dem, was dich gerade beschäftigt.',
    ctaButton: 'Tarot-Legung starten',
  },
  retro: {
    hubTitle: 'Rückläufige Planeten',
    hubMetaTitle: (y) => `Rückläufige Planeten ${y}: Merkur rückläufig & Co.`,
    hubMetaDescription:
      'Welche Planeten sind gerade rückläufig? Alle Rückläufigkeiten von Merkur bis Pluto mit Daten, Uhrzeit und Tierkreiszeichen – astronomisch berechnet.',
    hubIntro:
      'Merkur rückläufig – kaum eine Konstellation ist so bekannt. Hier siehst du, welche Planeten gerade rückläufig sind und wann die nächsten Phasen beginnen und enden, berechnet auf die Minute.',
    yearTitle: (y) => `Rückläufige Planeten ${y}`,
    yearMetaTitle: (y) => `Rückläufige Planeten ${y}: Merkur rückläufig & alle Daten`,
    yearMetaDescription: (y) =>
      `Merkur rückläufig ${y} und alle anderen Rückläufigkeiten: Daten, Uhrzeiten, Zeichen und Grade von Merkur bis Pluto – astronomisch berechnet.`,
    yearIntro: (y) =>
      `Alle rückläufigen Phasen ${y} auf einen Blick – auch jene, die schon im Vorjahr begonnen haben oder erst im Folgejahr enden. Mit Station rückläufig und Station direkt, Tierkreiszeichen und Grad.`,
    nowTitle: 'Gerade rückläufig',
    nowNone: 'Im Moment ist kein Planet rückläufig.',
    until: 'bis',
    whatTitle: 'Was bedeutet rückläufig?',
    whatText: [
      'Von der Erde aus gesehen scheinen Planeten manchmal stehen zu bleiben und eine Zeit lang rückwärts durch den Tierkreis zu ziehen. Das ist ein optischer Effekt: Die Erde überholt einen äußeren Planeten auf ihrer Bahn – oder wird von Merkur und Venus überholt –, dadurch verschiebt sich der Blickwinkel.',
      'Den Moment, in dem ein Planet scheinbar stillsteht und umkehrt, nennt man Station: erst die Station rückläufig, Wochen oder Monate später die Station direkt. Die Daten auf dieser Seite sind astronomisch berechnet.',
      'In der Astrologie gelten rückläufige Phasen als Zeiten der Rückschau. Wir verstehen sie als Impuls zur Reflexion, nicht als Vorhersage: Nichts muss schiefgehen, nur weil Merkur rückläufig ist.',
    ],
    planetsTitle: 'Die Planeten und ihre Rückläufigkeit',
    planets: {
      mercury: {
        name: 'Merkur',
        note: 'Denken, Sprache, Austausch. Etwa dreimal im Jahr für rund drei Wochen rückläufig – ein Anlass, Pläne zu überprüfen, Gesagtes nachzulesen und alte Fäden aufzunehmen.',
      },
      venus: {
        name: 'Venus',
        note: 'Beziehungen, Werte, Genuss. Nur etwa alle 18 Monate für rund sechs Wochen rückläufig – Zeit, zu prüfen, was dir wirklich wertvoll ist.',
      },
      mars: {
        name: 'Mars',
        note: 'Antrieb und Durchsetzung. Etwa alle 26 Monate gut zwei Monate rückläufig – ein Bild für Energie, die nach innen geht: Strategien überdenken statt vorpreschen.',
      },
      jupiter: {
        name: 'Jupiter',
        note: 'Wachstum, Sinn, Zuversicht. Jedes Jahr rund vier Monate rückläufig – eine Einladung, eigene Überzeugungen zu reflektieren.',
      },
      saturn: {
        name: 'Saturn',
        note: 'Struktur, Verantwortung, Zeit. Jährlich rund viereinhalb Monate rückläufig – Zeit, Verpflichtungen und Grenzen ehrlich anzuschauen.',
      },
      uranus: { name: 'Uranus', note: 'Wandel und Freiheit. Etwa fünf Monate im Jahr rückläufig – ein Blick darauf, wo du dich innerlich befreien möchtest.' },
      neptune: {
        name: 'Neptun',
        note: 'Fantasie, Intuition, Sehnsucht. Rund fünf Monate im Jahr rückläufig – ein Bild für das Sortieren von Idealen und Illusionen.',
      },
      pluto: {
        name: 'Pluto',
        note: 'Tiefe und Verwandlung. Jedes Jahr fünf bis sechs Monate rückläufig – ein Anlass, über das nachzudenken, was du verwandeln möchtest.',
      },
    },
    overviewTitle: (y) => `Überblick ${y}`,
    tableCaption: (y) => `Rückläufige Phasen ${y}: Beginn und Ende je Planet`,
    th: { planet: 'Planet', retrograde: 'Station rückläufig', direct: 'Station direkt' },
    stationRetrograde: 'Rückläufig ab',
    stationDirect: 'Direkt ab',
    none: (y) => `${y} nicht rückläufig.`,
    openYear: (y) => `Alle Daten ${y}`,
    yearsTitle: 'Rückläufige Planeten nach Jahr',
    prevYear: 'Vorheriges Jahr',
    nextYear: 'Nächstes Jahr',
    faqTitle: 'Häufige Fragen zu rückläufigen Planeten',
    faq: [
      {
        question: 'Was bedeutet »Merkur rückläufig«?',
        answer:
          'Von der Erde aus scheint Merkur für etwa drei Wochen rückwärts zu laufen, drei- bis viermal im Jahr. Astrologisch gilt die Zeit als Phase der Rückschau: Texte gegenlesen, Absprachen klären, Liegengebliebenes aufgreifen. Ein Bild zum Nachdenken, keine Warnung.',
      },
      {
        question: 'Laufen Planeten wirklich rückwärts?',
        answer:
          'Nein. Die Rückläufigkeit ist eine scheinbare Bewegung, die durch die unterschiedlichen Umlaufgeschwindigkeiten von Erde und Planet entsteht. Sonne und Mond sind nie rückläufig.',
      },
      {
        question: 'Wie genau sind die Daten?',
        answer:
          'Die Stationen werden aus der geozentrischen ekliptikalen Länge der Planeten auf die Minute berechnet. Langsame Planeten wie Neptun oder Pluto bewegen sich um die Station herum tagelang kaum, darum weichen veröffentlichte Uhrzeiten dort oft um einige Stunden voneinander ab.',
      },
      {
        question: 'Sollte ich in einer rückläufigen Phase keine Entscheidungen treffen?',
        answer:
          'Solche Regeln geben wir nicht vor. Eine rückläufige Phase kann ein Anlass sein, innezuhalten und Dinge zu überprüfen. Entscheidungen triffst du am besten mit klarem Kopf und – wo nötig – mit fachlicher Beratung, nicht nach dem Kalender.',
      },
    ],
    ctaTitle: 'Zeit für einen Rückblick',
    ctaText: 'Rückläufige Phasen laden zum Nachdenken ein. Eine Tarot-Legung hilft dir, deine Gedanken zu ordnen.',
    ctaButton: 'Tarot-Legung starten',
  },
}

const en: CalendarCopy = {
  navMoonCalendar: 'Moon calendar',
  navRetrogrades: 'Retrograde planets',
  months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  timeNote: 'All times in Central European Time (Zurich, CET/CEST), calculated astronomically.',
  related: {
    title: 'Explore more',
    moonSigns: ['Moon signs', 'What your Moon sign says about your emotional world.'],
    horoscopes: ['Horoscopes', 'Daily and weekly horoscopes for all twelve signs.'],
    reading: ['Tarot reading', 'Draw cards for your question and reflect on them.'],
    moonCalendar: ['Moon calendar', 'Moon phases and Moon signs for every day.'],
    retrogrades: ['Retrograde planets', 'When Mercury, Venus and the others turn retrograde.'],
  },
  moon: {
    hubTitle: 'Moon calendar',
    hubMetaTitle: () => `Moon Calendar Today: Moon Phase, Full Moon & Moon Sign`,
    hubMetaDescription:
      "Today's Moon and every day ahead: phase, Moon sign, full and new moon times – calculated astronomically, with prompts for self-reflection.",
    hubIntro:
      'Where is the Moon today, when is the next full moon, which sign is it moving through? Our moon calendar is calculated astronomically – and invites you to use the lunar cycle as a mirror for your moods and intentions.',
    monthTitle: (m, y) => `Moon calendar ${m} ${y}`,
    monthMetaTitle: (m, y) => `Moon Calendar ${m} ${y}: Moon Phases & Signs`,
    monthMetaDescription: (m, y) =>
      `Moon calendar for ${m} ${y}: full, new and quarter moons with exact times, the Moon sign of every day and the best days to cut your hair.`,
    monthIntro: (m, y) =>
      `Every moon phase and Moon sign in ${m} ${y}, day by day. The main phases are marked with their exact time; sign changes and void-of-course periods are in the last column.`,
    todayTitle: 'The Moon today',
    phase: 'Moon phase',
    sign: 'Moon sign',
    illumination: 'illuminated',
    nextFull: 'Next full moon',
    nextNew: 'Next new moon',
    question: 'A question for your journal',
    mainPhasesTitle: (m, y) => `The main phases in ${m} ${y}`,
    phaseInSign: (p, s) => `${p} in ${s}`,
    tableTitle: (m, y) => `The Moon in ${m} ${y}, day by day`,
    tableCaption: (m, y) => `Moon phase, illumination and Moon sign for every day of ${m} ${y}`,
    th: { day: 'Day', phase: 'Moon phase', sign: 'Moon sign', notes: 'Sign change & void' },
    enters: 'Enters',
    voidFrom: 'Void of course from',
    currentMonthTitle: (m, y) => `Moon calendar ${m} ${y}`,
    openMonth: (m, y) => `Full month: ${m} ${y}`,
    prevMonth: 'Previous month',
    nextMonth: 'Next month',
    monthsOfYear: (y) => `All months of ${y}`,
    nextMonthsTitle: 'The next twelve months',
    phasesTitle: 'The eight moon phases',
    phasesIntro: 'The Moon passes through all its phases in about 29.5 days. Each phase is an image – and a question you can ask yourself.',
    phases: {
      newMoon: {
        name: 'New moon',
        text: 'The Moon stands between Earth and Sun and cannot be seen. Many treat this dark phase like a blank page: a moment to pause and set an intention without having to prove anything yet.',
        question: 'What do I want to nurture consciously over the next four weeks?',
      },
      waxingCrescent: {
        name: 'Waxing crescent',
        text: 'The first thin sliver appears in the evening sky. Symbolically, this is the phase of first steps: ideas take shape but are still tender.',
        question: 'Which small step would make my intention visible today?',
      },
      firstQuarter: {
        name: 'First quarter',
        text: 'Half of the disc is lit. Symbolically, a moment of decision: where resistance shows up, you see what really matters to you.',
        question: 'What am I holding on to even though it slows me down?',
      },
      waxingGibbous: {
        name: 'Waxing gibbous',
        text: 'The Moon is almost full. A phase for fine-tuning: review, refine, keep going.',
        question: 'What still needs a little polish before I let it go?',
      },
      fullMoon: {
        name: 'Full moon',
        text: 'Sun and Moon face each other and the whole disc shines. Symbolically, a moment of clarity: feelings and connections stand out more sharply.',
        question: 'What has become clear to me over the past two weeks?',
      },
      waningGibbous: {
        name: 'Waning gibbous',
        text: 'The light begins to fade. A phase for sharing and sorting: let what you have experienced settle.',
        question: 'Which insight would I like to share with someone?',
      },
      lastQuarter: {
        name: 'Last quarter',
        text: 'Half of the disc is lit again, this time the other side. A time for taking stock and clearing out.',
        question: 'What can I close or let go of?',
      },
      waningCrescent: {
        name: 'Waning crescent',
        text: 'Only a fine sliver remains in the morning sky. Symbolically, the quiet time before a new beginning: rest, look back, make room for stillness.',
        question: 'What am I grateful for in this cycle?',
      },
    },
    signsTitle: 'The Moon in the twelve signs',
    signsIntro: 'Every two to three days the Moon changes sign. In astrology, the sign colors the mood – use it as inspiration, not as a rule.',
    signs: {
      aries: {
        text: 'Drive and directness. Impulses come quickly – a good moment to notice them before you act.',
        question: 'What do I want to stand up for today?',
      },
      taurus: {
        text: 'Calm, sensuality and steadiness. An invitation to slow down and notice what grounds you.',
        question: 'What gives me a sense of security right now?',
      },
      gemini: {
        text: 'Curiosity, conversation and many thoughts at once. Good for writing ideas down and letting conversations sink in.',
        question: 'Which question is on my mind the most?',
      },
      cancer: {
        text: 'In its own sign the Moon stands for feelings, home and care. A moment to turn inward and listen.',
        question: 'Where and with whom do I feel at home?',
      },
      leo: { text: 'Expression, warmth and the wish to be seen.', question: 'What would I like to show that I usually hold back?' },
      virgo: { text: 'Attention turns to order, details and everyday life.', question: 'Which small habit is good for me – and which no longer is?' },
      libra: { text: 'Relationships, balance and beauty come into focus.', question: 'Where would I like more balance between giving and receiving?' },
      scorpio: { text: 'Depth, intensity and honesty with yourself.', question: 'Which feeling do I want to admit to myself honestly?' },
      sagittarius: { text: 'Wide horizons, questions of meaning and an appetite for the new.', question: 'What gives my everyday life meaning right now?' },
      capricorn: { text: 'Structure, responsibility and long-term goals.', question: 'Which goal deserves my patience today?' },
      aquarius: { text: 'Freedom, ideas, community and a fresh view from outside.', question: 'Where would I like to break with my usual routine?' },
      pisces: { text: 'Imagination, compassion and dreams.', question: 'What are my dreams or daydreams showing me right now?' },
    },
    voidTitle: 'What is a void-of-course Moon?',
    voidText:
      'The Moon is void of course from its last exact major aspect – conjunction, sextile, square, trine or opposition to the Sun or a planet out to Pluto – until it enters the next sign. Traditionally it is seen as a time to pause rather than to start something new. Take that as an invitation, not a rule.',
    faqTitle: 'Moon calendar FAQ',
    faq: [
      {
        question: 'How is the moon calendar calculated?',
        answer:
          'Every value is calculated astronomically, not written by hand or by an AI: phases, illumination and Moon signs come from a precise ephemeris model. The Moon sign is the Moon’s position in the tropical zodiac. All times are for the Europe/Zurich time zone (CET/CEST).',
      },
      {
        question: 'What does the Moon sign of a day mean?',
        answer:
          'The Moon travels through all twelve signs in about 27.3 days and changes sign every two to three days. In astrology, the sign colors the mood of the day. We use it as a prompt for self-reflection – with a question for your journal.',
      },
      {
        question: 'What does void of course mean?',
        answer:
          'It is the time between the Moon’s last exact major aspect to the Sun or a planet and its entry into the next sign. It lasts from a few minutes to more than a day. Traditionally it is a phase for pausing – see it as an invitation, not a rule.',
      },
      {
        question: 'Can the moon calendar tell me what will happen?',
        answer:
          'No. It shows where the Moon is. What that means is symbolic: we see astrology and tarot as a mirror for your thoughts, not as prediction. For questions about health, money or legal matters it is no substitute for professional advice.',
      },
      {
        question: 'Why do the times differ from other calendars?',
        answer:
          'Many calendars use another time zone (such as UTC or US time) or define the void-of-course Moon differently. Our times are for Central Europe – Zurich, Berlin, Vienna – including daylight saving time.',
      },
    ],
    ctaTitle: 'Bring your question',
    ctaText: 'The Moon sets the mood, the cards add images. Draw cards for whatever is on your mind.',
    ctaButton: 'Start a tarot reading',
  },
  retro: {
    hubTitle: 'Retrograde planets',
    hubMetaTitle: (y) => `Retrograde Planets ${y}: Mercury Retrograde & More`,
    hubMetaDescription:
      'Which planets are retrograde right now? Every retrograde from Mercury to Pluto with dates, times and zodiac signs – calculated astronomically.',
    hubIntro:
      'Mercury retrograde – few astrological phases are better known. Here you can see which planets are retrograde right now and when the next phases begin and end, calculated to the minute.',
    yearTitle: (y) => `Retrograde planets ${y}`,
    yearMetaTitle: (y) => `Retrograde Planets ${y}: Mercury Retrograde & All Dates`,
    yearMetaDescription: (y) =>
      `Mercury retrograde ${y} and every other retrograde: dates, times, signs and degrees from Mercury to Pluto – calculated astronomically.`,
    yearIntro: (y) =>
      `Every retrograde phase of ${y} at a glance – including those that began the year before or end the year after. Including the retrograde and direct stations, zodiac sign and degree.`,
    nowTitle: 'Retrograde right now',
    nowNone: 'No planet is retrograde at the moment.',
    until: 'until',
    whatTitle: 'What does retrograde mean?',
    whatText: [
      'Seen from Earth, planets sometimes seem to stop and move backwards through the zodiac for a while. It is an optical effect: Earth overtakes an outer planet on its orbit – or is overtaken by Mercury and Venus – and the angle of view shifts.',
      'The moment a planet seems to stand still and turn is called a station: first the retrograde station, weeks or months later the direct station. The dates on this page are calculated astronomically.',
      'In astrology retrograde phases are seen as times for review. We treat them as a prompt for reflection, not a prediction: nothing has to go wrong just because Mercury is retrograde.',
    ],
    planetsTitle: 'The planets and their retrogrades',
    planets: {
      mercury: {
        name: 'Mercury',
        note: 'Thinking, language, communication. Retrograde about three times a year for roughly three weeks – a reason to review plans, reread what was said and pick up old threads.',
      },
      venus: {
        name: 'Venus',
        note: 'Relationships, values, pleasure. Retrograde only every 18 months or so for about six weeks – time to check what is truly valuable to you.',
      },
      mars: {
        name: 'Mars',
        note: 'Drive and assertiveness. Retrograde roughly every 26 months for a little over two months – an image of energy turned inwards: rethink strategies rather than push ahead.',
      },
      jupiter: {
        name: 'Jupiter',
        note: 'Growth, meaning, confidence. Retrograde for about four months every year – an invitation to reflect on your own beliefs.',
      },
      saturn: {
        name: 'Saturn',
        note: 'Structure, responsibility, time. Retrograde for about four and a half months a year – time to look honestly at commitments and limits.',
      },
      uranus: { name: 'Uranus', note: 'Change and freedom. Retrograde for about five months a year – a chance to ask where you would like more inner freedom.' },
      neptune: {
        name: 'Neptune',
        note: 'Imagination, intuition, longing. Retrograde for around five months a year – a symbol for telling ideals from illusions.',
      },
      pluto: {
        name: 'Pluto',
        note: 'Depth and transformation. Retrograde for five to six months every year – a reason to think about what you would like to transform.',
      },
    },
    overviewTitle: (y) => `${y} at a glance`,
    tableCaption: (y) => `Retrograde phases in ${y}: start and end for each planet`,
    th: { planet: 'Planet', retrograde: 'Stations retrograde', direct: 'Stations direct' },
    stationRetrograde: 'Retrograde from',
    stationDirect: 'Direct from',
    none: (y) => `Not retrograde in ${y}.`,
    openYear: (y) => `All dates for ${y}`,
    yearsTitle: 'Retrograde planets by year',
    prevYear: 'Previous year',
    nextYear: 'Next year',
    faqTitle: 'Retrograde planets FAQ',
    faq: [
      {
        question: 'What does “Mercury retrograde” mean?',
        answer:
          'Seen from Earth, Mercury appears to move backwards for about three weeks, three or four times a year. Astrologically it is a phase for review: reread texts, clarify agreements, pick up what was left undone. A prompt for reflection, not a warning.',
      },
      {
        question: 'Do planets really move backwards?',
        answer:
          'No. Retrograde motion is an apparent movement caused by the different orbital speeds of Earth and the planet. The Sun and the Moon are never retrograde.',
      },
      {
        question: 'How accurate are the dates?',
        answer:
          'The stations are calculated to the minute from the planets’ geocentric ecliptic longitude. Slow planets such as Neptune or Pluto barely move for days around a station, so published times for them often differ by a few hours.',
      },
      {
        question: 'Should I avoid decisions during a retrograde?',
        answer:
          'We don’t set rules like that. A retrograde can be a reason to pause and review things. Decisions are best made with a clear head and, where needed, with professional advice – not by the calendar.',
      },
    ],
    ctaTitle: 'Time to look back',
    ctaText: 'Retrograde phases invite reflection. A tarot reading helps you sort your thoughts.',
    ctaButton: 'Start a tarot reading',
  },
}

const es: CalendarCopy = {
  navMoonCalendar: 'Calendario lunar',
  navRetrogrades: 'Planetas retrógrados',
  months: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
  timeNote: 'Todas las horas en hora de Europa Central (Zúrich, CET/CEST), calculadas astronómicamente.',
  related: {
    title: 'Sigue explorando',
    moonSigns: ['Signos lunares', 'Lo que tu signo lunar cuenta de tu mundo emocional.'],
    horoscopes: ['Horóscopos', 'Horóscopo diario y semanal para los doce signos.'],
    reading: ['Tirada de tarot', 'Saca cartas para tu pregunta y reflexiona sobre ellas.'],
    moonCalendar: ['Calendario lunar', 'Fases y signos lunares para cada día.'],
    retrogrades: ['Planetas retrógrados', 'Cuándo Mercurio, Venus y los demás están retrógrados.'],
  },
  moon: {
    hubTitle: 'Calendario lunar',
    hubMetaTitle: () => `Calendario lunar hoy: fase de la luna, luna llena y signo`,
    hubMetaDescription:
      'La Luna hoy y cada día: fase, signo lunar, horas de luna llena y luna nueva, calculadas astronómicamente y con preguntas para la autorreflexión.',
    hubIntro:
      '¿Dónde está la Luna hoy, cuándo es la próxima luna llena, por qué signo pasa? Nuestro calendario lunar se calcula astronómicamente y te invita a usar el ciclo lunar como espejo de tus estados de ánimo e intenciones.',
    monthTitle: (m, y) => `Calendario lunar de ${m} ${y}`,
    monthMetaTitle: (m, y) => `Calendario lunar ${m} ${y}: fases y corte de pelo`,
    monthMetaDescription: (m, y) =>
      `Calendario lunar de ${m} ${y}: luna llena, nueva y cuartos con hora exacta, signo lunar de cada día y días favorables para cortarse el pelo.`,
    monthIntro: (m, y) =>
      `Todas las fases y signos lunares de ${m} ${y}, día a día. Las fases principales llevan su hora exacta; los cambios de signo y la Luna vacía de curso aparecen en la última columna.`,
    todayTitle: 'La Luna hoy',
    phase: 'Fase lunar',
    sign: 'Signo lunar',
    illumination: 'iluminada',
    nextFull: 'Próxima luna llena',
    nextNew: 'Próxima luna nueva',
    question: 'Una pregunta para tu diario',
    mainPhasesTitle: (m, y) => `Las fases principales de ${m} ${y}`,
    phaseInSign: (p, s) => `${p} en ${s}`,
    tableTitle: (m, y) => `La Luna en ${m} ${y}, día a día`,
    tableCaption: (m, y) => `Fase lunar, iluminación y signo lunar de cada día de ${m} ${y}`,
    th: { day: 'Día', phase: 'Fase lunar', sign: 'Signo lunar', notes: 'Cambio y vacío de curso' },
    enters: 'Entra en',
    voidFrom: 'Vacía de curso desde',
    currentMonthTitle: (m, y) => `Calendario lunar de ${m} ${y}`,
    openMonth: (m, y) => `Mes completo: ${m} ${y}`,
    prevMonth: 'Mes anterior',
    nextMonth: 'Mes siguiente',
    monthsOfYear: (y) => `Todos los meses de ${y}`,
    nextMonthsTitle: 'Los próximos doce meses',
    phasesTitle: 'Las ocho fases lunares',
    phasesIntro: 'La Luna recorre todas sus fases en unos 29,5 días. Cada fase es una imagen y una pregunta que puedes hacerte.',
    phases: {
      newMoon: {
        name: 'Luna nueva',
        text: 'La Luna se sitúa entre la Tierra y el Sol y no se ve. Muchas personas viven esta fase oscura como una página en blanco: un momento para detenerse y formular una intención sin tener que demostrar nada todavía.',
        question: '¿Qué quiero cuidar conscientemente en las próximas cuatro semanas?',
      },
      waxingCrescent: {
        name: 'Luna creciente',
        text: 'Aparece el primer filo de luz en el cielo del atardecer. Simbólicamente, la fase de los primeros pasos: las ideas toman forma, pero aún son frágiles.',
        question: '¿Qué pequeño paso haría visible hoy mi intención?',
      },
      firstQuarter: {
        name: 'Cuarto creciente',
        text: 'La mitad del disco está iluminada. En la imagen del ciclo lunar, un momento de decisión: donde aparece resistencia se ve lo que de verdad te importa.',
        question: '¿A qué me aferro aunque me frene?',
      },
      waxingGibbous: {
        name: 'Gibosa creciente',
        text: 'La Luna está casi llena. Una fase para ajustar: revisar, pulir, perseverar.',
        question: '¿Qué necesita todavía un último retoque antes de soltarlo?',
      },
      fullMoon: {
        name: 'Luna llena',
        text: 'El Sol y la Luna se miran de frente y todo el disco brilla. Simbólicamente, un momento de claridad: los sentimientos y las conexiones se perciben con más nitidez.',
        question: '¿Qué se me ha aclarado en las últimas dos semanas?',
      },
      waningGibbous: {
        name: 'Gibosa menguante',
        text: 'La luz empieza a disminuir. Una fase para compartir y ordenar: deja que lo vivido se asiente.',
        question: '¿Qué aprendizaje me gustaría compartir con alguien?',
      },
      lastQuarter: {
        name: 'Cuarto menguante',
        text: 'De nuevo la mitad del disco está iluminada, esta vez el otro lado. Una imagen para hacer balance y despejar.',
        question: '¿Qué puedo cerrar o dejar ir?',
      },
      waningCrescent: {
        name: 'Luna menguante',
        text: 'Solo queda un fino filo en el cielo del amanecer. Simbólicamente, el tiempo tranquilo antes de un nuevo comienzo: descansar, mirar atrás, permitir el vacío.',
        question: '¿Qué agradezco de este ciclo?',
      },
    },
    signsTitle: 'La Luna en los doce signos',
    signsIntro: 'Cada dos o tres días la Luna cambia de signo. En astrología el signo tiñe el ambiente: tómalo como inspiración, no como norma.',
    signs: {
      aries: {
        text: 'Impulso y franqueza. Los impulsos llegan rápido: buen momento para notarlos antes de actuar.',
        question: '¿Qué quiero defender hoy?',
      },
      taurus: {
        text: 'Calma, sensualidad y constancia. Una invitación a ir más despacio y fijarte en lo que te sostiene.',
        question: '¿Qué me da seguridad ahora mismo?',
      },
      gemini: {
        text: 'Curiosidad, conversación y muchos pensamientos a la vez. Ideal para anotar ideas y dejar que las conversaciones resuenen.',
        question: '¿Qué pregunta me ocupa más en este momento?',
      },
      cancer: {
        text: 'En su propio signo, la Luna habla de emociones, hogar y cuidado. Un momento para escuchar hacia dentro.',
        question: '¿Dónde y con quién me siento en casa?',
      },
      leo: { text: 'Expresión, calidez y el deseo de ser visto.', question: '¿Qué me gustaría mostrar que normalmente me guardo?' },
      virgo: { text: 'La atención se dirige al orden, los detalles y lo cotidiano.', question: '¿Qué pequeño hábito me hace bien y cuál ya no?' },
      libra: { text: 'Las relaciones, el equilibrio y la belleza pasan a primer plano.', question: '¿Dónde deseo más equilibrio entre dar y recibir?' },
      scorpio: { text: 'Profundidad, intensidad y honestidad contigo.', question: '¿Qué sentimiento quiero reconocerme con sinceridad?' },
      sagittarius: { text: 'Horizontes amplios, preguntas de sentido y ganas de algo nuevo.', question: '¿Qué da sentido a mi día a día ahora?' },
      capricorn: { text: 'Estructura, responsabilidad y metas a largo plazo.', question: '¿Qué meta merece hoy mi paciencia?' },
      aquarius: { text: 'Libertad, ideas, comunidad y una mirada fresca desde fuera.', question: '¿Dónde quiero hacer algo distinto de lo habitual?' },
      pisces: { text: 'Imaginación, compasión y sueños.', question: '¿Qué me muestran ahora mis sueños o ensoñaciones?' },
    },
    voidTitle: '¿Qué es la Luna vacía de curso?',
    voidText:
      'La Luna está vacía de curso desde su último aspecto mayor exacto – conjunción, sextil, cuadratura, trígono u oposición al Sol o a un planeta hasta Plutón – hasta que entra en el signo siguiente. Tradicionalmente se considera un tiempo para hacer una pausa más que para empezar algo. Tómalo como una invitación, no como una regla.',
    faqTitle: 'Preguntas frecuentes sobre el calendario lunar',
    faq: [
      {
        question: '¿Cómo se calcula el calendario lunar?',
        answer:
          'Todos los valores se calculan astronómicamente; no los escribe una persona ni una IA: fases, iluminación y signos lunares proceden de un modelo de efemérides preciso. El signo lunar es la posición de la Luna en el zodiaco tropical. Todas las horas corresponden a la zona horaria Europa/Zúrich (CET/CEST).',
      },
      {
        question: '¿Qué significa el signo lunar de un día?',
        answer:
          'La Luna recorre los doce signos en unos 27,3 días y cambia de signo cada dos o tres días.  En astrología el signo tiñe el ambiente del día. Lo usamos como punto de partida para la autorreflexión, con una pregunta para tu diario.',
      },
      {
        question: '¿Qué significa «vacía de curso»?',
        answer:
          'Es el tiempo entre el último aspecto mayor exacto de la Luna al Sol o a un planeta y su entrada en el signo siguiente. Dura desde unos minutos hasta más de un día. Tradicionalmente es una fase para detenerse: tómalo como una invitación, no como una regla.',
      },
      {
        question: '¿Puede el calendario lunar decirme qué va a pasar?',
        answer:
          'No. Muestra dónde está la Luna. Su significado es simbólico: entendemos la astrología y el tarot como un espejo de tus pensamientos, no como predicción. Para cuestiones de salud, dinero o asuntos legales no sustituye el consejo profesional.',
      },
      {
        question: '¿Por qué las horas difieren de otros calendarios?',
        answer:
          'Muchos calendarios usan otra zona horaria (por ejemplo UTC u hora de EE. UU.) o definen la Luna vacía de curso de otra manera. Nuestras horas son para Europa Central, horario de verano incluido.',
      },
    ],
    ctaTitle: '¿Tienes una pregunta?',
    ctaText: 'La Luna marca el ambiente; las cartas aportan imágenes. Saca cartas sobre lo que te ocupa ahora.',
    ctaButton: 'Empezar una tirada',
  },
  retro: {
    hubTitle: 'Planetas retrógrados',
    hubMetaTitle: (y) => `Planetas retrógrados ${y}: Mercurio retrógrado y más`,
    hubMetaDescription:
      '¿Qué planetas están retrógrados ahora? Todas las retrogradaciones de Mercurio a Plutón con fechas, horas y signos, calculadas astronómicamente.',
    hubIntro:
      'Mercurio retrógrado: pocas configuraciones son tan conocidas. Aquí ves qué planetas están retrógrados ahora y cuándo empiezan y terminan las próximas fases, calculado al minuto.',
    yearTitle: (y) => `Planetas retrógrados ${y}`,
    yearMetaTitle: (y) => `Planetas retrógrados ${y}: Mercurio retrógrado y fechas`,
    yearMetaDescription: (y) =>
      `Mercurio retrógrado ${y} y todas las demás retrogradaciones: fechas, horas, signos y grados de Mercurio a Plutón, calculados astronómicamente.`,
    yearIntro: (y) =>
      `Todas las fases retrógradas de ${y} de un vistazo, también las que empezaron el año anterior o terminan el siguiente. Con estación retrógrada y estación directa, signo y grado.`,
    nowTitle: 'Retrógrados ahora',
    nowNone: 'En este momento ningún planeta está retrógrado.',
    until: 'hasta',
    whatTitle: '¿Qué significa retrógrado?',
    whatText: [
      'Vistos desde la Tierra, los planetas a veces parecen detenerse y recorrer el zodiaco hacia atrás durante un tiempo. Es un efecto óptico: la Tierra adelanta a un planeta exterior en su órbita – o es adelantada por Mercurio y Venus – y el ángulo de visión cambia.',
      'El momento en que un planeta parece quedarse quieto y dar la vuelta se llama estación: primero la estación retrógrada y, semanas o meses después, la estación directa. Las fechas de esta página se calculan astronómicamente.',
      'En astrología las fases retrógradas se consideran tiempos de revisión.  Las entendemos como una invitación a reflexionar, no como una predicción: nada tiene por qué salir mal solo porque Mercurio esté retrógrado.',
    ],
    planetsTitle: 'Los planetas y sus retrogradaciones',
    planets: {
      mercury: {
        name: 'Mercurio',
        note: 'Pensamiento, lenguaje, comunicación. Retrógrado unas tres veces al año durante unas tres semanas: una ocasión para revisar planes, releer lo dicho y retomar hilos.',
      },
      venus: {
        name: 'Venus',
        note: 'Relaciones, valores, disfrute. Retrógrada solo cada 18 meses aproximadamente, durante unas seis semanas: tiempo para ver qué es valioso de verdad para ti.',
      },
      mars: {
        name: 'Marte',
        note: 'Impulso y determinación. Retrógrado cada 26 meses aproximadamente durante algo más de dos meses: una imagen de energía que se vuelve hacia dentro; repensar estrategias en vez de avanzar a toda costa.',
      },
      jupiter: {
        name: 'Júpiter',
        note: 'Crecimiento, sentido, confianza. Retrógrado unos cuatro meses cada año: una invitación a reflexionar sobre tus convicciones.',
      },
      saturn: {
        name: 'Saturno',
        note: 'Estructura, responsabilidad, tiempo. Retrógrado unos cuatro meses y medio al año: tiempo para mirar con honestidad compromisos y límites.',
      },
      uranus: { name: 'Urano', note: 'Cambio y libertad. Retrógrado unos cinco meses al año: una mirada a dónde quieres liberarte por dentro.' },
      neptune: { name: 'Neptuno', note: 'Imaginación, intuición, anhelo. Retrógrado unos cinco meses al año: una imagen para separar ideales de ilusiones.' },
      pluto: {
        name: 'Plutón',
        note: 'Profundidad y transformación. Retrógrado cinco o seis meses cada año: una ocasión para pensar en lo que quieres transformar.',
      },
    },
    overviewTitle: (y) => `Resumen ${y}`,
    tableCaption: (y) => `Fases retrógradas en ${y}: inicio y fin por planeta`,
    th: { planet: 'Planeta', retrograde: 'Estación retrógrada', direct: 'Estación directa' },
    stationRetrograde: 'Retrógrado desde',
    stationDirect: 'Directo desde',
    none: (y) => `Sin retrogradación en ${y}.`,
    openYear: (y) => `Todas las fechas de ${y}`,
    yearsTitle: 'Planetas retrógrados por año',
    prevYear: 'Año anterior',
    nextYear: 'Año siguiente',
    faqTitle: 'Preguntas frecuentes sobre planetas retrógrados',
    faq: [
      {
        question: '¿Qué significa «Mercurio retrógrado»?',
        answer:
          'Visto desde la Tierra, Mercurio parece retroceder durante unas tres semanas, tres o cuatro veces al año. En astrología es una fase de revisión: releer textos, aclarar acuerdos, retomar lo pendiente. Una imagen para reflexionar, no una advertencia.',
      },
      {
        question: '¿De verdad los planetas retroceden?',
        answer:
          'No. El movimiento retrógrado es aparente y se debe a las distintas velocidades orbitales de la Tierra y del planeta. El Sol y la Luna nunca están retrógrados.',
      },
      {
        question: '¿Qué precisión tienen las fechas?',
        answer:
          'Las estaciones se calculan al minuto a partir de la longitud eclíptica geocéntrica de los planetas. Los planetas lentos como Neptuno o Plutón apenas se mueven durante días alrededor de la estación, por eso las horas publicadas suelen diferir en algunas horas.',
      },
      {
        question: '¿Debo evitar decisiones durante una retrogradación?',
        answer:
          'No damos reglas de ese tipo. Una fase retrógrada puede ser una ocasión para detenerse y revisar. Las decisiones se toman mejor con la mente clara y, cuando haga falta, con asesoramiento profesional, no según el calendario.',
      },
    ],
    ctaTitle: 'Momento de mirar atrás',
    ctaText: 'Las fases retrógradas invitan a reflexionar. Una tirada de tarot te ayuda a ordenar tus pensamientos.',
    ctaButton: 'Empezar una tirada',
  },
}

const it: CalendarCopy = {
  navMoonCalendar: 'Calendario lunare',
  navRetrogrades: 'Pianeti retrogradi',
  months: ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'],
  timeNote: "Tutti gli orari in ora dell'Europa centrale (Zurigo, CET/CEST), calcolati astronomicamente.",
  related: {
    title: 'Continua a esplorare',
    moonSigns: ['Segni lunari', 'Che cosa racconta il tuo segno lunare del tuo mondo emotivo.'],
    horoscopes: ['Oroscopi', 'Oroscopo del giorno e della settimana per tutti i dodici segni.'],
    reading: ['Lettura dei tarocchi', 'Pesca le carte per la tua domanda e rifletti.'],
    moonCalendar: ['Calendario lunare', 'Fasi e segni lunari per ogni giorno.'],
    retrogrades: ['Pianeti retrogradi', 'Quando Mercurio, Venere e gli altri sono retrogradi.'],
  },
  moon: {
    hubTitle: 'Calendario lunare',
    hubMetaTitle: () => `Calendario lunare oggi: fase lunare, luna piena e segno`,
    hubMetaDescription:
      'La Luna oggi e ogni giorno: fase, segno lunare, orari di luna piena e luna nuova, calcolati astronomicamente e con spunti di autoriflessione.',
    hubIntro:
      "Dove si trova la Luna oggi, quando sarà la prossima luna piena, in quale segno sta transitando? Il nostro calendario lunare è calcolato astronomicamente e ti invita a usare il ciclo lunare come specchio dei tuoi stati d'animo e delle tue intenzioni.",
    monthTitle: (m, y) => `Calendario lunare ${m} ${y}`,
    monthMetaTitle: (m, y) => `Calendario lunare ${m} ${y}: fasi e taglio capelli`,
    monthMetaDescription: (m, y) =>
      `Calendario lunare di ${m} ${y}: lune piene, nuove e quarti con orario esatto, segno lunare del giorno e giorni favorevoli per il taglio dei capelli.`,
    monthIntro: (m, y) =>
      `Tutte le fasi e i segni lunari di ${m} ${y}, giorno per giorno. Le fasi principali hanno l'orario esatto; cambi di segno e Luna fuori corso sono nell'ultima colonna.`,
    todayTitle: 'La Luna oggi',
    phase: 'Fase lunare',
    sign: 'Segno lunare',
    illumination: 'illuminata',
    nextFull: 'Prossima luna piena',
    nextNew: 'Prossima luna nuova',
    question: 'Una domanda per il tuo diario',
    mainPhasesTitle: (m, y) => `Le fasi principali di ${m} ${y}`,
    phaseInSign: (p, s) => `${p} in ${s}`,
    tableTitle: (m, y) => `La Luna a ${m} ${y}, giorno per giorno`,
    tableCaption: (m, y) => `Fase lunare, illuminazione e segno lunare per ogni giorno di ${m} ${y}`,
    th: { day: 'Giorno', phase: 'Fase lunare', sign: 'Segno lunare', notes: 'Cambio e fuori corso' },
    enters: 'Entra in',
    voidFrom: 'Fuori corso dalle',
    currentMonthTitle: (m, y) => `Calendario lunare ${m} ${y}`,
    openMonth: (m, y) => `Mese intero: ${m} ${y}`,
    prevMonth: 'Mese precedente',
    nextMonth: 'Mese successivo',
    monthsOfYear: (y) => `Tutti i mesi del ${y}`,
    nextMonthsTitle: 'I prossimi dodici mesi',
    phasesTitle: 'Le otto fasi lunari',
    phasesIntro: 'La Luna attraversa tutte le sue fasi in circa 29,5 giorni. Ogni fase è un’immagine e una domanda che puoi porti.',
    phases: {
      newMoon: {
        name: 'Luna nuova',
        text: 'La Luna si trova tra la Terra e il Sole e resta invisibile. Molti vivono questa fase buia come una pagina bianca: un momento per fermarsi e formulare un’intenzione, senza dover ancora dimostrare nulla.',
        question: 'Che cosa voglio coltivare consapevolmente nelle prossime quattro settimane?',
      },
      waxingCrescent: {
        name: 'Luna crescente',
        text: 'La prima sottile falce compare nel cielo della sera. Simbolicamente è la fase dei primi passi: le idee prendono forma, ma sono ancora delicate.',
        question: 'Quale piccolo passo renderebbe visibile oggi la mia intenzione?',
      },
      firstQuarter: {
        name: 'Primo quarto',
        text: 'Metà del disco è illuminata. Nell’immagine del ciclo lunare è un momento di scelta: dove emerge una resistenza si vede che cosa conta davvero per te.',
        question: 'A che cosa mi aggrappo anche se mi frena?',
      },
      waxingGibbous: {
        name: 'Luna gibbosa crescente',
        text: 'La Luna è quasi piena. Una fase per mettere a punto: verificare, rifinire, perseverare.',
        question: 'Che cosa ha ancora bisogno di un ultimo ritocco prima che io lo lasci andare?',
      },
      fullMoon: {
        name: 'Luna piena',
        text: 'Sole e Luna si fronteggiano e tutto il disco risplende. Simbolicamente è un momento di chiarezza: emozioni e legami emergono con più nitidezza.',
        question: 'Che cosa mi è diventato chiaro nelle ultime due settimane?',
      },
      waningGibbous: {
        name: 'Luna gibbosa calante',
        text: 'La luce comincia a diminuire. Una fase per condividere e riordinare: lascia che ciò che hai vissuto si sedimenti.',
        question: 'Quale intuizione vorrei condividere con qualcuno?',
      },
      lastQuarter: {
        name: 'Ultimo quarto',
        text: 'Di nuovo metà del disco è illuminata, questa volta l’altro lato. Un’immagine per fare il punto e fare ordine.',
        question: 'Che cosa posso chiudere o lasciar andare?',
      },
      waningCrescent: {
        name: 'Luna calante',
        text: 'Resta solo una sottile falce nel cielo del mattino. Simbolicamente è il tempo quieto prima di un nuovo inizio: riposare, guardare indietro, accogliere il vuoto.',
        question: 'Per che cosa sono grato in questo ciclo?',
      },
    },
    signsTitle: 'La Luna nei dodici segni',
    signsIntro: "Ogni due o tre giorni la Luna cambia segno. In astrologia il segno colora l'atmosfera: prendilo come ispirazione, non come regola.",
    signs: {
      aries: {
        text: 'Slancio e schiettezza. Gli impulsi arrivano in fretta: un buon momento per notarli prima di agire.',
        question: 'Per che cosa voglio espormi oggi?',
      },
      taurus: {
        text: 'Calma, sensualità e costanza. Un invito a rallentare e a notare ciò che ti dà stabilità.',
        question: 'Che cosa mi dà sicurezza in questo momento?',
      },
      gemini: {
        text: 'Curiosità, dialogo e tanti pensieri insieme. Ideale per annotare idee e lasciar risuonare le conversazioni.',
        question: 'Quale domanda mi occupa di più adesso?',
      },
      cancer: {
        text: 'Nel proprio segno la Luna parla di emozioni, casa e cura. Un momento per ascoltarti dentro.',
        question: 'Dove e con chi mi sento a casa?',
      },
      leo: { text: 'Espressione, calore e il desiderio di essere visti.', question: 'Che cosa vorrei mostrare che di solito trattengo?' },
      virgo: { text: 'L’attenzione va all’ordine, ai dettagli e alla vita quotidiana.', question: 'Quale piccola abitudine mi fa bene e quale non me ne fa più?' },
      libra: { text: 'Relazioni, equilibrio e bellezza passano in primo piano.', question: 'Dove desidero più equilibrio tra dare e ricevere?' },
      scorpio: { text: 'Profondità, intensità e onestà con te stesso.', question: 'Quale emozione voglio ammettere sinceramente a me stesso?' },
      sagittarius: { text: 'Orizzonti ampi, domande di senso e voglia di novità.', question: 'Che cosa dà senso alla mia quotidianità ora?' },
      capricorn: { text: 'Struttura, responsabilità e obiettivi a lungo termine.', question: 'Quale obiettivo merita oggi la mia pazienza?' },
      aquarius: { text: 'Libertà, idee, comunità e uno sguardo nuovo dall’esterno.', question: 'Dove vorrei fare qualcosa di diverso dal solito?' },
      pisces: { text: 'Fantasia, compassione e sogni.', question: 'Che cosa mi mostrano ora i miei sogni o le mie fantasticherie?' },
    },
    voidTitle: 'Che cos’è la Luna fuori corso?',
    voidText:
      'La Luna è fuori corso dal suo ultimo aspetto maggiore esatto – congiunzione, sestile, quadratura, trigono o opposizione al Sole o a un pianeta fino a Plutone – fino al suo ingresso nel segno successivo. Tradizionalmente è considerata un tempo per fermarsi più che per iniziare qualcosa. Prendilo come un invito, non come una regola.',
    faqTitle: 'Domande frequenti sul calendario lunare',
    faq: [
      {
        question: 'Come viene calcolato il calendario lunare?',
        answer:
          'Tutti i valori sono calcolati astronomicamente, non scritti a mano né da un’IA: fasi, illuminazione e segni lunari provengono da un modello di effemeridi preciso. Il segno lunare è la posizione della Luna nello zodiaco tropicale. Tutti gli orari si riferiscono al fuso Europa/Zurigo (CET/CEST).',
      },
      {
        question: 'Che cosa significa il segno lunare di un giorno?',
        answer:
          'La Luna attraversa i dodici segni in circa 27,3 giorni e cambia segno ogni due o tre giorni. In astrologia il segno colora l’atmosfera della giornata. Lo usiamo come spunto di autoriflessione, con una domanda per il tuo diario.',
      },
      {
        question: 'Che cosa significa «fuori corso»?',
        answer:
          'È il tempo tra l’ultimo aspetto maggiore esatto della Luna al Sole o a un pianeta e il suo ingresso nel segno successivo. Dura da pochi minuti a più di un giorno. Tradizionalmente è una fase per fermarsi: consideralo un invito, non una regola.',
      },
      {
        question: 'Il calendario lunare può dirmi che cosa succederà?',
        answer:
          'No. Mostra dove si trova la Luna. Il significato è simbolico: intendiamo astrologia e tarocchi come uno specchio dei tuoi pensieri, non come previsione. Per questioni di salute, finanziarie o legali non sostituisce una consulenza professionale.',
      },
      {
        question: 'Perché gli orari differiscono da altri calendari?',
        answer:
          'Molti calendari usano un altro fuso orario (per esempio UTC o l’ora degli USA) o definiscono la Luna fuori corso in modo diverso. I nostri orari valgono per l’Europa centrale, ora legale compresa.',
      },
    ],
    ctaTitle: 'Fai la tua domanda alle carte',
    ctaText: "La Luna dà l'atmosfera, le carte aggiungono immagini. Pesca le carte su ciò che ti sta a cuore adesso.",
    ctaButton: 'Inizia una lettura',
  },
  retro: {
    hubTitle: 'Pianeti retrogradi',
    hubMetaTitle: (y) => `Pianeti retrogradi ${y}: Mercurio retrogrado e altri`,
    hubMetaDescription:
      'Quali pianeti sono retrogradi adesso? Tutte le retrogradazioni da Mercurio a Plutone con date, orari e segni, calcolate astronomicamente.',
    hubIntro:
      'Mercurio retrogrado: poche configurazioni sono così note. Qui vedi quali pianeti sono retrogradi adesso e quando iniziano e finiscono le prossime fasi, calcolate al minuto.',
    yearTitle: (y) => `Pianeti retrogradi ${y}`,
    yearMetaTitle: (y) => `Pianeti retrogradi ${y}: Mercurio retrogrado e date`,
    yearMetaDescription: (y) =>
      `Mercurio retrogrado ${y} e tutte le altre retrogradazioni: date, orari, segni e gradi da Mercurio a Plutone, calcolati astronomicamente.`,
    yearIntro: (y) =>
      `Tutte le fasi retrograde del ${y} in un colpo d'occhio, anche quelle iniziate l'anno prima o che finiscono l'anno dopo. Con stazione retrograda e stazione diretta, segno e grado.`,
    nowTitle: 'Retrogradi adesso',
    nowNone: 'Al momento nessun pianeta è retrogrado.',
    until: 'fino al',
    whatTitle: 'Che cosa significa retrogrado?',
    whatText: [
      'Visti dalla Terra, i pianeti a volte sembrano fermarsi e percorrere lo zodiaco all’indietro per un certo tempo. È un effetto ottico: la Terra sorpassa un pianeta esterno lungo la sua orbita – o viene sorpassata da Mercurio e Venere – e l’angolo di osservazione cambia.',
      'Il momento in cui un pianeta sembra fermarsi e invertire la rotta si chiama stazione: prima la stazione retrograda, settimane o mesi dopo la stazione diretta. Le date di questa pagina sono calcolate astronomicamente.',
      'In astrologia le fasi retrograde sono considerate tempi di revisione. Le intendiamo come uno spunto di riflessione, non come previsione: nulla deve andare storto solo perché Mercurio è retrogrado.',
    ],
    planetsTitle: 'I pianeti e le loro retrogradazioni',
    planets: {
      mercury: {
        name: 'Mercurio',
        note: 'Pensiero, linguaggio, comunicazione. Retrogrado circa tre volte l’anno per circa tre settimane: un’occasione per rivedere i piani, rileggere ciò che è stato detto e riprendere vecchi fili.',
      },
      venus: {
        name: 'Venere',
        note: 'Relazioni, valori, piacere. Retrograda solo ogni 18 mesi circa, per circa sei settimane: tempo per capire che cosa ha davvero valore per te.',
      },
      mars: {
        name: 'Marte',
        note: 'Slancio e determinazione. Retrogrado circa ogni 26 mesi per poco più di due mesi: un’immagine di energia rivolta all’interno; ripensare le strategie invece di forzare.',
      },
      jupiter: { name: 'Giove', note: 'Crescita, senso, fiducia. Retrogrado circa quattro mesi ogni anno: un invito a riflettere sulle tue convinzioni.' },
      saturn: {
        name: 'Saturno',
        note: 'Struttura, responsabilità, tempo. Retrogrado circa quattro mesi e mezzo all’anno: tempo per guardare con onestà impegni e limiti.',
      },
      uranus: { name: 'Urano', note: 'Cambiamento e libertà. Retrogrado circa cinque mesi all’anno: uno sguardo su dove vuoi liberarti interiormente.' },
      neptune: {
        name: 'Nettuno',
        note: 'Fantasia, intuizione, nostalgia. Retrogrado circa cinque mesi all’anno: un’immagine per distinguere ideali e illusioni.',
      },
      pluto: {
        name: 'Plutone',
        note: 'Profondità e trasformazione. Retrogrado cinque o sei mesi ogni anno: un’occasione per pensare a ciò che vorresti trasformare.',
      },
    },
    overviewTitle: (y) => `Panoramica ${y}`,
    tableCaption: (y) => `Fasi retrograde nel ${y}: inizio e fine per pianeta`,
    th: { planet: 'Pianeta', retrograde: 'Stazione retrograda', direct: 'Stazione diretta' },
    stationRetrograde: 'Retrogrado dal',
    stationDirect: 'Diretto dal',
    none: (y) => `Non retrogrado nel ${y}.`,
    openYear: (y) => `Tutte le date del ${y}`,
    yearsTitle: 'Pianeti retrogradi per anno',
    prevYear: 'Anno precedente',
    nextYear: 'Anno successivo',
    faqTitle: 'Domande frequenti sui pianeti retrogradi',
    faq: [
      {
        question: 'Che cosa significa «Mercurio retrogrado»?',
        answer:
          'Visto dalla Terra, Mercurio sembra muoversi all’indietro per circa tre settimane, tre o quattro volte l’anno. In astrologia è una fase di revisione: rileggere testi, chiarire accordi, riprendere ciò che è rimasto in sospeso. Un’immagine per riflettere, non un avvertimento.',
      },
      {
        question: 'I pianeti vanno davvero all’indietro?',
        answer:
          'No. Il moto retrogrado è apparente e nasce dalle diverse velocità orbitali della Terra e del pianeta. Il Sole e la Luna non sono mai retrogradi.',
      },
      {
        question: 'Quanto sono precise le date?',
        answer:
          'Le stazioni sono calcolate al minuto dalla longitudine eclittica geocentrica dei pianeti. I pianeti lenti come Nettuno o Plutone si muovono appena per giorni attorno alla stazione, quindi gli orari pubblicati spesso differiscono di alcune ore.',
      },
      {
        question: 'Devo evitare decisioni durante una retrogradazione?',
        answer:
          'Non diamo regole di questo tipo. Una fase retrograda può essere un’occasione per fermarsi e verificare. Le decisioni si prendono meglio a mente lucida e, se serve, con una consulenza professionale, non in base al calendario.',
      },
    ],
    ctaTitle: 'Tempo di guardare indietro',
    ctaText: 'Le fasi retrograde invitano alla riflessione. Una lettura dei tarocchi ti aiuta a riordinare i pensieri.',
    ctaButton: 'Inizia una lettura',
  },
}

const fr: CalendarCopy = {
  navMoonCalendar: 'Calendrier lunaire',
  navRetrogrades: 'Planètes rétrogrades',
  months: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
  timeNote: "Toutes les heures sont données à l'heure d'Europe centrale (Zurich, CET/CEST) et calculées astronomiquement.",
  related: {
    title: 'Continuer la découverte',
    moonSigns: ['Signes lunaires', 'Ce que ton signe lunaire dit de ton monde émotionnel.'],
    horoscopes: ['Horoscopes', 'Horoscope du jour et de la semaine pour les douze signes.'],
    reading: ['Tirage de tarot', 'Tire les cartes sur ta question et prends le temps d’y réfléchir.'],
    moonCalendar: ['Calendrier lunaire', 'Phases et signes lunaires pour chaque jour.'],
    retrogrades: ['Planètes rétrogrades', 'Quand Mercure, Vénus et les autres sont rétrogrades.'],
  },
  moon: {
    hubTitle: 'Calendrier lunaire',
    hubMetaTitle: () => `Calendrier lunaire du jour : phase, pleine lune, signe`,
    hubMetaDescription:
      "La Lune aujourd'hui et chaque jour : phase, signe lunaire, heures de pleine et de nouvelle lune, calculées astronomiquement, avec des pistes de réflexion.",
    hubIntro:
      "Où se trouve la Lune aujourd'hui, quand aura lieu la prochaine pleine lune, quel signe traverse-t-elle ? Notre calendrier lunaire est calculé astronomiquement et t'invite à utiliser le cycle lunaire comme un miroir de tes humeurs et de tes intentions.",
    monthTitle: (m, y) => `Calendrier lunaire ${m} ${y}`,
    monthMetaTitle: (m, y) => `Calendrier lunaire ${m} ${y} : phases et cheveux`,
    monthMetaDescription: (m, y) =>
      `Calendrier lunaire ${m} ${y} : pleines et nouvelles lunes à l'heure près, signe lunaire du jour et jours favorables pour se couper les cheveux.`,
    monthIntro: (m, y) =>
      `Toutes les phases et tous les signes lunaires en ${m} ${y}, jour après jour. Les phases principales sont indiquées avec leur heure exacte ; les changements de signe et la Lune vide de course figurent dans la dernière colonne.`,
    todayTitle: "La Lune aujourd'hui",
    phase: 'Phase lunaire',
    sign: 'Signe lunaire',
    illumination: 'éclairée',
    nextFull: 'Prochaine pleine lune',
    nextNew: 'Prochaine nouvelle lune',
    question: 'Une question pour ton journal',
    mainPhasesTitle: (m, y) => `Les phases principales en ${m} ${y}`,
    phaseInSign: (p, s) => `${p} en ${s}`,
    tableTitle: (m, y) => `La Lune en ${m} ${y}, jour après jour`,
    tableCaption: (m, y) => `Phase lunaire, illumination et signe lunaire, jour par jour, en ${m} ${y}`,
    th: { day: 'Jour', phase: 'Phase lunaire', sign: 'Signe lunaire', notes: 'Changement de signe et Lune vide de course' },
    enters: 'Entre en',
    voidFrom: 'Vide de course dès',
    currentMonthTitle: (m, y) => `Calendrier lunaire ${m} ${y}`,
    openMonth: (m, y) => `Tout le mois : ${m} ${y}`,
    prevMonth: 'Mois précédent',
    nextMonth: 'Mois suivant',
    monthsOfYear: (y) => `Tous les mois de ${y}`,
    nextMonthsTitle: 'Les douze prochains mois',
    phasesTitle: 'Les huit phases de la Lune',
    phasesIntro: 'La Lune parcourt toutes ses phases en 29,5 jours environ. Chaque phase est une image – et une question que tu peux te poser.',
    phases: {
      newMoon: {
        name: 'Nouvelle lune',
        text: "La Lune se trouve entre la Terre et le Soleil et reste invisible. Beaucoup vivent cette phase sombre comme une page blanche : un moment pour s'arrêter et formuler une intention, sans rien devoir prouver encore.",
        question: 'Que veux-je cultiver consciemment au cours des quatre prochaines semaines ?',
      },
      waxingCrescent: {
        name: 'Premier croissant',
        text: 'Le premier mince croissant apparaît dans le ciel du soir. Symboliquement, la phase des premiers pas : les idées prennent forme, mais restent fragiles.',
        question: "Quel petit pas rendrait mon intention visible aujourd'hui ?",
      },
      firstQuarter: {
        name: 'Premier quartier',
        text: "La moitié du disque est éclairée. Dans l'image du cycle lunaire, un moment de choix : là où surgit une résistance, tu vois ce qui compte vraiment pour toi.",
        question: "À quoi est-ce que je m'accroche alors que cela me freine ?",
      },
      waxingGibbous: {
        name: 'Lune gibbeuse croissante',
        text: 'La Lune est presque pleine. Une phase pour ajuster : vérifier, affiner, persévérer.',
        question: "Qu'est-ce qui a encore besoin d'une dernière retouche avant que je le laisse aller ?",
      },
      fullMoon: {
        name: 'Pleine lune',
        text: 'Le Soleil et la Lune se font face et tout le disque brille. Symboliquement, un moment de clarté : sentiments et liens apparaissent plus nettement.',
        question: "Qu'est-ce qui m'est apparu clairement ces deux dernières semaines ?",
      },
      waningGibbous: {
        name: 'Lune gibbeuse décroissante',
        text: 'La lumière commence à décroître. Une phase pour partager et mettre en ordre : laisse ce que tu as vécu se déposer.',
        question: "Quelle prise de conscience aimerais-je partager avec quelqu'un ?",
      },
      lastQuarter: {
        name: 'Dernier quartier',
        text: "De nouveau la moitié du disque est éclairée, cette fois de l'autre côté. Une image pour faire le bilan et ranger.",
        question: 'Que puis-je clore ou laisser partir ?',
      },
      waningCrescent: {
        name: 'Dernier croissant',
        text: "Il ne reste qu'un fin croissant dans le ciel du matin. Symboliquement, le temps calme avant un nouveau départ : se reposer, regarder en arrière, accueillir le vide.",
        question: 'De quoi suis-je reconnaissant dans ce cycle ?',
      },
    },
    signsTitle: 'La Lune dans les douze signes',
    signsIntro:
      "Tous les deux à trois jours, la Lune change de signe. En astrologie, le signe colore l'ambiance : prends-le comme une inspiration, pas comme une règle.",
    signs: {
      aries: {
        text: "Élan et franchise. Les impulsions arrivent vite : un bon moment pour les remarquer avant d'agir.",
        question: "Pour quoi ai-je envie de m'engager aujourd'hui ?",
      },
      taurus: {
        text: 'Calme, sensualité et constance. Une invitation à ralentir et à remarquer ce qui t’ancre.',
        question: "Qu'est-ce qui me donne de la sécurité en ce moment ?",
      },
      gemini: {
        text: 'Curiosité, échanges et mille pensées à la fois. Idéal pour noter des idées et laisser résonner les conversations.',
        question: 'Quelle question m’occupe le plus en ce moment ?',
      },
      cancer: {
        text: "Dans son propre signe, la Lune parle d'émotions, de foyer et de soin. Un moment pour écouter ce qui se passe en toi.",
        question: 'Où et avec qui est-ce que je me sens chez moi ?',
      },
      leo: { text: "Expression, chaleur et désir d'être vu.", question: "Qu'aimerais-je montrer de moi que je garde d'habitude pour moi ?" },
      virgo: {
        text: "L'attention se porte sur l'ordre, les détails et le quotidien.",
        question: 'Quelle petite habitude me fait du bien – et laquelle plus du tout ?',
      },
      libra: { text: 'Relations, équilibre et beauté passent au premier plan.', question: "Où ai-je besoin de plus d'équilibre entre donner et recevoir ?" },
      scorpio: { text: 'Profondeur, intensité et honnêteté envers toi-même.', question: "Quel sentiment ai-je envie de m'avouer honnêtement ?" },
      sagittarius: { text: 'Grands horizons, quête de sens et envie de nouveauté.', question: "Qu'est-ce qui donne du sens à mon quotidien en ce moment ?" },
      capricorn: { text: 'Structure, responsabilité et objectifs à long terme.', question: "Quel objectif mérite ma patience aujourd'hui ?" },
      aquarius: { text: "Liberté, idées, communauté et un regard neuf venu de l'extérieur.", question: "Où ai-je envie de faire autrement que d'habitude ?" },
      pisces: { text: 'Imagination, compassion et rêves.', question: 'Que me montrent mes rêves ou mes rêveries en ce moment ?' },
    },
    voidTitle: "Qu'est-ce que la Lune vide de course ?",
    voidText:
      "La Lune est vide de course (« void of course ») depuis son dernier aspect majeur exact – conjonction, sextile, carré, trigone ou opposition au Soleil ou à une planète jusqu'à Pluton – jusqu'à son entrée dans le signe suivant. Traditionnellement, c'est un temps pour faire une pause plutôt que pour commencer quelque chose. Vois-le comme une invitation, pas comme une règle.",
    faqTitle: 'Questions fréquentes sur le calendrier lunaire',
    faq: [
      {
        question: 'Comment le calendrier lunaire est-il calculé ?',
        answer:
          "Toutes les valeurs sont calculées astronomiquement, ni saisies à la main ni générées par une IA : phases, illumination et signes lunaires proviennent d'un modèle d'éphémérides précis. Le signe lunaire est la position de la Lune dans le zodiaque tropical. Toutes les heures sont données pour le fuseau Europe/Zurich (CET/CEST).",
      },
      {
        question: "Que signifie le signe lunaire d'une journée ?",
        answer:
          "La Lune traverse les douze signes en 27,3 jours environ et change de signe tous les deux à trois jours. En astrologie, le signe colore l'ambiance du jour. Nous l'utilisons comme piste de réflexion, avec une question pour ton journal.",
      },
      {
        question: 'Que signifie « Lune vide de course » ?',
        answer:
          "C'est le temps entre le dernier aspect majeur exact de la Lune au Soleil ou à une planète et son entrée dans le signe suivant. Il dure de quelques minutes à plus d'une journée. Traditionnellement, c'est une phase pour s'arrêter : vois-le comme une invitation, pas comme une règle.",
      },
      {
        question: 'Le calendrier lunaire peut-il me dire ce qui va arriver ?',
        answer:
          "Non. Il montre où se trouve la Lune. Sa signification est symbolique : nous voyons l'astrologie et le tarot comme un miroir de tes pensées, pas comme une prédiction. Pour la santé, l'argent ou les questions juridiques, il ne remplace pas un conseil professionnel.",
      },
      {
        question: "Pourquoi les heures diffèrent-elles d'autres calendriers ?",
        answer:
          "Beaucoup de calendriers utilisent un autre fuseau horaire (UTC ou heure des États-Unis, par exemple) ou définissent la Lune vide de course autrement. Nos heures valent pour l'Europe centrale, heure d'été comprise.",
      },
    ],
    ctaTitle: 'Pose ta question aux cartes',
    ctaText: "La Lune donne l'ambiance, les cartes apportent des images. Tire les cartes sur ce qui t'occupe en ce moment.",
    ctaButton: 'Commencer un tirage',
  },
  retro: {
    hubTitle: 'Planètes rétrogrades',
    hubMetaTitle: (y) => `Planètes rétrogrades ${y} : Mercure rétrograde & co`,
    hubMetaDescription:
      'Quelles planètes sont rétrogrades en ce moment ? Toutes les rétrogradations de Mercure à Pluton avec dates, heures et signes, calculées astronomiquement.',
    hubIntro:
      'Mercure rétrograde : peu de configurations sont aussi connues. Ici, tu vois quelles planètes sont rétrogrades en ce moment et quand commencent et finissent les prochaines phases, calculées à la minute près.',
    yearTitle: (y) => `Planètes rétrogrades ${y}`,
    yearMetaTitle: (y) => `Planètes rétrogrades ${y} : Mercure rétrograde, dates`,
    yearMetaDescription: (y) =>
      `Mercure rétrograde ${y} et toutes les autres rétrogradations : dates, heures, signes et degrés de Mercure à Pluton, calculés astronomiquement.`,
    yearIntro: (y) =>
      `Toutes les phases rétrogrades de ${y} en un coup d'œil, y compris celles qui ont commencé l'année précédente ou se terminent l'année suivante. Avec station rétrograde et station directe, signe et degré.`,
    nowTitle: 'Rétrogrades en ce moment',
    nowNone: "Aucune planète n'est rétrograde en ce moment.",
    until: "jusqu'au",
    whatTitle: 'Que signifie rétrograde ?',
    whatText: [
      "Vues de la Terre, les planètes semblent parfois s'arrêter puis reculer dans le zodiaque pendant un certain temps. C'est un effet d'optique : la Terre dépasse une planète extérieure sur son orbite – ou se fait dépasser par Mercure et Vénus – et l'angle de vue change.",
      "Le moment où une planète semble s'immobiliser puis faire demi-tour s'appelle une station : d'abord la station rétrograde, puis, des semaines ou des mois plus tard, la station directe. Les dates de cette page sont calculées astronomiquement.",
      'En astrologie, les phases rétrogrades sont vues comme des temps de relecture. Nous les considérons comme une invitation à réfléchir, pas comme une prédiction : rien ne va forcément mal tourner simplement parce que Mercure est rétrograde.',
    ],
    planetsTitle: 'Les planètes et leurs rétrogradations',
    planets: {
      mercury: {
        name: 'Mercure',
        note: 'Pensée, langage, échanges. Rétrograde environ trois fois par an pendant trois semaines : une occasion de revoir ses projets, de relire ce qui a été dit et de reprendre d’anciens fils.',
      },
      venus: {
        name: 'Vénus',
        note: 'Relations, valeurs, plaisir. Rétrograde seulement tous les 18 mois environ, pendant six semaines : le temps de voir ce qui compte vraiment pour toi.',
      },
      mars: {
        name: 'Mars',
        note: "Élan et affirmation. Rétrograde environ tous les 26 mois pendant un peu plus de deux mois : une image de l'énergie tournée vers l'intérieur ; repenser ses stratégies plutôt que foncer.",
      },
      jupiter: {
        name: 'Jupiter',
        note: 'Croissance, sens, confiance. Rétrograde environ quatre mois chaque année : une invitation à réfléchir à tes convictions.',
      },
      saturn: {
        name: 'Saturne',
        note: 'Structure, responsabilité, temps. Rétrograde environ quatre mois et demi par an : le temps de regarder honnêtement engagements et limites.',
      },
      uranus: { name: 'Uranus', note: 'Changement et liberté. Rétrograde environ cinq mois par an : un regard sur ce dont tu veux te libérer intérieurement.' },
      neptune: { name: 'Neptune', note: 'Imagination, intuition, aspiration. Rétrograde environ cinq mois par an : une image pour trier idéaux et illusions.' },
      pluto: {
        name: 'Pluton',
        note: "Profondeur et transformation. Rétrograde cinq à six mois chaque année : l'occasion de penser à ce que tu aimerais transformer.",
      },
    },
    overviewTitle: (y) => `Vue d'ensemble ${y}`,
    tableCaption: (y) => `Phases rétrogrades en ${y} : début et fin par planète`,
    th: { planet: 'Planète', retrograde: 'Station rétrograde', direct: 'Station directe' },
    stationRetrograde: 'Rétrograde dès le',
    stationDirect: 'Directe dès le',
    none: (y) => `Pas de rétrogradation en ${y}.`,
    openYear: (y) => `Toutes les dates de ${y}`,
    yearsTitle: 'Planètes rétrogrades par année',
    prevYear: 'Année précédente',
    nextYear: 'Année suivante',
    faqTitle: 'Questions fréquentes sur les planètes rétrogrades',
    faq: [
      {
        question: 'Que signifie « Mercure rétrograde » ?',
        answer:
          "Vu de la Terre, Mercure semble reculer pendant environ trois semaines, trois ou quatre fois par an. En astrologie, c'est une phase de relecture : relire ses textes, clarifier ses accords, reprendre ce qui est resté en suspens. Une image pour réfléchir, pas un avertissement.",
      },
      {
        question: 'Les planètes reculent-elles vraiment ?',
        answer:
          'Non. Le mouvement rétrograde est apparent : il vient des vitesses orbitales différentes de la Terre et de la planète. Le Soleil et la Lune ne sont jamais rétrogrades.',
      },
      {
        question: 'Quelle est la précision des dates ?',
        answer:
          'Les stations sont calculées à la minute près à partir de la longitude écliptique géocentrique des planètes. Les planètes lentes comme Neptune ou Pluton bougent à peine pendant des jours autour de la station, si bien que les heures publiées diffèrent souvent de quelques heures.',
      },
      {
        question: 'Faut-il éviter les décisions pendant une rétrogradation ?',
        answer:
          "Nous ne donnons pas de règles de ce genre. Une phase rétrograde peut être l'occasion de faire une pause et de vérifier. Les décisions se prennent mieux l'esprit clair et, si besoin, avec un conseil professionnel – pas selon le calendrier.",
      },
    ],
    ctaTitle: 'Le temps du regard en arrière',
    ctaText: 'Les phases rétrogrades invitent à la réflexion. Un tirage de tarot t’aide à mettre de l’ordre dans tes pensées.',
    ctaButton: 'Commencer un tirage',
  },
}

const tr: CalendarCopy = {
  navMoonCalendar: 'Ay takvimi',
  navRetrogrades: 'Retro gezegenler',
  months: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
  timeNote: 'Tüm saatler Orta Avrupa saatine göredir (Zürih, CET/CEST) ve astronomik olarak hesaplanmıştır.',
  related: {
    title: 'Keşfetmeye devam et',
    moonSigns: ['Ay burçları', 'Ay burcunun duygu dünyan hakkında anlattıkları.'],
    horoscopes: ['Burç yorumları', 'On iki burç için günlük ve haftalık yorumlar.'],
    reading: ['Tarot açılımı', 'Sorun için kart çek ve üzerine düşün.'],
    moonCalendar: ['Ay takvimi', 'Her gün için Ay evreleri ve Ay burcu.'],
    retrogrades: ['Retro gezegenler', 'Merkür, Venüs ve diğerleri ne zaman retro.'],
  },
  moon: {
    hubTitle: 'Ay takvimi',
    hubMetaTitle: () => `Bugün Ay Takvimi: Ay Evresi, Dolunay ve Ay Burcu`,
    hubMetaDescription: 'Bugün ve her gün Ay: evre, Ay burcu, dolunay ve yeni ay saatleri – astronomik olarak hesaplanmış, kendine sorabileceğin sorularla.',
    hubIntro:
      'Ay bugün nerede, bir sonraki dolunay ne zaman, hangi burçtan geçiyor? Ay takvimimiz astronomik olarak hesaplanır ve seni Ay döngüsünü ruh hâlin ve niyetlerin için bir ayna olarak kullanmaya davet eder.',
    monthTitle: (m, y) => `Ay takvimi ${m} ${y}`,
    monthMetaTitle: (m, y) => `Ay Takvimi ${m} ${y}: Ay Evreleri ve Saç Kesimi`,
    monthMetaDescription: (m, y) =>
      `${m} ${y} Ay takvimi: dolunay, yeni ay ve dördünler tam saatiyle, her günün Ay burcu ve saç kesimi için uygun günler.`,
    monthIntro: (m, y) =>
      `${m} ${y} ayındaki tüm Ay evreleri ve Ay burçları, gün gün. Ana evreler tam saatleriyle işaretli; burç geçişleri ve boşlukta Ay son sütunda.`,
    todayTitle: 'Bugün Ay',
    phase: 'Ay evresi',
    sign: 'Ay burcu',
    illumination: 'aydınlık',
    nextFull: 'Sonraki dolunay',
    nextNew: 'Sonraki yeni ay',
    question: 'Günlüğün için bir soru',
    mainPhasesTitle: (m, y) => `${m} ${y} ana evreleri`,
    phaseInSign: (p, s) => `${s} burcunda ${p.toLocaleLowerCase('tr')}`,
    tableTitle: (m, y) => `${m} ${y} ayında Ay, gün gün`,
    tableCaption: (m, y) => `${m} ${y} ayının her günü için Ay evresi, aydınlanma ve Ay burcu`,
    th: { day: 'Gün', phase: 'Ay evresi', sign: 'Ay burcu', notes: 'Geçiş ve boşlukta Ay' },
    enters: 'Geçiş:',
    voidFrom: 'Boşlukta Ay başlangıcı',
    currentMonthTitle: (m, y) => `Ay takvimi ${m} ${y}`,
    openMonth: (m, y) => `Ayın tamamı: ${m} ${y}`,
    prevMonth: 'Önceki ay',
    nextMonth: 'Sonraki ay',
    monthsOfYear: (y) => `${y} yılının tüm ayları`,
    nextMonthsTitle: 'Önümüzdeki on iki ay',
    phasesTitle: 'Ay’ın sekiz evresi',
    phasesIntro: 'Ay tüm evrelerini yaklaşık 29,5 günde tamamlar. Her evre bir imge ve kendine sorabileceğin bir sorudur.',
    phases: {
      newMoon: {
        name: 'Yeni ay',
        text: 'Ay, Dünya ile Güneş arasında durur ve görünmez. Pek çok kişi bu karanlık evreyi boş bir sayfa gibi yaşar: durup bir niyet belirlemek için, henüz hiçbir şey kanıtlamak zorunda olmadan.',
        question: 'Önümüzdeki dört haftada neyi bilinçli olarak beslemek istiyorum?',
      },
      waxingCrescent: {
        name: 'Büyüyen hilal',
        text: 'İlk ince hilal akşam göğünde belirir. Sembolik olarak ilk adımların evresi: fikirler şekillenir ama henüz kırılgandır.',
        question: 'Hangi küçük adım niyetimi bugün görünür kılar?',
      },
      firstQuarter: {
        name: 'İlk dördün',
        text: 'Diskin yarısı aydınlıktır. Ay döngüsünün imgesinde bir karar anı: direncin ortaya çıktığı yerde senin için gerçekten neyin önemli olduğu görünür.',
        question: 'Beni yavaşlatsa da neye tutunuyorum?',
      },
      waxingGibbous: {
        name: 'Büyüyen şişkin ay',
        text: 'Ay neredeyse dolunay. İnce ayar evresi: gözden geçirmek, geliştirmek, sürdürmek.',
        question: 'Elimden çıkarmadan önce neyin biraz daha ince ayara ihtiyacı var?',
      },
      fullMoon: {
        name: 'Dolunay',
        text: 'Güneş ve Ay karşı karşıyadır, tüm disk parlar. Sembolik olarak bir berraklık anı: duygular ve bağlantılar daha net belirir.',
        question: 'Son iki haftada bana ne netleşti?',
      },
      waningGibbous: {
        name: 'Küçülen şişkin ay',
        text: 'Işık yeniden azalmaya başlar. Paylaşma ve sindirme evresi: yaşadıklarının yerine oturmasına izin ver.',
        question: 'Hangi farkındalığı biriyle paylaşmak isterim?',
      },
      lastQuarter: {
        name: 'Son dördün',
        text: 'Diskin yarısı yine aydınlıktır, bu kez diğer tarafı. Muhasebe ve toparlanma için bir imge.',
        question: 'Neyi kapatabilir ya da bırakabilirim?',
      },
      waningCrescent: {
        name: 'Küçülen hilal',
        text: 'Sabah göğünde yalnızca ince bir hilal kalır. Sembolik olarak yeni bir başlangıçtan önceki sessiz zaman: dinlenmek, geriye bakmak, boşluğa izin vermek.',
        question: 'Bu döngüde neye minnettarım?',
      },
    },
    signsTitle: 'On iki burçta Ay',
    signsIntro: 'Ay iki üç günde bir burç değiştirir. Astrolojide burç, günün havasını renklendirir – onu bir kural değil, bir ilham olarak gör.',
    signs: {
      aries: {
        text: 'Enerji ve dolaysızlık. Dürtüler hızlı gelir – harekete geçmeden önce onları fark etmek için iyi bir an.',
        question: 'Bugün neyin arkasında cesurca durmak istiyorum?',
      },
      taurus: {
        text: 'Sükûnet, duyusallık ve istikrar. Yavaşlamaya ve seni neyin topraklandırdığını fark etmeye bir davet.',
        question: 'Şu anda bana güven veren ne?',
      },
      gemini: {
        text: 'Merak, sohbet ve aynı anda birçok düşünce. Fikirleri not etmek ve sohbetlerin yankılanmasına izin vermek için uygun.',
        question: 'Şu anda zihnimi en çok hangi soru meşgul ediyor?',
      },
      cancer: {
        text: 'Kendi burcunda Ay; duygular, yuva ve şefkat demektir. İçini dinlemek için bir an.',
        question: 'Nerede ve kiminle kendimi evimde hissediyorum?',
      },
      leo: { text: 'İfade, sıcaklık ve görülme isteği.', question: 'Genelde sakladığım neyi göstermek isterim?' },
      virgo: { text: 'Dikkat düzene, ayrıntılara ve gündelik hayata yönelir.', question: 'Hangi küçük alışkanlık bana iyi geliyor, hangisi artık gelmiyor?' },
      libra: { text: 'İlişkiler, denge ve güzellik ön plana çıkar.', question: 'Vermek ile almak arasında nerede daha fazla denge istiyorum?' },
      scorpio: { text: 'Derinlik, yoğunluk ve kendine karşı dürüstlük.', question: 'Hangi duyguyu kendime dürüstçe itiraf etmek istiyorum?' },
      sagittarius: { text: 'Geniş ufuklar, anlam soruları ve yeniye duyulan istek.', question: 'Şu anda gündelik hayatıma anlam katan ne?' },
      capricorn: { text: 'Yapı, sorumluluk ve uzun vadeli hedefler.', question: 'Bugün hangi hedef sabrımı hak ediyor?' },
      aquarius: { text: 'Özgürlük, fikirler, topluluk ve dışarıdan taze bir bakış.', question: 'Nerede alışılmışın dışında bir şey yapmak istiyorum?' },
      pisces: { text: 'Hayal gücü, şefkat ve düşler.', question: 'Rüyalarım ya da hayallerim şu anda bana ne gösteriyor?' },
    },
    voidTitle: 'Boşlukta Ay nedir?',
    voidText:
      'Ay, son tam majör açısından – Güneş’e ya da Plüton’a kadar bir gezegene kavuşum, sekstil, kare, üçgen veya karşıt açı – bir sonraki burca girene kadar boşluktadır (“void of course”). Geleneksel olarak yeni bir şeye başlamaktan çok durup soluklanma zamanı olarak görülür. Bunu bir kural değil, bir davet olarak al.',
    faqTitle: 'Ay takvimi hakkında sık sorulan sorular',
    faq: [
      {
        question: 'Ay takvimi nasıl hesaplanıyor?',
        answer:
          'Tüm değerler astronomik olarak hesaplanır; elle ya da bir yapay zekâ tarafından yazılmaz: evreler, aydınlanma ve Ay burçları hassas bir efemeris modelinden gelir. Ay burcu, Ay’ın tropikal zodyaktaki konumudur. Tüm saatler Avrupa/Zürih saat dilimine (CET/CEST) göredir.',
      },
      {
        question: 'Bir günün Ay burcu ne anlama gelir?',
        answer:
          'Ay on iki burcu yaklaşık 27,3 günde dolaşır ve iki üç günde bir burç değiştirir. Astrolojide burç günün havasını renklendirir. Biz onu, günlüğün için bir soruyla birlikte kendini dinlemene yardımcı bir ilham olarak kullanıyoruz.',
      },
      {
        question: '“Boşlukta Ay” ne demek?',
        answer:
          'Ay’ın Güneş’e ya da bir gezegene yaptığı son tam majör açı ile bir sonraki burca girişi arasındaki zamandır. Birkaç dakikadan bir günden uzun süreye kadar sürebilir. Geleneksel olarak durup soluklanma evresidir – bunu bir kural değil, bir davet olarak gör.',
      },
      {
        question: 'Ay takvimi bana ne olacağını söyleyebilir mi?',
        answer:
          'Hayır. Ay’ın nerede olduğunu gösterir. Anlamı semboliktir: astroloji ve tarotu bir kehanet değil, düşüncelerin için bir ayna olarak görüyoruz. Sağlık, para veya hukuki konularda uzman tavsiyesinin yerini tutmaz.',
      },
      {
        question: 'Saatler neden başka takvimlerden farklı?',
        answer:
          'Birçok takvim başka bir saat dilimi (ör. UTC veya ABD saati) kullanır ya da boşlukta Ay’ı farklı tanımlar. Bizim saatlerimiz yaz saati dahil Orta Avrupa için geçerlidir.',
      },
    ],
    ctaTitle: 'Sorunu getir',
    ctaText: 'Ay havayı belirler, kartlar imgeler katar. Şu anda seni meşgul eden konu için kart çek.',
    ctaButton: 'Tarot açılımı başlat',
  },
  retro: {
    hubTitle: 'Retro gezegenler',
    hubMetaTitle: (y) => `Retro Gezegenler ${y}: Merkür Retrosu ve Diğerleri`,
    hubMetaDescription: 'Şu anda hangi gezegenler retro? Merkür’den Plüton’a tüm retrolar tarih, saat ve burçlarıyla – astronomik olarak hesaplanmış.',
    hubIntro:
      'Merkür retrosu – bu kadar bilinen başka bir konum yok gibidir. Burada şu anda hangi gezegenlerin retro olduğunu ve sıradaki dönemlerin ne zaman başlayıp bittiğini dakikasına kadar görebilirsin.',
    yearTitle: (y) => `Retro gezegenler ${y}`,
    yearMetaTitle: (y) => `Retro Gezegenler ${y}: Merkür Retrosu ve Tüm Tarihler`,
    yearMetaDescription: (y) =>
      `${y} Merkür retrosu ve diğer tüm retrolar: Merkür’den Plüton’a tarihler, saatler, burçlar ve dereceler – astronomik olarak hesaplanmış.`,
    yearIntro: (y) =>
      `${y} yılının tüm retro dönemleri bir bakışta – önceki yıl başlayanlar ve sonraki yıl bitenler dahil. Retro ve direkt duraklama, burç ve derece ile.`,
    nowTitle: 'Şu anda retro',
    nowNone: 'Şu anda retro olan bir gezegen yok.',
    until: 'bitiş:',
    whatTitle: 'Retro ne demek?',
    whatText: [
      'Dünya’dan bakıldığında gezegenler bazen durup bir süre zodyakta geriye doğru ilerliyormuş gibi görünür. Bu optik bir etkidir: Dünya yörüngesinde bir dış gezegeni geçer – ya da Merkür ve Venüs tarafından geçilir – ve bakış açısı değişir.',
      'Bir gezegenin durur gibi görünüp yön değiştirdiği ana duraklama denir: önce retro duraklama, haftalar ya da aylar sonra direkt duraklama. Bu sayfadaki tarihler astronomik olarak hesaplanmıştır.',
      'Astrolojide retro dönemler gözden geçirme zamanı olarak görülür. Biz onları bir kehanet değil, düşünmeye davet olarak ele alıyoruz: Merkür retro diye hiçbir şeyin ters gitmesi gerekmez.',
    ],
    planetsTitle: 'Gezegenler ve retroları',
    planets: {
      mercury: {
        name: 'Merkür',
        note: 'Düşünce, dil, iletişim. Yılda yaklaşık üç kez, üçer hafta kadar retro – planları gözden geçirmek, söylenenleri yeniden okumak ve eski bağları yeniden ele almak için bir fırsat.',
      },
      venus: {
        name: 'Venüs',
        note: 'İlişkiler, değerler, keyif. Yalnızca yaklaşık 18 ayda bir, altı hafta kadar retro – senin için neyin gerçekten değerli olduğuna bakma zamanı.',
      },
      mars: {
        name: 'Mars',
        note: 'Dürtü ve kararlılık. Yaklaşık 26 ayda bir, iki aydan biraz uzun süre retro – içe dönen enerjinin imgesi: zorlamak yerine stratejileri yeniden düşünmek.',
      },
      jupiter: { name: 'Jüpiter', note: 'Büyüme, anlam, güven. Her yıl yaklaşık dört ay retro – kendi inançların üzerine düşünmeye bir davet.' },
      saturn: { name: 'Satürn', note: 'Yapı, sorumluluk, zaman. Yılda yaklaşık dört buçuk ay retro – sorumluluklara ve sınırlara dürüstçe bakma zamanı.' },
      uranus: { name: 'Uranüs', note: 'Değişim ve özgürlük. Yılda yaklaşık beş ay retro – içsel olarak nerede özgürleşmek istediğine bir bakış.' },
      neptune: { name: 'Neptün', note: 'Hayal gücü, sezgi, özlem. Yılda yaklaşık beş ay retro – idealleri yanılsamalardan ayırmak için bir imge.' },
      pluto: { name: 'Plüton', note: 'Derinlik ve dönüşüm. Her yıl beş altı ay retro – neyi dönüştürmek istediğini düşünmek için bir fırsat.' },
    },
    overviewTitle: (y) => `${y} genel bakış`,
    tableCaption: (y) => `${y} retro dönemleri: gezegen başına başlangıç ve bitiş`,
    th: { planet: 'Gezegen', retrograde: 'Retro duraklama', direct: 'Direkt duraklama' },
    stationRetrograde: 'Retro başlangıcı',
    stationDirect: 'Direkt başlangıcı',
    none: (y) => `${y} yılında retro değil.`,
    openYear: (y) => `${y} yılının tüm tarihleri`,
    yearsTitle: 'Yıllara göre retro gezegenler',
    prevYear: 'Önceki yıl',
    nextYear: 'Sonraki yıl',
    faqTitle: 'Retro gezegenler hakkında sık sorulan sorular',
    faq: [
      {
        question: '“Merkür retrosu” ne demek?',
        answer:
          'Dünya’dan bakıldığında Merkür, yılda üç dört kez yaklaşık üç hafta boyunca geriye gidiyormuş gibi görünür. Astrolojide bu bir gözden geçirme evresidir: metinleri yeniden okumak, anlaşmaları netleştirmek, yarım kalanları ele almak. Bir uyarı değil, düşünmek için bir imge.',
      },
      {
        question: 'Gezegenler gerçekten geriye mi gider?',
        answer: 'Hayır. Retro hareket görünürdeki bir harekettir; Dünya ile gezegenin farklı yörünge hızlarından kaynaklanır. Güneş ve Ay asla retro olmaz.',
      },
      {
        question: 'Tarihler ne kadar kesin?',
        answer:
          'Duraklamalar, gezegenlerin yer merkezli ekliptik boylamından dakikasına kadar hesaplanır. Neptün veya Plüton gibi yavaş gezegenler duraklama civarında günlerce neredeyse hiç hareket etmez; bu yüzden yayımlanan saatler arasında birkaç saatlik farklar olabilir.',
      },
      {
        question: 'Retro dönemde karar vermekten kaçınmalı mıyım?',
        answer:
          'Bu tür kurallar koymuyoruz. Retro bir dönem durup bazı şeyleri gözden geçirmek için bir vesile olabilir. Kararlarını takvime göre değil, açık bir zihinle ve gerektiğinde uzman desteğiyle vermen en iyisidir.',
      },
    ],
    ctaTitle: 'Geriye bakma zamanı',
    ctaText: 'Retro dönemler düşünmeye davet eder. Bir tarot açılımı düşüncelerini düzenlemene yardımcı olur.',
    ctaButton: 'Tarot açılımı başlat',
  },
}

export const CALENDAR_COPY: Record<Locale, CalendarCopy> = { de, en, es, it, fr, tr }

export const calendarCopy = (locale: Locale): CalendarCopy => CALENDAR_COPY[locale]

/** Short menu labels (the orchestrator adds the menu links). */
export const navMoonCalendar = (locale: Locale) => CALENDAR_COPY[locale].navMoonCalendar
export const navRetrogrades = (locale: Locale) => CALENDAR_COPY[locale].navRetrogrades

export const monthName = (locale: Locale, month: number) => CALENDAR_COPY[locale].months[month - 1]
