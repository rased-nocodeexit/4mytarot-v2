/** Per-language copy that v1 kept inside its page components (verbatim). */
import type { Locale } from '@/routes/locales'

/** v1 pages/ErsteKarte.tsx getMetaTitle / getMetaDescription. */
/** One intent per URL (SEO audit 2026-12-14, H1): this page is "draw one card"; home = free tarot online, reading = 3 cards. */
export const FIRST_CARD_META: Record<Locale, { title: string; description: string }> = {
  de: {
    title: 'Tarot Karte ziehen: kostenlos, anonym & sofort | 4mytarot',
    description: 'Tarot Karte ziehen: eine Karte, kostenlos und anonym, mit sofort sichtbarer Deutung. Ideal als erster Schritt ins Tarot, ohne Anmeldung.',
  },
  en: {
    title: 'Pull a Tarot Card: Free One-Card Reading | 4mytarot',
    description: 'Pull one tarot card for free and read its message instantly: a simple one-card reading for any question. Anonymous, no sign-up, an easy first step.',
  },
  es: {
    title: 'Tarot de 1 carta gratis: saca tu carta | 4mytarot',
    description: 'Saca una carta del tarot gratis y lee su mensaje al instante: una lectura de 1 carta para cualquier pregunta. Anónima, sin registro, un primer paso fácil.',
  },
  fr: {
    title: 'Tirer une carte de tarot gratuite : tirage 1 carte | 4mytarot',
    description: 'Tire une carte de tarot gratuitement et lis aussitôt son message : un tirage à 1 carte pour toute question. Anonyme, sans inscription, un premier pas facile.',
  },
  it: {
    title: 'Tarocchi a una carta gratis: estrai la tua carta | 4mytarot',
    description: 'Estrai una carta dei tarocchi gratis e leggi subito il suo messaggio: una lettura a una carta per ogni domanda. Anonima e senza registrazione.',
  },
  tr: {
    title: 'Tek Kart Tarot Falı: Ücretsiz Kart Çek | 4mytarot',
    description: 'Ücretsiz tek kart çek ve mesajını hemen oku: her soru için tek kartlık bir tarot okuması. Anonim, kayıt gerektirmez; tarota en kolay ilk adım.',
  },
}

/** v1 pages/Rauhnaechte.tsx (German only). */
export const RAUHNAECHTE_COPY = {
  // Keyword research 2026-12, row 16 (no brand suffix: the title would pass 60 characters).
  title: (label: string) => `Rauhnächte ${label}: Tarotkarte ziehen, Daten & Rituale`,
  description: (label: string) =>
    `Rauhnächte ${label}: für jede der zwölf Nächte eine Tarotkarte ziehen. Mit Daten, Fragen, Ritualen wie den 13 Wünschen und dem, was historisch belegt ist.`,
  h1: (label: string) => `Rauhnächte ${label}`,
  lead: 'Zwölf Nächte zwischen den Jahren: Ziehe für jede Nacht eine Tarotkarte und nimm dir die Frage dazu mit. Deine Karten bleiben in diesem Browser gespeichert, ganz ohne Anmeldung.',
  home: 'Startseite',
}

/** v1 TarotLegenOnline / TarotOnlineKostenlos: featured Major Arcana (Star, Moon, Sun, Magician, World). */
export const FEATURED_CARDS = [10, 18, 19, 1, 21]
