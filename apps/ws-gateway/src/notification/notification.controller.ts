import { Controller } from "@nestjs/common";
import { EventPattern } from "@nestjs/microservices";
import { ChatGateway } from "../chat/chat.gateway";

@Controller()
export class NotificationController {
  constructor(private readonly chatGateway: ChatGateway) { }

  @EventPattern('message_notification')
  handleMessageNotification(data: { receiverId: string, message: any }) {
    this.chatGateway.sendMessageNotification(data.receiverId, data.message)
  }

  @EventPattern('user_status_change')
  handleUserStatusChange(data: { userId: string, status: string }) {
    this.chatGateway.server.emit('user_status', data)
  }
}
