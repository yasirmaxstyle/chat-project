import { ZodiacSign, ChineseZodiac } from '@app/dto';

// Zodiac date ranges
const ZODIAC_DATES = [
  { sign: ZodiacSign.CAPRICORN, startMonth: 12, startDay: 22, endMonth: 1, endDay: 19 },
  { sign: ZodiacSign.AQUARIUS, startMonth: 1, startDay: 20, endMonth: 2, endDay: 18 },
  { sign: ZodiacSign.PISCES, startMonth: 2, startDay: 19, endMonth: 3, endDay: 20 },
  { sign: ZodiacSign.ARIES, startMonth: 3, startDay: 21, endMonth: 4, endDay: 19 },
  { sign: ZodiacSign.TAURUS, startMonth: 4, startDay: 20, endMonth: 5, endDay: 20 },
  { sign: ZodiacSign.GEMINI, startMonth: 5, startDay: 21, endMonth: 6, endDay: 20 },
  { sign: ZodiacSign.CANCER, startMonth: 6, startDay: 21, endMonth: 7, endDay: 22 },
  { sign: ZodiacSign.LEO, startMonth: 7, startDay: 23, endMonth: 8, endDay: 22 },
  { sign: ZodiacSign.VIRGO, startMonth: 8, startDay: 23, endMonth: 9, endDay: 22 },
  { sign: ZodiacSign.LIBRA, startMonth: 9, startDay: 23, endMonth: 10, endDay: 22 },
  { sign: ZodiacSign.SCORPIO, startMonth: 10, startDay: 23, endMonth: 11, endDay: 21 },
  { sign: ZodiacSign.SAGITTARIUS, startMonth: 11, startDay: 22, endMonth: 12, endDay: 21 },
];

// Chinese zodiac cycle (12-year cycle starting from 1924 as Rat year)
const CHINESE_ZODIAC_CYCLE = [
  ChineseZodiac.RAT,      // 1924, 1936, 1948, 1960, 1972, 1984, 1996, 2008, 2020
  ChineseZodiac.OX,       // 1925, 1937, 1949, 1961, 1973, 1985, 1997, 2009, 2021
  ChineseZodiac.TIGER,    // 1926, 1938, 1950, 1962, 1974, 1986, 1998, 2010, 2022
  ChineseZodiac.RABBIT,   // 1927, 1939, 1951, 1963, 1975, 1987, 1999, 2011, 2023
  ChineseZodiac.DRAGON,   // 1928, 1940, 1952, 1964, 1976, 1988, 2000, 2012, 2024
  ChineseZodiac.SNAKE,    // 1929, 1941, 1953, 1965, 1977, 1989, 2001, 2013, 2025
  ChineseZodiac.HORSE,    // 1930, 1942, 1954, 1966, 1978, 1990, 2002, 2014, 2026
  ChineseZodiac.GOAT,     // 1931, 1943, 1955, 1967, 1979, 1991, 2003, 2015, 2027
  ChineseZodiac.MONKEY,   // 1932, 1944, 1956, 1968, 1980, 1992, 2004, 2016, 2028
  ChineseZodiac.ROOSTER,  // 1933, 1945, 1957, 1969, 1981, 1993, 2005, 2017, 2029
  ChineseZodiac.DOG,      // 1934, 1946, 1958, 1970, 1982, 1994, 2006, 2018, 2030
  ChineseZodiac.PIG,      // 1935, 1947, 1959, 1971, 1983, 1995, 2007, 2019, 2031
];

/**
 * Calculate Western zodiac sign from birth date
 */
export function calculateZodiacSign(birthDate: Date): ZodiacSign {
  const month = birthDate.getMonth() + 1; // getMonth() returns 0-11
  const day = birthDate.getDate();

  for (const zodiac of ZODIAC_DATES) {
    const { sign, startMonth, startDay, endMonth, endDay } = zodiac;
    
    // Handle year-crossing signs (like Capricorn)
    if (startMonth > endMonth) {
      if (
        (month === startMonth && day >= startDay) ||
        (month === endMonth && day <= endDay)
      ) {
        return sign;
      }
    } else {
      // Normal date range within the same year
      if (
        (month === startMonth && day >= startDay) ||
        (month === endMonth && day <= endDay) ||
        (month > startMonth && month < endMonth)
      ) {
        return sign;
      }
    }
  }

  // Fallback (should never reach here with correct date ranges)
  return ZodiacSign.CAPRICORN;
}

/**
 * Calculate Chinese zodiac animal from birth year
 */
export function calculateChineseZodiac(birthDate: Date): ChineseZodiac {
  const year = birthDate.getFullYear();
  
  // Calculate position in 12-year cycle
  // Using 1924 as reference year (Rat year)
  const cyclePosition = (year - 1924) % 12;
  const adjustedPosition = cyclePosition < 0 ? cyclePosition + 12 : cyclePosition;
  
  return CHINESE_ZODIAC_CYCLE[adjustedPosition];
}

/**
 * Calculate age from birth date
 */
export function calculateAge(birthDate: Date): number {
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return Math.max(0, age);
}

/**
 * Get zodiac sign characteristics
 */
export function getZodiacCharacteristics(sign: ZodiacSign): {
  element: string;
  quality: string;
  ruler: string;
  traits: string[];
  compatibleSigns: ZodiacSign[];
  challengingSigns: ZodiacSign[];
} {
  const characteristics = {
    [ZodiacSign.ARIES]: {
      element: 'Fire',
      quality: 'Cardinal',
      ruler: 'Mars',
      traits: ['energetic', 'pioneering', 'confident', 'impulsive'],
      compatibleSigns: [ZodiacSign.LEO, ZodiacSign.SAGITTARIUS, ZodiacSign.GEMINI, ZodiacSign.AQUARIUS],
      challengingSigns: [ZodiacSign.CANCER, ZodiacSign.CAPRICORN],
    },
    [ZodiacSign.TAURUS]: {
      element: 'Earth',
      quality: 'Fixed',
      ruler: 'Venus',
      traits: ['reliable', 'patient', 'practical', 'stubborn'],
      compatibleSigns: [ZodiacSign.VIRGO, ZodiacSign.CAPRICORN, ZodiacSign.CANCER, ZodiacSign.PISCES],
      challengingSigns: [ZodiacSign.LEO, ZodiacSign.AQUARIUS],
    },
    [ZodiacSign.GEMINI]: {
      element: 'Air',
      quality: 'Mutable',
      ruler: 'Mercury',
      traits: ['versatile', 'curious', 'communicative', 'inconsistent'],
      compatibleSigns: [ZodiacSign.LIBRA, ZodiacSign.AQUARIUS, ZodiacSign.ARIES, ZodiacSign.LEO],
      challengingSigns: [ZodiacSign.VIRGO, ZodiacSign.PISCES],
    },
    [ZodiacSign.CANCER]: {
      element: 'Water',
      quality: 'Cardinal',
      ruler: 'Moon',
      traits: ['nurturing', 'intuitive', 'protective', 'moody'],
      compatibleSigns: [ZodiacSign.SCORPIO, ZodiacSign.PISCES, ZodiacSign.TAURUS, ZodiacSign.VIRGO],
      challengingSigns: [ZodiacSign.ARIES, ZodiacSign.LIBRA],
    },
    [ZodiacSign.LEO]: {
      element: 'Fire',
      quality: 'Fixed',
      ruler: 'Sun',
      traits: ['confident', 'generous', 'creative', 'dramatic'],
      compatibleSigns: [ZodiacSign.ARIES, ZodiacSign.SAGITTARIUS, ZodiacSign.GEMINI, ZodiacSign.LIBRA],
      challengingSigns: [ZodiacSign.TAURUS, ZodiacSign.SCORPIO],
    },
    [ZodiacSign.VIRGO]: {
      element: 'Earth',
      quality: 'Mutable',
      ruler: 'Mercury',
      traits: ['analytical', 'helpful', 'precise', 'critical'],
      compatibleSigns: [ZodiacSign.TAURUS, ZodiacSign.CAPRICORN, ZodiacSign.CANCER, ZodiacSign.SCORPIO],
      challengingSigns: [ZodiacSign.GEMINI, ZodiacSign.SAGITTARIUS],
    },
    [ZodiacSign.LIBRA]: {
      element: 'Air',
      quality: 'Cardinal',
      ruler: 'Venus',
      traits: ['diplomatic', 'harmonious', 'social', 'indecisive'],
      compatibleSigns: [ZodiacSign.GEMINI, ZodiacSign.AQUARIUS, ZodiacSign.LEO, ZodiacSign.SAGITTARIUS],
      challengingSigns: [ZodiacSign.CANCER, ZodiacSign.CAPRICORN],
    },
    [ZodiacSign.SCORPIO]: {
      element: 'Water',
      quality: 'Fixed',
      ruler: 'Pluto/Mars',
      traits: ['intense', 'passionate', 'mysterious', 'jealous'],
      compatibleSigns: [ZodiacSign.CANCER, ZodiacSign.PISCES, ZodiacSign.VIRGO, ZodiacSign.CAPRICORN],
      challengingSigns: [ZodiacSign.LEO, ZodiacSign.AQUARIUS],
    },
    [ZodiacSign.SAGITTARIUS]: {
      element: 'Fire',
      quality: 'Mutable',
      ruler: 'Jupiter',
      traits: ['adventurous', 'philosophical', 'optimistic', 'tactless'],
      compatibleSigns: [ZodiacSign.ARIES, ZodiacSign.LEO, ZodiacSign.LIBRA, ZodiacSign.AQUARIUS],
      challengingSigns: [ZodiacSign.VIRGO, ZodiacSign.PISCES],
    },
    [ZodiacSign.CAPRICORN]: {
      element: 'Earth',
      quality: 'Cardinal',
      ruler: 'Saturn',
      traits: ['ambitious', 'disciplined', 'practical', 'pessimistic'],
      compatibleSigns: [ZodiacSign.TAURUS, ZodiacSign.VIRGO, ZodiacSign.SCORPIO, ZodiacSign.PISCES],
      challengingSigns: [ZodiacSign.ARIES, ZodiacSign.LIBRA],
    },
    [ZodiacSign.AQUARIUS]: {
      element: 'Air',
      quality: 'Fixed',
      ruler: 'Uranus/Saturn',
      traits: ['independent', 'innovative', 'humanitarian', 'detached'],
      compatibleSigns: [ZodiacSign.GEMINI, ZodiacSign.LIBRA, ZodiacSign.ARIES, ZodiacSign.SAGITTARIUS],
      challengingSigns: [ZodiacSign.TAURUS, ZodiacSign.SCORPIO],
    },
    [ZodiacSign.PISCES]: {
      element: 'Water',
      quality: 'Mutable',
      ruler: 'Neptune/Jupiter',
      traits: ['compassionate', 'artistic', 'intuitive', 'escapist'],
      compatibleSigns: [ZodiacSign.CANCER, ZodiacSign.SCORPIO, ZodiacSign.TAURUS, ZodiacSign.CAPRICORN],
      challengingSigns: [ZodiacSign.GEMINI, ZodiacSign.SAGITTARIUS],
    },
  };

  return characteristics[sign];
}

/**
 * Get Chinese zodiac characteristics
 */
export function getChineseZodiacCharacteristics(animal: ChineseZodiac): {
  element: string;
  traits: string[];
  compatibleAnimals: ChineseZodiac[];
  conflictAnimals: ChineseZodiac[];
  luckyNumbers: number[];
  luckyColors: string[];
} {
  const characteristics = {
    [ChineseZodiac.RAT]: {
      element: 'Water',
      traits: ['intelligent', 'adaptable', 'quick-witted', 'charming'],
      compatibleAnimals: [ChineseZodiac.DRAGON, ChineseZodiac.MONKEY],
      conflictAnimals: [ChineseZodiac.HORSE],
      luckyNumbers: [2, 3],
      luckyColors: ['blue', 'gold', 'green'],
    },
    [ChineseZodiac.OX]: {
      element: 'Earth',
      traits: ['reliable', 'strong', 'determined', 'honest'],
      compatibleAnimals: [ChineseZodiac.SNAKE, ChineseZodiac.ROOSTER],
      conflictAnimals: [ChineseZodiac.GOAT],
      luckyNumbers: [1, 9],
      luckyColors: ['blue', 'yellow', 'green'],
    },
    [ChineseZodiac.TIGER]: {
      element: 'Wood',
      traits: ['brave', 'competitive', 'unpredictable', 'confident'],
      compatibleAnimals: [ChineseZodiac.HORSE, ChineseZodiac.DOG],
      conflictAnimals: [ChineseZodiac.MONKEY],
      luckyNumbers: [1, 3, 4],
      luckyColors: ['blue', 'gray', 'orange'],
    },
    [ChineseZodiac.RABBIT]: {
      element: 'Wood',
      traits: ['quiet', 'elegant', 'kind', 'responsible'],
      compatibleAnimals: [ChineseZodiac.GOAT, ChineseZodiac.PIG],
      conflictAnimals: [ChineseZodiac.ROOSTER],
      luckyNumbers: [3, 4, 6],
      luckyColors: ['red', 'pink', 'purple', 'blue'],
    },
    [ChineseZodiac.DRAGON]: {
      element: 'Earth',
      traits: ['confident', 'intelligent', 'enthusiastic', 'quick-tempered'],
      compatibleAnimals: [ChineseZodiac.RAT, ChineseZodiac.MONKEY],
      conflictAnimals: [ChineseZodiac.DOG],
      luckyNumbers: [1, 6, 7],
      luckyColors: ['gold', 'silver', 'gray'],
    },
    [ChineseZodiac.SNAKE]: {
      element: 'Fire',
      traits: ['wise', 'charming', 'intuitive', 'mysterious'],
      compatibleAnimals: [ChineseZodiac.OX, ChineseZodiac.ROOSTER],
      conflictAnimals: [ChineseZodiac.PIG],
      luckyNumbers: [2, 8, 9],
      luckyColors: ['black', 'red', 'yellow'],
    },
    [ChineseZodiac.HORSE]: {
      element: 'Fire',
      traits: ['animated', 'active', 'energetic', 'impatient'],
      compatibleAnimals: [ChineseZodiac.TIGER, ChineseZodiac.DOG],
      conflictAnimals: [ChineseZodiac.RAT],
      luckyNumbers: [2, 3, 7],
      luckyColors: ['yellow', 'green'],
    },
    [ChineseZodiac.GOAT]: {
      element: 'Earth',
      traits: ['calm', 'gentle', 'sympathetic', 'pessimistic'],
      compatibleAnimals: [ChineseZodiac.RABBIT, ChineseZodiac.PIG],
      conflictAnimals: [ChineseZodiac.OX],
      luckyNumbers: [2, 7],
      luckyColors: ['brown', 'red', 'purple'],
    },
    [ChineseZodiac.MONKEY]: {
      element: 'Metal',
      traits: ['clever', 'curious', 'mischievous', 'opportunistic'],
      compatibleAnimals: [ChineseZodiac.RAT, ChineseZodiac.DRAGON],
      conflictAnimals: [ChineseZodiac.TIGER],
      luckyNumbers: [4, 9],
      luckyColors: ['white', 'blue', 'gold'],
    },
    [ChineseZodiac.ROOSTER]: {
      element: 'Metal',
      traits: ['observant', 'hardworking', 'resourceful', 'courageous'],
      compatibleAnimals: [ChineseZodiac.OX, ChineseZodiac.SNAKE],
      conflictAnimals: [ChineseZodiac.RABBIT],
      luckyNumbers: [5, 7, 8],
      luckyColors: ['gold', 'brown', 'yellow'],
    },
    [ChineseZodiac.DOG]: {
      element: 'Earth',
      traits: ['loyal', 'responsible', 'reliable', 'anxious'],
      compatibleAnimals: [ChineseZodiac.TIGER, ChineseZodiac.HORSE],
      conflictAnimals: [ChineseZodiac.DRAGON],
      luckyNumbers: [3, 4, 9],
      luckyColors: ['green', 'red', 'purple'],
    },
    [ChineseZodiac.PIG]: {
      element: 'Water',
      traits: ['honest', 'generous', 'reliable', 'indulgent'],
      compatibleAnimals: [ChineseZodiac.RABBIT, ChineseZodiac.GOAT],
      conflictAnimals: [ChineseZodiac.SNAKE],
      luckyNumbers: [2, 5, 8],
      luckyColors: ['yellow', 'gray', 'brown', 'gold'],
    },
  };

  return characteristics[animal];
}

/**
 * Calculate both zodiac signs from birth date
 */
export function calculateZodiacSigns(birthDate: Date): {
  zodiacSign: ZodiacSign;
  chineseZodiac: ChineseZodiac;
} {
  return {
    zodiacSign: calculateZodiacSign(birthDate),
    chineseZodiac: calculateChineseZodiac(birthDate),
  };
}

/**
 * Get today's horoscope date range
 */
export function getHoroscopeDateRange(type: 'daily' | 'weekly' | 'monthly'): {
  start: Date;
  end: Date;
} {
  const now = new Date();
  const start = new Date(now);
  const end = new Date(now);

  switch (type) {
    case 'daily':
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      break;
    case 'weekly':
      // Start of week (Monday)
      const dayOfWeek = start.getDay();
      const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
      start.setDate(start.getDate() - daysToMonday);
      start.setHours(0, 0, 0, 0);
      
      // End of week (Sunday)
      end.setDate(start.getDate() + 6);
      end.setHours(23, 59, 59, 999);
      break;
    case 'monthly':
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
      
      // End of month
      end.setMonth(end.getMonth() + 1);
      end.setDate(0); // Last day of current month
      end.setHours(23, 59, 59, 999);
      break;
  }

  return { start, end };
}

/**
 * Validate birth date for reasonable age ranges
 */
export function validateBirthDate(birthDate: Date): {
  isValid: boolean;
  error?: string;
} {
  const today = new Date();
  const age = calculateAge(birthDate);
  const maxAge = 120;
  const minAge = 13;

  if (birthDate > today) {
    return { isValid: false, error: 'Birth date cannot be in the future' };
  }

  if (age < minAge) {
    return { isValid: false, error: `Must be at least ${minAge} years old` };
  }

  if (age > maxAge) {
    return { isValid: false, error: `Age cannot exceed ${maxAge} years` };
  }

  return { isValid: true };
}