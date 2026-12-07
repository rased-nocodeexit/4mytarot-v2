/**
 * Astronomical Moon Sign Calculator
 * 
 * This module calculates the exact moon sign based on a birth date and optional time
 * using astronomical algorithms (simplified Jean Meeus method).
 * 
 * The moon traverses all 12 zodiac signs in approximately 27.3 days,
 * spending about 2-3 days in each sign.
 * 
 * Accuracy: ±1-2° (sufficient for zodiac sign determination)
 */

export type ZodiacSignKey = 
  | 'aries' | 'taurus' | 'gemini' | 'cancer'
  | 'leo' | 'virgo' | 'libra' | 'scorpio'
  | 'sagittarius' | 'capricorn' | 'aquarius' | 'pisces';

export interface MoonCalculationResult {
  sign: ZodiacSignKey;
  longitude: number;
  isExact: boolean; // true if birth time was provided
  isNearBoundary: boolean; // true if within boundary threshold
  boundaryInfo?: {
    distanceToBoundary: number; // degrees to nearest boundary
    adjacentSign: ZodiacSignKey; // the sign on the other side of the boundary
    direction: 'entering' | 'leaving'; // whether approaching or leaving current sign
  };
}

/**
 * Threshold in degrees for boundary detection
 * Given algorithm accuracy of ±1-2°, we use 2° as the warning threshold
 */
const BOUNDARY_THRESHOLD_DEGREES = 2;

/**
 * Convert a Gregorian calendar date to Julian Day Number
 * 
 * The Julian Day is a continuous count of days since the beginning of the Julian period
 * (January 1, 4713 BC in the proleptic Julian calendar).
 * 
 * @param year - Full year (e.g., 1990)
 * @param month - Month (1-12)
 * @param day - Day of month (1-31)
 * @param hour - Hour in decimal (0-24, where 14.5 = 2:30 PM)
 * @returns Julian Day Number
 */
function toJulianDay(year: number, month: number, day: number, hour: number = 12): number {
  // Adjust for January and February being months 13 and 14 of the previous year
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  
  // Gregorian calendar Julian Day calculation
  const jd = day 
    + Math.floor((153 * m + 2) / 5) 
    + 365 * y 
    + Math.floor(y / 4) 
    - Math.floor(y / 100) 
    + Math.floor(y / 400) 
    - 32045;
  
  // Add fractional day (12:00 = 0.0, 00:00 = -0.5, 24:00 = +0.5)
  return jd + (hour - 12) / 24;
}

/**
 * Calculate the Moon's ecliptic longitude using a simplified algorithm
 * 
 * This is a low-precision algorithm based on Jean Meeus' "Astronomical Algorithms"
 * It calculates the mean longitude and applies main perturbation corrections.
 * 
 * @param jd - Julian Day Number
 * @returns Ecliptic longitude in degrees (0-360)
 */
function getMoonLongitude(jd: number): number {
  // Days since J2000.0 epoch (January 1, 2000, 12:00 TT)
  const d = jd - 2451545.0;
  
  // Julian centuries from J2000.0
  const T = d / 36525;
  
  // Mean longitude of the Moon (degrees)
  // This is the average position of the Moon on the ecliptic
  const L0 = 218.3164477 + 481267.88123421 * T 
    - 0.0015786 * T * T 
    + T * T * T / 538841 
    - T * T * T * T / 65194000;
  
  // Mean anomaly of the Moon (degrees)
  // The angular distance from perigee
  const M = 134.9633964 + 477198.8675055 * T 
    + 0.0087414 * T * T 
    + T * T * T / 69699 
    - T * T * T * T / 14712000;
  
  // Mean anomaly of the Sun (degrees)
  const Ms = 357.5291092 + 35999.0502909 * T 
    - 0.0001536 * T * T 
    + T * T * T / 24490000;
  
  // Mean elongation of the Moon from the Sun (degrees)
  const D = 297.8501921 + 445267.1114034 * T 
    - 0.0018819 * T * T 
    + T * T * T / 545868 
    - T * T * T * T / 113065000;
  
  // Mean distance of the Moon from its ascending node (degrees)
  const F = 93.2720950 + 483202.0175233 * T 
    - 0.0036539 * T * T 
    - T * T * T / 3526000 
    + T * T * T * T / 863310000;
  
  // Convert to radians for trigonometric functions
  const Mrad = M * Math.PI / 180;
  const Msrad = Ms * Math.PI / 180;
  const Drad = D * Math.PI / 180;
  const Frad = F * Math.PI / 180;
  
  // Main perturbation terms (simplified)
  // These corrections account for the gravitational influence of the Sun and Earth
  const longitude = L0
    + 6.288774 * Math.sin(Mrad)                           // Equation of center
    + 1.274027 * Math.sin(2 * Drad - Mrad)                // Evection
    + 0.658314 * Math.sin(2 * Drad)                       // Variation
    + 0.213618 * Math.sin(2 * Mrad)                       // Annual equation
    - 0.185116 * Math.sin(Msrad)                          // Sun's influence
    - 0.114332 * Math.sin(2 * Frad)                       // Nodal term
    + 0.058793 * Math.sin(2 * (Drad - Mrad))              
    + 0.057066 * Math.sin(2 * Drad - Msrad - Mrad)        
    + 0.053322 * Math.sin(2 * Drad + Mrad)                
    + 0.045758 * Math.sin(2 * Drad - Msrad)               
    - 0.040923 * Math.sin(Msrad - Mrad)                   
    - 0.034720 * Math.sin(Drad)                           
    - 0.030383 * Math.sin(Msrad + Mrad)                   
    + 0.015327 * Math.sin(2 * (Drad - Frad))              
    - 0.012528 * Math.sin(Mrad + 2 * Frad)                
    + 0.010980 * Math.sin(Mrad - 2 * Frad)                
    + 0.010674 * Math.sin(4 * Drad - Mrad)                
    + 0.010034 * Math.sin(3 * Mrad)                       
    + 0.008548 * Math.sin(4 * Drad - 2 * Mrad)            
    - 0.007910 * Math.sin(Msrad - Mrad + 2 * Drad)        
    - 0.006783 * Math.sin(2 * Drad + Msrad);

  // Normalize to 0-360 degrees
  return ((longitude % 360) + 360) % 360;
}

/**
 * Map ecliptic longitude to zodiac sign
 * 
 * The zodiac is divided into 12 equal 30° segments:
 * - 0-30°: Aries
 * - 30-60°: Taurus
 * - etc.
 * 
 * @param longitude - Ecliptic longitude in degrees (0-360)
 * @returns Zodiac sign key
 */
function longitudeToZodiacSign(longitude: number): ZodiacSignKey {
  const signs: ZodiacSignKey[] = [
    'aries', 'taurus', 'gemini', 'cancer',
    'leo', 'virgo', 'libra', 'scorpio',
    'sagittarius', 'capricorn', 'aquarius', 'pisces'
  ];
  
  const index = Math.floor(longitude / 30);
  return signs[index];
}

/**
 * Calculate boundary information for a given longitude
 * 
 * @param longitude - Ecliptic longitude in degrees (0-360)
 * @returns Boundary detection result
 */
function calculateBoundaryInfo(longitude: number): {
  isNearBoundary: boolean;
  boundaryInfo?: MoonCalculationResult['boundaryInfo'];
} {
  const signs: ZodiacSignKey[] = [
    'aries', 'taurus', 'gemini', 'cancer',
    'leo', 'virgo', 'libra', 'scorpio',
    'sagittarius', 'capricorn', 'aquarius', 'pisces'
  ];
  
  // Position within the current 30° segment
  const positionInSign = longitude % 30;
  const currentSignIndex = Math.floor(longitude / 30);
  
  // Distance to the start (0°) of current sign
  const distanceToStart = positionInSign;
  // Distance to the end (30°) of current sign
  const distanceToEnd = 30 - positionInSign;
  
  // Determine which boundary is closer
  const isNearStart = distanceToStart < BOUNDARY_THRESHOLD_DEGREES;
  const isNearEnd = distanceToEnd < BOUNDARY_THRESHOLD_DEGREES;
  
  if (!isNearStart && !isNearEnd) {
    return { isNearBoundary: false };
  }
  
  // Calculate adjacent sign and direction
  let adjacentSignIndex: number;
  let direction: 'entering' | 'leaving';
  let distanceToBoundary: number;
  
  if (isNearStart) {
    // Near the beginning of the sign (just entered)
    adjacentSignIndex = (currentSignIndex - 1 + 12) % 12;
    direction = 'entering';
    distanceToBoundary = distanceToStart;
  } else {
    // Near the end of the sign (about to leave)
    adjacentSignIndex = (currentSignIndex + 1) % 12;
    direction = 'leaving';
    distanceToBoundary = distanceToEnd;
  }
  
  return {
    isNearBoundary: true,
    boundaryInfo: {
      distanceToBoundary,
      adjacentSign: signs[adjacentSignIndex],
      direction
    }
  };
}

/**
 * Parse time string in HH:MM format to decimal hours
 * 
 * @param timeString - Time in "HH:MM" format
 * @returns Decimal hours (e.g., "14:30" → 14.5)
 */
function parseTimeToDecimalHours(timeString: string | null | undefined): number {
  if (!timeString || !timeString.includes(':')) {
    return 12; // Default to noon if no time provided
  }
  
  const [hours, minutes] = timeString.split(':').map(Number);
  
  if (isNaN(hours) || isNaN(minutes)) {
    return 12;
  }
  
  return hours + minutes / 60;
}

/**
 * Parse date string and extract year, month, day
 * 
 * @param dateString - Date in various formats (YYYY-MM-DD, ISO, etc.)
 * @returns Object with year, month (1-12), day
 */
function parseDateComponents(dateString: string): { year: number; month: number; day: number } | null {
  const date = new Date(dateString);
  
  if (isNaN(date.getTime())) {
    return null;
  }
  
  return {
    year: date.getFullYear(),
    month: date.getMonth() + 1, // JavaScript months are 0-indexed
    day: date.getDate()
  };
}

/**
 * Calculate the Moon sign for a given birth date and optional time
 * 
 * @param birthDate - Birth date as string (YYYY-MM-DD or ISO format)
 * @param birthTime - Optional birth time as string (HH:MM format)
 * @returns MoonCalculationResult with sign, longitude, and precision flag
 */
export function calculateMoonSign(
  birthDate: string,
  birthTime?: string | null
): MoonCalculationResult | null {
  const dateComponents = parseDateComponents(birthDate);
  
  if (!dateComponents) {
    return null;
  }
  
  const { year, month, day } = dateComponents;
  const hour = parseTimeToDecimalHours(birthTime);
  const isExact = !!birthTime && birthTime.includes(':');
  
  // Calculate Julian Day
  const jd = toJulianDay(year, month, day, hour);
  
  // Calculate Moon's ecliptic longitude
  const longitude = getMoonLongitude(jd);
  
  // Map to zodiac sign
  const sign = longitudeToZodiacSign(longitude);
  
  // Check for boundary proximity
  const { isNearBoundary, boundaryInfo } = calculateBoundaryInfo(longitude);
  
  return {
    sign,
    longitude,
    isExact,
    isNearBoundary,
    boundaryInfo
  };
}

/**
 * Calculate the Sun sign for a given birth date
 * This is more accurate than the traditional date-range method for edge cases
 * 
 * @param birthDate - Birth date as string (YYYY-MM-DD or ISO format)
 * @returns Zodiac sign key or null if invalid date
 */
export function calculateSunSign(birthDate: string): ZodiacSignKey | null {
  const dateComponents = parseDateComponents(birthDate);
  
  if (!dateComponents) {
    return null;
  }
  
  const { year, month, day } = dateComponents;
  
  // Calculate Julian Day at noon
  const jd = toJulianDay(year, month, day, 12);
  
  // Days since J2000.0
  const d = jd - 2451545.0;
  
  // Mean longitude of the Sun (simplified)
  const L = 280.460 + 0.9856474 * d;
  
  // Mean anomaly of the Sun
  const g = 357.528 + 0.9856003 * d;
  
  // Convert to radians
  const gRad = g * Math.PI / 180;
  
  // Ecliptic longitude of the Sun
  const lambda = L + 1.915 * Math.sin(gRad) + 0.020 * Math.sin(2 * gRad);
  
  // Normalize to 0-360
  const longitude = ((lambda % 360) + 360) % 360;
  
  return longitudeToZodiacSign(longitude);
}

/**
 * Get the zodiac sign key from a translation key like "zodiac.aries"
 * 
 * @param zodiacKey - Translation key in format "zodiac.signname"
 * @returns Zodiac sign key or null
 */
export function extractSignKeyFromTranslation(zodiacKey: string): ZodiacSignKey | null {
  const match = zodiacKey.match(/^zodiac\.(\w+)$/);
  if (match && match[1]) {
    const key = match[1] as ZodiacSignKey;
    const validSigns: ZodiacSignKey[] = [
      'aries', 'taurus', 'gemini', 'cancer',
      'leo', 'virgo', 'libra', 'scorpio',
      'sagittarius', 'capricorn', 'aquarius', 'pisces'
    ];
    if (validSigns.includes(key)) {
      return key;
    }
  }
  return null;
}
