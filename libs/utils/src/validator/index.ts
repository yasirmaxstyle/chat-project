import * as Joi from 'joi';
import { ZodiacSign, ChineseZodiac, InterestCategory, Gender } from '@app/dto';

// Common validation patterns
export const VALIDATION_PATTERNS = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  USERNAME: /^[a-zA-Z0-9_]{3,20}$/,
  PASSWORD: /^.{8,128}$/,
  PHONE: /^\+?[1-9]\d{1,14}$/,
  URL: /^https?:\/\/.+/,
  SLUG: /^[a-z0-9-]+$/,
} as const;

// Joi schemas for common validations
export const commonSchemas = {
  objectId: Joi.string().pattern(/^[0-9a-fA-F]{24}$/),
  uuid: Joi.string().uuid({ version: 'uuidv4' }),
  email: Joi.string().email().lowercase().trim(),
  username: Joi.string().pattern(VALIDATION_PATTERNS.USERNAME).lowercase().trim(),
  password: Joi.string().min(8).max(128),
  url: Joi.string().uri(),
  date: Joi.date(),
  birthDate: Joi.date().max('now').min('1900-01-01'),
  zodiacSign: Joi.string().valid(...Object.values(ZodiacSign)),
  chineseZodiac: Joi.string().valid(...Object.values(ChineseZodiac)),
  gender: Joi.string().valid(...Object.values(Gender)),
  interestCategory: Joi.string().valid(...Object.values(InterestCategory)),
};

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  return VALIDATION_PATTERNS.EMAIL.test(email);
}

/**
 * Validate username format
 */
export function isValidUsername(username: string): boolean {
  return VALIDATION_PATTERNS.USERNAME.test(username);
}

/**
 * Validate password strength
 */
export function validatePasswordStrength(password: string): {
  isValid: boolean;
  score: number; // 0-100
  feedback: string[];
} {
  const feedback: string[] = [];
  let score = 0;

  // Length check
  if (password.length >= 8) {
    score += 20;
  } else {
    feedback.push('Password must be at least 8 characters long');
  }

  if (password.length >= 12) {
    score += 10;
  }

  // Character variety checks
  if (/[a-z]/.test(password)) {
    score += 15;
  } else {
    feedback.push('Add lowercase letters');
  }

  if (/[A-Z]/.test(password)) {
    score += 15;
  } else {
    feedback.push('Add uppercase letters');
  }

  if (/\d/.test(password)) {
    score += 15;
  } else {
    feedback.push('Add numbers');
  }

  if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    score += 15;
  } else {
    feedback.push('Add special characters');
  }

  // No repeated characters
  if (!/(.)\1{2,}/.test(password)) {
    score += 10;
  } else {
    feedback.push('Avoid repeated characters');
  }

  const isValid = score >= 60 && password.length >= 8;

  return { isValid, score, feedback };
}

/**
 * Validate file upload
 */
export function validateFileUpload(
  file: { size: number; mimetype: string; originalname: string },
  config: { maxSize: number; allowedMimeTypes: string[] }
): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Size validation
  if (file.size > config.maxSize) {
    const maxSizeMB = Math.round(config.maxSize / (1024 * 1024));
    errors.push(`File size exceeds ${maxSizeMB}MB limit`);
  }

  // MIME type validation
  if (!config.allowedMimeTypes.includes(file.mimetype)) {
    const allowedTypes = config.allowedMimeTypes
      .map(type => type.split('/')[1])
      .join(', ');
    errors.push(`File type not allowed. Allowed types: ${allowedTypes}`);
  }

  // Filename validation
  if (!file.originalname || file.originalname.length > 255) {
    errors.push('Invalid filename');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Sanitize user input
 */
export function sanitizeInput(input: string): string {
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove potential HTML tags
    .replace(/\s+/g, ' ') // Normalize whitespace
    .substring(0, 1000); // Limit length
}

/**
 * Validate display name
 */
export function validateDisplayName(name: string): {
  isValid: boolean;
  error?: string;
} {
  const trimmed = name.trim();

  if (!trimmed) {
    return { isValid: false, error: 'Display name is required' };
  }

  if (trimmed.length < 1) {
    return { isValid: false, error: 'Display name must be at least 1 character' };
  }

  if (trimmed.length > 50) {
    return { isValid: false, error: 'Display name cannot exceed 50 characters' };
  }

  // Check for inappropriate content (basic implementation)
  const inappropriateWords = ['admin', 'system', 'bot', 'null', 'undefined'];
  const lowerName = trimmed.toLowerCase();
  
  if (inappropriateWords.some(word => lowerName.includes(word))) {
    return { isValid: false, error: 'Display name contains inappropriate content' };
  }

  return { isValid: true };
}

/**
 * Validate message content
 */
export function validateMessageContent(
  content: string,
  type: 'text' | 'emoji'
): { isValid: boolean; error?: string } {
  if (type === 'text') {
    if (!content.trim()) {
      return { isValid: false, error: 'Message content cannot be empty' };
    }

    if (content.length > 1000) {
      return { isValid: false, error: 'Message cannot exceed 1000 characters' };
    }
  }

  if (type === 'emoji') {
    if (!content || content.length > 10) {
      return { isValid: false, error: 'Invalid emoji format' };
    }
  }

  return { isValid: true };
}

/**
 * Check if user is of legal age
 */
export function isLegalAge(birthDate: Date, minimumAge = 13): boolean {
  const today = new Date();
  const age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    return age - 1 >= minimumAge;
  }
  
  return age >= minimumAge;
}