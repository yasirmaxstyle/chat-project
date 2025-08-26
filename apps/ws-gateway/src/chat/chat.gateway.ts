import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from "@nestjs/websockets";
import { UseGuards, Logger } from "@nestjs/common";
import { WsJwtGuard } from "../auth/ws-jwt.guard";
import { Server, Socket } from "socket.io";

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  },
  namespace: '/chat',
})

@UseGuards(WsJwtGuard)
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server!: Server;
  private readonly logger = new Logger('ChatGateway');
  private readonly userSockets = new Map<string, Socket>();

  handleConnection(client: Socket) {
    try {
      const userId = client.data.user?.id
      if (userId) {
        this.userSockets.set(userId, client);
        client.join(`user: ${userId}`)
        this.logger.log(`User ${userId} connected`)

        client.emit('connection status', { status: 'connected', userId })
      }
    } catch (error) {
      this.logger.error('connection error: ', error)
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const userId = client.data.user?.id
    if (userId) {
      this.userSockets.delete(userId)
      this.logger.log(`user ${userId} disconnected`)
    }
  }

  @SubscribeMessage('join_chat')
  handleJoinChat(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { otherUserId: string },
  ) {
    const userId = client.data.user?.id
    const chatRoom = this.generateChatRoomId(userId, data.otherUserId)

    client.join(chatRoom);
    this.logger.log(`user ${userId} joined chat room: ${chatRoom}`)

    return { success: true, room: chatRoom }
  }

  @SubscribeMessage('leave_chat')
  handleLeaveChat(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { otherUserId: string },
  ) {
    const userId = client.data.user?.id
    const chatRoom = this.generateChatRoomId(userId, data.otherUserId)

    client.leave(chatRoom);
    this.logger.log(`user ${userId} left chat room: ${chatRoom}`)

    return { success: true }
  }

  @SubscribeMessage('typing_start')
  handleTypingStart(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { otherUserId: string },
  ) {
    const userId = client.data.user?.id
    const chatRoom = this.generateChatRoomId(userId, data.otherUserId)

    client.to(chatRoom).emit('user_typing', { userId, isTyping: true })
  }

  @SubscribeMessage('typing_stop')
  handleTypingStop(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { otherUserId: string },
  ) {
    const userId = client.data.user?.id
    const chatRoom = this.generateChatRoomId(userId, data.otherUserId)

    client.to(chatRoom).emit('user_typing', { userId, isTyping: false })
  }

  @SubscribeMessage('mark_online')
  handleMarkOnline(@ConnectedSocket() client: Socket) {
    const userId = client.data.user?.id;

    this.server.emit('user_status', { userId, status: 'online' });

    return { success: true }
  }

  sendMessageNotification(receiverId: string, messageData: any) {
    const receiverSocket = this.userSockets.get(receiverId)

    if (receiverSocket) {
      receiverSocket.emit('new_message', messageData)
      this.logger.log(`message notification sent to user ${receiverId}`)

      const chatRoom = this.generateChatRoomId(messageData.senderId, receiverId)
      this.server.to(chatRoom).emit('message_received', messageData);
    } else {
      this.logger.log(`user ${receiverId} not connected, message not delivered in real-time`)
    }
  }

  private generateChatRoomId(userId1: string, userId2: string): string {
    const collator = new Intl.Collator(undefined, { sensitivity: 'base' })
    return [userId1, userId2]
      .sort((a, b) => collator.compare(a, b))
      .join('_');
  }
}