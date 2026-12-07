/**
 * Client-safe data of the e-mail admin pages: card names for the sample-data selects,
 * the v1 sample data and the v1 card randomiser. The mails themselves are rendered on the
 * server with the real v2 builders (src/features/jobs/emails.ts, billing, auth, contact).
 */
import type { Locale } from '@/routes/locales'

/** Major Arcana names of v1 send-monthly-message-emails (labels of the card selects). */
export const MAJOR_ARCANA_NAMES: Record<Locale, Record<number, string>> = {
  de: {
    0: 'Der Narr', 1: 'Der Magier', 2: 'Die Hohepriesterin', 3: 'Die Kaiserin', 4: 'Der Kaiser',
    5: 'Der Hierophant', 6: 'Die Liebenden', 7: 'Der Wagen', 8: 'Die Stärke', 9: 'Der Eremit',
    10: 'Das Rad des Schicksals', 11: 'Die Gerechtigkeit', 12: 'Der Gehängte', 13: 'Der Tod',
    14: 'Die Mäßigung', 15: 'Der Teufel', 16: 'Der Turm', 17: 'Der Stern', 18: 'Der Mond',
    19: 'Die Sonne', 20: 'Das Gericht', 21: 'Die Welt',
  },
  en: {
    0: 'The Fool', 1: 'The Magician', 2: 'The High Priestess', 3: 'The Empress', 4: 'The Emperor',
    5: 'The Hierophant', 6: 'The Lovers', 7: 'The Chariot', 8: 'Strength', 9: 'The Hermit',
    10: 'Wheel of Fortune', 11: 'Justice', 12: 'The Hanged Man', 13: 'Death',
    14: 'Temperance', 15: 'The Devil', 16: 'The Tower', 17: 'The Star', 18: 'The Moon',
    19: 'The Sun', 20: 'Judgement', 21: 'The World',
  },
  es: {
    0: 'El Loco', 1: 'El Mago', 2: 'La Sacerdotisa', 3: 'La Emperatriz', 4: 'El Emperador',
    5: 'El Hierofante', 6: 'Los Enamorados', 7: 'El Carro', 8: 'La Fuerza', 9: 'El Ermitaño',
    10: 'La Rueda de la Fortuna', 11: 'La Justicia', 12: 'El Colgado', 13: 'La Muerte',
    14: 'La Templanza', 15: 'El Diablo', 16: 'La Torre', 17: 'La Estrella', 18: 'La Luna',
    19: 'El Sol', 20: 'El Juicio', 21: 'El Mundo',
  },
  fr: {
    0: 'Le Mat', 1: 'Le Magicien', 2: 'La Papesse', 3: "L'Impératrice", 4: "L'Empereur",
    5: 'Le Pape', 6: "L'Amoureux", 7: 'Le Chariot', 8: 'La Force', 9: "L'Hermite",
    10: 'La Roue de Fortune', 11: 'La Justice', 12: 'Le Pendu', 13: 'La Mort',
    14: 'Tempérance', 15: 'Le Diable', 16: 'La Maison Dieu', 17: "L'Étoile", 18: 'La Lune',
    19: 'Le Soleil', 20: 'Le Jugement', 21: 'Le Monde',
  },
  it: {
    0: 'Il Matto', 1: 'Il Mago', 2: 'La Papessa', 3: "L'Imperatrice", 4: "L'Imperatore",
    5: 'Il Papa', 6: 'Gli Amanti', 7: 'Il Carro', 8: 'La Forza', 9: "L'Eremita",
    10: 'La Ruota della Fortuna', 11: 'La Giustizia', 12: "L'Appeso", 13: 'La Morte',
    14: 'La Temperanza', 15: 'Il Diavolo', 16: 'La Torre', 17: 'La Stella', 18: 'La Luna',
    19: 'Il Sole', 20: 'Il Giudizio', 21: 'Il Mondo',
  },
  tr: {
    0: 'Deli', 1: 'Büyücü', 2: 'Başrahibe', 3: 'İmparatoriçe', 4: 'İmparator',
    5: 'Başrahip', 6: 'Aşıklar', 7: 'Savaş Arabası', 8: 'Güç', 9: 'Münzevi',
    10: 'Kader Çarkı', 11: 'Adalet', 12: 'Asılan Adam', 13: 'Ölüm',
    14: 'Denge', 15: 'Şeytan', 16: 'Kule', 17: 'Yıldız', 18: 'Ay',
    19: 'Güneş', 20: 'Yargı', 21: 'Dünya',
  },
}

export interface WeeklyMailData {
  displayName: string | null
  cardId: number
  reversed: boolean
  message: string
  advice: string
}

export interface MonthlyMailData {
  displayName: string | null
  focusCardId: number
  focusReversed: boolean
  challengeCardId: number
  challengeReversed: boolean
  message: string
  focusAdvice: string
  challengeAdvice: string
}

/** Sample data of the v1 preview page (AdminEmailPreview DEFAULT_*_DATA). */
export const DEFAULT_WEEKLY_SAMPLE: WeeklyMailData = {
  displayName: 'Maria',
  cardId: 17,
  reversed: false,
  message:
    'Der Stern leuchtet hell in deiner Woche. Dies ist eine Zeit der Hoffnung und Inspiration. Vertraue darauf, dass das Universum dich auf deinem Weg führt.',
  advice: 'Nimm dir Zeit für Meditation und Selbstreflexion. Die Antworten, die du suchst, liegen bereits in dir.',
}

export const DEFAULT_MONTHLY_SAMPLE: MonthlyMailData = {
  displayName: 'Maria',
  focusCardId: 3,
  focusReversed: false,
  challengeCardId: 15,
  challengeReversed: true,
  message:
    'Dieser Monat steht im Zeichen von Wachstum und Kreativität. Die Kaiserin lädt dich ein, deine schöpferischen Kräfte zu entfalten.',
  focusAdvice: 'Verbinde dich mit der Natur und nähre deine kreativen Projekte mit Geduld und Liebe.',
  challengeAdvice: 'Achte darauf, dass du dich nicht von materiellen Versuchungen oder ungesunden Bindungen ablenken lässt.',
}

/** Sample data of the compact preview on the e-mail test page (v1 EmailTemplatePreview SAMPLE_*). */
export const TEST_PAGE_WEEKLY_SAMPLE: WeeklyMailData = {
  displayName: 'Max',
  cardId: 17,
  reversed: false,
  message:
    'Der Stern leuchtet hell in deiner Woche. Dies ist eine Zeit der Hoffnung und Inspiration. Vertraue darauf, dass das Universum dich auf deinem Weg führt. Öffne dich für neue Möglichkeiten und lass dich von deinen Träumen leiten.',
  advice: 'Nimm dir Zeit für Meditation und Selbstreflexion. Die Antworten, die du suchst, liegen bereits in dir.',
}

export const TEST_PAGE_MONTHLY_SAMPLE: MonthlyMailData = {
  displayName: 'Max',
  focusCardId: 3,
  focusReversed: false,
  challengeCardId: 15,
  challengeReversed: true,
  message:
    'Dieser Monat steht im Zeichen von Wachstum und Kreativität. Die Kaiserin lädt dich ein, deine schöpferischen Kräfte zu entfalten und Fülle in dein Leben zu bringen.',
  focusAdvice: 'Verbinde dich mit der Natur und nähre deine kreativen Projekte mit Geduld und Liebe.',
  challengeAdvice: 'Achte darauf, dass du dich nicht von materiellen Versuchungen oder ungesunden Bindungen ablenken lässt.',
}

/** v1 randomizeMonthlyCards: two different cards, each 30 % reversed. */
export function randomMonthlyCards(rand: () => number = Math.random) {
  const focus = Math.floor(rand() * 22)
  let challenge = Math.floor(rand() * 22)
  while (challenge === focus) challenge = Math.floor(rand() * 22)
  return { focusCardId: focus, challengeCardId: challenge, focusReversed: rand() < 0.3, challengeReversed: rand() < 0.3 }
}
