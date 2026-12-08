/** Per-language copy that v1 kept inside its page components (verbatim). */
import type { Locale } from '@/routes/locales'

/** v1 pages/ErsteKarte.tsx getMetaTitle / getMetaDescription. */
export const FIRST_CARD_META: Record<Locale, { title: string; description: string }> = {
  de: {
    title: 'Tarot Karte ziehen: kostenlos, anonym & sofort | 4mytarot',
    description: 'Tarot Karte ziehen: eine Karte, kostenlos und anonym, mit sofort sichtbarer Deutung. Ideal als erster Schritt ins Tarot, ohne Anmeldung.',
  },
  en: {
    title: 'Draw Your First Tarot Card – Free & Anonymous | 4mytarot',
    description: 'Draw your first tarot card now and receive a personal message. Free, anonymous, instantly visible.',
  },
  es: {
    title: 'Saca Tu Primera Carta del Tarot – Gratis y Anónimo | 4mytarot',
    description: 'Saca tu primera carta del tarot ahora y recibe un mensaje personal. Gratis, anónimo, visible al instante.',
  },
  fr: {
    title: 'Tirez Votre Première Carte de Tarot – Gratuit et Anonyme | 4mytarot',
    description: 'Tirez votre première carte de tarot maintenant et recevez un message personnel. Gratuit, anonyme, visible immédiatement.',
  },
  it: {
    title: 'Estrai la Tua Prima Carta dei Tarocchi – Gratis e Anonimo | 4mytarot',
    description: 'Estrai ora la tua prima carta dei tarocchi e ricevi un messaggio personale. Gratis, anonimo, visibile subito.',
  },
  tr: {
    title: 'İlk Tarot Kartını Çek – Ücretsiz ve Anonim | 4mytarot',
    description: 'Şimdi ilk tarot kartını çek ve kişisel bir mesaj al. Ücretsiz, anonim, anında görünür.',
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
