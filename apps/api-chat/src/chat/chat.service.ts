import { Inject, Injectable } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { SendMessageDto } from "../dto";

@Injectable()
export class ChatService {
  constructor(
    @Inject('CHAT_SERVICE') private readonly chatClient: ClientProxy,
  ) { }

  async getConversations(userId: string) {
    return this.chatClient.send('get_conversations', { userId });
  }

  async getConversation(userId: string, conversationId: string) {
    return this.chatClient.send('get_conversation', { userId, conversationId });
  }

  async startConversation(userId: string, body: any) {
    return this.chatClient.send('start_conversation', { userId, ...body });
  }

  async sendMessage(senderId: string, conversationId: string, sendMessageDto: any) {
    const messagePayload = {
      senderId,
      conversationId, // Adjusted to use conversationId instead of direct receiverId if needed
      message: sendMessageDto.message,
      timeStamp: new Date(),
    };

    return this.chatClient.emit('message_sent', messagePayload)
  }

  async getChatHistory(userId: string, conversationId: string, page: number = 1, limit: number = 50) {
    const payload = {
      userId,
      conversationId,
      page,
      limit
    }

    return this.chatClient.send('get_chat_history', payload)
  }

  async markAsRead(userId: string, conversationId: string, messageIds?: string[]) {
    const payload = {
      userId,
      conversationId,
      messageIds,
    };

    return this.chatClient.emit('mark_as_read', payload)
  }
}