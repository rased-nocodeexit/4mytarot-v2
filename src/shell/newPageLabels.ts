import type { Locale } from '@/routes/locales'

interface NewPageLabels {
  moonCalendar: string
  retrogrades: string
  ascendant: string
  spreads: string
  birthCard: string
  loveTarot: string
}

/** Menu labels of the pages new in v2 (competitor analysis 2026-12; birth card and love tarot: keyword gaps 2026-11). */
export const NEW_PAGE_LABELS: Record<Locale, NewPageLabels> = {
  de: {
    moonCalendar: 'Mondkalender',
    retrogrades: 'Rückläufige Planeten',
    ascendant: 'Aszendent berechnen',
    spreads: 'Legesysteme',
    birthCard: 'Tarot-Geburtskarte',
    loveTarot: 'Liebestarot',
  },
  en: {
    moonCalendar: 'Moon Calendar',
    retrogrades: 'Retrograde Planets',
    ascendant: 'Rising Sign Calculator',
    spreads: 'Tarot Spreads',
    birthCard: 'Tarot Birth Card',
    loveTarot: 'Love Tarot',
  },
  es: {
    moonCalendar: 'Calendario lunar',
    retrogrades: 'Planetas retrógrados',
    ascendant: 'Calcular ascendente',
    spreads: 'Tiradas de tarot',
    birthCard: 'Carta de nacimiento',
    loveTarot: 'Tarot del amor',
  },
  it: {
    moonCalendar: 'Calendario lunare',
    retrogrades: 'Pianeti retrogradi',
    ascendant: 'Calcolo ascendente',
    spreads: 'Stese dei tarocchi',
    birthCard: 'Carta di nascita',
    loveTarot: 'Tarocchi dell’amore',
  },
  fr: {
    moonCalendar: 'Calendrier lunaire',
    retrogrades: 'Planètes rétrogrades',
    ascendant: "Calcul de l'ascendant",
    spreads: 'Tirages de tarot',
    birthCard: 'Carte de naissance',
    loveTarot: 'Tarot de l’amour',
  },
  tr: {
    moonCalendar: 'Ay Takvimi',
    retrogrades: 'Retro Gezegenler',
    ascendant: 'Yükselen Burç Hesaplama',
    spreads: 'Tarot Açılımları',
    birthCard: 'Tarot Doğum Kartı',
    loveTarot: 'Aşk Tarotu',
  },
}
