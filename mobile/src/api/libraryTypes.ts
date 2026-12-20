/**
 * Articles, legal pages, card combinations, contact and newsletter (docs/app/API.md, Milestone 4).
 * Server: src/features/app/articles.ts, legal.ts.
 */
import type { AppBlock } from './blocks';

export type ArticleKind = 'guide' | 'card' | 'blog';

export interface ArticleItem {
  kind: ArticleKind;
  slug: string;
  title: string;
  summary: string;
  category: string | null;
  image: string | null;
  cardId?: number | null;
  context?: string | null;
  cards?: number[];
  readMinutes: number | null;
  date: string | null;
  url?: string;
  indexable?: boolean;
}

export interface ArticleList {
  version: string;
  lang: string;
  labels: { guide: string; cardArticles: string; blog: string; readTime: string; contexts: Record<string, string> };
  guides: ArticleItem[];
  blog: ArticleItem[];
  cards: ArticleItem[];
  featured: string[];
}

export interface Article extends ArticleItem {
  version: string;
  blocks: AppBlock[];
  faq: { question: string; answer: string }[];
  modules: {
    reflectionQuestions: { title: string; items: string[] } | null;
    notMeanings: { title: string; items: string[] } | null;
    lifeSituations: { title: string; items: string[] } | null;
    combinations: { title: string; items: { cardId: number; cardName: string; description: string }[] } | null;
  } | null;
  cta: { title: string; text: string; button: string } | null;
}

export type LegalPageId = 'privacy' | 'terms' | 'imprint' | 'disclaimer' | 'ads-disclaimer' | 'affiliate-terms' | 'delete-account';

export interface LegalDoc {
  version: string;
  lang: string;
  page: LegalPageId;
  title: string;
  intro: string | null;
  asOf: string | null;
  source: 'code' | 'cms';
  sections: { id: string; title: string; blocks: AppBlock[] }[];
}

/** About, FAQ and "Why 4mytarot" (GET /api/app/v1/pages/{lang}/{page}, Milestone 5; server: src/features/app/pages.ts). */
export type AppPageId = 'about' | 'faq' | 'why-us';

export interface AppPageDoc {
  version: string;
  lang: string;
  page: AppPageId;
  eyebrow: string | null;
  title: string;
  intro: string | null;
  source: 'code' | 'cms';
  sections: { id: string; title: string | null; eyebrow: string | null; blocks: AppBlock[]; faq?: { question: string; answer: string }[] }[];
  cta: { title: string; text: string } | null;
}

export interface Combinations {
  version: string;
  lang: string;
  copy: Record<string, string>;
  groups: { key: string; title: string; h1: string; intro: string }[];
  cards: { cardId: number; cardName: string; group: string; articleSlug: string; context: string; combinations: { cardId: number; cardName: string; description: string }[] }[];
}

export interface ContactBody {
  name: string;
  email: string;
  subject: string;
  message: string;
  language: string;
  /** Honeypot: always "". */
  website: '';
}

export interface NewsletterBody {
  email: string;
  sign: string;
  locale: string;
  consent: true;
  website: '';
  source: 'daily' | 'overview';
}
