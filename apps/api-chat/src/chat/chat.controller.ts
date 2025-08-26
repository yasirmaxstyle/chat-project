import {
  Controller,
  Post,
  Get,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
  Req
} from "@nestjs/common";
import { ChatService } from "./chat.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { SendMessageDto, MarkAsReadDto } from "../dto";
@Controller('chat')
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(private readonly chatService: ChatService) { }

  @Post('send')
  async sendMessage(@Req() req: any, @Body() sendMessageDto: SendMessageDto) {
    const senderId = req.user.id;
    await this.chatService.sendMessage(senderId, sendMessageDto);

    return {
      success: true,
      message: 'message sent successfully'
    };
  }

  @Get('history/:otherUserId')
  async getChatHistory(
    @Req() req: any,
    @Param('otherUserId') otherUserId: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 50,
  ) {
    const userId = req.user.id;
    return this.chatService.getChatHistory(userId, otherUserId, page, limit);
  }

  @Put('read')
  async markAsRead(@Req() req: any, @Body() markAsReadDto: MarkAsReadDto) {
    const userId = req.user.id;
    await this.chatService.markAsRead(userId, markAsReadDto.messageIds);

    return {
      success: true,
      message: 'messages marked as read',
    };
  }
}