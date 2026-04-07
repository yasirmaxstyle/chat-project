import { ZodiacSign, ChineseZodiac, InterestCategory } from '@app/dto';
import { getZodiacCharacteristics, getChineseZodiacCharacteristics } from '../zodiac/index.js';
import { COMPATIBILITY_WEIGHTS } from '@app/types';

export interface CompatibilityResult {
  totalScore: number;
  breakdown: {
    zodiacScore: number;
    chineseZodiacScore: number;
    interestsScore: number;
    ageScore: number;
    locationScore: number;
  };
  explanation: string;
  strengths: string[];
  challenges: string[];
}

export interface UserProfile {
  zodiacSign: ZodiacSign;
  chineseZodiac: ChineseZodiac;
  interests: InterestCategory[];
  age: number;
  location?: string;
}

/**
 * Calculate zodiac compatibility score (0-100)
 */
export function calculateZodiacCompatibility(
  sign1: ZodiacSign,
  sign2: ZodiacSign
): { score: number; explanation: string } {
  const char1 = getZodiacCharacteristics(sign1);
  const char2 = getZodiacCharacteristics(sign2);

  // Perfect match
  if (char1.compatibleSigns.includes(sign2)) {
    return {
      score: 90,
      explanation: `${sign1} and ${sign2} are highly compatible signs with natural harmony.`
    };
  }

  // Challenging match
  if (char1.challengingSigns.includes(sign2)) {
    return {
      score: 30,
      explanation: `${sign1} and ${sign2} may face some challenges but can learn from each other.`
    };
  }

  // Same element compatibility
  if (char1.element === char2.element) {
    return {
      score: 75,
      explanation: `Both ${sign1} and ${sign2} share the ${char1.element} element, creating natural understanding.`
    };
  }

  // Same quality compatibility
  if (char1.quality === char2.quality) {
    return {
      score: 65,
      explanation: `Both signs share ${char1.quality} quality, indicating similar approaches to life.`
    };
  }

  // Neutral compatibility
  return {
    score: 50,
    explanation: `${sign1} and ${sign2} have neutral compatibility with potential for growth.`
  };
}

/**
 * Calculate Chinese zodiac compatibility score (0-100)
 */
export function calculateChineseZodiacCompatibility(
  animal1: ChineseZodiac,
  animal2: ChineseZodiac
): { score: number; explanation: string } {
  const char1 = getChineseZodiacCharacteristics(animal1);
  const char2 = getChineseZodiacCharacteristics(animal2);

  // Perfect match
  if (char1.compatibleAnimals.includes(animal2)) {
    return {
      score: 85,
      explanation: `${animal1} and ${animal2} are traditionally compatible in Chinese astrology.`
    };
  }

  // Conflict match
  if (char1.conflictAnimals.includes(animal2)) {
    return {
      score: 25,
      explanation: `${animal1} and ${animal2} may experience conflicts but can balance each other.`
    };
  }

  // Same animal (perfect understanding)
  if (animal1 === animal2) {
    return {
      score: 80,
      explanation: `Same Chinese zodiac animals understand each other deeply.`
    };
  }

  // Neutral compatibility
  return {
    score: 55,
    explanation: `${animal1} and ${animal2} have moderate compatibility in Chinese astrology.`
  };
}

/**
 * Calculate shared interests score (0-100)
 */
export function calculateInterestsCompatibility(
  interests1: InterestCategory[],
  interests2: InterestCategory[]
): { score: number; sharedInterests: InterestCategory[]; explanation: string } {
  const sharedInterests = interests1.filter(interest => 
    interests2.includes(interest)
  );

  const totalUniqueInterests = new Set([...interests1, ...interests2]).size;
  const sharedCount = sharedInterests.length;

  if (totalUniqueInterests === 0) {
    return {
      score: 50,
      sharedInterests: [],
      explanation: 'No interests specified for comparison.'
    };
  }

  // Calculate Jaccard similarity coefficient
  const jaccardIndex = sharedCount / totalUniqueInterests;
  const score = Math.round(jaccardIndex * 100);

  let explanation: string;
  if (score >= 70) {
    explanation = `Excellent interest compatibility with ${sharedCount} shared interests.`;
  } else if (score >= 50) {
    explanation = `Good interest compatibility with ${sharedCount} shared interests.`;
  } else if (score >= 30) {
    explanation = `Moderate interest compatibility with ${sharedCount} shared interests.`;
  } else {
    explanation = `Different interests but potential for discovering new activities together.`;
  }

  return { score, sharedInterests, explanation };
}

/**
 * Calculate age compatibility score (0-100)
 */
export function calculateAgeCompatibility(age1: number, age2: number): {
  score: number;
  explanation: string;
} {
  const ageDifference = Math.abs(age1 - age2);

  let score: number;
  let explanation: string;

  if (ageDifference <= 2) {
    score = 95;
    explanation = 'Very close in age, likely to share similar life experiences.';
  } else if (ageDifference <= 5) {
    score = 80;
    explanation = 'Close in age with good potential for shared perspectives.';
  } else if (ageDifference <= 10) {
    score = 65;
    explanation = 'Moderate age difference that can bring different perspectives.';
  } else if (ageDifference <= 15) {
    score = 45;
    explanation = 'Noticeable age difference but can complement each other.';
  } else {
    score = 25;
    explanation = 'Significant age difference requiring understanding and patience.';
  }

  return { score, explanation };
}

/**
 * Calculate location compatibility score (0-100)
 */
export function calculateLocationCompatibility(
  location1?: string,
  location2?: string
): { score: number; explanation: string } {
  if (!location1 || !location2) {
    return {
      score: 50,
      explanation: 'Location information not available for comparison.'
    };
  }

  // Simple string comparison (in production, you'd use geocoding)
  const loc1 = location1.toLowerCase().trim();
  const loc2 = location2.toLowerCase().trim();

  if (loc1 === loc2) {
    return {
      score: 100,
      explanation: 'Same location - easy to meet in person!'
    };
  }

  // Check if same city/region (basic implementation)
  const loc1Parts = loc1.split(',').map(part => part.trim());
  const loc2Parts = loc2.split(',').map(part => part.trim());

  const hasCommonPart = loc1Parts.some(part => 
    loc2Parts.some(otherPart => otherPart.includes(part) || part.includes(otherPart))
  );

  if (hasCommonPart) {
    return {
      score: 75,
      explanation: 'Similar locations - relatively close for meetups.'
    };
  }

  return {
    score: 30,
    explanation: 'Different locations but online connection is still possible.'
  };
}

/**
 * Calculate overall compatibility between two users
 */
export function calculateOverallCompatibility(
  profile1: UserProfile,
  profile2: UserProfile
): CompatibilityResult {
  // Calculate individual scores
  const zodiacResult = calculateZodiacCompatibility(profile1.zodiacSign, profile2.zodiacSign);
  const chineseZodiacResult = calculateChineseZodiacCompatibility(profile1.chineseZodiac, profile2.chineseZodiac);
  const interestsResult = calculateInterestsCompatibility(profile1.interests, profile2.interests);
  const ageResult = calculateAgeCompatibility(profile1.age, profile2.age);
  const locationResult = calculateLocationCompatibility(profile1.location, profile2.location);

  // Calculate weighted total score
  const totalScore = Math.round(
    zodiacResult.score * COMPATIBILITY_WEIGHTS.ZODIAC_MATCH +
    chineseZodiacResult.score * COMPATIBILITY_WEIGHTS.CHINESE_ZODIAC_MATCH +
    interestsResult.score * COMPATIBILITY_WEIGHTS.SHARED_INTERESTS +
    ageResult.score * COMPATIBILITY_WEIGHTS.AGE_DIFFERENCE +
    locationResult.score * COMPATIBILITY_WEIGHTS.LOCATION_PROXIMITY
  );

  // Generate explanation
  let explanation: string;
  if (totalScore >= 80) {
    explanation = 'Excellent compatibility! You two are likely to connect very well.';
  } else if (totalScore >= 65) {
    explanation = 'Great compatibility with strong potential for a meaningful connection.';
  } else if (totalScore >= 50) {
    explanation = 'Good compatibility with some shared ground and interesting differences.';
  } else if (totalScore >= 35) {
    explanation = 'Moderate compatibility - differences could lead to growth and learning.';
  } else {
    explanation = 'Lower compatibility, but opposites sometimes attract and complement each other.';
  }

  // Generate strengths and challenges
  const strengths: string[] = [];
  const challenges: string[] = [];

  if (zodiacResult.score >= 70) {
    strengths.push('Strong zodiac sign harmony');
  } else if (zodiacResult.score <= 40) {
    challenges.push('Zodiac signs may need understanding');
  }

  if (chineseZodiacResult.score >= 70) {
    strengths.push('Chinese zodiac compatibility');
  }

  if (interestsResult.score >= 60) {
    strengths.push(`${interestsResult.sharedInterests.length} shared interests`);
  } else if (interestsResult.score <= 30) {
    challenges.push('Different interests to explore');
  }

  if (ageResult.score >= 80) {
    strengths.push('Similar life stage');
  } else if (ageResult.score <= 40) {
    challenges.push('Different life experiences');
  }

  if (locationResult.score >= 75) {
    strengths.push('Geographic proximity');
  }

  return {
    totalScore,
    breakdown: {
      zodiacScore: zodiacResult.score,
      chineseZodiacScore: chineseZodiacResult.score,
      interestsScore: interestsResult.score,
      ageScore: ageResult.score,
      locationScore: locationResult.score,
    },
    explanation,
    strengths,
    challenges,
  };
}