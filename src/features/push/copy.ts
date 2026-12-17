import type { Locale } from '@/routes/locales'

/** Text of the daily-card reminder per device language (informal, like the site's tools). */
export const DAILY_CARD_PUSH: Record<Locale, { title: string; body: string }> = {
  de: { title: 'Deine Tageskarte', body: 'Nimm dir einen Moment und zieh deine Karte für heute.' },
  en: { title: 'Your daily card', body: 'Take a moment and draw your card for today.' },
  es: { title: 'Tu carta del día', body: 'Tómate un momento y saca tu carta de hoy.' },
  it: { title: 'La tua carta del giorno', body: 'Prenditi un momento ed estrai la tua carta di oggi.' },
  fr: { title: 'Ta carte du jour', body: "Prends un moment et tire ta carte d'aujourd'hui." },
  tr: { title: 'Günün Kartı', body: 'Bir an dur ve bugünkü kartını çek.' },
}

/** Where the notification leads in the app (expo-router deep link). */
export const DAILY_CARD_URL = '4mytarot://daily-card'
