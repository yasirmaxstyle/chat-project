// Database types
export * from './database/index.js';

// API types
export * from './api/index.js';

// Auth types
export * from './auth/index.js';

// WebSocket types
export * from './websocket/index.js';

// Common constants
export const APP_CONSTANTS = {
  JWT_EXPIRY: '7d',
  REFRESH_TOKEN_EXPIRY: '30d',
  EMAIL_VERIFICATION_EXPIRY: '24h',
  PASSWORD_RESET_EXPIRY: '1h',
  BCRYPT_ROUNDS: 12,
  MAX_LOGIN_ATTEMPTS: 5,
  ACCOUNT_LOCK_TIME: 30 * 60 * 1000, // 30 minutes
} as const;

// Zodiac constants
export const ZODIAC_SIGNS = [
  'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo',
  'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'
] as const;

export const CHINESE_ZODIAC_ANIMALS = [
  'rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake',
  'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig'
] as const;

// Interest categories
export const INTEREST_CATEGORIES = [
  'astrology', 'spirituality', 'wellness', 'relationships', 'career',
  'fitness', 'travel', 'food', 'music', 'movies', 'books', 'games',
  'sports', 'art', 'technology', 'nature'
] as const;

// Message limits
export const MESSAGE_LIMITS = {
  TEXT_MAX_LENGTH: 1000,
  IMAGE_MAX_SIZE: 10 * 1024 * 1024, // 10MB
  EMOJI_MAX_LENGTH: 10,
  CONVERSATION_NAME_MAX_LENGTH: 50,
  BIO_MAX_LENGTH: 500,
} as const;

// Compatibility scoring weights
export const COMPATIBILITY_WEIGHTS = {
  ZODIAC_MATCH: 0.3,
  CHINESE_ZODIAC_MATCH: 0.2,
  SHARED_INTERESTS: 0.3,
  AGE_DIFFERENCE: 0.1,
  LOCATION_PROXIMITY: 0.1,
} as const;