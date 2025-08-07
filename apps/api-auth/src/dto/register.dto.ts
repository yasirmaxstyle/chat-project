import { IsEmail, IsString, MinLength, IsNotEmpty } from 'class-validator';
import { Match } from './validator.dto';

export class RegisterDto {
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @IsString()
  @MinLength(6)
  password!: string;

  @IsString()
  @MinLength(6)
  @Match('password', { message: 'confirmPassword must match password' })
  confirmPassword!: string;

  @IsString()
  @IsNotEmpty()
  username!: string;
}

