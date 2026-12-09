/**
 * The eight lexicon entries the homepage links, per language.
 *
 * These URLs cannot be derived at render time: the lexicon slug lives in the tarot_lexicon
 * table, and the card tables that would approximate it are loaded lazily by lazyTarotPage()
 * in App.tsx — which the homepage, an eager import, never triggers. So they are a literal
 * table, and ContentDiscoverySection.test.ts checks every entry against the pre-rendered
 * pages in dist/ so it cannot drift back out of sync.
 *
 * It had drifted: the list held only the GERMAN slugs and was pasted under every locale's
 * lexicon path, so /en/lexicon/der-narr-tarot-lexikon/ and 39 siblings were linked from the
 * six highest-authority pages on the site. Each one 301s to the real URL, which is link
 * equity spent on a hop — and the names shown were German on all six homepages too.
 */
export type FeaturedCard = { slug: string; name: string }

export const FEATURED_CARDS: Record<string, FeaturedCard[]> = {
  de: [
    { slug: 'der-narr-tarot-lexikon', name: 'Der Narr' },
    { slug: 'der-magier-tarot-lexikon', name: 'Der Magier' },
    { slug: 'die-hohepriesterin-tarot-lexikon', name: 'Die Hohepriesterin' },
    { slug: 'die-liebenden-tarot-lexikon', name: 'Die Liebenden' },
    { slug: 'das-rad-des-schicksals-tarot-lexikon', name: 'Das Rad des Schicksals' },
    { slug: 'der-tod-tarot-lexikon', name: 'Der Tod' },
    { slug: 'der-stern-tarot-lexikon', name: 'Der Stern' },
    { slug: 'die-welt-tarot-lexikon', name: 'Die Welt' },
  ],
  en: [
    { slug: 'the-fool-tarot-lexikon', name: 'The Fool' },
    { slug: 'the-magician-tarot-lexikon', name: 'The Magician' },
    { slug: 'the-high-priestess-tarot-lexikon', name: 'The High Priestess' },
    { slug: 'the-lovers-tarot-lexikon', name: 'The Lovers' },
    { slug: 'wheel-of-fortune-tarot-lexikon', name: 'Wheel of Fortune' },
    { slug: 'death-tarot-lexikon', name: 'Death' },
    { slug: 'the-star-tarot-lexikon', name: 'The Star' },
    { slug: 'the-world-tarot-lexikon', name: 'The World' },
  ],
  es: [
    { slug: 'el-loco-tarot-lexikon', name: 'El Loco' },
    { slug: 'el-mago-tarot-lexikon', name: 'El Mago' },
    { slug: 'la-sacerdotisa-tarot-lexikon', name: 'La Sacerdotisa' },
    { slug: 'los-enamorados-tarot-lexikon', name: 'Los Enamorados' },
    { slug: 'la-rueda-de-la-fortuna-tarot-lexikon', name: 'La Rueda de la Fortuna' },
    { slug: 'la-muerte-tarot-lexikon', name: 'La Muerte' },
    { slug: 'la-estrella-tarot-lexikon', name: 'La Estrella' },
    { slug: 'el-mundo-tarot-lexikon', name: 'El Mundo' },
  ],
  fr: [
    { slug: 'le-mat-tarot-lexikon', name: 'Le Mat' },
    { slug: 'le-bateleur-tarot-lexikon', name: 'Le Magicien' },
    { slug: 'la-papesse-tarot-lexikon', name: 'La Papesse' },
    { slug: 'les-amoureux-tarot-lexikon', name: 'Les Amoureux' },
    { slug: 'la-roue-de-fortune-tarot-lexikon', name: 'La Roue de Fortune' },
    { slug: 'la-mort-tarot-lexikon', name: 'La Mort' },
    { slug: 'l-etoile-tarot-lexikon', name: "L'Étoile" },
    { slug: 'le-monde-tarot-lexikon', name: 'Le Monde' },
  ],
  it: [
    { slug: 'il-matto-tarot-lexikon', name: 'Il Matto' },
    { slug: 'il-mago-tarot-lexikon', name: 'Il Mago' },
    { slug: 'la-papessa-tarot-lexikon', name: 'La Papessa' },
    { slug: 'gli-amanti-tarot-lexikon', name: 'Gli Amanti' },
    { slug: 'la-ruota-della-fortuna-tarot-lexikon', name: 'La Ruota della Fortuna' },
    { slug: 'la-morte-tarot-lexikon', name: 'La Morte' },
    { slug: 'la-stella-tarot-lexikon', name: 'La Stella' },
    { slug: 'il-mondo-tarot-lexikon', name: 'Il Mondo' },
  ],
  tr: [
    { slug: 'deli-tarot-lexikon', name: 'Deli' },
    { slug: 'buyucu-tarot-lexikon', name: 'Büyücü' },
    { slug: 'basrahibe-tarot-lexikon', name: 'Baş Rahibe' },
    { slug: 'as-klar-tarot-lexikon', name: 'Aşıklar' },
    { slug: 'kader-cark-tarot-lexikon', name: 'Kader Çarkı' },
    { slug: 'olum-tarot-lexikon', name: 'Ölüm' },
    { slug: 'y-ld-z-tarot-lexikon', name: 'Yıldız' },
    { slug: 'dunya-tarot-lexikon', name: 'Dünya' },
  ],
}

