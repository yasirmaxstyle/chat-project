import {
  Controller,
  Post,
  Body,
  UseGuards,
  Request,
  Get,
  ValidationPipe,
  HttpCode,
  HttpStatus
} from "@nestjs/common";
import { RegisterDto } from "../dto/register.dto";
import { AuthService } from "./auth.service";
import { JwtAuthGuard } from "./guards/jwt-auth.guard";
import { LocalAuthGuard } from "./guards/local-auth.guard";
import { RequestWithUser } from "../interfaces/request-with-user.interface";

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(@Body(ValidationPipe) registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @UseGuards(LocalAuthGuard)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Request() req: RequestWithUser) {
    return this.authService.login(req.user)
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@Request() req: RequestWithUser) {
    // Relying on frontend to clear tokens for now
    return { success: true, message: 'Logged out successfully' };
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh() {
    return { success: true, message: 'Not implemented - refresh token logic' };
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  async forgotPassword(@Body() body: any) {
    return { success: true, message: 'Not implemented - password reset email sent' };
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  async resetPassword(@Body() body: any) {
    return { success: true, message: 'Not implemented - password reset' };
  }

  @Post('verify-email')
  @HttpCode(HttpStatus.OK)
  async verifyEmail(@Body() body: any) {
    return { success: true, message: 'Not implemented - email verified' };
  }

  @UseGuards(JwtAuthGuard)
  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  async changePassword(@Request() req: RequestWithUser, @Body() body: any) {
    return { success: true, message: 'Not implemented - password changed' };
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile-status')
  async profileStatus(@Request() req: RequestWithUser) {
    // Mock response for profile completeness status
    return { success: true, data: { isComplete: true } };
  }

  @UseGuards(JwtAuthGuard)
  @Get('validate')
  validateToken(@Request() req: RequestWithUser) {
    return {
      valid: true,
      user: req.user
    }
  }
}
