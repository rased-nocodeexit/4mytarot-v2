/**
 * Rauhnächte page (German only), the sections around the twelve cards: when the nights begin
 * under the three common counts (dates follow the season), the ritual of the 13 wishes with a
 * printable sheet, Switzerland and the FAQ. Everything uncertain is marked as such; nothing
 * here promises an effect. Pure module (no React), covered by rauhnaechteGuide.test.ts.
 */

export interface NightCount {
  /** Name of the count. */
  label: string
  /** First and last night, e.g. "24./25. Dezember 2026". */
  first: string
  last: string
  /** The weekday the first night begins (its evening), e.g. "Donnerstag". */
  firstEvening: string
  nights: number
  note: string
}

const WEEKDAY = new Intl.DateTimeFormat('de-CH', { weekday: 'long', timeZone: 'UTC' })

/** Weekday of a calendar date (month 1-12), independent of the server's time zone. */
export function weekdayDe(year: number, month: number, day: number): string {
  return WEEKDAY.format(new Date(Date.UTC(year, month - 1, day)))
}

/** Nights from the evening of `startDay` December up to the night into `endDay` January. */
export function nightsBetween(startDay: number, endDay: number): number {
  return 31 - startDay + endDay
}

/** The three common ways to count the nights, with the dates of the season (2026 → 2026/27). */
export function nightCounts(season: number): NightCount[] {
  const next = season + 1
  return [
    {
      label: 'Ab der Heiligen Nacht',
      first: `24./25. Dezember ${season}`,
      last: `4./5. Januar ${next}`,
      firstEvening: weekdayDe(season, 12, 24),
      nights: nightsBetween(24, 5),
      note: 'So zählen wir auf dieser Seite: Die Heilige Nacht ist die erste der zwölf.',
    },
    {
      label: 'Ab dem ersten Weihnachtstag',
      first: `25./26. Dezember ${season}`,
      last: `5./6. Januar ${next}`,
      firstEvening: weekdayDe(season, 12, 25),
      nights: nightsBetween(25, 6),
      note: 'Endet mit der Nacht vor dem Dreikönigstag. Viele Ratgeber und Kalender zählen so.',
    },
    {
      label: 'Ab der Thomasnacht',
      first: `20./21. Dezember ${season}`,
      last: `5./6. Januar ${next}`,
      firstEvening: weekdayDe(season, 12, 20),
      nights: nightsBetween(20, 6),
      note: 'Mehr als zwölf Nächte. In dieser Zählung gelten oft nur einige davon als die eigentlichen Rauhnächte.',
    },
  ]
}

/** v1 copy: the month each night stands for and its question. */
export const RAUHNACHT_MONTHS: { month: string; question: string }[] = [
  { month: 'Januar', question: 'Was möchte ich im neuen Jahr beginnen?' },
  { month: 'Februar', question: 'Was braucht in meinem Alltag mehr Geduld?' },
  { month: 'März', question: 'Wo möchte ich mutiger sein?' },
  { month: 'April', question: 'Was darf wachsen, wenn ich es in Ruhe lasse?' },
  { month: 'Mai', question: 'Wen oder was möchte ich näher an mich heranlassen?' },
  { month: 'Juni', question: 'Was gibt mir gerade die meiste Energie?' },
  { month: 'Juli', question: 'Worauf freue ich mich wirklich?' },
  { month: 'August', question: 'Was mache ich gut, ohne es zu bemerken?' },
  { month: 'September', question: 'Was möchte ich ordnen oder abschließen?' },
  { month: 'Oktober', question: 'Was möchte ich ernten, was liegen lassen?' },
  { month: 'November', question: 'Wovon möchte ich mich verabschieden?' },
  { month: 'Dezember', question: 'Wofür bin ich am Ende des Jahres dankbar?' },
]

/** The card list's labels ({month}, {n}, {date} are filled in). */
export const RAUHNACHT_TOOL_COPY = {
  standsFor: 'Steht für den {month}',
  night: '{n}. Nacht: {date}',
  draw: 'Karte ziehen',
  reset: 'Alle Karten zurücklegen',
} as const

export const RAUHNAECHTE_GUIDE = {
  start: {
    title: 'Wann beginnen die Rauhnächte? 21., 24. oder 25. Dezember',
    lead: 'Einen offiziellen Beginn gibt es nicht. Die meisten Anleitungen beginnen mit der Nacht vom 24. auf den 25. Dezember oder mit der vom 25. auf den 26. Dezember, manche schon mit der Thomasnacht um den 21. Dezember. Alle drei Zählungen sind verbreitet, keine ist die einzig richtige.',
    firstEvening: 'Erster Abend',
    nights: 'Nächte',
    from: 'Erste Nacht',
    to: 'Letzte Nacht',
    paragraphs: [
      'Die Zahl zwölf kommt aus dem Kirchenjahr. Die zwölf Tage von Weihnachten bis zum Dreikönigstag am 6. Januar gelten seit dem frühen Mittelalter als zusammenhängende Festzeit; ein Konzil in Tours hat sie im Jahr 567 als solche bestätigt. Im Volksmund heißen sie bis heute oft „die Zwölften“.',
      'Der Unterschied zwischen dem 24. und dem 25. Dezember entsteht beim Zählen. Im kirchlichen Kalender beginnt ein hoher Festtag schon am Vorabend, die Heilige Nacht gehört also zum Weihnachtstag. Wer sie als erste Rauhnacht nimmt, kommt nach zwölf Nächten bei der Nacht vom 4. auf den 5. Januar an. Wer erst mit der Nacht nach dem ersten Weihnachtstag beginnt, endet mit der Nacht vor Dreikönig. Beide Male sind es zwölf Nächte, nur um einen Abend verschoben.',
      'Die Thomasnacht vom 20. auf den 21. Dezember liegt um die Wintersonnenwende, in der Zeit der längsten Nächte des Jahres. In manchen Gegenden gilt sie als erste Rauhnacht, in anderen zählt sie nicht dazu. Als besonders wichtig nennen viele Quellen vier Nächte: die Thomasnacht, die Heilige Nacht, die Silvesternacht und die Nacht vor Dreikönig.',
      'Für dich heißt das: Nimm die Zählung, die dir vertraut ist oder nach der deine Anleitung aufgebaut ist. Die zwölf Karten oben folgen der Zählung ab der Heiligen Nacht. Zählst du lieber ab dem 25. Dezember, ziehst du jede Karte einfach einen Abend später.',
    ],
  },
  wishes: {
    title: 'Das Ritual der 13 Wünsche: Anleitung',
    lead: 'Das Ritual der dreizehn Wünsche ist heute der bekannteste Brauch rund um die Rauhnächte. Alt ist es nicht: Einen historischen Beleg gibt es nicht, es hat sich vor allem in den letzten Jahrzehnten über Bücher, Kurse und das Internet verbreitet. Als Übung zum Jahreswechsel kann es trotzdem gut tun.',
    needTitle: 'Was du brauchst',
    need: [
      'dreizehn gleich große Zettel und einen Stift',
      'einen Umschlag, eine Schachtel oder eine Schale für die Zettel',
      'eine feuerfeste Schale und Streichhölzer, wenn du die Zettel verbrennen willst',
    ],
    stepsTitle: 'Schritt für Schritt',
    steps: [
      'Vor der ersten Nacht schreibst du dreizehn Wünsche für das neue Jahr auf, jeden auf einen eigenen Zettel. Formuliere sie so, als wären sie schon wahr, und so, dass sie dich selbst betreffen: „Ich nehme mir jede Woche einen Abend nur für mich“ statt „Mein Chef soll netter sein“.',
      'Falte alle Zettel gleich, sodass du sie nicht mehr unterscheiden kannst, und leg sie in den Umschlag oder die Schale.',
      'In jeder der zwölf Nächte ziehst du einen Zettel, ohne ihn zu lesen, und verbrennst ihn. Die Idee dahinter: Diesen Wunsch gibst du ab und trägst ihn nicht länger selbst mit dir herum.',
      'Wenn du magst, ziehst du danach die Tarotkarte der Nacht oben auf dieser Seite und schreibst einen Satz dazu auf.',
      'Nach der zwölften Nacht bleibt ein Zettel übrig. Den öffnest du und liest ihn: Um diesen Wunsch kümmerst du dich im neuen Jahr selbst.',
    ],
    troubleTitle: 'Wenn etwas dazwischenkommt',
    trouble: [
      'Eine Nacht verpasst? Verbrenn am nächsten Abend zwei Zettel. Es geht ums Loslassen, nicht um Pünktlichkeit.',
      'Kein offenes Feuer möglich? Zerreiß den Zettel oder lös ihn in einem Glas Wasser auf. Wenn du verbrennst: feuerfeste Unterlage, Fenster auf, nie unbeaufsichtigt, Kinder und Haustiere fern.',
      'Dir fallen keine dreizehn Wünsche ein? Dann schreib auf, was du dir für einzelne Bereiche wünschst: Gesundheit, Arbeit, Beziehungen, Zuhause, Zeit für dich.',
    ],
    honestTitle: 'Was das Ritual kann und was nicht',
    honest:
      'Das Ritual bringt dich dazu, deine Wünsche aufzuschreiben, und am Ende bleibt einer übrig, für den du selbst Verantwortung übernimmst. Darin liegt sein Wert. Dass verbrannte Wünsche sich von selbst erfüllen, ist eine schöne Vorstellung, aber keine belegbare Wirkung. Wünsche, die dir wirklich wichtig sind, solltest du deshalb nicht nur dem Feuer überlassen.',
    printTitle: 'Wunschzettel zum Ausdrucken',
    printIntro: 'Die Vorlage passt auf eine A4-Seite. Druck sie aus, schreib deine Wünsche in die Zeilen und schneide sie entlang der Linien auseinander.',
    printButton: 'Vorlage drucken',
    sheetTitle: (year: number) => `Meine 13 Wünsche für ${year}`,
    sheetNote: 'Ausschneiden, gleich falten, mischen. In jeder Rauhnacht einen Zettel ungelesen verbrennen. Den letzten liest du am Ende selbst.',
  },
  switzerland: {
    title: 'Rauhnächte in der Schweiz',
    paragraphs: [
      'Die Daten sind in der Schweiz dieselben wie in Deutschland und Österreich, die zwölf Nächte oben gelten also unverändert. Das Wort Rauhnächte selbst ist vor allem aus Bayern und Österreich bekannt. In der Schweiz hat die Zeit zwischen den Jahren eigene Bräuche, die oft mit den Rauhnächten in einen Topf geworfen werden, aber ihre eigene Geschichte haben.',
      'Der bekannteste ist das Silvesterchlausen in Appenzell Ausserrhoden. Gruppen von Chläusen, die Schuppel, ziehen mit Schellen von Hof zu Hof und singen Zäuerli. Gefeiert wird zweimal: am 31. Dezember und am 13. Januar, dem alten Silvester nach dem julianischen Kalender. Dass der Brauch auf vorchristliche Winterrituale zurückgeht, liest man häufig; belegt ist das nicht.',
      'Der 2. Januar, der Berchtoldstag, ist in vielen Kantonen ein Feiertag. Er fällt mitten in die Rauhnächte und ist ein guter, ruhiger Tag, um die Karten und Notizen der ersten Nächte noch einmal anzusehen.',
    ],
  },
  faqTitle: 'Häufige Fragen',
  faq: [
    {
      question: 'Wie funktioniert das Rauhnächte-Orakel mit Tarotkarten?',
      answer:
        'Nach altem Volksglauben waren die Nächte zwischen den Jahren Losnächte: Man achtete auf Wetter und Träume und schloss daraus auf das neue Jahr. Mit Karten geht es so: Du ziehst in jeder der zwölf Nächte eine Tarotkarte, die erste steht für den Januar, die zwölfte für den Dezember. Lies sie als Anregung für diesen Monat, nicht als Vorhersage.',
    },
    {
      question: 'Muss ich jede Nacht eine Karte ziehen?',
      answer:
        'Nein. Du kannst alle zwölf Karten an einem Abend ziehen oder eine verpasste Nacht nachholen. Die Karten bleiben in deinem Browser gespeichert, bis du sie zurücklegst.',
    },
    {
      question: 'Darf man in den Rauhnächten Wäsche waschen?',
      answer:
        'Nach altem Volksglauben sollte zwischen den Jahren keine weiße Wäsche draußen hängen: Die Wilde Jagd könne sich darin verfangen oder sie mitnehmen und später als Leichentuch zurückbringen. Das ist Aberglaube. Waschen kannst du ganz normal; wer den Brauch mag, lässt die Wäscheleine draußen ein paar Tage leer.',
    },
    {
      question: 'Kann ich die Rauhnächte auch mit meinen eigenen Tarotkarten machen?',
      answer:
        'Ja. Misch dein Deck jeden Abend, zieh eine Karte und leg sie beiseite, damit sie nicht noch einmal kommt. So machen wir es auch hier: Alle zwölf Karten stammen aus demselben Deck, keine kann doppelt fallen.',
    },
    {
      question: 'Was ist der Unterschied zur Neujahrslegung?',
      answer:
        'Bei den Rauhnächten ziehst du zwölf Karten über zwölf Abende, jede mit einer eigenen Frage. Die Neujahrslegung legst du an einem einzigen Abend, etwa an Silvester: zwölf Monatskarten im Kreis und auf Wunsch eine Karte als Motto des Jahres.',
    },
  ],
  newYear: {
    title: 'Lieber alles an einem Abend?',
    text: 'Die Neujahrslegung zeigt dir zwölf Monatskarten und ein Motto für das ganze Jahr, gelegt in einer Sitzung.',
    link: 'Zur Tarot-Neujahrslegung',
  },
} as const
