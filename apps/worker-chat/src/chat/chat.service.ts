import { Injectable, Inject } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { ClientProxy } from "@nestjs/microservices";
import { Message, MessageDocument } from "./schemas/message.schema";

@Injectable()
export class ChatService {
  constructor(
    @InjectModel(Message.name) private readonly messageModel: Model<MessageDocument>,
    @Inject('WS_SERVICE') private readonly wsClient: ClientProxy,
  ) { }

  async handleMessageSent(messageData: any) {
    try {
      const message = new this.messageModel({
        senderId: new Types.ObjectId(messageData.senderId),
        receiverId: new Types.ObjectId(messageData.receiverId),
        message: messageData.message,
        status: 'sent',
        createdAt: messageData.timestamp,
      })

      const savedMessage = await message.save()

      this.wsClient.emit('message_notification', {
        receiverId: messageData.receiverId,
        message: {
          _id: savedMessage._id,
          senderId: savedMessage.senderId,
          receiverId: savedMessage.receiverId,
          message: savedMessage.message,
          status: savedMessage.status,
          createdAt: savedMessage.createdAt,
        },
      });

      console.log('Message saved and notification sent: ', savedMessage._id)
    } catch (error) {
      console.error('Error handling message: ', error)
    }
  }

  async getChatHistory(userId: string, otherUserId: string, page: number = 1, limit: number = 50) {
    const skip = (page - 1) * limit

    try {
      const messages = await this.messageModel
        .find({
          $or: [
            { senderId: new Types.ObjectId(userId), receiverId: new Types.ObjectId(otherUserId) },
            { senderId: new Types.ObjectId(otherUserId), receiverId: new Types.ObjectId(userId) }
          ],
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec()

      const totalMessages = await this.messageModel.countDocuments({
        $or: [
          { senderId: new Types.ObjectId(userId), receiverId: new Types.ObjectId(otherUserId) },
          { senderId: new Types.ObjectId(otherUserId), receiverId: new Types.ObjectId(userId) }
        ],
      });

      return {
        messages: messages.reverse(),
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalMessages / limit),
          totalMessages,
          hasNextPage: page < Math.ceil(totalMessages / limit),
          hasPrevPage: page > 1,
        },
      };
    } catch (error) {
      console.error('Error fetching chat history: ', error);
      throw error
    }
  }

  async markAsRead(userId: string, messageIds: string[]) {
    try {
      const objectIds = messageIds.map(id => new Types.ObjectId(id))

      const result = await this.messageModel.updateMany(
        {
          _id: { $in: objectIds },
          receiverId: new Types.ObjectId(userId),
          status: { $ne: 'read' }
        }
      );

      console.log(`Marked ${result.modifiedCount} messages as read for user: ${userId}`)
      return result
    } catch (error) {
      console.error('Error marking messages as read: ', error)
      throw error
    }
  }

  async getUnreadCount(userId: string) {
    try {
      const count = await this.messageModel.countDocuments({
        receiverId: new Types.ObjectId(userId),
        status: { $ne: 'read' }
      });

      return { unreadCount: count }
    } catch (error) {
      console.error('Error getting unread count: ', error);
      throw error;
    }
  }
}