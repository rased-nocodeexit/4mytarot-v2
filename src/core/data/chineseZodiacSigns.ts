export type ChineseElement = 'wood' | 'fire' | 'earth' | 'metal' | 'water';

export interface ChineseZodiacSign {
  key: string;
  emoji: string;
  element: ChineseElement;
  yinYang: 'yin' | 'yang';
  luckyNumbers: number[];
  luckyColors: string[];
  compatibleSigns: string[];
  incompatibleSigns: string[];
}

export const CHINESE_ZODIAC_SIGNS: ChineseZodiacSign[] = [
  { 
    key: "rat", 
    emoji: "🐀", 
    element: 'water',
    yinYang: 'yang',
    luckyNumbers: [2, 3],
    luckyColors: ['blue', 'gold', 'green'],
    compatibleSigns: ['dragon', 'monkey', 'ox'],
    incompatibleSigns: ['horse', 'goat', 'rabbit']
  },
  { 
    key: "ox", 
    emoji: "🐂", 
    element: 'earth',
    yinYang: 'yin',
    luckyNumbers: [1, 4],
    luckyColors: ['white', 'yellow', 'green'],
    compatibleSigns: ['rat', 'snake', 'rooster'],
    incompatibleSigns: ['tiger', 'dragon', 'horse', 'goat']
  },
  { 
    key: "tiger", 
    emoji: "🐅", 
    element: 'wood',
    yinYang: 'yang',
    luckyNumbers: [1, 3, 4],
    luckyColors: ['blue', 'gray', 'orange'],
    compatibleSigns: ['dragon', 'horse', 'pig'],
    incompatibleSigns: ['ox', 'tiger', 'snake', 'monkey']
  },
  { 
    key: "rabbit", 
    emoji: "🐇", 
    element: 'wood',
    yinYang: 'yin',
    luckyNumbers: [3, 4, 6],
    luckyColors: ['red', 'pink', 'purple', 'blue'],
    compatibleSigns: ['goat', 'monkey', 'dog', 'pig'],
    incompatibleSigns: ['snake', 'rooster']
  },
  { 
    key: "dragon", 
    emoji: "🐉", 
    element: 'earth',
    yinYang: 'yang',
    luckyNumbers: [1, 6, 7],
    luckyColors: ['gold', 'silver', 'gray'],
    compatibleSigns: ['rooster', 'rat', 'monkey'],
    incompatibleSigns: ['ox', 'goat', 'dog']
  },
  { 
    key: "snake", 
    emoji: "🐍", 
    element: 'fire',
    yinYang: 'yin',
    luckyNumbers: [2, 8, 9],
    luckyColors: ['black', 'red', 'yellow'],
    compatibleSigns: ['dragon', 'rooster', 'ox'],
    incompatibleSigns: ['tiger', 'rabbit', 'snake', 'pig']
  },
  { 
    key: "horse", 
    emoji: "🐎", 
    element: 'fire',
    yinYang: 'yang',
    luckyNumbers: [2, 3, 7],
    luckyColors: ['yellow', 'green'],
    compatibleSigns: ['tiger', 'goat', 'rabbit'],
    incompatibleSigns: ['rat', 'ox', 'rooster']
  },
  { 
    key: "goat", 
    emoji: "🐐", 
    element: 'earth',
    yinYang: 'yin',
    luckyNumbers: [2, 7],
    luckyColors: ['brown', 'red', 'purple'],
    compatibleSigns: ['rabbit', 'horse', 'pig'],
    incompatibleSigns: ['ox', 'tiger', 'dog']
  },
  { 
    key: "monkey", 
    emoji: "🐒", 
    element: 'metal',
    yinYang: 'yang',
    luckyNumbers: [4, 9],
    luckyColors: ['white', 'blue', 'gold'],
    compatibleSigns: ['ox', 'rabbit', 'dragon', 'rat'],
    incompatibleSigns: ['tiger', 'pig']
  },
  { 
    key: "rooster", 
    emoji: "🐓", 
    element: 'metal',
    yinYang: 'yin',
    luckyNumbers: [5, 7, 8],
    luckyColors: ['gold', 'brown', 'yellow'],
    compatibleSigns: ['ox', 'snake', 'dragon'],
    incompatibleSigns: ['rat', 'rabbit', 'horse', 'rooster', 'dog']
  },
  { 
    key: "dog", 
    emoji: "🐕", 
    element: 'earth',
    yinYang: 'yang',
    luckyNumbers: [3, 4, 9],
    luckyColors: ['red', 'green', 'purple'],
    compatibleSigns: ['rabbit', 'tiger', 'horse'],
    incompatibleSigns: ['dragon', 'goat', 'rooster']
  },
  { 
    key: "pig", 
    emoji: "🐖", 
    element: 'water',
    yinYang: 'yin',
    luckyNumbers: [2, 5, 8],
    luckyColors: ['yellow', 'gray', 'brown'],
    compatibleSigns: ['tiger', 'rabbit', 'goat'],
    incompatibleSigns: ['snake', 'monkey']
  },
];

export function getChineseZodiacSign(key: string): ChineseZodiacSign | undefined {
  return CHINESE_ZODIAC_SIGNS.find(sign => sign.key === key);
}

// The 12-year cycle starts from 1900 (Year of the Rat)
const BASE_YEAR = 1900;

/**
 * Calculate the Chinese zodiac sign for a given year
 */
export function getChineseZodiacByYear(year: number): ChineseZodiacSign {
  const index = ((year - BASE_YEAR) % 12 + 12) % 12; // Handle negative years
  return CHINESE_ZODIAC_SIGNS[index];
}

/**
 * Calculate the heavenly stem element for a given year
 * The 5 elements cycle every 10 years (2 years per element)
 */
export function getYearElement(year: number): ChineseElement {
  const elements: ChineseElement[] = ['metal', 'metal', 'water', 'water', 'wood', 'wood', 'fire', 'fire', 'earth', 'earth'];
  const index = ((year - BASE_YEAR) % 10 + 10) % 10;
  return elements[index];
}

/**
 * Get the Yin/Yang polarity for a given year
 */
export function getYearYinYang(year: number): 'yin' | 'yang' {
  return year % 2 === 0 ? 'yang' : 'yin';
}

/**
 * Get years when a specific sign occurs (past and future)
 */
export function getSignYears(signKey: string, count: number = 5): number[] {
  const signIndex = CHINESE_ZODIAC_SIGNS.findIndex(s => s.key === signKey);
  if (signIndex === -1) return [];
  
  const currentYear = new Date().getFullYear();
  const years: number[] = [];
  
  // Find the most recent year of this sign
  let year = currentYear;
  while (getChineseZodiacByYear(year).key !== signKey) {
    year--;
  }
  
  // Get past years
  for (let i = 0; i < count; i++) {
    years.unshift(year - (i * 12));
  }
  
  // Get future years
  for (let i = 1; i <= count; i++) {
    years.push(year + (i * 12));
  }
  
  return years.filter(y => y >= 1900 && y <= 2100);
}

/**
 * Get element color for styling
 */
export function getChineseElementColor(element: ChineseElement): {
  bg: string;
  border: string;
  text: string;
  gradient: string;
} {
  const colors: Record<ChineseElement, { bg: string; border: string; text: string; gradient: string }> = {
    wood: {
      bg: 'from-emerald-500/20 to-green-500/10',
      border: 'border-emerald-500/30',
      text: 'text-emerald-400',
      gradient: 'from-emerald-500 to-green-600'
    },
    fire: {
      bg: 'from-red-500/20 to-orange-500/10',
      border: 'border-red-500/30',
      text: 'text-red-400',
      gradient: 'from-red-500 to-orange-600'
    },
    earth: {
      bg: 'from-amber-500/20 to-yellow-500/10',
      border: 'border-amber-500/30',
      text: 'text-amber-400',
      gradient: 'from-amber-500 to-yellow-600'
    },
    metal: {
      bg: 'from-slate-400/20 to-gray-500/10',
      border: 'border-slate-400/30',
      text: 'text-slate-300',
      gradient: 'from-slate-400 to-gray-500'
    },
    water: {
      bg: 'from-blue-500/20 to-cyan-500/10',
      border: 'border-blue-500/30',
      text: 'text-blue-400',
      gradient: 'from-blue-500 to-cyan-600'
    }
  };
  return colors[element];
}

/**
 * Get the current Chinese zodiac year info
 */
export function getCurrentChineseYear(): {
  year: number;
  sign: ChineseZodiacSign;
  element: ChineseElement;
  yinYang: 'yin' | 'yang';
} {
  const year = new Date().getFullYear();
  return {
    year,
    sign: getChineseZodiacByYear(year),
    element: getYearElement(year),
    yinYang: getYearYinYang(year)
  };
}
