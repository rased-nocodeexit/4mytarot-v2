/**
 * Ascendant (Rising Sign) Calculator
 * 
 * Calculates the Ascendant based on birth date, time, and location.
 * Uses astronomical algorithms to determine the zodiac sign on the eastern horizon.
 * 
 * The Ascendant changes approximately every 2 hours, making precise birth time
 * and location essential for accuracy.
 */

import { ZodiacSignKey } from './moonCalculator';

export interface GeocodingResult {
  latitude: number;
  longitude: number;
  displayName: string;
  confidence: 'high' | 'medium' | 'low';
}

export interface AscendantCalculationResult {
  sign: ZodiacSignKey;
  degree: number;        // Degree within the sign (0-30)
  longitude: number;     // Full ecliptic longitude (0-360)
  isAccurate: boolean;   // True if all required data was provided
  localSiderealTime: number; // LST in degrees
}

/**
 * Geocode a place name to coordinates using OpenStreetMap Nominatim
 * 
 * @param placeName - The birth place as a string (e.g., "Berlin, Germany")
 * @returns Promise<GeocodingResult | null>
 */
export async function geocodePlace(placeName: string): Promise<GeocodingResult | null> {
  if (!placeName || placeName.trim().length < 2) {
    return null;
  }

  try {
    const encodedPlace = encodeURIComponent(placeName.trim());
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodedPlace}&limit=1`,
      {
        headers: {
          'User-Agent': '4mytarotAstroCalculator/1.0',
          'Accept-Language': 'en',
        },
      }
    );

    if (!response.ok) {
      console.error('Geocoding API error:', response.status);
      return null;
    }

    const data = await response.json();
    
    if (!data || data.length === 0) {
      return null;
    }

    const result = data[0];
    const importance = parseFloat(result.importance) || 0;
    
    return {
      latitude: parseFloat(result.lat),
      longitude: parseFloat(result.lon),
      displayName: result.display_name,
      confidence: importance > 0.6 ? 'high' : importance > 0.3 ? 'medium' : 'low',
    };
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
}

/**
 * Convert Gregorian date to Julian Day Number
 * Same algorithm as in moonCalculator.ts
 */
function toJulianDay(year: number, month: number, day: number, hour: number = 12): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  
  const jd = day 
    + Math.floor((153 * m + 2) / 5) 
    + 365 * y 
    + Math.floor(y / 4) 
    - Math.floor(y / 100) 
    + Math.floor(y / 400) 
    - 32045;
  
  return jd + (hour - 12) / 24;
}

/**
 * Calculate Greenwich Mean Sidereal Time (GMST) for a given Julian Day
 * 
 * Formula from "Astronomical Algorithms" by Jean Meeus
 * 
 * @param jd - Julian Day Number
 * @returns GMST in degrees (0-360)
 */
function calculateGMST(jd: number): number {
  // Julian centuries from J2000.0
  const T = (jd - 2451545.0) / 36525;
  
  // GMST at 0h UT in seconds
  let gmst = 280.46061837 
    + 360.98564736629 * (jd - 2451545.0)
    + 0.000387933 * T * T 
    - T * T * T / 38710000;
  
  // Normalize to 0-360 degrees
  gmst = ((gmst % 360) + 360) % 360;
  
  return gmst;
}

/**
 * Calculate Local Sidereal Time (LST)
 * 
 * LST = GMST + observer's longitude (east positive)
 * 
 * @param jd - Julian Day Number
 * @param longitude - Observer's longitude in degrees (east positive)
 * @returns LST in degrees (0-360)
 */
function calculateLST(jd: number, longitude: number): number {
  const gmst = calculateGMST(jd);
  let lst = gmst + longitude;
  
  // Normalize to 0-360
  lst = ((lst % 360) + 360) % 360;
  
  return lst;
}

/**
 * Calculate the mean obliquity of the ecliptic
 * 
 * The obliquity is the angle between Earth's equator and the ecliptic plane
 * It's approximately 23.44° but varies slowly over time
 * 
 * @param jd - Julian Day Number
 * @returns Obliquity in degrees
 */
function calculateObliquity(jd: number): number {
  const T = (jd - 2451545.0) / 36525;
  
  // Mean obliquity (Laskar's formula)
  const epsilon = 23.439291111 
    - 0.0130041667 * T 
    - 0.00000016389 * T * T 
    + 0.0000005036 * T * T * T;
  
  return epsilon;
}

/**
 * Calculate the Ascendant (Rising Sign)
 * 
 * The Ascendant is the degree of the ecliptic rising on the eastern horizon
 * at the time and place of birth.
 * 
 * Formula: tan(A) = cos(LST) / (-sin(LST) * cos(ε) - tan(φ) * sin(ε))
 * 
 * Where:
 * - A = Ascendant longitude
 * - LST = Local Sidereal Time
 * - ε = Obliquity of the ecliptic
 * - φ = Observer's latitude
 * 
 * @param jd - Julian Day Number
 * @param latitude - Observer's latitude in degrees
 * @param longitude - Observer's longitude in degrees (east positive)
 * @returns Ascendant longitude in degrees (0-360)
 */
function calculateAscendantLongitude(
  jd: number, 
  latitude: number, 
  longitude: number
): { ascendant: number; lst: number } {
  // Calculate Local Sidereal Time in degrees
  const lst = calculateLST(jd, longitude);
  
  // Calculate obliquity
  const obliquity = calculateObliquity(jd);
  
  // Convert to radians
  const lstRad = lst * Math.PI / 180;
  const oblRad = obliquity * Math.PI / 180;
  const latRad = latitude * Math.PI / 180;
  
  // Calculate Ascendant using the tangent formula
  // tan(A) = cos(LST) / (-sin(LST) * cos(ε) - tan(φ) * sin(ε))
  const numerator = Math.cos(lstRad);
  const denominator = -(Math.sin(lstRad) * Math.cos(oblRad) + Math.tan(latRad) * Math.sin(oblRad));
  
  let ascendant = Math.atan2(numerator, denominator) * 180 / Math.PI;
  
  // atan2 with this numerator/denominator already yields the rising (eastern) point in the
  // right quadrant (RAMC 0° at the equator → 0° Cancer, RAMC 180° → 0° Capricorn); only
  // normalise to 0–360. (A former "+180° when LST is 90–270°" step flipped the result to
  // the descendant for half of every day.)
  ascendant = ((ascendant % 360) + 360) % 360;

  return { ascendant, lst };
}

/**
 * Map ecliptic longitude to zodiac sign
 */
function longitudeToZodiacSign(longitude: number): ZodiacSignKey {
  const signs: ZodiacSignKey[] = [
    'aries', 'taurus', 'gemini', 'cancer',
    'leo', 'virgo', 'libra', 'scorpio',
    'sagittarius', 'capricorn', 'aquarius', 'pisces'
  ];
  
  const index = Math.floor(longitude / 30);
  return signs[index % 12];
}

/**
 * Parse time string to decimal hours
 */
function parseTimeToDecimalHours(timeString: string | null | undefined): number | null {
  if (!timeString || !timeString.includes(':')) {
    return null;
  }
  
  const [hours, minutes] = timeString.split(':').map(Number);
  
  if (isNaN(hours) || isNaN(minutes)) {
    return null;
  }
  
  return hours + minutes / 60;
}

/**
 * Parse date string to components
 */
function parseDateComponents(dateString: string): { year: number; month: number; day: number } | null {
  const date = new Date(dateString);
  
  if (isNaN(date.getTime())) {
    return null;
  }
  
  return {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate()
  };
}

/**
 * Calculate the Ascendant (Rising Sign) for a given birth date, time, and location
 * 
 * @param birthDate - Birth date as string (YYYY-MM-DD or ISO format)
 * @param birthTime - Birth time as string (HH:MM format) - REQUIRED
 * @param latitude - Birth location latitude in degrees
 * @param longitude - Birth location longitude in degrees (east positive)
 * @returns AscendantCalculationResult or null if calculation fails
 */
export function calculateAscendant(
  birthDate: string,
  birthTime: string,
  latitude: number,
  longitude: number
): AscendantCalculationResult | null {
  const dateComponents = parseDateComponents(birthDate);
  if (!dateComponents) {
    return null;
  }
  
  const hour = parseTimeToDecimalHours(birthTime);
  if (hour === null) {
    return null;
  }
  
  // Validate coordinates
  if (isNaN(latitude) || isNaN(longitude) || 
      latitude < -90 || latitude > 90 ||
      longitude < -180 || longitude > 180) {
    return null;
  }
  
  const { year, month, day } = dateComponents;
  
  // Calculate Julian Day
  const jd = toJulianDay(year, month, day, hour);
  
  // Calculate Ascendant
  const { ascendant, lst } = calculateAscendantLongitude(jd, latitude, longitude);
  
  // Map to zodiac sign
  const sign = longitudeToZodiacSign(ascendant);
  const degreeInSign = ascendant % 30;
  
  return {
    sign,
    degree: Math.round(degreeInSign * 10) / 10,
    longitude: Math.round(ascendant * 10) / 10,
    isAccurate: true,
    localSiderealTime: Math.round(lst * 10) / 10,
  };
}

/**
 * Calculate Ascendant from place name (async - includes geocoding)
 * 
 * @param birthDate - Birth date as string
 * @param birthTime - Birth time as string (HH:MM)
 * @param birthPlace - Birth place as string (will be geocoded)
 * @returns Promise<AscendantCalculationResult & { geocoding: GeocodingResult } | null>
 */
export async function calculateAscendantFromPlace(
  birthDate: string,
  birthTime: string,
  birthPlace: string
): Promise<(AscendantCalculationResult & { geocoding: GeocodingResult }) | null> {
  if (!birthDate || !birthTime || !birthPlace) {
    return null;
  }
  
  // Geocode the birth place
  const geocoding = await geocodePlace(birthPlace);
  if (!geocoding) {
    return null;
  }
  
  // Calculate Ascendant using the coordinates
  const result = calculateAscendant(
    birthDate,
    birthTime,
    geocoding.latitude,
    geocoding.longitude
  );
  
  if (!result) {
    return null;
  }
  
  return {
    ...result,
    geocoding,
    isAccurate: geocoding.confidence === 'high',
  };
}
