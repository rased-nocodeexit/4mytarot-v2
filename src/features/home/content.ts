/**
 * Texts the home page keeps outside the translation tables.
 *
 * - DISCOVERY: verbatim from v1 components/home/ContentDiscoverySection.tsx.
 * - TOOLS: the tool hub below the hero. v1's home did not link the tools at all (a ranking
 *   gap, see docs/seo); the titles reuse the navigation labels where one exists, the short
 *   descriptions are plain functional summaries of each tool.
 */
import type { Locale } from '@/routes/locales'

/** Lexicon cards v1 featured on the home page (FEATURED_CARDS): Fool, Magician, High Priestess, Lovers, Wheel, Death, Star, World. */
export const FEATURED_CARD_IDS = [0, 1, 2, 6, 10, 13, 19, 21] as const

export const DISCOVERY: Record<Locale, { title: string; lexiconTitle: string; guideTitle: string; viewAll: string; guideLink: string }> = {
  de: { title: 'Tarot-Wissen entdecken', lexiconTitle: 'Beliebte Tarotkarten', guideTitle: 'Ratgeber & Anleitungen', viewAll: 'Alle 78 Karten →', guideLink: 'Zum Ratgeber →' },
  en: { title: 'Explore Tarot Knowledge', lexiconTitle: 'Popular Tarot Cards', guideTitle: 'Guides & Tutorials', viewAll: 'All 78 cards →', guideLink: 'View guide →' },
  es: { title: 'Descubre el tarot', lexiconTitle: 'Cartas populares', guideTitle: 'Guías y tutoriales', viewAll: 'Las 78 cartas →', guideLink: 'Ver guía →' },
  fr: { title: 'Découvrir le tarot', lexiconTitle: 'Cartes populaires', guideTitle: 'Guides et tutoriels', viewAll: 'Les 78 cartes →', guideLink: 'Voir le guide →' },
  it: { title: 'Scopri i tarocchi',lexiconTitle: 'Carte popolari', guideTitle: 'Guide e tutorial', viewAll: 'Tutte le 78 carte →', guideLink: 'Vedi la guida →' },
  tr: { title: 'Tarot Bilgisi', lexiconTitle: 'Popüler Kartlar', guideTitle: 'Rehber ve Eğitimler', viewAll: '78 kartın tamamı →', guideLink: 'Rehbere git →' },
}

export type ToolKey =
  | 'reading'
  | 'tarotOnline'
  | 'firstCard'
  | 'dailyCard'
  | 'yesNo'
  | 'yearCard'
  | 'birthCard'
  | 'loveTarot'
  | 'rauhnaechte'
  | 'horoscopes'
  | 'zodiac'
  | 'lexicon'
  | 'guide'

interface ToolTexts {
  heading: string
  intro: string
  firstCard: string
  rauhnaechte: string
  desc: Record<ToolKey, string>
}

export const TOOLS: Record<Locale, ToolTexts> = {
  de: {
    heading: 'Alle Tarot- und Astro-Tools',
    intro: 'Wähle, womit du beginnen möchtest.',
    firstCard: 'Erste Karte gratis',
    rauhnaechte: 'Rauhnächte',
    desc: {
      reading: 'Wähle Lebensbereich und Legesystem und erhalte eine ausführliche Deutung.',
      tarotOnline: 'Drei Karten direkt ziehen und sofort ihre Bedeutung lesen, ohne Anmeldung.',
      firstCard: 'Ziehe eine Karte zu deiner Frage – kostenlos und ohne Anmeldung.',
      dailyCard: 'Deine Karte für heute als Impuls für den Tag.',
      yesNo: 'Eine klare Tendenz zu deiner Ja-Nein-Frage.',
      yearCard: 'Berechne deine Jahreskarte aus deinem Geburtstag.',
      birthCard: 'Persönlichkeits- und Seelenkarte aus deinem Geburtsdatum berechnen.',
      loveTarot: 'Eine oder drei Karten zu Liebe und Beziehung ziehen.',
      rauhnaechte: 'Zwölf Nächte zwischen den Jahren – zu jeder Nacht eine Karte und eine Frage.',
      horoscopes: 'Tages-, Wochen- und Lebensbereich-Horoskope für alle zwölf Sternzeichen.',
      zodiac: 'Eigenschaften, Elemente und Verbindungen der zwölf Sternzeichen.',
      lexicon: 'Alle 78 Tarotkarten mit Bedeutung, aufrecht und umgekehrt.',
      guide: 'Grundlagen, Tipps und Hintergründe zu Tarot und Astrologie.',
    },
  },
  en: {
    heading: 'All tarot and astrology tools',
    intro: 'Choose where you would like to start.',
    firstCard: 'First card free',
    rauhnaechte: 'The Twelve Nights (Rauhnächte)',
    desc: {
      reading: 'Choose a life area and a spread and get a detailed interpretation.',
      tarotOnline: 'Draw three cards straight away and read what they mean, no sign-up.',
      firstCard: 'Draw one card for your question – free, no sign-up.',
      dailyCard: 'Your card for today – something to reflect on as your day unfolds.',
      yesNo: 'A clear leaning toward yes or no for your question.',
      yearCard: 'Calculate your year card from your birthday.',
      birthCard: 'Work out your personality and soul card from your date of birth.',
      loveTarot: 'Draw one or three cards about love and relationships.',
      rauhnaechte: 'The twelve nights between Christmas and Epiphany – one card and one question for each night.',
      horoscopes: 'Daily, weekly and life-area horoscopes for all twelve signs.',
      zodiac: 'Traits, elements and connections of the twelve zodiac signs.',
      lexicon: 'All 78 tarot cards with their meanings, upright and reversed.',
      guide: 'Basics, tips and background on tarot and astrology.',
    },
  },
  es: {
    heading: 'Todas las herramientas de tarot y astrología',
    intro: 'Elige por dónde quieres empezar.',
    firstCard: 'Primera carta gratis',
    rauhnaechte: 'Las doce noches (Rauhnächte)',
    desc: {
      reading: 'Elige un ámbito de tu vida y una tirada, y recibe una interpretación detallada.',
      tarotOnline: 'Saca tres cartas directamente y lee al momento su significado, sin registro.',
      firstCard: 'Saca una carta para tu pregunta: gratis y sin registro.',
      dailyCard: 'Tu carta de hoy, una inspiración para tu día.',
      yesNo: 'Una tendencia clara para tu pregunta de sí o no.',
      yearCard: 'Calcula tu carta del año a partir de tu cumpleaños.',
      birthCard: 'Calcula tu carta de personalidad y tu carta del alma con tu fecha de nacimiento.',
      loveTarot: 'Saca una o tres cartas sobre el amor y la pareja.',
      rauhnaechte: 'Las doce noches del cambio de año: una carta y una pregunta para cada noche.',
      horoscopes: 'Horóscopos diarios, semanales y por ámbitos de la vida para los doce signos.',
      zodiac: 'Rasgos, elementos y conexiones de los doce signos del zodiaco.',
      lexicon: 'Las 78 cartas del tarot con su significado, al derecho e invertidas.',
      guide: 'Fundamentos, consejos y contexto sobre tarot y astrología.',
    },
  },
  it: {
    heading: 'Tutti gli strumenti di tarocchi e astrologia',
    intro: 'Scegli da dove vuoi iniziare.',
    firstCard: 'Prima carta gratis',
    rauhnaechte: 'Le dodici notti (Rauhnächte)',
    desc: {
      reading: 'Scegli un ambito di vita e una stesa e ricevi un’interpretazione dettagliata.',
      tarotOnline: 'Estrai subito tre carte e leggi il loro significato, senza registrazione.',
      firstCard: 'Pesca una carta per la tua domanda: gratis e senza registrazione.',
      dailyCard: 'La tua carta di oggi come spunto per la giornata.',
      yesNo: 'Una tendenza chiara per la tua domanda sì o no.',
      yearCard: 'Calcola la tua carta dell’anno dal tuo compleanno.',
      birthCard: 'Calcola la carta della personalità e la carta dell’anima dalla data di nascita.',
      loveTarot: 'Estrai una o tre carte su amore e relazioni.',
      rauhnaechte: 'Dodici notti tra un anno e l’altro: una carta e una domanda per ogni notte.',
      horoscopes: 'Oroscopi del giorno, della settimana e per ambito di vita per i dodici segni.',
      zodiac: 'Caratteristiche, elementi e legami dei dodici segni zodiacali.',
      lexicon: 'Tutte le 78 carte dei tarocchi con il loro significato, dritte e rovesciate.',
      guide: 'Basi, consigli e approfondimenti su tarocchi e astrologia.',
    },
  },
  fr: {
    heading: 'Tous les outils de tarot et d’astrologie',
    intro: 'Choisis par où tu veux commencer.',
    firstCard: 'Première carte gratuite',
    rauhnaechte: 'Les douze nuits (Rauhnächte)',
    desc: {
      reading: 'Choisis un domaine de ta vie et un tirage, puis reçois une interprétation détaillée.',
      tarotOnline: 'Tire trois cartes directement et lis aussitôt leur signification, sans inscription.',
      firstCard: 'Tire une carte pour ta question – gratuit et sans inscription.',
      dailyCard: 'Ta carte du jour, une inspiration pour bien commencer la journée.',
      yesNo: 'Une tendance claire pour ta question fermée : oui ou non.',
      yearCard: 'Calcule ta carte de l’année à partir de ta date d’anniversaire.',
      birthCard: 'Calcule ta carte de personnalité et ta carte de l’âme à partir de ta date de naissance.',
      loveTarot: 'Tire une ou trois cartes sur l’amour et le couple.',
      rauhnaechte: 'Les douze nuits sacrées entre Noël et l’Épiphanie – une carte et une question pour chaque nuit.',
      horoscopes: 'Horoscopes du jour, de la semaine et par domaine de vie pour les douze signes.',
      zodiac: 'Traits de caractère, éléments et affinités des douze signes du zodiaque.',
      lexicon: 'Les 78 cartes du tarot et leur signification, à l’endroit et inversées.',
      guide: 'Les bases, des conseils et des repères sur le tarot et l’astrologie.',
    },
  },
  tr: {
    heading: 'Tüm tarot ve astroloji araçları',
    intro: 'Nereden başlamak istediğini seç.',
    firstCard: 'Ücretsiz ilk kart',
    rauhnaechte: 'On İki Gece (Rauhnächte)',
    desc: {
      reading: 'Bir yaşam alanı ve açılım seç, ayrıntılı bir yorum al.',
      tarotOnline: 'Hemen üç kart çek ve anlamlarını oku, kayıt olmadan.',
      firstCard: 'Sorduğun soru için bir kart çek – ücretsiz, üye olmadan.',
      dailyCard: 'Güne ilhamla başlaman için günün kartı.',
      yesNo: 'Evet ya da hayır sorularına net bir eğilim.',
      yearCard: 'Doğum gününe göre yıl kartını hesapla.',
      birthCard: 'Doğum tarihine göre kişilik ve ruh kartını hesapla.',
      loveTarot: 'Aşk ve ilişkin için bir ya da üç kart çek.',
      rauhnaechte: 'Eski yıldan yeni yıla geçişteki on iki gece – her gece için bir kart ve bir soru.',
      horoscopes: 'On iki burç için günlük, haftalık ve yaşam alanı yorumları.',
      zodiac: 'On iki burcun özellikleri, elementleri ve bağlantıları.',
      lexicon: '78 tarot kartının düz ve ters anlamları.',
      guide: 'Tarot ve astroloji hakkında temel bilgiler, ipuçları ve arka plan.',
    },
  },
}
