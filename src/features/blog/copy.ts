/**
 * Text of the public blog (new in v2: v1 had only the admin editor). Kept per feature like
 * the other page copy tables so the v1 translation tables stay untouched.
 */
import type { Locale } from '@/routes/locales'

export interface BlogCopy {
  nav: string
  title: string
  intro: string
  seoTitle: string
  seoDescription: string
  readMore: string
  minutes: (n: number) => string
  publishedOn: string
  updatedOn: string
  backToBlog: string
  moreArticles: string
  ctaTitle: string
  ctaText: string
  ctaButton: string
}

export const BLOG_COPY: Record<Locale, BlogCopy> = {
  de: {
    nav: 'Blog',
    title: 'Tarot-Blog',
    intro: 'Hintergründe, Legetechniken und Gedanken rund um Tarot, Astrologie und Selbstreflexion – von 4mytarot.com.',
    seoTitle: 'Tarot-Blog – Artikel zu Tarot & Astrologie | 4mytarot.com',
    seoDescription: 'Artikel rund um Tarot, Legesysteme, Kartenbedeutungen und Astrologie: verständlich erklärt, mit Beispielen und Impulsen für deine eigene Legung.',
    readMore: 'Weiterlesen',
    minutes: (n) => `${n} Min. Lesezeit`,
    publishedOn: 'Veröffentlicht am',
    updatedOn: 'Aktualisiert am',
    backToBlog: 'Zurück zum Blog',
    moreArticles: 'Weitere Artikel',
    ctaTitle: 'Bereit für deine eigene Legung?',
    ctaText: 'Ziehe deine Karten kostenlos und erhalte eine ausführliche Deutung.',
    ctaButton: 'Jetzt Karten legen',
  },
  en: {
    nav: 'Blog',
    title: 'Tarot Blog',
    intro: 'Background, spreads and reflections on tarot, astrology and self-reflection – from 4mytarot.com.',
    seoTitle: 'Tarot Blog – Articles on Tarot & Astrology | 4mytarot.com',
    seoDescription: 'Articles on tarot, spreads, card meanings and astrology: clearly explained, with examples and ideas for your own reading.',
    readMore: 'Read more',
    minutes: (n) => `${n} min read`,
    publishedOn: 'Published on',
    updatedOn: 'Updated on',
    backToBlog: 'Back to the blog',
    moreArticles: 'More articles',
    ctaTitle: 'Ready for your own reading?',
    ctaText: 'Draw your cards for free and get a detailed interpretation.',
    ctaButton: 'Start a reading',
  },
  es: {
    nav: 'Blog',
    title: 'Blog de Tarot',
    intro: 'Contexto, tiradas y reflexiones sobre el tarot, la astrología y el autoconocimiento – de 4mytarot.com.',
    seoTitle: 'Blog de Tarot – Artículos sobre tarot y astrología | 4mytarot.com',
    seoDescription: 'Artículos sobre tarot, tiradas, significados de las cartas y astrología: explicados con claridad, con ejemplos e ideas para tu propia tirada.',
    readMore: 'Leer más',
    minutes: (n) => `${n} min de lectura`,
    publishedOn: 'Publicado el',
    updatedOn: 'Actualizado el',
    backToBlog: 'Volver al blog',
    moreArticles: 'Más artículos',
    ctaTitle: '¿Lista o listo para tu propia tirada?',
    ctaText: 'Saca tus cartas gratis y recibe una interpretación detallada.',
    ctaButton: 'Echar las cartas',
  },
  it: {
    nav: 'Blog',
    title: 'Blog sui Tarocchi',
    intro: 'Approfondimenti, stese e riflessioni su tarocchi, astrologia e conoscenza di sé – da 4mytarot.com.',
    seoTitle: 'Blog sui Tarocchi – Articoli su tarocchi e astrologia | 4mytarot.com',
    seoDescription: 'Articoli su tarocchi, stese, significati delle carte e astrologia: spiegati in modo chiaro, con esempi e spunti per la tua lettura.',
    readMore: 'Leggi di più',
    minutes: (n) => `${n} min di lettura`,
    publishedOn: 'Pubblicato il',
    updatedOn: 'Aggiornato il',
    backToBlog: 'Torna al blog',
    moreArticles: 'Altri articoli',
    ctaTitle: 'Pronta o pronto per la tua lettura?',
    ctaText: 'Pesca le tue carte gratis e ricevi un’interpretazione dettagliata.',
    ctaButton: 'Inizia la lettura',
  },
  fr: {
    nav: 'Blog',
    title: 'Blog Tarot',
    intro: 'Contexte, tirages et réflexions autour du tarot, de l’astrologie et de la connaissance de soi – par 4mytarot.com.',
    seoTitle: 'Blog Tarot – Articles sur le tarot et l’astrologie | 4mytarot.com',
    seoDescription: 'Articles sur le tarot, les tirages, la signification des cartes et l’astrologie : expliqués clairement, avec des exemples et des idées pour ton tirage.',
    readMore: 'Lire la suite',
    minutes: (n) => `${n} min de lecture`,
    publishedOn: 'Publié le',
    updatedOn: 'Mis à jour le',
    backToBlog: 'Retour au blog',
    moreArticles: 'Autres articles',
    ctaTitle: 'Prête ou prêt pour ton propre tirage ?',
    ctaText: 'Tire tes cartes gratuitement et reçois une interprétation détaillée.',
    ctaButton: 'Tirer les cartes',
  },
  tr: {
    nav: 'Blog',
    title: 'Tarot Blogu',
    intro: 'Tarot, astroloji ve öz farkındalık üzerine arka plan bilgileri, açılımlar ve düşünceler – 4mytarot.com’dan.',
    seoTitle: 'Tarot Blogu – Tarot ve Astroloji Yazıları | 4mytarot.com',
    seoDescription: 'Tarot, açılımlar, kart anlamları ve astroloji üzerine yazılar: anlaşılır biçimde, örneklerle ve kendi açılımın için ilhamla.',
    readMore: 'Devamını oku',
    minutes: (n) => `${n} dk okuma`,
    publishedOn: 'Yayınlanma tarihi',
    updatedOn: 'Güncellenme tarihi',
    backToBlog: 'Bloga dön',
    moreArticles: 'Diğer yazılar',
    ctaTitle: 'Kendi açılımına hazır mısın?',
    ctaText: 'Kartlarını ücretsiz çek ve ayrıntılı bir yorum al.',
    ctaButton: 'Kart çek',
  },
}

/** Reading time when the editor left it empty: ~200 words per minute, at least 1. */
export function readingMinutes(html: string, stored: number | null): number {
  if (stored) return stored
  const words = html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 200))
}
