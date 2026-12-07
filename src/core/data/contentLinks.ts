// Content Linking Data - Semantic relationships between Tarot cards, topics, and articles
// This file defines how content is interconnected across the platform

export type ReadingTopic = 'love' | 'career' | 'spiritual' | 'decision' | 'personal' | 'family' | 'general';

export interface CardContentLink {
  cardId: number;
  primaryTopic: ReadingTopic;
  secondaryTopics?: ReadingTopic[];
  relatedArticleSlugs: string[];
}

export interface ArticleContentLink {
  slug: string;
  relatedCardIds: number[];
  relatedArticleSlugs: string[];
  linkedTopics: ReadingTopic[];
  showMoonSignsLink: boolean;
}

// Topic display keys for translations
export const topicDisplayKeys: Record<ReadingTopic, string> = {
  love: 'topics.love',
  career: 'topics.career',
  spiritual: 'topics.spiritual',
  decision: 'topics.decisions',
  personal: 'topics.personal',
  family: 'topics.family',
  general: 'topics.general',
};

// Element to zodiac signs mapping for astrology connections
export const suitElementMapping = {
  wands: { element: 'fire', zodiacSigns: ['aries', 'leo', 'sagittarius'] },
  cups: { element: 'water', zodiacSigns: ['cancer', 'scorpio', 'pisces'] },
  swords: { element: 'air', zodiacSigns: ['gemini', 'libra', 'aquarius'] },
  pentacles: { element: 'earth', zodiacSigns: ['taurus', 'virgo', 'capricorn'] },
  major: { element: 'spirit', zodiacSigns: [] },
} as const;

// Card to content links - Maps each card to topics and articles
export const cardContentLinks: CardContentLink[] = [
  // Major Arcana (0-21)
  { cardId: 0, primaryTopic: 'spiritual', secondaryTopics: ['personal'], relatedArticleSlugs: ['was-ist-tarot', 'erste-legung-tipps'] }, // The Fool
  { cardId: 1, primaryTopic: 'career', secondaryTopics: ['personal'], relatedArticleSlugs: ['was-ist-tarot', 'symbolische-systeme'] }, // The Magician
  { cardId: 2, primaryTopic: 'spiritual', secondaryTopics: ['personal'], relatedArticleSlugs: ['symbolische-systeme', 'astrologie-grenzen'] }, // High Priestess
  { cardId: 3, primaryTopic: 'love', secondaryTopics: ['family'], relatedArticleSlugs: ['was-ist-tarot', 'sternzeichen-verstehen'] }, // The Empress
  { cardId: 4, primaryTopic: 'career', secondaryTopics: ['family'], relatedArticleSlugs: ['tarot-als-entscheidungshilfe', 'sternzeichen-verstehen'] }, // The Emperor
  { cardId: 5, primaryTopic: 'spiritual', secondaryTopics: ['personal'], relatedArticleSlugs: ['symbolische-systeme', 'sternzeichen-verstehen'] }, // Hierophant
  { cardId: 6, primaryTopic: 'love', secondaryTopics: ['decision'], relatedArticleSlugs: ['was-ist-tarot', 'tarot-als-entscheidungshilfe'] }, // The Lovers
  { cardId: 7, primaryTopic: 'career', secondaryTopics: ['decision'], relatedArticleSlugs: ['tarot-als-entscheidungshilfe', 'erste-legung-tipps'] }, // The Chariot
  { cardId: 8, primaryTopic: 'personal', secondaryTopics: ['love'], relatedArticleSlugs: ['symbolische-systeme', 'erste-legung-tipps'] }, // Strength
  { cardId: 9, primaryTopic: 'spiritual', secondaryTopics: ['personal'], relatedArticleSlugs: ['symbolische-systeme', 'astrologie-grenzen'] }, // The Hermit
  { cardId: 10, primaryTopic: 'decision', secondaryTopics: ['career'], relatedArticleSlugs: ['tarot-als-entscheidungshilfe', 'astrologie-grenzen'] }, // Wheel of Fortune
  { cardId: 11, primaryTopic: 'decision', secondaryTopics: ['career'], relatedArticleSlugs: ['tarot-als-entscheidungshilfe', 'symbolische-systeme'] }, // Justice
  { cardId: 12, primaryTopic: 'spiritual', secondaryTopics: ['personal'], relatedArticleSlugs: ['symbolische-systeme', 'astrologie-grenzen'] }, // Hanged Man
  { cardId: 13, primaryTopic: 'personal', secondaryTopics: ['spiritual'], relatedArticleSlugs: ['symbolische-systeme', 'was-ist-tarot'] }, // Death (Transformation)
  { cardId: 14, primaryTopic: 'decision', secondaryTopics: ['personal'], relatedArticleSlugs: ['tarot-als-entscheidungshilfe', 'symbolische-systeme'] }, // Temperance
  { cardId: 15, primaryTopic: 'personal', secondaryTopics: ['love'], relatedArticleSlugs: ['symbolische-systeme', 'astrologie-grenzen'] }, // The Devil
  { cardId: 16, primaryTopic: 'personal', secondaryTopics: ['career'], relatedArticleSlugs: ['symbolische-systeme', 'tarot-als-entscheidungshilfe'] }, // The Tower
  { cardId: 17, primaryTopic: 'spiritual', secondaryTopics: ['love'], relatedArticleSlugs: ['astrologie-grenzen', 'sternzeichen-verstehen'] }, // The Star
  { cardId: 18, primaryTopic: 'spiritual', secondaryTopics: ['personal'], relatedArticleSlugs: ['astrologie-grenzen', 'symbolische-systeme'] }, // The Moon
  { cardId: 19, primaryTopic: 'personal', secondaryTopics: ['love'], relatedArticleSlugs: ['was-ist-tarot', 'sternzeichen-verstehen'] }, // The Sun
  { cardId: 20, primaryTopic: 'spiritual', secondaryTopics: ['decision'], relatedArticleSlugs: ['symbolische-systeme', 'tarot-als-entscheidungshilfe'] }, // Judgement
  { cardId: 21, primaryTopic: 'spiritual', secondaryTopics: ['personal'], relatedArticleSlugs: ['was-ist-tarot', 'symbolische-systeme'] }, // The World

  // Wands (22-35) - Fire element, passion, action, career
  ...Array.from({ length: 14 }, (_, i) => ({
    cardId: 22 + i,
    primaryTopic: 'career' as ReadingTopic,
    secondaryTopics: ['personal'] as ReadingTopic[],
    relatedArticleSlugs: ['tarot-als-entscheidungshilfe', 'erste-legung-tipps'],
  })),

  // Cups (36-49) - Water element, emotions, love
  ...Array.from({ length: 14 }, (_, i) => ({
    cardId: 36 + i,
    primaryTopic: 'love' as ReadingTopic,
    secondaryTopics: ['family', 'personal'] as ReadingTopic[],
    relatedArticleSlugs: ['was-ist-tarot', 'sternzeichen-verstehen'],
  })),

  // Swords (50-63) - Air element, intellect, decisions
  ...Array.from({ length: 14 }, (_, i) => ({
    cardId: 50 + i,
    primaryTopic: 'decision' as ReadingTopic,
    secondaryTopics: ['career', 'personal'] as ReadingTopic[],
    relatedArticleSlugs: ['tarot-als-entscheidungshilfe', 'symbolische-systeme'],
  })),

  // Pentacles (64-77) - Earth element, material, career
  ...Array.from({ length: 14 }, (_, i) => ({
    cardId: 64 + i,
    primaryTopic: 'career' as ReadingTopic,
    secondaryTopics: ['family'] as ReadingTopic[],
    relatedArticleSlugs: ['tarot-als-entscheidungshilfe', 'erste-legung-tipps'],
  })),
];

// Article to content links
export const articleContentLinks: ArticleContentLink[] = [
  {
    slug: 'was-ist-tarot',
    relatedCardIds: [0, 1, 6, 13, 19, 21], // Fool, Magician, Lovers, Death, Sun, World
    relatedArticleSlugs: ['erste-legung-tipps', 'symbolische-systeme'],
    linkedTopics: ['spiritual', 'personal'],
    showMoonSignsLink: true,
  },
  {
    slug: 'tarot-als-entscheidungshilfe',
    relatedCardIds: [6, 10, 11, 14, 7], // Lovers, Wheel, Justice, Temperance, Chariot
    relatedArticleSlugs: ['was-ist-tarot', 'astrologie-grenzen'],
    linkedTopics: ['decision', 'career'],
    showMoonSignsLink: false,
  },
  {
    slug: 'astrologie-grenzen',
    relatedCardIds: [2, 9, 17, 18], // Priestess, Hermit, Star, Moon
    relatedArticleSlugs: ['sternzeichen-verstehen', 'symbolische-systeme'],
    linkedTopics: ['spiritual', 'personal'],
    showMoonSignsLink: true,
  },
  {
    slug: 'symbolische-systeme',
    relatedCardIds: [2, 5, 9, 12, 20], // Priestess, Hierophant, Hermit, Hanged Man, Judgement
    relatedArticleSlugs: ['was-ist-tarot', 'astrologie-grenzen'],
    linkedTopics: ['spiritual', 'personal'],
    showMoonSignsLink: true,
  },
  {
    slug: 'erste-legung-tipps',
    relatedCardIds: [0, 1, 8, 19], // Fool, Magician, Strength, Sun
    relatedArticleSlugs: ['was-ist-tarot', 'tarot-als-entscheidungshilfe'],
    linkedTopics: ['personal', 'general'],
    showMoonSignsLink: false,
  },
  {
    slug: 'sternzeichen-verstehen',
    relatedCardIds: [3, 4, 17, 19], // Empress, Emperor, Star, Sun
    relatedArticleSlugs: ['astrologie-grenzen', 'was-ist-tarot'],
    linkedTopics: ['spiritual', 'love', 'personal'],
    showMoonSignsLink: true,
  },
  // New E-E-A-T Articles
  {
    slug: 'tarot-grenzen-nutzen',
    relatedCardIds: [9, 11, 20], // Hermit, Justice, Judgement
    relatedArticleSlugs: ['was-ist-tarot', 'tarot-als-entscheidungshilfe'],
    linkedTopics: ['decision', 'personal'],
    showMoonSignsLink: false,
  },
  {
    slug: 'tarot-keine-vorhersage',
    relatedCardIds: [10, 15, 17], // Wheel of Fortune, Devil, Star
    relatedArticleSlugs: ['astrologie-grenzen', 'symbolische-systeme'],
    linkedTopics: ['spiritual', 'personal'],
    showMoonSignsLink: false,
  },
  {
    slug: 'intuitiv-vs-reflektiv',
    relatedCardIds: [2, 1, 18], // High Priestess, Magician, Moon
    relatedArticleSlugs: ['erste-legung-tipps', 'symbolische-systeme'],
    linkedTopics: ['personal', 'spiritual'],
    showMoonSignsLink: false,
  },
];

// Helper functions
export function getCardContentLink(cardId: number): CardContentLink | undefined {
  return cardContentLinks.find(link => link.cardId === cardId);
}

export function getArticleContentLink(slug: string): ArticleContentLink | undefined {
  return articleContentLinks.find(link => link.slug === slug);
}

export function getCardsByTopic(topic: ReadingTopic): number[] {
  return cardContentLinks
    .filter(link => link.primaryTopic === topic || link.secondaryTopics?.includes(topic))
    .map(link => link.cardId);
}

export function getRelatedArticlesForCard(cardId: number): string[] {
  const link = getCardContentLink(cardId);
  return link?.relatedArticleSlugs ?? [];
}

export function getRelatedCardsForArticle(slug: string): number[] {
  const link = getArticleContentLink(slug);
  return link?.relatedCardIds ?? [];
}

// Get suit element for astrology connection
export function getCardElement(cardId: number): string {
  if (cardId < 22) return 'spirit';
  if (cardId < 36) return 'fire';
  if (cardId < 50) return 'water';
  if (cardId < 64) return 'air';
  return 'earth';
}

export function getElementTranslationKey(element: string): string {
  const elementKeys: Record<string, string> = {
    fire: 'gallery.element.fire',
    water: 'gallery.element.water',
    air: 'gallery.element.air',
    earth: 'gallery.element.earth',
    spirit: 'gallery.element.spirit',
  };
  return elementKeys[element] || 'gallery.element.spirit';
}
