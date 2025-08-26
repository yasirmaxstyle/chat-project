import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";

export type MessageDocument = Message & Document;

@Schema({ timestamps: true })
export class Message {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  senderId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true, index: true })
  receiverId!: Types.ObjectId;

  @Prop({ required: true })
  message!: string;

  @Prop({
    type: String,
    enum: ['pending', 'sent', 'read'],
    default: 'pending'
  })
  status!: string;

  @Prop({ default: Date.now, index: true })
  createdAt!: Date;
}

export const MessageSchema = SchemaFactory.createForClass(Message);

MessageSchema.index({ receiverId: 1, createdAt: -1 });
MessageSchema.index({ senderId: 1, receiverId: 1, createdAt: -1 })