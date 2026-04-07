import {
  IsEmail,
  IsString,
  MinLength,
  MaxLength,
  IsOptional,
  IsDateString,
  IsEnum,
} from 'class-validator';
import { Transform } from 'class-transformer';

export enum Gender {
  MALE = 'male',
  FEMALE = 'female',
  OTHER = 'other',
}

export class RegisterDto {
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @Transform(({ value }) => value?.toLowerCase().trim())
  email!: string;

  @IsString({ message: 'Username is required' })
  @MinLength(3, { message: 'Username must be at least 3 characters long' })
  @MaxLength(20, { message: 'Username cannot exceed 20 characters' })
  @Transform(({ value }) => value?.toLowerCase().trim())
  username!: string;

  @IsString({ message: 'Password is required' })
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  @MaxLength(128, { message: 'Password cannot exceed 128 characters' })
  password!: string;
}

export class LoginDto {
  @IsString({ message: 'Email or username is required' })
  @Transform(({ value }) => value?.toLowerCase().trim())
  identifier!: string; // Can be email or username

  @IsString({ message: 'Password is required' })
  password!: string;
}

export class RefreshTokenDto {
  @IsString({ message: 'Refresh token is required' })
  refreshToken!: string;
}

export class ChangePasswordDto {
  @IsString({ message: 'Current password is required' })
  currentPassword!: string;

  @IsString({ message: 'New password is required' })
  @MinLength(8, { message: 'New password must be at least 8 characters long' })
  @MaxLength(128, { message: 'New password cannot exceed 128 characters' })
  newPassword!: string;
}

export class ForgotPasswordDto {
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @Transform(({ value }) => value?.toLowerCase().trim())
  email!: string;
}

export class ResetPasswordDto {
  @IsString({ message: 'Reset token is required' })
  token!: string;

  @IsString({ message: 'New password is required' })
  @MinLength(8, { message: 'New password must be at least 8 characters long' })
  @MaxLength(128, { message: 'New password cannot exceed 128 characters' })
  newPassword!: string;
}

export class CompleteProfileDto {
  @IsString({ message: 'Display name is required' })
  @MinLength(1, { message: 'Display name cannot be empty' })
  @MaxLength(50, { message: 'Display name cannot exceed 50 characters' })
  @Transform(({ value }) => value?.trim())
  displayName!: string;

  @IsDateString({}, { message: 'Please provide a valid birth date' })
  birthDate!: string;

  @IsEnum(Gender, { message: 'Please select a valid gender' })
  gender!: Gender;

  @IsOptional()
  @IsString({ message: 'Location must be a string' })
  @MaxLength(100, { message: 'Location cannot exceed 100 characters' })
  @Transform(({ value }) => value?.trim())
  location?: string;
}

// Response DTOs
export class AuthResponseDto {
  accessToken!: string;
  refreshToken!: string;
  user!: {
    id: string;
    email: string;
    username: string;
    isProfileComplete: boolean;
  };
}

export class TokenResponseDto {
  accessToken!: string;
}

export class ProfileStatusDto {
  isComplete!: boolean;
  completedSteps!: string[];
  nextStep?: string;
}