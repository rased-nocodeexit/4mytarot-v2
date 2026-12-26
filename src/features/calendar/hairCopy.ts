/**
 * Copy of the hair-cutting days (./hairDays.ts) on the moon calendar pages, per language. People
 * search the moon calendar for these days every month; the text names them as folk tradition and
 * says that an effect of the Moon on hair growth has not been shown.
 */
import type { Locale } from '@/routes/locales'

export interface HairCopy {
  monthTitle: (month: string, year: number) => string
  yearTitle: (year: number) => string
  /** Hub: the next favourable days from today. */
  nextTitle: string
  intro: string
  /** Favourable days with a waxing / waning Moon, and the days avoided. */
  waxing: { title: string; hint: string; short: string }
  waning: { title: string; hint: string; short: string }
  avoid: { title: string; hint: string; short: string }
  none: string
  /** Column heads of the year table. */
  month: string
  good: string
  yearCaption: (year: number) => string
  note: string
  faq: { question: string; answer: string }[]
}

export const HAIR_COPY: Record<Locale, HairCopy> = {
  de: {
    monthTitle: (m, y) => `Haare schneiden nach dem Mond: ${m} ${y}`,
    yearTitle: (y) => `Haare schneiden nach dem Mondkalender ${y}`,
    nextTitle: 'Haare schneiden nach dem Mond: die nächsten günstigen Tage',
    intro: 'Im Volksbrauch gelten die Tage, an denen der Mond in Löwe oder Jungfrau steht, als die günstigen Tage für den Haarschnitt.',
    waxing: { title: 'Günstig bei zunehmendem Mond', hint: 'Das Haar soll schneller nachwachsen.', short: 'zunehmend' },
    waning: { title: 'Günstig bei abnehmendem Mond', hint: 'Der Schnitt soll länger halten.', short: 'abnehmend' },
    avoid: { title: 'Traditionell gemieden', hint: 'Der Mond steht in Krebs oder Fische.', short: 'gemieden' },
    none: 'In diesem Monat keine.',
    month: 'Monat',
    good: 'Günstig',
    yearCaption: (y) => `Günstige und gemiedene Tage zum Haareschneiden ${y}, Monat für Monat`,
    note: 'Das ist Überlieferung, keine Wissenschaft: Ein Einfluss des Mondes auf das Haarwachstum ist nicht nachgewiesen. Es zählt das Mondzeichen um 12 Uhr mittags (Schweizer Zeit).',
    faq: [
      {
        question: 'Wann sollte man nach dem Mondkalender die Haare schneiden?',
        answer:
          'Nach der Überlieferung an Tagen, an denen der Mond in Löwe oder Jungfrau steht. Wer schnelleres Nachwachsen möchte, wählt davon die Tage mit zunehmendem Mond; wer den Schnitt lange behalten will, die mit abnehmendem Mond. Gemieden werden Krebs- und Fische-Tage. Die Daten stehen auf jeder Monatsseite.',
      },
      {
        question: 'Wachsen Haare bei zunehmendem Mond wirklich schneller?',
        answer:
          'Dafür gibt es keinen wissenschaftlichen Nachweis. Kopfhaar wächst im Schnitt etwa einen Zentimeter im Monat, ganz gleich, in welcher Phase der Mond steht. Wer den Brauch mag, kann ihn als kleines Ritual nutzen; einen guten Termin bei der Friseurin musst du deswegen nicht absagen.',
      },
    ],
  },
  en: {
    monthTitle: (m, y) => `Cutting hair by the Moon: ${m} ${y}`,
    yearTitle: (y) => `Best days to cut your hair by the Moon in ${y}`,
    nextTitle: 'Cutting hair by the Moon: the next favourable days',
    intro: 'In European folk tradition, the days when the Moon is in Leo or Virgo are the favourable days for a haircut.',
    waxing: { title: 'Favourable, waxing Moon', hint: 'Hair is said to grow back faster.', short: 'waxing' },
    waning: { title: 'Favourable, waning Moon', hint: 'The cut is said to last longer.', short: 'waning' },
    avoid: { title: 'Traditionally avoided', hint: 'The Moon is in Cancer or Pisces.', short: 'avoided' },
    none: 'None this month.',
    month: 'Month',
    good: 'Favourable',
    yearCaption: (y) => `Favourable and avoided days for a haircut in ${y}, month by month`,
    note: 'This is tradition, not science: no effect of the Moon on hair growth has been shown. We use the Moon sign at 12 noon (Central European Time).',
    faq: [
      {
        question: 'When should you cut your hair according to the moon calendar?',
        answer:
          'By tradition, on days when the Moon is in Leo or Virgo. For faster growth people choose those with a waxing Moon; to keep the shape for longer, those with a waning Moon. Cancer and Pisces days are avoided. You will find the dates on every month page.',
      },
      {
        question: 'Does hair really grow faster when the Moon is waxing?',
        answer:
          'There is no scientific evidence for it. Hair on the head grows about one centimetre a month on average, whatever the phase of the Moon. If you like the custom, enjoy it as a small ritual; there is no need to cancel a good appointment because of it.',
      },
    ],
  },
  es: {
    monthTitle: (m, y) => `Cortarse el pelo según la luna: ${m} ${y}`,
    yearTitle: (y) => `Corte de pelo según el calendario lunar ${y}`,
    nextTitle: 'Cortarse el pelo según la luna: los próximos días favorables',
    intro: 'En la tradición popular europea, los días en que la Luna está en Leo o en Virgo son los favorables para cortarse el pelo.',
    waxing: { title: 'Favorables con luna creciente', hint: 'Se dice que el cabello crece más rápido.', short: 'creciente' },
    waning: { title: 'Favorables con luna menguante', hint: 'Se dice que el corte dura más.', short: 'menguante' },
    avoid: { title: 'Días que se evitan', hint: 'La Luna está en Cáncer o en Piscis.', short: 'se evitan' },
    none: 'Ninguno este mes.',
    month: 'Mes',
    good: 'Favorables',
    yearCaption: (y) => `Días favorables y días que se evitan para cortarse el pelo en ${y}, mes a mes`,
    note: 'Es tradición, no ciencia: no se ha demostrado que la Luna influya en el crecimiento del cabello. Cuenta el signo lunar a las 12 del mediodía (hora de Europa Central).',
    faq: [
      {
        question: '¿Cuándo hay que cortarse el pelo según el calendario lunar?',
        answer:
          'Según la tradición, los días en que la Luna está en Leo o en Virgo. Quien quiere que crezca más rápido elige los de luna creciente; quien quiere que el corte dure, los de luna menguante. Se evitan los días de Cáncer y Piscis. Tienes las fechas en la página de cada mes.',
      },
      {
        question: '¿Es verdad que el pelo crece más rápido con luna creciente?',
        answer:
          'No hay pruebas científicas de ello. El cabello crece de media alrededor de un centímetro al mes, sea cual sea la fase de la Luna. Si te gusta la costumbre, tómala como un pequeño ritual; no hace falta cancelar una buena cita en la peluquería por eso.',
      },
    ],
  },
  it: {
    monthTitle: (m, y) => `Taglio dei capelli e luna: ${m} ${y}`,
    yearTitle: (y) => `Taglio dei capelli: calendario lunare ${y}`,
    nextTitle: 'Taglio dei capelli e luna: i prossimi giorni favorevoli',
    intro: 'Nella tradizione popolare europea i giorni con la Luna in Leone o in Vergine sono quelli favorevoli per tagliare i capelli.',
    waxing: { title: 'Favorevoli con luna crescente', hint: 'Si dice che i capelli ricrescano prima.', short: 'crescente' },
    waning: { title: 'Favorevoli con luna calante', hint: 'Si dice che il taglio duri di più.', short: 'calante' },
    avoid: { title: 'Giorni evitati', hint: 'La Luna è in Cancro o in Pesci.', short: 'evitati' },
    none: 'Nessuno questo mese.',
    month: 'Mese',
    good: 'Favorevoli',
    yearCaption: (y) => `Giorni favorevoli e giorni evitati per il taglio dei capelli nel ${y}, mese per mese`,
    note: 'È tradizione, non scienza: un influsso della Luna sulla crescita dei capelli non è dimostrato. Conta il segno lunare alle 12 (ora dell’Europa centrale).',
    faq: [
      {
        question: 'Quando tagliare i capelli secondo il calendario lunare?',
        answer:
          'Secondo la tradizione, nei giorni con la Luna in Leone o in Vergine. Chi vuole una ricrescita più rapida sceglie quelli con luna crescente; chi vuole che il taglio duri, quelli con luna calante. Si evitano i giorni del Cancro e dei Pesci. Trovi le date nella pagina di ogni mese.',
      },
      {
        question: 'È vero che i capelli crescono più in fretta con la luna crescente?',
        answer:
          'Non ci sono prove scientifiche. I capelli crescono in media circa un centimetro al mese, qualunque sia la fase lunare. Se l’usanza ti piace, vivila come un piccolo rito; non serve disdire un buon appuntamento dal parrucchiere per questo.',
      },
    ],
  },
  fr: {
    monthTitle: (m, y) => `Se couper les cheveux avec la lune\u00a0: ${m} ${y}`,
    yearTitle: (y) => `Calendrier lunaire ${y} pour se couper les cheveux`,
    nextTitle: 'Se couper les cheveux avec la lune\u00a0: les prochains jours favorables',
    intro: 'Dans la tradition populaire européenne, les jours où la Lune est en Lion ou en Vierge sont les jours favorables pour se couper les cheveux.',
    waxing: { title: 'Favorables en lune croissante', hint: 'On dit que les cheveux repoussent plus vite.', short: 'croissante' },
    waning: { title: 'Favorables en lune décroissante', hint: 'On dit que la coupe tient plus longtemps.', short: 'décroissante' },
    avoid: { title: 'Jours évités', hint: 'La Lune est en Cancer ou en Poissons.', short: 'évités' },
    none: 'Aucun ce mois-ci.',
    month: 'Mois',
    good: 'Favorables',
    yearCaption: (y) => `Jours favorables et jours évités pour se couper les cheveux en ${y}, mois par mois`,
    note: 'C’est une tradition, pas une science\u00a0: aucun effet de la Lune sur la pousse des cheveux n’a été démontré. Nous retenons le signe lunaire à midi (heure d’Europe centrale).',
    faq: [
      {
        question: 'Quand se couper les cheveux selon le calendrier lunaire\u00a0?',
        answer:
          'Selon la tradition, les jours où la Lune est en Lion ou en Vierge. Pour une repousse plus rapide, on choisit ceux de la lune croissante\u00a0; pour que la coupe tienne, ceux de la lune décroissante. On évite les jours du Cancer et des Poissons. Tu trouveras les dates sur la page de chaque mois.',
      },
      {
        question: 'Les cheveux poussent-ils vraiment plus vite en lune croissante\u00a0?',
        answer:
          'Aucune preuve scientifique ne le montre. Les cheveux poussent en moyenne d’environ un centimètre par mois, quelle que soit la phase de la Lune. Si la coutume te plaît, vis-la comme un petit rituel\u00a0; inutile d’annuler un bon rendez-vous chez le coiffeur pour cela.',
      },
    ],
  },
  tr: {
    monthTitle: (m, y) => `Ay takvimine göre saç kesimi: ${m} ${y}`,
    yearTitle: (y) => `${y} ay takvimine göre saç kesimi`,
    nextTitle: 'Ay takvimine göre saç kesimi: sıradaki uygun günler',
    intro: 'Avrupa halk geleneğinde Ay’ın Aslan ya da Başak burcunda olduğu günler saç kestirmek için uygun günler sayılır.',
    waxing: { title: 'Büyüyen Ay’da uygun günler', hint: 'Saçın daha hızlı uzadığına inanılır.', short: 'büyüyen' },
    waning: { title: 'Küçülen Ay’da uygun günler', hint: 'Kesimin şeklini daha uzun koruduğuna inanılır.', short: 'küçülen' },
    avoid: { title: 'Kaçınılan günler', hint: 'Ay, Yengeç ya da Balık burcundadır.', short: 'kaçınılan' },
    none: 'Bu ay yok.',
    month: 'Ay',
    good: 'Uygun',
    yearCaption: (y) => `${y} yılında saç kesimi için uygun ve kaçınılan günler, ay ay`,
    note: 'Bu bir gelenek, bilim değil: Ay’ın saç uzamasını etkilediği kanıtlanmamıştır. Öğlen 12’deki Ay burcu esas alınır (Orta Avrupa saati).',
    faq: [
      {
        question: 'Ay takvimine göre saç ne zaman kesilir?',
        answer:
          'Geleneğe göre Ay’ın Aslan ya da Başak burcunda olduğu günlerde. Saçının daha hızlı uzamasını isteyenler bunlardan büyüyen Ay’a denk gelenleri, kesimin uzun süre korunmasını isteyenler küçülen Ay’a denk gelenleri seçer. Yengeç ve Balık günlerinden kaçınılır. Tarihleri her ayın sayfasında bulursun.',
      },
      {
        question: 'Büyüyen Ay’da saç gerçekten daha hızlı uzar mı?',
        answer:
          'Bunun bilimsel bir kanıtı yok. Saç, Ay hangi evrede olursa olsun ayda ortalama bir santimetre kadar uzar. Geleneği seviyorsan küçük bir ritüel olarak yaşayabilirsin; bunun için iyi bir kuaför randevusunu iptal etmene gerek yok.',
      },
    ],
  },
}
