/**
 * Text of the reading journal (notes on saved readings, daily-card streak, monthly mirror).
 * New in v2, kept per feature like the other copy tables so the v1 translation tables stay untouched.
 */
import type { Locale } from '@/routes/locales'
import type { Suit } from './stats'

export interface JournalCopy {
  note: {
    toggle: string
    hasNote: string
    noteLabel: string
    notePlaceholder: string
    noteHint: string
    reflectionLabel: string
    reflectionPlaceholder: string
    reflectionHint: string
    count: (n: number, max: number) => string
    save: string
    saving: string
    saved: string
    unsaved: string
    error: string
    tooLong: string
    rateLimited: string
    lastEdited: (date: string) => string
  }
  streak: {
    title: string
    current: string
    best: string
    days: (n: number) => string
    /** Short form next to the daily card: "3-day streak". */
    badge: (n: number) => string
    bestShort: (n: number) => string
    drawnToday: string
    drawToday: string
    start: string
    keptFirst: string
    cta: string
  }
  mirror: {
    title: string
    subtitle: string
    month: string
    allTime: string
    topCard: string
    topSuit: string
    topCards: string
    suits: string
    reversed: string
    topics: string
    times: (n: number) => string
    readings: string
    dailyCards: string
    cards: string
    empty: string
    premiumTitle: string
    premiumText: string
    premiumCta: string
    loading: string
    loadError: string
    footnote: string
    suitNames: Record<Suit, string>
  }
}

export const JOURNAL_COPY: Record<Locale, JournalCopy> = {
  de: {
    note: {
      toggle: 'Tagebuch',
      hasNote: 'Notiz vorhanden',
      noteLabel: 'Deine Notiz',
      notePlaceholder: 'Was hat diese Legung in dir ausgelöst? Welche Karte ist hängen geblieben?',
      noteHint: 'Nur für dich sichtbar.',
      reflectionLabel: 'Wie ist es ausgegangen?',
      reflectionPlaceholder: 'Was ist seitdem passiert? Was hat sich bestätigt, was hat dich überrascht?',
      reflectionHint: 'Komm in ein paar Tagen oder Wochen zurück und halte fest, was sich gezeigt hat.',
      count: (n, max) => `${n} von ${max} Zeichen`,
      save: 'Speichern',
      saving: 'Wird gespeichert …',
      saved: 'Gespeichert.',
      unsaved: 'Nicht gespeicherte Änderungen',
      error: 'Speichern hat nicht geklappt. Bitte versuche es noch einmal.',
      tooLong: 'Bitte kürze den Text auf höchstens 2.000 Zeichen.',
      rateLimited: 'Zu viele Änderungen in kurzer Zeit. Bitte versuche es später noch einmal.',
      lastEdited: (date) => `Zuletzt bearbeitet am ${date}`,
    },
    streak: {
      title: 'Tageskarten-Serie',
      current: 'Aktuelle Serie',
      best: 'Beste Serie',
      days: (n) => (n === 1 ? '1 Tag' : `${n} Tage`),
      badge: (n) => (n === 1 ? '1 Tag in Folge' : `${n} Tage in Folge`),
      bestShort: (n) => `Bestwert: ${n}`,
      drawnToday: 'Die heutige Karte ist in deinem Tagebuch.',
      drawToday: 'Zieh heute deine Karte, damit die Serie weiterläuft.',
      start: 'Zieh deine erste Tageskarte und beginne eine Serie.',
      keptFirst: 'Dein Tagebuch behält die erste Karte des Tages.',
      cta: 'Zur Tageskarte',
    },
    mirror: {
      title: 'Monatsspiegel',
      subtitle: 'Welche Karten, Farben und Themen dich begleitet haben – aus deinen Legungen und Tageskarten.',
      month: 'Monat',
      allTime: 'Seit Beginn',
      topCard: 'Häufigste Karte',
      topSuit: 'Häufigste Farbe',
      topCards: 'Häufigste Karten',
      suits: 'Farben',
      reversed: 'Umgekehrt gezogen',
      topics: 'Themen',
      times: (n) => `${n}×`,
      readings: 'Legungen',
      dailyCards: 'Tageskarten',
      cards: 'Karten',
      empty: 'In diesem Monat gibt es noch keine Karten. Zieh eine Tageskarte oder speichere eine Legung.',
      premiumTitle: 'Der ganze Spiegel mit Premium',
      premiumText: 'Alle häufigen Karten, die Verteilung der Farben, der Anteil umgekehrter Karten, deine Themen und die vergangenen Monate.',
      premiumCta: 'Premium entdecken',
      loading: 'Wird geladen …',
      loadError: 'Der Spiegel konnte nicht geladen werden.',
      footnote: 'Ein Spiegel, keine Vorhersage: Wiederkehrende Karten zeigen, womit du dich gerade beschäftigst.',
      suitNames: { major: 'Große Arkana', wands: 'Stäbe', cups: 'Kelche', swords: 'Schwerter', pentacles: 'Münzen' },
    },
  },
  en: {
    note: {
      toggle: 'Journal',
      hasNote: 'Has a note',
      noteLabel: 'Your note',
      notePlaceholder: 'What did this reading stir in you? Which card stayed with you?',
      noteHint: 'Only visible to you.',
      reflectionLabel: 'How did it turn out?',
      reflectionPlaceholder: 'What has happened since? What rang true, what surprised you?',
      reflectionHint: 'Come back in a few days or weeks and write down what unfolded.',
      count: (n, max) => `${n} of ${max} characters`,
      save: 'Save',
      saving: 'Saving…',
      saved: 'Saved.',
      unsaved: 'Unsaved changes',
      error: 'Your note couldn’t be saved. Please try again.',
      tooLong: 'Please shorten the text to 2,000 characters or fewer.',
      rateLimited: 'Too many changes in a short time. Please try again later.',
      lastEdited: (date) => `Last edited ${date}`,
    },
    streak: {
      title: 'Daily card streak',
      current: 'Current streak',
      best: 'Best streak',
      days: (n) => (n === 1 ? '1 day' : `${n} days`),
      badge: (n) => (n === 1 ? '1-day streak' : `${n}-day streak`),
      bestShort: (n) => `Best: ${n}`,
      drawnToday: 'Today’s card is in your journal.',
      drawToday: 'Draw today’s card to keep your streak going.',
      start: 'Draw your first daily card and start a streak.',
      keptFirst: 'Your journal saves the first card you draw each day.',
      cta: 'Go to the daily card',
    },
    mirror: {
      title: 'Monthly mirror',
      subtitle: 'The cards, suits and topics that have been with you – drawn from your readings and daily cards.',
      month: 'Month',
      allTime: 'All time',
      topCard: 'Most frequent card',
      topSuit: 'Most frequent suit',
      topCards: 'Most frequent cards',
      suits: 'Suits',
      reversed: 'Drawn reversed',
      topics: 'Topics',
      times: (n) => `${n}×`,
      readings: 'Readings',
      dailyCards: 'Daily cards',
      cards: 'Cards',
      empty: 'No cards this month yet. Draw a daily card or save a reading.',
      premiumTitle: 'The full mirror with Premium',
      premiumText: 'All your most frequent cards, the balance of suits, the share of reversed cards, your topics and every past month.',
      premiumCta: 'Discover Premium',
      loading: 'Loading…',
      loadError: 'The mirror couldn’t be loaded.',
      footnote: 'A mirror, not a prediction: recurring cards reflect what’s on your mind right now.',
      suitNames: { major: 'Major Arcana', wands: 'Wands', cups: 'Cups', swords: 'Swords', pentacles: 'Pentacles' },
    },
  },
  es: {
    note: {
      toggle: 'Diario',
      hasNote: 'Tiene una nota',
      noteLabel: 'Tu nota',
      notePlaceholder: '¿Qué despertó en ti esta tirada? ¿Qué carta se te quedó grabada?',
      noteHint: 'Solo tú puedes verla.',
      reflectionLabel: '¿Cómo salió todo?',
      reflectionPlaceholder: '¿Qué ha pasado desde entonces? ¿Qué se confirmó y qué te sorprendió?',
      reflectionHint: 'Vuelve dentro de unos días o semanas y anota lo que se ha ido mostrando.',
      count: (n, max) => `${n} de ${max} caracteres`,
      save: 'Guardar',
      saving: 'Guardando…',
      saved: 'Guardado.',
      unsaved: 'Cambios sin guardar',
      error: 'No se ha podido guardar. Inténtalo de nuevo.',
      tooLong: 'Acorta el texto a un máximo de 2000 caracteres.',
      rateLimited: 'Demasiados cambios en poco tiempo. Inténtalo más tarde.',
      lastEdited: (date) => `Última edición: ${date}`,
    },
    streak: {
      title: 'Racha de cartas del día',
      current: 'Racha actual',
      best: 'Mejor racha',
      days: (n) => (n === 1 ? '1 día' : `${n} días`),
      badge: (n) => (n === 1 ? '1 día seguido' : `${n} días seguidos`),
      bestShort: (n) => `Récord: ${n}`,
      drawnToday: 'La carta de hoy ya está en tu diario.',
      drawToday: 'Saca la carta de hoy para mantener tu racha.',
      start: 'Saca tu primera carta del día y empieza una racha.',
      keptFirst: 'Tu diario guarda la primera carta del día.',
      cta: 'Ir a la carta del día',
    },
    mirror: {
      title: 'Espejo del mes',
      subtitle: 'Las cartas, palos y temas que te han acompañado, según tus tiradas y cartas del día.',
      month: 'Mes',
      allTime: 'Desde el principio',
      topCard: 'Carta más frecuente',
      topSuit: 'Palo más frecuente',
      topCards: 'Cartas más frecuentes',
      suits: 'Palos',
      reversed: 'Salieron invertidas',
      topics: 'Temas',
      times: (n) => `${n}×`,
      readings: 'Tiradas',
      dailyCards: 'Cartas del día',
      cards: 'Cartas',
      empty: 'Todavía no hay cartas este mes. Saca una carta del día o guarda una tirada.',
      premiumTitle: 'El espejo completo con Premium',
      premiumText: 'Todas tus cartas más frecuentes, el reparto de los palos, la proporción de cartas invertidas, tus temas y todos los meses anteriores.',
      premiumCta: 'Descubrir Premium',
      loading: 'Cargando…',
      loadError: 'No se ha podido cargar el espejo.',
      footnote: 'Un espejo, no una predicción: las cartas que se repiten muestran lo que ocupa tu mente ahora.',
      suitNames: { major: 'Arcanos Mayores', wands: 'Bastos', cups: 'Copas', swords: 'Espadas', pentacles: 'Oros' },
    },
  },
  it: {
    note: {
      toggle: 'Diario',
      hasNote: 'Contiene una nota',
      noteLabel: 'La tua nota',
      notePlaceholder: 'Che cosa ha smosso in te questa lettura? Quale carta ti è rimasta in mente?',
      noteHint: 'Visibile solo a te.',
      reflectionLabel: 'Com’è andata a finire?',
      reflectionPlaceholder: 'Che cosa è successo da allora? Che cosa si è confermato, che cosa ti ha sorpreso?',
      reflectionHint: 'Torna tra qualche giorno o settimana e annota ciò che si è manifestato.',
      count: (n, max) => `${n} di ${max} caratteri`,
      save: 'Salva',
      saving: 'Salvataggio…',
      saved: 'Salvato.',
      unsaved: 'Modifiche non salvate',
      error: 'Il salvataggio non è riuscito. Riprova.',
      tooLong: 'Accorcia il testo a un massimo di 2.000 caratteri.',
      rateLimited: 'Troppe modifiche in poco tempo. Riprova più tardi.',
      lastEdited: (date) => `Ultima modifica: ${date}`,
    },
    streak: {
      title: 'Serie della carta del giorno',
      current: 'Serie attuale',
      best: 'Serie migliore',
      days: (n) => (n === 1 ? '1 giorno' : `${n} giorni`),
      badge: (n) => (n === 1 ? '1 giorno di fila' : `${n} giorni di fila`),
      bestShort: (n) => `Record: ${n}`,
      drawnToday: 'La carta di oggi è nel tuo diario.',
      drawToday: 'Pesca la carta di oggi per continuare la serie.',
      start: 'Pesca la tua prima carta del giorno e inizia una serie.',
      keptFirst: 'Il tuo diario conserva la prima carta del giorno.',
      cta: 'Vai alla carta del giorno',
    },
    mirror: {
      title: 'Specchio del mese',
      subtitle: 'Le carte, i semi e i temi che ti hanno accompagnato, dalle tue letture e carte del giorno.',
      month: 'Mese',
      allTime: 'Dall’inizio',
      topCard: 'Carta più frequente',
      topSuit: 'Seme più frequente',
      topCards: 'Carte più frequenti',
      suits: 'Semi',
      reversed: 'Uscite rovesciate',
      topics: 'Temi',
      times: (n) => `${n}×`,
      readings: 'Letture',
      dailyCards: 'Carte del giorno',
      cards: 'Carte',
      empty: 'Questo mese non ci sono ancora carte. Pesca una carta del giorno o salva una lettura.',
      premiumTitle: 'Lo specchio completo con Premium',
      premiumText: 'Tutte le carte più frequenti, la distribuzione dei semi, la quota di carte rovesciate, i tuoi temi e tutti i mesi precedenti.',
      premiumCta: 'Scopri Premium',
      loading: 'Caricamento…',
      loadError: 'Non è stato possibile caricare lo specchio.',
      footnote: 'Uno specchio, non una previsione: le carte che ritornano mostrano ciò che ti occupa in questo periodo.',
      suitNames: { major: 'Arcani Maggiori', wands: 'Bastoni', cups: 'Coppe', swords: 'Spade', pentacles: 'Denari' },
    },
  },
  fr: {
    note: {
      toggle: 'Journal',
      hasNote: 'Contient une note',
      noteLabel: 'Ta note',
      notePlaceholder: 'Qu’est-ce que ce tirage a éveillé en toi ? Quelle carte t’a le plus parlé ?',
      noteHint: 'Visible uniquement par toi.',
      reflectionLabel: 'Avec le recul',
      reflectionPlaceholder: 'Que s’est-il passé depuis ? Qu’est-ce qui s’est confirmé, qu’est-ce qui a été une surprise ?',
      reflectionHint: 'Reviens dans quelques jours ou semaines et note ce qui s’est révélé.',
      count: (n, max) => `${n} sur ${max} caractères`,
      save: 'Enregistrer',
      saving: 'Enregistrement…',
      saved: 'Enregistré.',
      unsaved: 'Modifications non enregistrées',
      error: 'L’enregistrement a échoué. Merci de réessayer.',
      tooLong: 'Merci de raccourcir le texte à 2 000 caractères maximum.',
      rateLimited: 'Trop de modifications en peu de temps. Réessaie plus tard.',
      lastEdited: (date) => `Dernière modification : ${date}`,
    },
    streak: {
      title: 'Série de cartes du jour',
      current: 'Série en cours',
      best: 'Meilleure série',
      days: (n) => (n === 1 ? '1 jour' : `${n} jours`),
      badge: (n) => (n === 1 ? '1 jour d’affilée' : `${n} jours d’affilée`),
      bestShort: (n) => `Record : ${n}`,
      drawnToday: 'La carte du jour est dans ton journal.',
      drawToday: 'Tire la carte du jour pour prolonger ta série.',
      start: 'Tire ta première carte du jour et commence une série.',
      keptFirst: 'Ton journal conserve la première carte de la journée.',
      cta: 'Aller à la carte du jour',
    },
    mirror: {
      title: 'Miroir du mois',
      subtitle: 'Les cartes, couleurs et thèmes qui reviennent dans tes tirages et tes cartes du jour.',
      month: 'Mois',
      allTime: 'Depuis le début',
      topCard: 'Carte la plus fréquente',
      topSuit: 'Couleur la plus fréquente',
      topCards: 'Cartes les plus fréquentes',
      suits: 'Couleurs',
      reversed: 'Cartes inversées',
      topics: 'Thèmes',
      times: (n) => `${n}×`,
      readings: 'Tirages',
      dailyCards: 'Cartes du jour',
      cards: 'Cartes',
      empty: 'Pas encore de cartes ce mois-ci. Tire une carte du jour ou enregistre un tirage.',
      premiumTitle: 'Le miroir complet avec Premium',
      premiumText: 'Toutes tes cartes les plus fréquentes, la répartition des couleurs, la part de cartes inversées, tes thèmes et tous les mois précédents.',
      premiumCta: 'Découvrir Premium',
      loading: 'Chargement…',
      loadError: 'Le miroir n’a pas pu être chargé.',
      footnote: 'Un miroir, pas une prédiction : les cartes qui reviennent montrent ce qui t’occupe en ce moment.',
      suitNames: { major: 'Arcanes majeurs', wands: 'Bâtons', cups: 'Coupes', swords: 'Épées', pentacles: 'Pentacles' },
    },
  },
  tr: {
    note: {
      toggle: 'Günlük',
      hasNote: 'Not var',
      noteLabel: 'Notun',
      notePlaceholder: 'Bu açılım sende neler uyandırdı? Hangi kart aklında kaldı?',
      noteHint: 'Yalnızca sen görebilirsin.',
      reflectionLabel: 'Sonuç nasıl oldu?',
      reflectionPlaceholder: 'O zamandan beri neler oldu? Ne doğrulandı, seni ne şaşırttı?',
      reflectionHint: 'Birkaç gün ya da hafta sonra geri gel ve neyin ortaya çıktığını yaz.',
      count: (n, max) => `${n}/${max} karakter`,
      save: 'Kaydet',
      saving: 'Kaydediliyor …',
      saved: 'Kaydedildi.',
      unsaved: 'Kaydedilmemiş değişiklikler',
      error: 'Kaydetme başarısız oldu. Lütfen tekrar dene.',
      tooLong: 'Lütfen metni en fazla 2.000 karaktere kısalt.',
      rateLimited: 'Kısa sürede çok fazla değişiklik yapıldı. Lütfen daha sonra tekrar dene.',
      lastEdited: (date) => `Son düzenleme: ${date}`,
    },
    streak: {
      title: 'Günün kartı serisi',
      current: 'Güncel seri',
      best: 'En iyi seri',
      days: (n) => `${n} gün`,
      badge: (n) => `${n} gündür üst üste`,
      bestShort: (n) => `Rekor: ${n}`,
      drawnToday: 'Bugünün kartı günlüğüne eklendi.',
      drawToday: 'Serini sürdürmek için bugünün kartını çek.',
      start: 'İlk günün kartını çek ve bir seri başlat.',
      keptFirst: 'Günlüğün, günün ilk kartını saklar.',
      cta: 'Günün kartına git',
    },
    mirror: {
      title: 'Aylık ayna',
      subtitle: 'Açılımlarından ve günün kartlarından: sana eşlik eden kartlar, takımlar ve konular.',
      month: 'Ay',
      allTime: 'Başından beri',
      topCard: 'En sık çıkan kart',
      topSuit: 'En sık çıkan takım',
      topCards: 'En sık çıkan kartlar',
      suits: 'Takımlar',
      reversed: 'Ters çıkanlar',
      topics: 'Konular',
      times: (n) => `${n}×`,
      readings: 'Açılımlar',
      dailyCards: 'Günün kartları',
      cards: 'Kartlar',
      empty: 'Bu ay henüz kart yok. Günün kartını çek ya da bir açılım kaydet.',
      premiumTitle: 'Premium ile aynanın tamamı',
      premiumText: 'En sık çıkan tüm kartların, takımların dağılımı, ters kartların oranı, konuların ve geçmişteki tüm aylar.',
      premiumCta: 'Premium’u keşfet',
      loading: 'Yükleniyor …',
      loadError: 'Ayna yüklenemedi.',
      footnote: 'Bir kehanet değil, bir ayna: Tekrar eden kartlar şu sıralar seni neyin meşgul ettiğini gösterir.',
      suitNames: { major: 'Büyük Arkana', wands: 'Asalar', cups: 'Kupalar', swords: 'Kılıçlar', pentacles: 'Tılsımlar' },
    },
  },
}

export const INTL_LOCALE: Record<Locale, string> = { de: 'de-DE', en: 'en-GB', es: 'es-ES', it: 'it-IT', fr: 'fr-FR', tr: 'tr-TR' }

/** "November 2026" in the locale (the month key is YYYY-MM). */
export function formatMonth(locale: Locale, month: string): string {
  const [y, m] = month.split('-').map(Number)
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, 1)))
}

export const formatPercent = (locale: Locale, share: number) =>
  new Intl.NumberFormat(INTL_LOCALE[locale], { style: 'percent', maximumFractionDigits: 0 }).format(share)
