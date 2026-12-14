/**
 * Per-language text tables that lived inside the v1 pages (CardMeaningsIndex.tsx,
 * CardCombinations.tsx), copied verbatim.
 */
import type { Locale } from '@/routes/locales'

export interface CardIndexCopy {
  badge: string
  title: string
  subtitle: string
  sectionTitle: string
  sectionText: string
  noArticles: string
  readMore: string
  ctaTitle: string
  ctaText: string
  ctaButton: string
  backToGuide: string
  seoTitle: string
  seoDescription: string
}

/** v1 pages/CardMeaningsIndex.tsx `pageContent`. */
export const CARD_INDEX_COPY: Record<Locale, CardIndexCopy> = {
  de: {
    badge: 'Liebe & Beziehung',
    title: 'Tarotkarten Deutung in der Liebe: alle 78 Karten',
    subtitle: 'Entdecke die tiefe Bedeutung aller 22 Major Arcana Karten für Liebesfragen, Beziehungen und Herzensangelegenheiten.',
    sectionTitle: 'Die Großen Arkana',
    sectionText:
      'Die 22 Karten der Großen Arkana repräsentieren die bedeutsamsten Lebensstationen und archetypischen Energien. In Liebesfragen offenbaren sie tiefe Wahrheiten über Beziehungsdynamiken, emotionale Muster und den Weg zu erfüllender Partnerschaft.',
    noArticles: 'Noch keine Artikel verfügbar.',
    readMore: 'Mehr erfahren',
    ctaTitle: 'Bereit für deine persönliche Legung?',
    ctaText: 'Erhalte individuelle Einblicke in deine Liebesfragen mit einer personalisierten Tarot-Legung.',
    ctaButton: 'Legung starten',
    backToGuide: '← Zurück zum Ratgeber',
    seoTitle: 'Tarotkarten Deutung in der Liebe: alle 78 Karten | 4mytarot',
    seoDescription:
      'Was jede der 78 Tarotkarten in der Liebe bedeutet, aufrecht und umgekehrt: ausführliche Deutungen, sortiert nach Großer Arkana, Stäben, Kelchen, Schwertern und Münzen.',
  },
  en: {
    badge: 'Love & Relationships',
    title: 'Tarot Card Meanings in Love: All 78 Cards',
    subtitle: 'Discover what all 22 Major Arcana cards mean for love, relationships and matters of the heart.',
    sectionTitle: 'The Major Arcana',
    sectionText:
      'The 22 cards of the Major Arcana represent the most significant life stages and archetypal energies. In love matters, they reveal deep truths about relationship dynamics, emotional patterns and the path to a fulfilling partnership.',
    noArticles: 'No articles available yet.',
    readMore: 'Read more',
    ctaTitle: 'Ready for your personal reading?',
    ctaText: 'Get personal insights into your love questions with a tarot reading of your own.',
    ctaButton: 'Start Reading',
    backToGuide: '← Back to Guide',
    seoTitle: 'Tarot Card Meanings in Love: All 78 Cards | 4mytarot',
    seoDescription:
      'What each of the 78 tarot cards means in love, upright and reversed: in-depth readings sorted by Major Arcana, Wands, Cups, Swords and Pentacles.',
  },
  es: {
    badge: 'Amor y relaciones',
    title: 'Significado de las cartas del tarot en el amor',
    subtitle: 'Descubre el significado profundo de las 22 cartas de los Arcanos Mayores para preguntas de amor y relaciones.',
    sectionTitle: 'Los Arcanos Mayores',
    sectionText:
      'Las 22 cartas de los Arcanos Mayores representan las etapas de vida más significativas y las energías arquetípicas. En el amor, revelan verdades profundas sobre dinámicas de relación y patrones emocionales.',
    noArticles: 'Aún no hay artículos disponibles.',
    readMore: 'Leer más',
    ctaTitle: '¿Quieres hacer tu propia lectura?',
    ctaText: 'Lleva tus preguntas de amor a una lectura de tarot personalizada y descubre nuevas perspectivas.',
    ctaButton: 'Empezar lectura',
    backToGuide: '← Volver a la guía',
    seoTitle: 'Significado de las cartas del tarot en el amor | 4mytarot',
    seoDescription:
      'Qué significa cada una de las 78 cartas del tarot en el amor, al derecho e invertida: interpretaciones ordenadas en Arcanos Mayores, Bastos, Copas, Espadas y Oros.',
  },
  it: {
    badge: 'Amore e relazioni',
    title: 'Significato delle carte dei tarocchi in amore',
    subtitle: "Scopri il significato profondo delle 22 carte degli Arcani Maggiori nelle questioni d'amore.",
    sectionTitle: 'Gli Arcani Maggiori',
    sectionText:
      "Le 22 carte degli Arcani Maggiori rappresentano le tappe di vita più significative. Nelle questioni d'amore, rivelano verità profonde sulle dinamiche relazionali.",
    noArticles: 'Ancora nessun articolo disponibile.',
    readMore: 'Leggi di più',
    ctaTitle: 'Vuoi una lettura personale?',
    ctaText: "Trova nuovi spunti sulle tue domande d'amore con una lettura dei tarocchi personalizzata.",
    ctaButton: 'Inizia la lettura',
    backToGuide: '← Torna alla guida',
    seoTitle: 'Significato delle carte dei tarocchi in amore | 4mytarot',
    seoDescription:
      'Cosa significa ognuna delle 78 carte dei tarocchi in amore, dritta e rovesciata: interpretazioni per Arcani Maggiori, Bastoni, Coppe, Spade e Denari.',
  },
  fr: {
    badge: 'Amour et relations',
    title: 'Signification des cartes de tarot en amour',
    subtitle: "Découvre ce que disent les 22 cartes des Arcanes Majeurs sur les questions d'amour.",
    sectionTitle: 'Les Arcanes Majeurs',
    sectionText:
      "Les 22 cartes des Arcanes Majeurs représentent les grandes étapes de la vie. Dans les questions d'amour, elles éclairent ce qui se joue dans une relation.",
    noArticles: 'Aucun article disponible pour le moment.',
    readMore: 'En savoir plus',
    ctaTitle: 'Envie d’un tirage personnel ?',
    ctaText: "Fais un tirage de tarot personnalisé pour y voir plus clair dans tes questions d'amour.",
    ctaButton: 'Commencer le tirage',
    backToGuide: '← Retour au guide',
    seoTitle: 'Signification des cartes de tarot en amour | 4mytarot',
    seoDescription:
      'Ce que signifie chacune des 78 cartes du tarot en amour, à l’endroit et à l’envers : interprétations par Arcanes Majeurs, Bâtons, Coupes, Épées et Deniers.',
  },
  tr: {
    badge: 'Aşk ve İlişkiler',
    title: 'Tarot Kartlarının Aşktaki Anlamları: 78 Kart',
    subtitle: 'Aşk ve ilişki soruların için 22 Büyük Arkana kartının anlamını derinlemesine keşfet.',
    sectionTitle: 'Büyük Arkana',
    sectionText:
      '22 Büyük Arkana kartı, en önemli yaşam aşamalarını ve arketipik enerjileri temsil eder. Aşk sorularında ilişkinin dinamiklerine dair derin içgörüler sunarlar.',
    noArticles: 'Henüz makale yok.',
    readMore: 'Daha fazla oku',
    ctaTitle: 'Kişisel açılımına hazır mısın?',
    ctaText: 'Sana özel bir tarot açılımıyla aşk soruların için kişisel içgörüler edin.',
    ctaButton: 'Açılıma Başla',
    backToGuide: '← Rehbere Dön',
    seoTitle: 'Tarot Kartlarının Aşktaki Anlamları: 78 Kart | 4mytarot',
    seoDescription:
      '78 tarot kartının aşktaki anlamı, düz ve ters: Büyük Arkana, Asalar, Kupalar, Kılıçlar ve Tılsımlar için ayrıntılı yorumlar.',
  },
}

export interface CombinationsCopy {
  title: string
  metaDescription: string
  heading: string
  subheading: string
  combinedWith: string
  viewArticle: string
  backToGuide: string
  noData: string
  cardsFound: string
  /** Breadcrumb label (v1 breadcrumbTranslations.combinations). */
  crumb: string
}

/** v1 pages/CardCombinations.tsx `translations` + `breadcrumbTranslations`. */
export const COMBINATIONS_COPY: Record<Locale, CombinationsCopy> = {
  de: {
    title: 'Tarotkarten Kombinationen – Bedeutungen & Synergien',
    metaDescription: 'Entdecke die Bedeutung von Tarotkarten-Kombinationen. Lerne, wie sich die 78 Karten gegenseitig beeinflussen und vertiefen.',
    heading: 'Tarotkarten Kombinationen',
    subheading: 'Entdecke, wie sich die Karten gegenseitig beeinflussen und ihre Bedeutung vertiefen',
    combinedWith: 'kombiniert mit',
    viewArticle: 'Zur Deutung',
    backToGuide: 'Zurück zum Ratgeber',
    noData: 'Noch keine Kombinationen verfügbar.',
    cardsFound: 'Karten mit Kombinationen',
    crumb: 'Kombinationen',
  },
  en: {
    title: 'Tarot Card Combinations – Meanings & Synergies',
    metaDescription: 'What do two tarot cards mean together? Explore tarot card combinations and learn how the 78 cards influence each other and deepen a reading.',
    heading: 'Tarot Card Combinations',
    subheading: 'Discover how cards influence each other and deepen their meaning',
    combinedWith: 'combined with',
    viewArticle: 'View interpretation',
    backToGuide: 'Back to Guide',
    noData: 'No combinations available yet.',
    cardsFound: 'Cards with combinations',
    crumb: 'Combinations',
  },
  es: {
    title: 'Combinaciones de cartas del tarot: significado y sinergias',
    metaDescription: 'Descubre qué significan las combinaciones de cartas del tarot y aprende cómo se influyen entre sí las 78 cartas cuando salen juntas en una tirada.',
    heading: 'Combinaciones de cartas del tarot',
    subheading: 'Descubre cómo las cartas se influyen entre sí y profundizan su significado',
    combinedWith: 'en combinación con',
    viewArticle: 'Ver interpretación',
    backToGuide: 'Volver a la guía',
    noData: 'Aún no hay combinaciones disponibles.',
    cardsFound: 'Cartas con combinaciones',
    crumb: 'Combinaciones',
  },
  it: {
    title: 'Combinazioni di carte dei tarocchi: significati e sinergie',
    metaDescription: 'Che cosa significano due carte dei tarocchi uscite insieme? Scopri come le 78 carte si influenzano a vicenda, combinazione per combinazione.',
    heading: 'Combinazioni di carte dei tarocchi',
    subheading: 'Scopri come le carte si influenzano a vicenda e approfondiscono il loro significato',
    combinedWith: 'insieme a',
    viewArticle: 'Vedi interpretazione',
    backToGuide: 'Torna alla guida',
    noData: 'Ancora nessuna combinazione disponibile.',
    cardsFound: 'Carte con combinazioni',
    crumb: 'Combinazioni',
  },
  fr: {
    title: 'Combinaisons de cartes de tarot : significations',
    metaDescription: "Que signifient deux cartes de tarot tirées ensemble ? Découvre comment les 78 cartes s'influencent et nuancent leur signification, combinaison par combinaison.",
    heading: 'Combinaisons de cartes de tarot',
    subheading: "Découvre comment les cartes s'influencent et nuancent leur signification",
    combinedWith: 'combiné avec',
    viewArticle: "Voir l'interprétation",
    backToGuide: 'Retour au guide',
    noData: "Aucune combinaison disponible pour l'instant.",
    cardsFound: 'Cartes avec combinaisons',
    crumb: 'Combinaisons',
  },
  tr: {
    title: 'Tarot Kart Kombinasyonları: İki Kart Birlikte Ne Anlatır?',
    metaDescription: 'Aynı açılımda çıkan iki tarot kartı birlikte ne anlatır? 78 kartın birbirini nasıl etkilediğini ve anlamını nasıl renklendirdiğini kombinasyon kombinasyon keşfet.',
    heading: 'Tarot Kart Kombinasyonları',
    subheading: 'Kartların birbirini nasıl etkilediğini ve anlamlarını nasıl derinleştirdiğini keşfet',
    combinedWith: 'Kombinasyon:',
    viewArticle: 'Yorumu görüntüle',
    backToGuide: 'Rehbere Dön',
    noData: 'Henüz kombinasyon mevcut değil.',
    cardsFound: 'Kombinasyonu olan kartlar',
    crumb: 'Kombinasyonlar',
  },
}

/** First variant of a card-table field (fields hold up to six style variants). */
export const firstVariant = (value: string | readonly string[] | undefined): string =>
  (Array.isArray(value) ? value[0] : (value as string | undefined)) ?? ''
