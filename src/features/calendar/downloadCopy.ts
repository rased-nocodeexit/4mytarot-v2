/**
 * Text of the moon calendar downloads: the PDF of a year (./moonPdf.ts) and the iCal file
 * (./moonIcs.ts), and the links to them (./downloads.tsx). Phase, sign and eclipse names come
 * from ./copy.ts and ./moonYearCopy.ts.
 */
import type { Locale } from '@/routes/locales'

export interface MoonDownloadCopy {
  /** Section on the year page. */
  title: (year: number) => string
  text: string
  pdf: string
  ical: string
  /** Short names for the year page's header buttons are `pdf` and `ical`; other pages name the year. */
  pdfOf: (year: number) => string
  icalOf: (year: number) => string
  /** Heading of the twelve small months in the PDF. */
  overview: string
}

export const MOON_DOWNLOAD_COPY: Record<Locale, MoonDownloadCopy> = {
  de: {
    title: (y) => `Mondkalender ${y} als PDF und für deinen Kalender`,
    text: 'Das PDF hat zwei Seiten: das ganze Jahr auf einen Blick, dann alle Vollmonde, Neumonde, Finsternisse und Haarschneidetage als Liste. Die iCal-Datei trägt Neumond, Vollmond und die beiden Halbmonde mit der genauen Uhrzeit in Apple Kalender, Google Kalender oder Outlook ein. Beides ist kostenlos und ohne Anmeldung.',
    pdf: 'PDF herunterladen',
    ical: 'iCal für den Kalender',
    pdfOf: (y) => `Mondkalender ${y} als PDF`,
    icalOf: (y) => `Mondkalender ${y} als iCal`,
    overview: 'Das Jahr auf einen Blick',
  },
  en: {
    title: (y) => `Moon calendar ${y} as a PDF and for your calendar app`,
    text: 'The PDF has two pages: the whole year at a glance, then every full moon, new moon, eclipse and hair-cutting day as a list. The iCal file adds the new moon, the full moon and both quarters with their exact time to Apple Calendar, Google Calendar or Outlook. Both are free, with no sign-up.',
    pdf: 'Download PDF',
    ical: 'iCal for your calendar',
    pdfOf: (y) => `Moon calendar ${y} as a PDF`,
    icalOf: (y) => `Moon calendar ${y} as iCal`,
    overview: 'The year at a glance',
  },
  es: {
    title: (y) => `Calendario lunar ${y} en PDF y para tu calendario`,
    text: 'El PDF tiene dos páginas: el año entero de un vistazo y, después, la lista de todas las lunas llenas, lunas nuevas, eclipses y días para cortarse el pelo. El archivo iCal añade la luna nueva, la luna llena y los dos cuartos, con su hora exacta, a Calendario de Apple, Google Calendar u Outlook. Los dos son gratis y sin registro.',
    pdf: 'Descargar PDF',
    ical: 'iCal para tu calendario',
    pdfOf: (y) => `Calendario lunar ${y} en PDF`,
    icalOf: (y) => `Calendario lunar ${y} en iCal`,
    overview: 'El año de un vistazo',
  },
  it: {
    title: (y) => `Calendario lunare ${y} in PDF e per la tua agenda`,
    text: 'Il PDF ha due pagine: tutto l’anno a colpo d’occhio, poi l’elenco di lune piene, lune nuove, eclissi e giorni per il taglio dei capelli. Il file iCal aggiunge luna nuova, luna piena e i due quarti, con l’ora esatta, a Calendario di Apple, Google Calendar o Outlook. Entrambi sono gratuiti e senza registrazione.',
    pdf: 'Scarica il PDF',
    ical: 'iCal per il calendario',
    pdfOf: (y) => `Calendario lunare ${y} in PDF`,
    icalOf: (y) => `Calendario lunare ${y} in iCal`,
    overview: 'L’anno a colpo d’occhio',
  },
  fr: {
    title: (y) => `Calendrier lunaire ${y} en PDF et pour ton agenda`,
    text: 'Le PDF tient sur deux pages\u00a0: l’année entière en un coup d’œil, puis la liste des pleines lunes, des nouvelles lunes, des éclipses et des jours pour se couper les cheveux. Le fichier iCal ajoute la nouvelle lune, la pleine lune et les deux quartiers, à l’heure exacte, dans Calendrier d’Apple, Google Agenda ou Outlook. Les deux sont gratuits et sans inscription.',
    pdf: 'Télécharger le PDF',
    ical: 'iCal pour ton agenda',
    pdfOf: (y) => `Calendrier lunaire ${y} en PDF`,
    icalOf: (y) => `Calendrier lunaire ${y} en iCal`,
    overview: 'L’année en un coup d’œil',
  },
  tr: {
    title: (y) => `${y} ay takvimi: PDF ve takvim dosyası`,
    text: 'PDF iki sayfadan oluşur: ilk sayfada bütün yıl bir bakışta, ikinci sayfada tüm dolunaylar, yeni aylar, tutulmalar ve saç kesimi günleri liste hâlinde. iCal dosyası yeni ayı, dolunayı, ilk ve son dördünü tam saatiyle Apple Takvim, Google Takvim veya Outlook’a ekler. İkisi de ücretsizdir, üyelik gerekmez.',
    pdf: 'PDF indir',
    ical: 'Takvimine ekle (iCal)',
    pdfOf: (y) => `${y} ay takvimi (PDF)`,
    icalOf: (y) => `${y} ay takvimi (iCal)`,
    overview: 'Bir bakışta bütün yıl',
  },
}
