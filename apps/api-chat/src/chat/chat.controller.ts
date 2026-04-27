import {
  Controller,
  Post,
  Get,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus
} from "@nestjs/common";
import { ChatService } from "./chat.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

@Controller()
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(private readonly chatService: ChatService) { }

  @Get('conversations')
  async getConversations(@Req() req: any) {
    return this.chatService.getConversations(req.user.id);
  }

  @Post('conversations')
  @HttpCode(HttpStatus.CREATED)
  async startConversation(@Req() req: any, @Body() body: any) {
    return this.chatService.startConversation(req.user.id, body);
  }

  @Get('conversations/:id')
  async getConversation(@Req() req: any, @Param('id') conversationId: string) {
    return this.chatService.getConversation(req.user.id, conversationId);
  }

  @Get('conversations/:id/messages')
  async getChatHistory(
    @Req() req: any,
    @Param('id') conversationId: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 50,
  ) {
    const userId = req.user.id;
    return this.chatService.getChatHistory(userId, conversationId, page, limit);
  }

  @Post('conversations/:id/messages')
  async sendMessage(
    @Req() req: any, 
    @Param('id') conversationId: string, 
    @Body() body: any
  ) {
    const senderId = req.user.id;
    await this.chatService.sendMessage(senderId, conversationId, body);

    return {
      success: true,
      message: 'message sent successfully'
    };
  }

  @Put('conversations/:id/read')
  async markAsRead(
    @Req() req: any, 
    @Param('id') conversationId: string, 
    @Body() body: any
  ) {
    const userId = req.user.id;
    // Assuming body.messageIds might be optional if marking whole conversation as read
    await this.chatService.markAsRead(userId, conversationId, body.messageIds);

    return {
      success: true,
      message: 'messages marked as read',
    };
  }

  @Post('upload/image')
  @HttpCode(HttpStatus.OK)
  async uploadImage(@Req() req: any, @Body() body: any) {
    return { success: true, message: 'Not implemented - chat image uploaded' };
  }
}