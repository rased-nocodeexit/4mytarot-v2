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
    title: 'Tarotkarten Bedeutung in der Liebe',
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
    seoTitle: 'Tarotkarten Deutung: Liebe, Beruf & Spiritualität | Alle 78 Karten',
    seoDescription:
      'Alle 78 Tarotkarten in Liebe, Beruf, Spiritualität und bei Entscheidungen: 312 ausführliche Deutungen, sortiert nach Große Arkana, Stäbe, Kelche, Schwerter und Münzen.',
  },
  en: {
    badge: 'Love & Relationships',
    title: 'Tarot Card Meanings in Love',
    subtitle: 'Discover the deep meaning of all 22 Major Arcana cards for love questions, relationships, and matters of the heart.',
    sectionTitle: 'The Major Arcana',
    sectionText:
      'The 22 cards of the Major Arcana represent the most significant life stages and archetypal energies. In love matters, they reveal deep truths about relationship dynamics, emotional patterns, and the path to fulfilling partnership.',
    noArticles: 'No articles available yet.',
    readMore: 'Read more',
    ctaTitle: 'Ready for your personal reading?',
    ctaText: 'Get individual insights into your love questions with a personalized tarot reading.',
    ctaButton: 'Start Reading',
    backToGuide: '← Back to Guide',
    seoTitle: 'Tarot Card Meanings for Love, Career & Spirituality | All 78 Cards',
    seoDescription:
      'All 78 tarot cards in love, career, spirituality and decisions: 312 in-depth interpretations, sorted by Major Arcana, Wands, Cups, Swords and Pentacles.',
  },
  es: {
    badge: 'Amor y Relaciones',
    title: 'Significado de las Cartas del Tarot en el Amor',
    subtitle: 'Descubre el significado profundo de las 22 cartas de los Arcanos Mayores para preguntas de amor y relaciones.',
    sectionTitle: 'Los Arcanos Mayores',
    sectionText:
      'Las 22 cartas de los Arcanos Mayores representan las etapas de vida más significativas y las energías arquetípicas. En el amor, revelan verdades profundas sobre dinámicas de relación y patrones emocionales.',
    noArticles: 'Aún no hay artículos disponibles.',
    readMore: 'Leer más',
    ctaTitle: '¿Lista para tu lectura personal?',
    ctaText: 'Obtén percepciones individuales sobre tus preguntas de amor con una lectura de tarot personalizada.',
    ctaButton: 'Iniciar Lectura',
    backToGuide: '← Volver a la Guía',
    seoTitle: 'Significado de las 78 cartas del Tarot: amor, trabajo y más',
    seoDescription:
      'Las 78 cartas del tarot en el amor, el trabajo, la espiritualidad y las decisiones: 312 interpretaciones detalladas por Arcanos Mayores, Bastos, Copas, Espadas y Oros.',
  },
  it: {
    badge: 'Amore e Relazioni',
    title: 'Significato delle Carte dei Tarocchi in Amore',
    subtitle: "Scopri il significato profondo di tutte le 22 carte degli Arcani Maggiori per questioni d'amore.",
    sectionTitle: 'Gli Arcani Maggiori',
    sectionText:
      "Le 22 carte degli Arcani Maggiori rappresentano le tappe di vita più significative. Nelle questioni d'amore, rivelano verità profonde sulle dinamiche relazionali.",
    noArticles: 'Ancora nessun articolo disponibile.',
    readMore: 'Leggi di più',
    ctaTitle: 'Pronta per la tua lettura personale?',
    ctaText: "Ottieni intuizioni individuali sulle tue domande d'amore con una lettura dei tarocchi personalizzata.",
    ctaButton: 'Inizia Lettura',
    backToGuide: '← Torna alla Guida',
    seoTitle: 'Significato delle 78 carte dei Tarocchi: amore, lavoro e altro',
    seoDescription:
      'Tutte le 78 carte dei tarocchi in amore, lavoro, spiritualità e decisioni: 312 interpretazioni dettagliate per Arcani Maggiori, Bastoni, Coppe, Spade e Denari.',
  },
  fr: {
    badge: 'Amour et Relations',
    title: 'Signification des Cartes de Tarot en Amour',
    subtitle: "Découvrez la signification profonde des 22 cartes des Arcanes Majeurs pour les questions d'amour.",
    sectionTitle: 'Les Arcanes Majeurs',
    sectionText:
      "Les 22 cartes des Arcanes Majeurs représentent les étapes de vie les plus significatives. Dans les questions d'amour, elles révèlent des vérités profondes sur les dynamiques relationnelles.",
    noArticles: 'Aucun article disponible pour le moment.',
    readMore: 'En savoir plus',
    ctaTitle: 'Prête pour votre lecture personnelle?',
    ctaText: "Obtenez des aperçus individuels sur vos questions d'amour avec une lecture de tarot personnalisée.",
    ctaButton: 'Commencer la Lecture',
    backToGuide: '← Retour au Guide',
    seoTitle: 'Signification des 78 cartes du Tarot : amour, travail et plus',
    seoDescription:
      'Les 78 cartes du tarot en amour, au travail, en spiritualité et pour les décisions : 312 interprétations détaillées par Arcanes Majeurs, Bâtons, Coupes, Épées et Deniers.',
  },
  tr: {
    badge: 'Aşk ve İlişkiler',
    title: 'Aşkta Tarot Kartı Anlamları',
    subtitle: 'Aşk soruları ve ilişkiler için 22 Büyük Arkana kartının derin anlamını keşfedin.',
    sectionTitle: 'Büyük Arkana',
    sectionText:
      '22 Büyük Arkana kartı, en önemli yaşam aşamalarını ve arketipik enerjileri temsil eder. Aşk konularında, ilişki dinamikleri hakkında derin gerçekleri ortaya koyarlar.',
    noArticles: 'Henüz makale yok.',
    readMore: 'Daha fazla oku',
    ctaTitle: 'Kişisel okumanız için hazır mısınız?',
    ctaText: 'Kişiselleştirilmiş bir tarot okumasıyla aşk sorularınıza bireysel içgörüler edinin.',
    ctaButton: 'Okumaya Başla',
    backToGuide: '← Rehbere Dön',
    seoTitle: 'Tarot Kartı Anlamları: Aşk, Kariyer ve Maneviyat | 78 Kart',
    seoDescription:
      '78 tarot kartının aşk, kariyer, maneviyat ve kararlardaki anlamı: Büyük Arkana, Asalar, Kupalar, Kılıçlar ve Tılsımlar için 312 ayrıntılı yorum.',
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
    metaDescription: 'Discover the meaning of tarot card combinations. Learn how the 78 cards influence and deepen each other.',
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
    title: 'Combinaciones de Cartas del Tarot – Significados y Sinergias',
    metaDescription: 'Descubre el significado de las combinaciones de cartas del tarot. Aprende cómo las 78 cartas se influyen mutuamente.',
    heading: 'Combinaciones de Cartas del Tarot',
    subheading: 'Descubre cómo las cartas se influyen entre sí y profundizan su significado',
    combinedWith: 'combinado con',
    viewArticle: 'Ver interpretación',
    backToGuide: 'Volver a la Guía',
    noData: 'Aún no hay combinaciones disponibles.',
    cardsFound: 'Cartas con combinaciones',
    crumb: 'Combinaciones',
  },
  it: {
    title: 'Combinazioni di Carte dei Tarocchi – Significati e Sinergie',
    metaDescription: 'Scopri il significato delle combinazioni di carte dei tarocchi. Impara come le 78 carte si influenzano a vicenda.',
    heading: 'Combinazioni di Carte dei Tarocchi',
    subheading: 'Scopri come le carte si influenzano a vicenda e approfondiscono il loro significato',
    combinedWith: 'combinato con',
    viewArticle: 'Vedi interpretazione',
    backToGuide: 'Torna alla Guida',
    noData: 'Nessuna combinazione disponibile ancora.',
    cardsFound: 'Carte con combinazioni',
    crumb: 'Combinazioni',
  },
  fr: {
    title: 'Combinaisons de Cartes de Tarot – Significations et Synergies',
    metaDescription: "Découvrez la signification des combinaisons de cartes de tarot. Apprenez comment les 78 cartes s'influencent mutuellement.",
    heading: 'Combinaisons de Cartes de Tarot',
    subheading: "Découvrez comment les cartes s'influencent mutuellement et approfondissent leur signification",
    combinedWith: 'combiné avec',
    viewArticle: "Voir l'interprétation",
    backToGuide: 'Retour au Guide',
    noData: "Aucune combinaison disponible pour l'instant.",
    cardsFound: 'Cartes avec combinaisons',
    crumb: 'Combinaisons',
  },
  tr: {
    title: 'Tarot Kartı Kombinasyonları – Anlamlar ve Sinerjiler',
    metaDescription: 'Tarot kartı kombinasyonlarının anlamını keşfedin. 78 kartın birbirini nasıl etkilediğini öğrenin.',
    heading: 'Tarot Kartı Kombinasyonları',
    subheading: 'Kartların birbirini nasıl etkilediğini ve anlamlarını nasıl derinleştirdiğini keşfedin',
    combinedWith: 'ile kombinasyon',
    viewArticle: 'Yorumu görüntüle',
    backToGuide: 'Rehbere Dön',
    noData: 'Henüz kombinasyon mevcut değil.',
    cardsFound: 'Kombinasyonlu kartlar',
    crumb: 'Kombinasyonlar',
  },
}

/** First variant of a card-table field (fields hold up to six style variants). */
export const firstVariant = (value: string | readonly string[] | undefined): string =>
  (Array.isArray(value) ? value[0] : (value as string | undefined)) ?? ''
