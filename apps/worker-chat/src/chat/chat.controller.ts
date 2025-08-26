import { Controller } from "@nestjs/common";
import { EventPattern, MessagePattern } from "@nestjs/microservices";
import { ChatService } from "./chat.service";

@Controller()
export class ChatController {
  constructor(private readonly chatService: ChatService) { }

  @EventPattern('message_sent')
  async handleMessageSent(data: any) {
    return this.chatService.handleMessageSent(data)
  }

  @MessagePattern('get_chat_history')
  async getChatHistory(data: { userId: string, otherUserId: string, page: number, limit: number }) {
    return this.chatService.getChatHistory(data.userId, data.otherUserId, data.page, data.limit)
  }

  @EventPattern('marked_as_read')
  async markAsRead(data: { userId: string, messageId: string[] }) {
    return this.chatService.markAsRead(data.userId, data.messageId)
  }

  @MessagePattern('get_unread_count')
  async getUnreadCount(data: { userId: string }) {
    return this.chatService.getUnreadCount(data.userId)
  }
}