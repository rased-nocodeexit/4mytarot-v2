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
    description: 'Draw your first tarot card and get a personal message with an instant interpretation. Free, anonymous and no sign-up – an easy first step into tarot.',
  },
  es: {
    title: 'Saca tu primera carta del tarot gratis | 4mytarot',
    description: 'Saca ahora tu primera carta del tarot y recibe un mensaje personal: gratis, anónimo y con el resultado al instante.',
  },
  fr: {
    title: 'Tire ta première carte de tarot gratuite | 4mytarot',
    description: "Tire ta première carte de tarot et reçois un message personnel. Gratuit, anonyme et sans inscription, avec l'interprétation affichée tout de suite.",
  },
  it: {
    title: 'Estrai la tua prima carta dei tarocchi gratis | 4mytarot',
    description: 'Estrai ora la tua prima carta dei tarocchi e ricevi un messaggio personale: gratis, in forma anonima e subito visibile.',
  },
  tr: {
    title: 'İlk Tarot Kartını Çek – Ücretsiz ve Anonim | 4mytarot',
    description: 'İlk tarot kartını şimdi çek ve sana özel bir mesaj al: ücretsiz, anonim ve kayıt olmadan, yorumu anında ekranında. Tarota en kolay ilk adım.',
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
