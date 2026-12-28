/** Labels of the instant three-card draw on the "tarot online" landing page (./QuickDrawTool.client). */
import type { Locale } from '@/routes/locales'

export interface QuickDrawCopy {
  /** Name of the tool (section label). */
  label: string
  /** What to do next, before the first, second and third card. {position} = Past, Present, Future. */
  pick: string
  /** Name of one face-down card. {n}, {total}. */
  faceDown: string
  /** Draws the cards that are still missing. */
  auto: string
  resultTitle: string
  /** Link to the lexicon entry. {card}. */
  meaning: string
  readingText: string
  reading: string
  again: string
}

export const QUICK_DRAW_COPY: Record<Locale, QuickDrawCopy> = {
  de: {
    label: 'Drei Tarotkarten ziehen',
    pick: 'Tippe auf eine Karte für: {position}',
    faceDown: 'Verdeckte Karte {n} von {total} ziehen',
    auto: 'Alle drei Karten ziehen',
    resultTitle: 'Deine drei Karten',
    meaning: '{card}: ganze Bedeutung',
    readingText: 'Du möchtest tiefer gehen? In der persönlichen Legung wählst du ein Thema, schreibst deine Frage auf und bekommst eine ausführliche Deutung dazu.',
    reading: 'Persönliche Legung starten',
    again: 'Neu ziehen',
  },
  en: {
    label: 'Draw three tarot cards',
    pick: 'Tap a card for: {position}',
    faceDown: 'Draw face-down card {n} of {total}',
    auto: 'Draw all three cards',
    resultTitle: 'Your three cards',
    meaning: '{card}: full meaning',
    readingText: 'Want to go deeper? In the personal reading you choose a topic, write down your question and get a detailed interpretation for it.',
    reading: 'Start your personal reading',
    again: 'Draw again',
  },
  es: {
    label: 'Sacar tres cartas del tarot',
    pick: 'Toca una carta para: {position}',
    faceDown: 'Sacar la carta boca abajo {n} de {total}',
    auto: 'Sacar las tres cartas',
    resultTitle: 'Tus tres cartas',
    meaning: '{card}: significado completo',
    readingText: '¿Quieres profundizar? En la lectura personal eliges un tema, escribes tu pregunta y recibes una interpretación detallada.',
    reading: 'Empezar mi lectura personal',
    again: 'Sacar de nuevo',
  },
  fr: {
    label: 'Tirer trois cartes de tarot',
    pick: 'Touche une carte pour : {position}',
    faceDown: 'Tirer la carte face cachée {n} sur {total}',
    auto: 'Tirer les trois cartes',
    resultTitle: 'Tes trois cartes',
    meaning: '{card} : signification complète',
    readingText: 'Envie d’aller plus loin ? Dans le tirage personnel, tu choisis un thème, tu écris ta question et tu reçois une interprétation détaillée.',
    reading: 'Commencer mon tirage personnel',
    again: 'Tirer à nouveau',
  },
  it: {
    label: 'Estrai tre carte dei tarocchi',
    pick: 'Tocca una carta per: {position}',
    faceDown: 'Estrai la carta coperta {n} di {total}',
    auto: 'Estrai tutte e tre le carte',
    resultTitle: 'Le tue tre carte',
    meaning: '{card}: significato completo',
    readingText: 'Vuoi approfondire? Nella lettura personale scegli un tema, scrivi la tua domanda e ricevi un’interpretazione dettagliata.',
    reading: 'Inizia la lettura personale',
    again: 'Estrai di nuovo',
  },
  tr: {
    label: 'Üç tarot kartı çek',
    pick: 'Bir karta dokun: {position}',
    faceDown: 'Kapalı kartı çek: {n} / {total}',
    auto: 'Üç kartı birden çek',
    resultTitle: 'Üç kartın',
    meaning: '{card}: tüm anlamı',
    readingText: 'Daha derine inmek ister misin? Kişisel açılımda bir konu seçer, sorunu yazar ve ayrıntılı bir yorum alırsın.',
    reading: 'Kişisel açılımı başlat',
    again: 'Yeniden çek',
  },
}
