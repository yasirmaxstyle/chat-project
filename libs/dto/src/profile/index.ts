import {
  IsString,
  IsOptional,
  IsArray,
  IsUrl,
  IsEnum,
  MaxLength,
  MinLength,
  IsNumber,
  Min,
  Max,
  IsDateString,
  ArrayMaxSize,
  ValidateNested,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { Gender } from '../auth/index.js';

export enum ZodiacSign {
  ARIES = 'aries',
  TAURUS = 'taurus',
  GEMINI = 'gemini',
  CANCER = 'cancer',
  LEO = 'leo',
  VIRGO = 'virgo',
  LIBRA = 'libra',
  SCORPIO = 'scorpio',
  SAGITTARIUS = 'sagittarius',
  CAPRICORN = 'capricorn',
  AQUARIUS = 'aquarius',
  PISCES = 'pisces',
}

export enum ChineseZodiac {
  RAT = 'rat',
  OX = 'ox',
  TIGER = 'tiger',
  RABBIT = 'rabbit',
  DRAGON = 'dragon',
  SNAKE = 'snake',
  HORSE = 'horse',
  GOAT = 'goat',
  MONKEY = 'monkey',
  ROOSTER = 'rooster',
  DOG = 'dog',
  PIG = 'pig',
}

export enum InterestCategory {
  ASTROLOGY = 'astrology',
  SPIRITUALITY = 'spirituality',
  WELLNESS = 'wellness',
  RELATIONSHIPS = 'relationships',
  CAREER = 'career',
  FITNESS = 'fitness',
  TRAVEL = 'travel',
  FOOD = 'food',
  MUSIC = 'music',
  MOVIES = 'movies',
  BOOKS = 'books',
  GAMES = 'games',
  SPORTS = 'sports',
  ART = 'art',
  TECHNOLOGY = 'technology',
  NATURE = 'nature',
}

export class UpdateProfileDto {
  @IsOptional()
  @IsString({ message: 'Display name must be a string' })
  @MinLength(1, { message: 'Display name cannot be empty' })
  @MaxLength(50, { message: 'Display name cannot exceed 50 characters' })
  @Transform(({ value }) => value?.trim())
  displayName?: string;

  @IsOptional()
  @IsString({ message: 'Bio must be a string' })
  @MaxLength(500, { message: 'Bio cannot exceed 500 characters' })
  @Transform(({ value }) => value?.trim())
  bio?: string;

  @IsOptional()
  @IsDateString({}, { message: 'Please provide a valid birth date' })
  birthDate?: string;

  @IsOptional()
  @IsEnum(Gender, { message: 'Please select a valid gender' })
  gender?: Gender;

  @IsOptional()
  @IsString({ message: 'Location must be a string' })
  @MaxLength(100, { message: 'Location cannot exceed 100 characters' })
  @Transform(({ value }) => value?.trim())
  location?: string;

  @IsOptional()
  @IsNumber({}, { message: 'Height must be a number' })
  @Min(50, { message: 'Height must be at least 50 cm' })
  @Max(300, { message: 'Height cannot exceed 300 cm' })
  heightCm?: number;

  @IsOptional()
  @IsArray({ message: 'Interests must be an array' })
  @IsEnum(InterestCategory, { each: true, message: 'Invalid interest category' })
  @ArrayMaxSize(10, { message: 'Cannot select more than 10 interests' })
  interests?: InterestCategory[];
}

export class UpdateAvatarDto {
  @IsUrl({}, { message: 'Please provide a valid avatar URL' })
  avatarUrl!: string;
}

export class HoroscopePreferencesDto {
  @IsOptional()
  @IsArray({ message: 'Daily notifications must be an array' })
  @IsString({ each: true, message: 'Notification times must be strings' })
  dailyNotificationTimes?: string[]; // ['09:00', '18:00']

  @IsOptional()
  @IsArray({ message: 'Preferred horoscope types must be an array' })
  @IsString({ each: true, message: 'Horoscope types must be strings' })
  preferredHoroscopeTypes?: string[]; // ['daily', 'weekly', 'monthly']
}

// Response DTOs
export class ProfileDto {
  id!: string;
  userId!: string;
  displayName!: string;
  bio?: string;
  birthDate!: string;
  age!: number;
  gender!: Gender;
  location?: string;
  heightCm?: number;
  avatarUrl?: string;
  interests!: InterestCategory[];
  zodiacSign!: ZodiacSign;
  chineseZodiac!: ChineseZodiac;
  isProfileComplete!: boolean;
  createdAt!: Date;
  updatedAt!: Date;
}

export class PublicProfileDto {
  id!: string;
  displayName!: string;
  bio?: string;
  age!: number;
  gender!: Gender;
  location?: string;
  heightCm?: number;
  avatarUrl?: string;
  interests!: InterestCategory[];
  zodiacSign!: ZodiacSign;
  chineseZodiac!: ChineseZodiac;
}

export class ProfileMatchDto {
  profile!: PublicProfileDto;
  compatibilityScore!: number;
  matchingInterests!: InterestCategory[];
  zodiacCompatibility!: {
    score: number;
    description: string;
  };
}

export class HoroscopeDto {
  sign!: ZodiacSign;
  type!: 'daily' | 'weekly' | 'monthly';
  content!: string;
  date!: string;
  luckyNumbers?: number[];
  luckyColors?: string[];
  compatibility?: {
    best: ZodiacSign[];
    challenging: ZodiacSign[];
  };
}