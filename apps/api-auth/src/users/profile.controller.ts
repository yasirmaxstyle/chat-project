import {
  Controller,
  Get,
  Put,
  Post,
  Param,
  Body,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus
} from "@nestjs/common";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { UsersService } from "./users.service";
import { RequestWithUser } from "../interfaces/request-with-user.interface";

@Controller('profile')
@UseGuards(JwtAuthGuard)
export class ProfileController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  async getProfile(@Request() req: RequestWithUser) {
    const user = await this.usersService.findById(req.user._id as string);
    return { success: true, data: user };
  }

  @Put()
  async updateProfile(@Request() req: RequestWithUser, @Body() body: any) {
    const updatedUser = await this.usersService.updateProfile(req.user._id as string, body);
    return { success: true, data: updatedUser };
  }

  @Post('avatar')
  @HttpCode(HttpStatus.OK)
  async uploadAvatar(@Request() req: RequestWithUser, @Body() body: any) {
    return { success: true, message: 'Not implemented - avatar uploaded' };
  }

  @Get('matches')
  async getMatches(@Request() req: RequestWithUser) {
    return { success: true, data: [] }; // Mock empty matches
  }

  @Get('horoscope')
  async getHoroscope(@Request() req: RequestWithUser) {
    return { success: true, data: { sign: 'Unknown' } }; // Mock horoscope
  }

  @Put('preferences')
  async updatePreferences(@Request() req: RequestWithUser, @Body() body: any) {
    return { success: true, message: 'Not implemented - preferences updated' };
  }

  @Get('interests')
  async getInterests(@Request() req: RequestWithUser) {
    return { success: true, data: [] }; // Mock empty interests
  }

  @Put('interests')
  async updateInterests(@Request() req: RequestWithUser, @Body() body: any) {
    return { success: true, message: 'Not implemented - interests updated' };
  }

  @Get(':userId')
  async getPublicProfile(@Param('userId') userId: string) {
    const user = await this.usersService.findById(userId);
    return { success: true, data: user };
  }
}
