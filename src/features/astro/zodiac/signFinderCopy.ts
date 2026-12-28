/** Texts of the sign finder and the month table on the zodiac overview (all six languages). */
import type { Locale } from '@/routes/locales'

export interface SignFinderCopy {
  title: string
  intro: string
  day: string
  month: string
  year: string
  submit: string
  /** Above the result: "22 October 1990" is filled in by the browser. */
  result: string
  /** Shown when the Sun changed sign on the birthday: {from}, {to}, {hour}. */
  change: string
  read: string
  tableTitle: string
  tableIntro: string
  colMonth: string
  colStart: string
  colChange: string
  colThen: string
  tableNote: string
}

export const SIGN_FINDER_COPY: Record<Locale, SignFinderCopy> = {
  de: {
    title: 'Welches Sternzeichen bin ich?',
    intro: 'Gib dein Geburtsdatum ein. Der Rechner bestimmt den Stand der Sonne an diesem Tag, statt nur in einer Datumsliste nachzusehen. Das zählt, wenn du am Rand eines Zeichens geboren bist.',
    day: 'Tag',
    month: 'Monat',
    year: 'Jahr',
    submit: 'Sternzeichen bestimmen',
    result: 'Dein Sternzeichen',
    change: 'An diesem Tag wechselte die Sonne gegen {hour} Uhr (Schweizer Zeit) das Zeichen: vorher {from}, danach {to}. Für dein Zeichen zählt deine Geburtszeit.',
    read: 'Mehr über {sign}',
    tableTitle: 'Sternzeichen nach Monaten {year}',
    tableIntro: 'In jeden Monat fallen zwei Sternzeichen. Die Tabelle zeigt, wann die Sonne {year} ins nächste Zeichen wechselt, auf die Minute berechnet und in Schweizer Zeit.',
    colMonth: 'Monat',
    colStart: 'Am Monatsanfang',
    colChange: 'Wechsel',
    colThen: 'Danach',
    tableNote: 'In anderen Jahren kann der Wechsel einen Tag früher oder später liegen. Für ein Geburtsdatum nimm darum den Rechner oben.',
  },
  en: {
    title: 'What is my zodiac sign?',
    intro: 'Enter your date of birth. The calculator works out where the Sun stood on that day instead of just looking it up in a list of dates. That matters if you were born on the edge of a sign.',
    day: 'Day',
    month: 'Month',
    year: 'Year',
    submit: 'Find my sign',
    result: 'Your zodiac sign',
    change: 'On this day the Sun changed sign at about {hour}:00 Central European time: {from} before, {to} after. Your time of birth decides which one is yours.',
    read: 'More about {sign}',
    tableTitle: 'Zodiac signs by month in {year}',
    tableIntro: 'Every month contains two zodiac signs. The table shows when the Sun moves into the next sign in {year}, calculated to the minute, in Central European time.',
    colMonth: 'Month',
    colStart: 'Start of the month',
    colChange: 'Change',
    colThen: 'After that',
    tableNote: 'In other years the change can fall a day earlier or later, so use the calculator above for a date of birth.',
  },
  es: {
    title: '¿Qué signo del zodiaco soy?',
    intro: 'Escribe tu fecha de nacimiento. La calculadora determina dónde estaba el Sol ese día, en lugar de consultar solo una lista de fechas. Es importante si naciste en el límite entre dos signos.',
    day: 'Día',
    month: 'Mes',
    year: 'Año',
    submit: 'Ver mi signo',
    result: 'Tu signo del zodiaco',
    change: 'Ese día el Sol cambió de signo hacia las {hour}:00 (hora peninsular española): antes {from}, después {to}. Tu hora de nacimiento decide cuál es el tuyo.',
    read: 'Más sobre {sign}',
    tableTitle: 'Signos del zodiaco por meses en {year}',
    tableIntro: 'En cada mes caen dos signos. La tabla muestra cuándo entra el Sol en el signo siguiente en {year}, calculado al minuto y en hora peninsular española.',
    colMonth: 'Mes',
    colStart: 'A principios de mes',
    colChange: 'Cambio',
    colThen: 'Después',
    tableNote: 'En otros años el cambio puede caer un día antes o después. Para una fecha de nacimiento, usa la calculadora de arriba.',
  },
  fr: {
    title: 'Quel est mon signe astrologique ?',
    intro: 'Indique ta date de naissance. Le calculateur détermine la position du Soleil ce jour-là, au lieu de consulter une simple liste de dates. C’est utile si tu es né·e à la limite entre deux signes.',
    day: 'Jour',
    month: 'Mois',
    year: 'Année',
    submit: 'Trouver mon signe',
    result: 'Ton signe astrologique',
    change: 'Ce jour-là, le Soleil a changé de signe vers {hour} h (heure de Paris et de Zurich) : {from} avant, {to} après. C’est ton heure de naissance qui décide.',
    read: 'En savoir plus : {sign}',
    tableTitle: 'Signes astrologiques par mois en {year}',
    tableIntro: 'Chaque mois compte deux signes. Le tableau indique quand le Soleil entre dans le signe suivant en {year}, calculé à la minute, à l’heure de Paris et de Zurich.',
    colMonth: 'Mois',
    colStart: 'En début de mois',
    colChange: 'Changement',
    colThen: 'Ensuite',
    tableNote: 'D’une année à l’autre, le changement peut tomber un jour plus tôt ou plus tard. Pour une date de naissance, utilise le calculateur ci-dessus.',
  },
  it: {
    title: 'Che segno zodiacale sono?',
    intro: 'Inserisci la tua data di nascita. Il calcolatore determina dove si trovava il Sole quel giorno, invece di consultare solo un elenco di date. È importante se sei nato o nata al confine tra due segni.',
    day: 'Giorno',
    month: 'Mese',
    year: 'Anno',
    submit: 'Trova il mio segno',
    result: 'Il tuo segno zodiacale',
    change: 'Quel giorno il Sole ha cambiato segno verso le {hour}:00 (ora italiana e svizzera): prima {from}, dopo {to}. A decidere è la tua ora di nascita.',
    read: 'Scopri di più: {sign}',
    tableTitle: 'Segni zodiacali per mese nel {year}',
    tableIntro: 'In ogni mese cadono due segni. La tabella mostra quando il Sole entra nel segno successivo nel {year}, calcolato al minuto e in ora italiana e svizzera.',
    colMonth: 'Mese',
    colStart: 'A inizio mese',
    colChange: 'Cambio',
    colThen: 'Dopo',
    tableNote: 'In altri anni il cambio può cadere un giorno prima o dopo. Per una data di nascita usa il calcolatore qui sopra.',
  },
  tr: {
    title: 'Burcum ne? Doğum tarihine göre burç hesaplama',
    intro: 'Doğum tarihini gir. Hesaplayıcı yalnızca bir tarih listesine bakmaz, Güneş’in o gün nerede olduğunu hesaplar. İki burcun sınırında doğduysan bu önemlidir.',
    day: 'Gün',
    month: 'Ay',
    year: 'Yıl',
    submit: 'Burcumu bul',
    result: 'Senin burcun',
    change: 'O gün Güneş, Türkiye saatiyle yaklaşık {hour}:00’da burç değiştirdi. Öncesi: {from}, sonrası: {to}. Hangisinin senin burcun olduğunu doğum saatin belirler.',
    read: 'Burcun ayrıntıları: {sign}',
    tableTitle: 'Aylara göre burçlar {year}',
    tableIntro: 'Her ayda iki burç bulunur. Tablo, Güneş’in {year} yılında bir sonraki burca ne zaman geçtiğini dakikası dakikasına ve Türkiye saatiyle gösterir.',
    colMonth: 'Ay',
    colStart: 'Ay başında',
    colChange: 'Geçiş',
    colThen: 'Sonra',
    tableNote: 'Başka yıllarda geçiş bir gün önce ya da sonra olabilir. Doğum tarihin için yukarıdaki hesaplayıcıyı kullan.',
  },
}
