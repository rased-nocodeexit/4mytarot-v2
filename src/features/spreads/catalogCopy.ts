/**
 * Texts of the spreads overview's catalogue (all spreads and tarot tools, category filter), per
 * language. Live in all six languages. Spread names and one-liners come from the reading tool
 * (reading.layout.*) and the spreads copy; the tools bring their own here.
 */
import type { Locale } from '@/routes/locales'
import type { Category, ReadingTool } from './catalog'

export interface CatalogCopy {
  title: string
  intro: string
  /** Label of the filter group. */
  filterLabel: string
  all: string
  categories: Record<Category, string>
  /** Live status after filtering: "{count}" readings shown. */
  results: string
  /** Shown on a tile that opens a tool page rather than a spread page. */
  toolLabel: string
  tools: Record<ReadingTool, { name: string; summary: string; cards: string }>
  /** Heading of the "spreads that fit" link section on the tool pages (SpreadLinks). */
  relatedTitle: string
}

export const CATALOG_COPY: Record<Locale, CatalogCopy> = {
  de: {
    relatedTitle: 'Passende Legesysteme',
    title: 'Alle Legungen und Tarot-Tools',
    intro:
      'Vom schnellen Ja-Nein-Impuls bis zum Lebensbaum mit zehn Karten: Filtere nach deinem Thema und finde die Legung, die zu deiner Frage passt.',
    filterLabel: 'Nach Thema filtern',
    all: 'Alle',
    categories: {
      love: 'Liebe',
      career: 'Beruf',
      decision: 'Entscheidungen',
      personal: 'Persönliche Entwicklung',
      spiritual: 'Spiritualität',
      annual: 'Jahresausblick',
    },
    results: '{count} Legungen und Tools',
    toolLabel: 'Tarot-Tool',
    tools: {
      dailyCard: { name: 'Tageskarte', summary: 'Eine Karte als Impuls für deinen Tag, jeden Morgen neu.', cards: '1 Karte' },
      yesNo: { name: 'Ja-Nein-Tarot', summary: 'Eine Karte zeigt die Tendenz zu deiner Ja-Nein-Frage.', cards: '1 Karte' },
      loveTarot: { name: 'Liebestarot', summary: 'Eine oder drei Karten zu dir, eurer Verbindung und dem nächsten Schritt.', cards: '1 oder 3 Karten' },
      rauhnaechte: { name: 'Rauhnächte', summary: 'Eine Karte für jede der zwölf Rauhnächte, jede Nacht ein Monat des neuen Jahres.', cards: '12 Karten' },
      birthCard: { name: 'Tarot-Geburtskarte', summary: 'Persönlichkeits- und Seelenkarte, berechnet aus deinem Geburtsdatum.', cards: '2 Karten, berechnet' },
      yearCard: { name: 'Tarot-Jahreskarte', summary: 'Die Karte, die dein Jahr begleitet, berechnet aus deinem Geburtstag.', cards: '1 Karte, berechnet' },
    },
  },
  en: {
    relatedTitle: 'Tarot spreads that fit',
    title: 'All spreads and tarot tools',
    intro:
      'From a quick yes-or-no impulse to the ten-card Tree of Life: filter by your topic and find the spread that fits your question.',
    filterLabel: 'Filter by topic',
    all: 'All',
    categories: {
      love: 'Love',
      career: 'Career',
      decision: 'Decisions',
      personal: 'Personal growth',
      spiritual: 'Spirituality',
      annual: 'Year ahead',
    },
    results: '{count} spreads and tools',
    toolLabel: 'Tarot tool',
    tools: {
      dailyCard: { name: 'Daily card', summary: 'One card as an impulse for your day, new every morning.', cards: '1 card' },
      yesNo: { name: 'Yes or no tarot', summary: 'One card shows the tendency for your yes-or-no question.', cards: '1 card' },
      loveTarot: { name: 'Love tarot', summary: 'One or three cards about you, your connection and the next step.', cards: '1 or 3 cards' },
      rauhnaechte: { name: 'Rauhnächte', summary: 'One card for each of the twelve nights between the years.', cards: '12 cards' },
      birthCard: { name: 'Tarot birth card', summary: 'Your personality and soul card, calculated from your date of birth.', cards: '2 cards, calculated' },
      yearCard: { name: 'Tarot year card', summary: 'The card that accompanies your year, calculated from your birthday.', cards: '1 card, calculated' },
    },
  },
  es: {
    relatedTitle: 'Tiradas que encajan con tu tema',
    title: 'Todas las tiradas y herramientas de tarot',
    intro:
      'Desde un impulso rápido de sí o no hasta el Árbol de la Vida con diez cartas: filtra por tu tema y encuentra la tirada que encaja con tu pregunta.',
    filterLabel: 'Filtrar por tema',
    all: 'Todas',
    categories: {
      love: 'Amor',
      career: 'Trabajo',
      decision: 'Decisiones',
      personal: 'Desarrollo personal',
      spiritual: 'Espiritualidad',
      annual: 'Visión del año',
    },
    results: '{count} tiradas y herramientas',
    toolLabel: 'Herramienta de tarot',
    tools: {
      dailyCard: { name: 'Carta del día', summary: 'Una carta como impulso para tu día, nueva cada mañana.', cards: '1 carta' },
      yesNo: { name: 'Tarot sí o no', summary: 'Una carta muestra la tendencia de tu pregunta de sí o no.', cards: '1 carta' },
      loveTarot: { name: 'Tarot del amor', summary: 'Una o tres cartas sobre ti, vuestra conexión y el siguiente paso.', cards: '1 o 3 cartas' },
      rauhnaechte: { name: 'Rauhnächte', summary: 'Una carta para cada una de las doce noches entre los años.', cards: '12 cartas' },
      birthCard: { name: 'Carta de nacimiento', summary: 'Tu carta de personalidad y tu carta del alma, calculadas con tu fecha de nacimiento.', cards: '2 cartas, calculadas' },
      yearCard: { name: 'Carta del año', summary: 'La carta que acompaña tu año, calculada a partir de tu cumpleaños.', cards: '1 carta, calculada' },
    },
  },
  it: {
    relatedTitle: 'Stese adatte al tuo tema',
    title: 'Tutte le stese e gli strumenti dei tarocchi',
    intro:
      'Da un rapido spunto sì o no all’Albero della Vita con dieci carte: filtra per tema e trova la stesa adatta alla tua domanda.',
    filterLabel: 'Filtra per tema',
    all: 'Tutte',
    categories: {
      love: 'Amore',
      career: 'Lavoro',
      decision: 'Decisioni',
      personal: 'Crescita personale',
      spiritual: 'Spiritualità',
      annual: 'Sguardo sull’anno',
    },
    results: '{count} stese e strumenti',
    toolLabel: 'Strumento dei tarocchi',
    tools: {
      dailyCard: { name: 'Carta del giorno', summary: 'Una carta come spunto per la tua giornata, nuova ogni mattina.', cards: '1 carta' },
      yesNo: { name: 'Tarocchi sì o no', summary: 'Una carta mostra la tendenza per la tua domanda sì o no.', cards: '1 carta' },
      loveTarot: { name: 'Tarocchi dell’amore', summary: 'Una o tre carte su di te, sul vostro legame e sul prossimo passo.', cards: '1 o 3 carte' },
      rauhnaechte: { name: 'Rauhnächte', summary: 'Una carta per ciascuna delle dodici notti tra un anno e l’altro.', cards: '12 carte' },
      birthCard: { name: 'Carta di nascita', summary: 'La tua carta della personalità e dell’anima, calcolate dalla data di nascita.', cards: '2 carte, calcolate' },
      yearCard: { name: 'Carta dell’anno', summary: 'La carta che accompagna il tuo anno, calcolata dal tuo compleanno.', cards: '1 carta, calcolata' },
    },
  },
  fr: {
    relatedTitle: 'Tirages adaptés à ton thème',
    title: 'Tous les tirages et outils de tarot',
    intro:
      'De la réponse rapide oui ou non à l’Arbre de Vie en dix cartes : filtre par thème et trouve le tirage qui correspond à ta question.',
    filterLabel: 'Filtrer par thème',
    all: 'Tous',
    categories: {
      love: 'Amour',
      career: 'Travail',
      decision: 'Décisions',
      personal: 'Développement personnel',
      spiritual: 'Spiritualité',
      annual: 'Année à venir',
    },
    results: '{count} tirages et outils',
    toolLabel: 'Outil de tarot',
    tools: {
      dailyCard: { name: 'Carte du jour', summary: 'Une carte pour donner une impulsion à ta journée, chaque matin.', cards: '1 carte' },
      yesNo: { name: 'Tarot oui ou non', summary: 'Une carte montre la tendance pour ta question oui ou non.', cards: '1 carte' },
      loveTarot: { name: 'Tarot de l’amour', summary: 'Une ou trois cartes sur toi, votre lien et la prochaine étape.', cards: '1 ou 3 cartes' },
      rauhnaechte: { name: 'Rauhnächte', summary: 'Une carte pour chacune des douze nuits entre deux années.', cards: '12 cartes' },
      birthCard: { name: 'Carte de naissance', summary: 'Ta carte de personnalité et ta carte de l’âme, calculées à partir de ta date de naissance.', cards: '2 cartes, calculées' },
      yearCard: { name: 'Carte de l’année', summary: 'La carte qui accompagne ton année, calculée à partir de ton anniversaire.', cards: '1 carte, calculée' },
    },
  },
  tr: {
    relatedTitle: 'Konuna uygun açılımlar',
    title: 'Tüm açılımlar ve tarot araçları',
    intro:
      'Hızlı bir evet-hayır sorusundan on kartlık Hayat Ağacı’na kadar: konuna göre filtrele ve sorun için doğru açılımı bul.',
    filterLabel: 'Konuya göre filtrele',
    all: 'Tümü',
    categories: {
      love: 'Aşk',
      career: 'Kariyer',
      decision: 'Kararlar',
      personal: 'Kişisel gelişim',
      spiritual: 'Maneviyat',
      annual: 'Yıllık bakış',
    },
    results: '{count} açılım ve araç',
    toolLabel: 'Tarot aracı',
    tools: {
      dailyCard: { name: 'Günün Kartı', summary: 'Günün için bir kart, her sabah yeni bir ilham.', cards: '1 kart' },
      yesNo: { name: 'Evet Hayır Tarot', summary: 'Tek bir kart, evet-hayır sorundaki eğilimi gösterir.', cards: '1 kart' },
      loveTarot: { name: 'Aşk Tarotu', summary: 'Sen, aranızdaki bağ ve bir sonraki adım için bir ya da üç kart.', cards: '1 ya da 3 kart' },
      rauhnaechte: { name: 'Rauhnächte', summary: 'İki yıl arasındaki on iki gecenin her biri için bir kart.', cards: '12 kart' },
      birthCard: { name: 'Tarot Doğum Kartı', summary: 'Doğum tarihinden hesaplanan kişilik ve ruh kartın.', cards: '2 kart, hesaplanır' },
      yearCard: { name: 'Tarot Yıl Kartı', summary: 'Doğum gününden hesaplanan, yılına eşlik eden kart.', cards: '1 kart, hesaplanır' },
    },
  },
}
