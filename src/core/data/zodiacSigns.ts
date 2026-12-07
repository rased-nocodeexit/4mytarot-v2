export type ZodiacElement = 'fire' | 'earth' | 'air' | 'water';
export type ZodiacQuality = 'cardinal' | 'fixed' | 'mutable';
export type ZodiacRuler = 'mars' | 'venus' | 'mercury' | 'moon' | 'sun' | 'jupiter' | 'saturn' | 'uranus' | 'neptune' | 'pluto';

export interface ZodiacSign {
  key: string;
  symbol: string;
  element: ZodiacElement;
  quality: ZodiacQuality;
  ruler: ZodiacRuler;
  dateRange: string;
  compatibility: {
    best: string[];
    good: string[];
    challenging: string[];
  };
}

export const ZODIAC_SIGNS: ZodiacSign[] = [
  { 
    key: "aries", 
    symbol: "♈", 
    element: "fire", 
    quality: "cardinal",
    ruler: "mars",
    dateRange: "21.03 – 19.04",
    compatibility: { best: ["leo", "sagittarius"], good: ["gemini", "aquarius"], challenging: ["cancer", "capricorn"] }
  },
  { 
    key: "taurus", 
    symbol: "♉", 
    element: "earth", 
    quality: "fixed",
    ruler: "venus",
    dateRange: "20.04 – 20.05",
    compatibility: { best: ["virgo", "capricorn"], good: ["cancer", "pisces"], challenging: ["leo", "aquarius"] }
  },
  { 
    key: "gemini", 
    symbol: "♊", 
    element: "air", 
    quality: "mutable",
    ruler: "mercury",
    dateRange: "21.05 – 20.06",
    compatibility: { best: ["libra", "aquarius"], good: ["aries", "leo"], challenging: ["virgo", "pisces"] }
  },
  { 
    key: "cancer", 
    symbol: "♋", 
    element: "water", 
    quality: "cardinal",
    ruler: "moon",
    dateRange: "21.06 – 22.07",
    compatibility: { best: ["scorpio", "pisces"], good: ["taurus", "virgo"], challenging: ["aries", "libra"] }
  },
  { 
    key: "leo", 
    symbol: "♌", 
    element: "fire", 
    quality: "fixed",
    ruler: "sun",
    dateRange: "23.07 – 22.08",
    compatibility: { best: ["aries", "sagittarius"], good: ["gemini", "libra"], challenging: ["taurus", "scorpio"] }
  },
  { 
    key: "virgo", 
    symbol: "♍", 
    element: "earth", 
    quality: "mutable",
    ruler: "mercury",
    dateRange: "23.08 – 22.09",
    compatibility: { best: ["taurus", "capricorn"], good: ["cancer", "scorpio"], challenging: ["gemini", "sagittarius"] }
  },
  { 
    key: "libra", 
    symbol: "♎", 
    element: "air", 
    quality: "cardinal",
    ruler: "venus",
    dateRange: "23.09 – 22.10",
    compatibility: { best: ["gemini", "aquarius"], good: ["leo", "sagittarius"], challenging: ["cancer", "capricorn"] }
  },
  { 
    key: "scorpio", 
    symbol: "♏", 
    element: "water", 
    quality: "fixed",
    ruler: "pluto",
    dateRange: "23.10 – 21.11",
    compatibility: { best: ["cancer", "pisces"], good: ["virgo", "capricorn"], challenging: ["leo", "aquarius"] }
  },
  { 
    key: "sagittarius", 
    symbol: "♐", 
    element: "fire", 
    quality: "mutable",
    ruler: "jupiter",
    dateRange: "22.11 – 21.12",
    compatibility: { best: ["aries", "leo"], good: ["libra", "aquarius"], challenging: ["virgo", "pisces"] }
  },
  { 
    key: "capricorn", 
    symbol: "♑", 
    element: "earth", 
    quality: "cardinal",
    ruler: "saturn",
    dateRange: "22.12 – 19.01",
    compatibility: { best: ["taurus", "virgo"], good: ["scorpio", "pisces"], challenging: ["aries", "libra"] }
  },
  { 
    key: "aquarius", 
    symbol: "♒", 
    element: "air", 
    quality: "fixed",
    ruler: "uranus",
    dateRange: "20.01 – 18.02",
    compatibility: { best: ["gemini", "libra"], good: ["aries", "sagittarius"], challenging: ["taurus", "scorpio"] }
  },
  { 
    key: "pisces", 
    symbol: "♓", 
    element: "water", 
    quality: "mutable",
    ruler: "neptune",
    dateRange: "19.02 – 20.03",
    compatibility: { best: ["cancer", "scorpio"], good: ["taurus", "capricorn"], challenging: ["gemini", "sagittarius"] }
  },
];

export const ELEMENT_COLORS: Record<ZodiacElement, { bg: string; border: string; text: string }> = {
  fire: { bg: "from-orange-500/20 to-red-500/10", border: "border-orange-500/30", text: "text-orange-400" },
  earth: { bg: "from-emerald-500/20 to-green-500/10", border: "border-emerald-500/30", text: "text-emerald-400" },
  air: { bg: "from-sky-500/20 to-blue-500/10", border: "border-sky-500/30", text: "text-sky-400" },
  water: { bg: "from-violet-500/20 to-blue-500/10", border: "border-violet-500/30", text: "text-violet-400" },
};

export const RULER_SYMBOLS: Record<ZodiacRuler, string> = {
  mars: "♂",
  venus: "♀",
  mercury: "☿",
  moon: "☽",
  sun: "☉",
  jupiter: "♃",
  saturn: "♄",
  uranus: "⛢",
  neptune: "♆",
  pluto: "♇",
};

export function getZodiacSign(key: string): ZodiacSign | undefined {
  return ZODIAC_SIGNS.find(sign => sign.key === key);
}

export function getElementColor(element: ZodiacElement) {
  return ELEMENT_COLORS[element];
}

export function getRulerSymbol(ruler: ZodiacRuler): string {
  return RULER_SYMBOLS[ruler];
}
