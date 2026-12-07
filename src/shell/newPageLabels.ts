import type { Locale } from '@/routes/locales'

/** Menu labels of the pages new in v2 (competitor analysis 2026-12). */
export const NEW_PAGE_LABELS: Record<Locale, { moonCalendar: string; retrogrades: string; ascendant: string; spreads: string }> = {
  de: { moonCalendar: 'Mondkalender', retrogrades: 'Rückläufige Planeten', ascendant: 'Aszendent berechnen', spreads: 'Legesysteme' },
  en: { moonCalendar: 'Moon calendar', retrogrades: 'Retrograde planets', ascendant: 'Ascendant calculator', spreads: 'Tarot spreads' },
  es: { moonCalendar: 'Calendario lunar', retrogrades: 'Planetas retrógrados', ascendant: 'Calcular ascendente', spreads: 'Tiradas de tarot' },
  it: { moonCalendar: 'Calendario lunare', retrogrades: 'Pianeti retrogradi', ascendant: 'Calcolo ascendente', spreads: 'Stese dei tarocchi' },
  fr: { moonCalendar: 'Calendrier lunaire', retrogrades: 'Planètes rétrogrades', ascendant: "Calcul de l'ascendant", spreads: 'Tirages de tarot' },
  tr: { moonCalendar: 'Ay takvimi', retrogrades: 'Retro gezegenler', ascendant: 'Yükselen burç hesaplama', spreads: 'Tarot açılımları' },
}
