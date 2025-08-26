import { Inject, Injectable } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { SendMessageDto } from "../dto";

@Injectable()
export class ChatService {
  constructor(
    @Inject('CHAT_SERVICE') private readonly chatClient: ClientProxy,
  ) { }

  async sendMessage(senderId: string, sendMessageDto: SendMessageDto) {
    const messagePayload = {
      senderId,
      receiverId: sendMessageDto.receiverId,
      message: sendMessageDto.message,
      timeStamp: new Date(),
    };

    return this.chatClient.emit('message_sent', messagePayload)
  }

  async getChatHistory(userId: string, otherUserId: string, page: number = 1, limit: number = 50) {
    const payload = {
      userId,
      otherUserId,
      page,
      limit
    }

    return this.chatClient.send('get_chat_history', payload)
  }

  async markAsRead(userId: string, messageIds: string[]) {
    const payload = {
      userId,
      messageIds,
    };

    return this.chatClient.emit('mark_as_read', payload)
  }
}