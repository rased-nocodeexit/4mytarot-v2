// Article configurations with slug mappings for all languages
import { ReadingTopic } from './contentLinks';

export interface ArticleConfig {
  slug: string;
  titleKey: string;
  excerptKey: string;
  categoryKey: string;
  contentKeys: string[];
  readTime: number;
  // Cross-reference fields
  relatedCardIds: number[];
  relatedArticleSlugs: string[];
  linkedTopics: ReadingTopic[];
  showMoonSignsLink: boolean;
}

// German slugs are the base - other languages use the same slugs
export const articleConfigs: ArticleConfig[] = [
  {
    slug: "was-ist-tarot",
    titleKey: "guide.article.tarot.title",
    excerptKey: "guide.article.tarot.excerpt",
    categoryKey: "guide.article.tarot.category",
    contentKeys: [
      "guide.article.tarot.content.intro",
      "guide.article.tarot.content.history",
      "guide.article.tarot.content.structure",
      "guide.article.tarot.content.usage",
      "guide.article.tarot.content.conclusion",
    ],
    readTime: 5,
    relatedCardIds: [0, 1, 6, 13, 19, 21],
    relatedArticleSlugs: ["erste-legung-tipps", "symbolische-systeme"],
    linkedTopics: ["spiritual", "personal"],
    showMoonSignsLink: true,
  },
  {
    slug: "tarot-als-entscheidungshilfe",
    titleKey: "guide.article.decision.title",
    excerptKey: "guide.article.decision.excerpt",
    categoryKey: "guide.article.decision.category",
    contentKeys: [
      "guide.article.decision.content.intro",
      "guide.article.decision.content.howItWorks",
      "guide.article.decision.content.perspectives",
      "guide.article.decision.content.limitations",
      "guide.article.decision.content.conclusion",
    ],
    readTime: 7,
    relatedCardIds: [6, 10, 11, 14, 7],
    relatedArticleSlugs: ["was-ist-tarot", "astrologie-grenzen"],
    linkedTopics: ["decision", "career"],
    showMoonSignsLink: false,
  },
  {
    slug: "astrologie-grenzen",
    titleKey: "guide.article.astrology.title",
    excerptKey: "guide.article.astrology.excerpt",
    categoryKey: "guide.article.astrology.category",
    contentKeys: [
      "guide.article.astrology.content.intro",
      "guide.article.astrology.content.canDo",
      "guide.article.astrology.content.cannotDo",
      "guide.article.astrology.content.balance",
      "guide.article.astrology.content.conclusion",
    ],
    readTime: 6,
    relatedCardIds: [2, 9, 17, 18],
    relatedArticleSlugs: ["sternzeichen-verstehen", "symbolische-systeme"],
    linkedTopics: ["spiritual", "personal"],
    showMoonSignsLink: true,
  },
  {
    slug: "symbolische-systeme",
    titleKey: "guide.article.symbols.title",
    excerptKey: "guide.article.symbols.excerpt",
    categoryKey: "guide.article.symbols.category",
    contentKeys: [
      "guide.article.symbols.content.intro",
      "guide.article.symbols.content.psychology",
      "guide.article.symbols.content.reflection",
      "guide.article.symbols.content.patterns",
      "guide.article.symbols.content.conclusion",
    ],
    readTime: 8,
    relatedCardIds: [2, 5, 9, 12, 20],
    relatedArticleSlugs: ["was-ist-tarot", "astrologie-grenzen"],
    linkedTopics: ["spiritual", "personal"],
    showMoonSignsLink: true,
  },
  {
    slug: "erste-legung-tipps",
    titleKey: "guide.article.tips.title",
    excerptKey: "guide.article.tips.excerpt",
    categoryKey: "guide.article.tips.category",
    contentKeys: [
      "guide.article.tips.content.intro",
      "guide.article.tips.content.preparation",
      "guide.article.tips.content.question",
      "guide.article.tips.content.interpretation",
      "guide.article.tips.content.conclusion",
    ],
    readTime: 4,
    relatedCardIds: [0, 1, 8, 19],
    relatedArticleSlugs: ["was-ist-tarot", "tarot-als-entscheidungshilfe"],
    linkedTopics: ["personal", "general"],
    showMoonSignsLink: false,
  },
  {
    slug: "sternzeichen-verstehen",
    titleKey: "guide.article.zodiac.title",
    excerptKey: "guide.article.zodiac.excerpt",
    categoryKey: "guide.article.zodiac.category",
    contentKeys: [
      "guide.article.zodiac.content.intro",
      "guide.article.zodiac.content.elements",
      "guide.article.zodiac.content.signs",
      "guide.article.zodiac.content.application",
      "guide.article.zodiac.content.conclusion",
    ],
    readTime: 10,
    relatedCardIds: [3, 4, 17, 19],
    relatedArticleSlugs: ["astrologie-grenzen", "was-ist-tarot"],
    linkedTopics: ["spiritual", "love", "personal"],
    showMoonSignsLink: true,
  },
  // === NEW E-E-A-T ARTICLES ===
  {
    slug: "tarot-grenzen-nutzen",
    titleKey: "guide.article.limits.title",
    excerptKey: "guide.article.limits.excerpt",
    categoryKey: "guide.article.limits.category",
    contentKeys: [
      "guide.article.limits.content.intro",
      "guide.article.limits.content.whenHelpful",
      "guide.article.limits.content.whenNot",
      "guide.article.limits.content.expectations",
      "guide.article.limits.content.conclusion",
    ],
    readTime: 7,
    relatedCardIds: [9, 11, 20],
    relatedArticleSlugs: ["was-ist-tarot", "tarot-als-entscheidungshilfe"],
    linkedTopics: ["decision", "personal"],
    showMoonSignsLink: false,
  },
  {
    slug: "tarot-keine-vorhersage",
    titleKey: "guide.article.noPrediction.title",
    excerptKey: "guide.article.noPrediction.excerpt",
    categoryKey: "guide.article.noPrediction.category",
    contentKeys: [
      "guide.article.noPrediction.content.intro",
      "guide.article.noPrediction.content.history",
      "guide.article.noPrediction.content.whatCardsShow",
      "guide.article.noPrediction.content.ourApproach",
      "guide.article.noPrediction.content.conclusion",
    ],
    readTime: 6,
    relatedCardIds: [10, 15, 17],
    relatedArticleSlugs: ["astrologie-grenzen", "symbolische-systeme"],
    linkedTopics: ["spiritual", "personal"],
    showMoonSignsLink: false,
  },
  {
    slug: "intuitiv-vs-reflektiv",
    titleKey: "guide.article.approaches.title",
    excerptKey: "guide.article.approaches.excerpt",
    categoryKey: "guide.article.approaches.category",
    contentKeys: [
      "guide.article.approaches.content.intro",
      "guide.article.approaches.content.intuitive",
      "guide.article.approaches.content.reflective",
      "guide.article.approaches.content.whenWhich",
      "guide.article.approaches.content.conclusion",
    ],
    readTime: 5,
    relatedCardIds: [2, 1, 18],
    relatedArticleSlugs: ["erste-legung-tipps", "symbolische-systeme"],
    linkedTopics: ["personal", "spiritual"],
    showMoonSignsLink: false,
  },
  // === SEO-OPTIMIZED BEGINNER ARTICLE ===
  {
    slug: "tarot-fuer-anfaenger",
    titleKey: "guide.article.beginners.title",
    excerptKey: "guide.article.beginners.excerpt",
    categoryKey: "guide.article.beginners.category",
    contentKeys: [
      "guide.article.beginners.content.intro",
      "guide.article.beginners.content.whatIsTarot",
      "guide.article.beginners.content.deckStructure",
      "guide.article.beginners.content.firstSteps",
      "guide.article.beginners.content.howToInterpret",
      "guide.article.beginners.content.commonMistakes",
      "guide.article.beginners.content.practiceLayouts",
      "guide.article.beginners.content.conclusion",
    ],
    readTime: 12,
    relatedCardIds: [0, 1, 2, 6, 10, 21],
    relatedArticleSlugs: ["was-ist-tarot", "erste-legung-tipps", "symbolische-systeme"],
    linkedTopics: ["personal", "spiritual", "general"],
    showMoonSignsLink: true,
  },
];

export function getArticleBySlug(slug: string): ArticleConfig | undefined {
  return articleConfigs.find((article) => article.slug === slug);
}
