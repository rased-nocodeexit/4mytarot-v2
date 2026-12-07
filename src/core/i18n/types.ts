export type Language = 'de' | 'en' | 'es' | 'it' | 'fr' | 'tr';

export const SUPPORTED_LANGUAGES: Language[] = ['de', 'en', 'es', 'it', 'fr', 'tr'];

export const DEFAULT_LANGUAGE: Language = 'de';

export interface LanguageConfig {
  code: Language;
  name: string;
  nativeName: string;
  flag: string;
}

export const LANGUAGE_CONFIG: Record<Language, LanguageConfig> = {
  de: { code: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪' },
  en: { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧' },
  es: { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
  it: { code: 'it', name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹' },
  fr: { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷' },
  tr: { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', flag: '🇹🇷' },
};

// Route mappings per language.
//
// Declared with `satisfies` rather than a `Record<Language, Record<string, string>>`
// annotation on purpose: the annotation widened the key type to `string`, which made
// RouteKey below resolve to `string` too, so a typo like getPath('auth') type-checked
// and silently returned the language homepage. `satisfies` keeps the literal key union
// while still enforcing that every language maps every key to a string.
export const ROUTE_MAPPINGS = {
  de: {
    home: '',
    reading: 'legung',
    firstCard: 'erste-karte',
    dailyCard: 'tageskarte',
    gallery: 'galerie',
    prices: 'preise',
    premium: 'premium',
    faq: 'faq',
    about: 'ueber-uns',
    guide: 'ratgeber',
    guideCards: 'ratgeber/karten',
    guideCombinations: 'ratgeber/kombinationen',
    lexicon: 'lexikon',
    contact: 'kontakt',
    imprint: 'impressum',
    privacy: 'datenschutz',
    terms: 'agb',
    affiliateTerms: 'partner-agb',
    disclaimer: 'haftungsausschluss',
    adsDisclaimer: 'werbe-disclaimer',
    login: 'anmelden',
    profile: 'profil',
    dashboard: 'mein-bereich',
    myReadings: 'meine-legungen',
    moonSigns: 'mondzeichen',
    checkoutSuccess: 'checkout/success',
    resetPassword: 'passwort-zuruecksetzen',
    astroProfile: 'astro-profil',
    horoscopesOverview: 'horoskope',
    dailyHoroscope: 'horoskope/heute',
    weeklyHoroscope: 'horoskope/woche',
    chineseHoroscope: 'chinesisches-horoskop',
    westernSigns: 'sternzeichen',
    chineseSigns: 'chinesische-sternzeichen',
    combinedCompatibility: 'kompatibilitaet-analyse',
    zodiacComparison: 'sternzeichen-vergleich',
    chineseZodiacComparison: 'chinesische-sternzeichen-vergleich',
    tarotOnline: 'tarot-legen-online',
    tarotFree: 'tarot-legen-online-kostenlos',
    whyUs: 'warum-4mytarot',
    partner: 'partner',
    yesNo: 'ja-nein-tarot',

    yearCard: 'tarot-jahreskarte',
    tarotSuits: 'tarotkarten',
    siteMap: 'seitenuebersicht',
  },
  en: {
    home: '',
    reading: 'reading',
    firstCard: 'first-card',
    dailyCard: 'daily-card',
    gallery: 'gallery',
    prices: 'prices',
    premium: 'premium',
    faq: 'faq',
    about: 'about',
    guide: 'guide',
    guideCards: 'guide/cards',
    guideCombinations: 'guide/combinations',
    lexicon: 'lexicon',
    contact: 'contact',
    imprint: 'imprint',
    privacy: 'privacy-policy',
    terms: 'terms',
    affiliateTerms: 'affiliate-terms',
    disclaimer: 'disclaimer',
    adsDisclaimer: 'advertising-disclaimer',
    login: 'login',
    profile: 'profile',
    dashboard: 'my-account',
    myReadings: 'my-readings',
    moonSigns: 'moon-signs',
    checkoutSuccess: 'checkout/success',
    resetPassword: 'reset-password',
    astroProfile: 'astro-profile',
    horoscopesOverview: 'horoscopes',
    dailyHoroscope: 'horoscopes/today',
    weeklyHoroscope: 'horoscopes/week',
    chineseHoroscope: 'chinese-horoscope',
    westernSigns: 'zodiac-signs',
    chineseSigns: 'chinese-zodiac',
    combinedCompatibility: 'compatibility-analysis',
    zodiacComparison: 'zodiac-comparison',
    chineseZodiacComparison: 'chinese-zodiac-comparison',
    tarotOnline: 'tarot-reading-online',
    tarotFree: 'free-tarot-reading-online',
    whyUs: 'why-4mytarot',
    partner: 'partner',
    yesNo: 'yes-no-tarot',

    yearCard: 'tarot-year-card',
    tarotSuits: 'tarot-cards',
    siteMap: 'site-map',
  },
  es: {
    home: '',
    reading: 'lectura',
    firstCard: 'primera-carta',
    dailyCard: 'carta-diaria',
    gallery: 'galeria',
    prices: 'precios',
    premium: 'premium',
    faq: 'preguntas-frecuentes',
    about: 'nosotros',
    guide: 'guia',
    guideCards: 'guia/cartas',
    guideCombinations: 'guia/combinaciones',
    lexicon: 'lexico',
    contact: 'contacto',
    imprint: 'aviso-legal',
    privacy: 'privacidad',
    terms: 'terminos',
    affiliateTerms: 'terminos-afiliados',
    disclaimer: 'responsabilidad',
    adsDisclaimer: 'aviso-publicidad',
    login: 'iniciar-sesion',
    profile: 'perfil',
    dashboard: 'mi-cuenta',
    myReadings: 'mis-lecturas',
    moonSigns: 'signos-lunares',
    checkoutSuccess: 'checkout/exito',
    resetPassword: 'restablecer-contrasena',
    astroProfile: 'perfil-astrologico',
    horoscopesOverview: 'horoscopos',
    dailyHoroscope: 'horoscopos/hoy',
    weeklyHoroscope: 'horoscopos/semana',
    chineseHoroscope: 'horoscopo-chino',
    westernSigns: 'signos-zodiacales',
    chineseSigns: 'zodiaco-chino',
    combinedCompatibility: 'analisis-compatibilidad',
    zodiacComparison: 'comparar-signos',
    chineseZodiacComparison: 'comparar-zodiaco-chino',
    tarotOnline: 'tirada-tarot-online',
    tarotFree: 'tarot-gratis-online',
    whyUs: 'por-que-4mytarot',
    partner: 'partner',
    yesNo: 'tarot-si-o-no',

    yearCard: 'carta-del-ano-tarot',
    tarotSuits: 'cartas-tarot',
    siteMap: 'mapa-del-sitio',
  },
  it: {
    home: '',
    reading: 'lettura',
    firstCard: 'prima-carta',
    dailyCard: 'carta-giornaliera',
    gallery: 'galleria',
    prices: 'prezzi',
    premium: 'premium',
    faq: 'domande-frequenti',
    about: 'chi-siamo',
    guide: 'guida',
    guideCards: 'guida/carte',
    guideCombinations: 'guida/combinazioni',
    lexicon: 'lessico',
    contact: 'contatto',
    imprint: 'note-legali',
    privacy: 'privacy',
    terms: 'termini',
    affiliateTerms: 'termini-affiliazione',
    disclaimer: 'responsabilita',
    adsDisclaimer: 'avviso-pubblicitario',
    login: 'accedi',
    profile: 'profilo',
    dashboard: 'mio-account',
    myReadings: 'mie-letture',
    moonSigns: 'segni-lunari',
    checkoutSuccess: 'checkout/successo',
    resetPassword: 'reimposta-password',
    astroProfile: 'profilo-astrologico',
    horoscopesOverview: 'oroscopi',
    dailyHoroscope: 'oroscopi/oggi',
    weeklyHoroscope: 'oroscopi/settimana',
    chineseHoroscope: 'oroscopo-cinese',
    westernSigns: 'segni-zodiacali',
    chineseSigns: 'zodiaco-cinese',
    combinedCompatibility: 'analisi-compatibilita',
    zodiacComparison: 'confronto-segni',
    chineseZodiacComparison: 'confronto-zodiaco-cinese',
    tarotOnline: 'lettura-tarocchi-online',
    tarotFree: 'tarocchi-gratis-online',
    whyUs: 'perche-4mytarot',
    partner: 'partner',
    yesNo: 'tarocchi-si-o-no',

    yearCard: 'carta-dell-anno-tarocchi',
    tarotSuits: 'carte-tarocchi',
    siteMap: 'mappa-del-sito',
  },
  fr: {
    home: '',
    reading: 'lecture',
    firstCard: 'premiere-carte',
    dailyCard: 'carte-du-jour',
    gallery: 'galerie',
    prices: 'tarifs',
    premium: 'premium',
    faq: 'faq',
    about: 'a-propos',
    guide: 'guide',
    guideCards: 'guide/cartes',
    guideCombinations: 'guide/combinaisons',
    lexicon: 'lexique',
    contact: 'contact',
    imprint: 'mentions-legales',
    privacy: 'confidentialite',
    terms: 'conditions',
    affiliateTerms: 'conditions-affiliation',
    disclaimer: 'avertissement',
    adsDisclaimer: 'avis-publicitaire',
    login: 'connexion',
    profile: 'profil',
    dashboard: 'mon-compte',
    myReadings: 'mes-lectures',
    moonSigns: 'signes-lunaires',
    checkoutSuccess: 'checkout/succes',
    resetPassword: 'reinitialiser-mot-de-passe',
    astroProfile: 'profil-astrologique',
    horoscopesOverview: 'horoscopes',
    dailyHoroscope: 'horoscopes/aujourdhui',
    weeklyHoroscope: 'horoscopes/semaine',
    chineseHoroscope: 'horoscope-chinois',
    westernSigns: 'signes-zodiacaux',
    chineseSigns: 'zodiaque-chinois',
    combinedCompatibility: 'analyse-compatibilite',
    zodiacComparison: 'comparaison-signes',
    chineseZodiacComparison: 'comparaison-zodiaque-chinois',
    tarotOnline: 'tirage-tarot-en-ligne',
    tarotFree: 'tirage-tarot-gratuit-en-ligne',
    whyUs: 'pourquoi-4mytarot',
    partner: 'partner',
    yesNo: 'tarot-oui-non',

    yearCard: 'carte-de-l-annee-tarot',
    tarotSuits: 'cartes-tarot',
    siteMap: 'plan-du-site',
  },
  tr: {
    home: '',
    reading: 'yorum',
    firstCard: 'ilk-kart',
    dailyCard: 'gunun-karti',
    gallery: 'galeri',
    prices: 'fiyatlar',
    premium: 'premium',
    faq: 'sss',
    about: 'hakkimizda',
    guide: 'rehber',
    guideCards: 'rehber/kartlar',
    guideCombinations: 'rehber/kombinasyonlar',
    lexicon: 'sozluk',
    contact: 'iletisim',
    imprint: 'yasal',
    privacy: 'gizlilik',
    terms: 'kosullar',
    affiliateTerms: 'ortaklik-kosullari',
    disclaimer: 'sorumluluk',
    adsDisclaimer: 'reklam-beyani',
    login: 'giris',
    profile: 'profil',
    dashboard: 'hesabim',
    myReadings: 'fallarim',
    moonSigns: 'ay-burclari',
    checkoutSuccess: 'checkout/basarili',
    resetPassword: 'sifre-sifirla',
    astroProfile: 'astro-profil',
    horoscopesOverview: 'burclar',
    dailyHoroscope: 'burclar/bugun',
    weeklyHoroscope: 'burclar/hafta',
    chineseHoroscope: 'cin-burclari',
    westernSigns: 'burc-isaretleri',
    chineseSigns: 'cin-zodyak',
    combinedCompatibility: 'uyumluluk-analizi',
    zodiacComparison: 'burc-karsilastirma',
    chineseZodiacComparison: 'cin-zodyak-karsilastirma',
    tarotOnline: 'online-tarot-fali',
    tarotFree: 'ucretsiz-online-tarot',
    whyUs: 'neden-4mytarot',
    partner: 'partner',
    yesNo: 'evet-hayir-tarot',

    yearCard: 'tarot-yil-karti',
    tarotSuits: 'tarot-kartlari',
    siteMap: 'site-haritasi',
  },
} satisfies Record<Language, Record<string, string>>;

export type RouteKey = keyof typeof ROUTE_MAPPINGS.de;

// Reverse mapping to find route key from translated path
export function getRouteKeyFromPath(lang: Language, path: string): RouteKey | null {
  const routes = ROUTE_MAPPINGS[lang];
  for (const [key, value] of Object.entries(routes)) {
    if (value === path) return key as RouteKey;
  }
  return null;
}

// Get localized path.
//
// Returns the TRAILING-SLASH form, because that is the URL that answers 200:
// the site is served as pre-rendered directory-index files (dist/<route>/index.html)
// and the host 301s the slash-less form to it. Links used to be built without the
// slash, so every internal link a crawler followed was a redirect — Search Console
// filed ~180 URLs under "Page with redirect" for that reason alone. Canonical tags,
// hreflang and the sitemap all use this same form.
//
// Callers appending a dynamic segment must NOT add their own separator:
//   `${getPath('lexicon')}${slug}/`   ✅
//   `${getPath('lexicon')}/${slug}`   ❌ (double slash)
export function getLocalizedPath(lang: Language, routeKey: RouteKey): string {
  const path = ROUTE_MAPPINGS[lang][routeKey];
  return `/${lang}${path ? `/${path}` : ''}/`;
}

// Canonical form for a path that is built by hand rather than from a route key
// (dynamic slugs, admin/partner sub-routes). Idempotent.
export function withTrailingSlash(path: string): string {
  return path.endsWith('/') ? path : `${path}/`;
}

// Get all alternate URLs for a route (for hreflang)
export function getAlternateUrls(routeKey: RouteKey, baseUrl: string = ''): Record<Language, string> {
  const urls: Record<Language, string> = {} as Record<Language, string>;
  for (const lang of SUPPORTED_LANGUAGES) {
    urls[lang] = `${baseUrl}${getLocalizedPath(lang, routeKey)}`;
  }
  return urls;
}
