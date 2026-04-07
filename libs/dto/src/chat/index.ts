import {
  IsString,
  IsEnum,
  IsOptional,
  IsArray,
  IsUUID,
  MaxLength,
  IsUrl,
  ValidateNested,
  IsObject,
  IsBoolean,
  IsNumber,
  Min,
  Max
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

export enum MessageType {
  TEXT = 'text',
  IMAGE = 'image',
  EMOJI = 'emoji',
  SYSTEM = 'system',
}

export enum ConversationStatus {
  ACTIVE = 'active',
  ARCHIVED = 'archived',
  BLOCKED = 'blocked',
}

export enum MessageStatus {
  SENT = 'sent',
  DELIVERED = 'delivered',
  READ = 'read',
  FAILED = 'failed',
}

export class SendMessageDto {
  @IsUUID(4, { message: 'Invalid conversation ID' })
  conversationId!: string;

  @IsEnum(MessageType, { message: 'Invalid message type' })
  type!: MessageType;

  @IsOptional()
  @IsString({ message: 'Content must be a string' })
  @MaxLength(1000, { message: 'Message cannot exceed 1000 characters' })
  @Transform(({ value }) => value?.trim())
  content?: string;

  @IsOptional()
  @IsUrl({}, { message: 'Please provide a valid image URL' })
  imageUrl?: string;

  @IsOptional()
  @IsString({ message: 'Emoji must be a string' })
  @MaxLength(10, { message: 'Emoji cannot exceed 10 characters' })
  emoji?: string;

  @IsOptional()
  @IsObject({ message: 'Metadata must be an object' })
  metadata?: Record<string, any>;
}

export class StartConversationDto {
  @IsUUID(4, { message: 'Invalid user ID' })
  participantId!: string;

  @IsOptional()
  @IsString({ message: 'Initial message must be a string' })
  @MaxLength(1000, { message: 'Initial message cannot exceed 1000 characters' })
  @Transform(({ value }) => value?.trim())
  initialMessage?: string;
}

export class UpdateConversationDto {
  @IsOptional()
  @IsEnum(ConversationStatus, { message: 'Invalid conversation status' })
  status?: ConversationStatus;

  @IsOptional()
  @IsBoolean({ message: 'Muted must be a boolean' })
  isMuted?: boolean;
}

export class MarkMessagesReadDto {
  @IsUUID(4, { message: 'Invalid conversation ID' })
  conversationId!: string;

  @IsOptional()
  @IsArray({ message: 'Message IDs must be an array' })
  @IsUUID(4, { each: true, message: 'Invalid message ID' })
  messageIds?: string[];
}

export class GetMessagesDto {
  @IsUUID(4, { message: 'Invalid conversation ID' })
  conversationId!: string;

  @IsOptional()
  @IsString({ message: 'Cursor must be a string' })
  cursor?: string;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber({}, { message: 'Limit must be a number' })
  @Min(1, { message: 'Limit must be at least 1' })
  @Max(50, { message: 'Limit cannot exceed 50' })
  limit?: number = 20;
}

// Response DTOs
export class MessageDto {
  id!: string;
  conversationId!: string;
  senderId!: string;
  senderProfile!: {
    id: string;
    displayName: string;
    avatarUrl?: string;
  };
  type!: MessageType;
  content?: string;
  imageUrl?: string;
  emoji?: string;
  metadata?: Record<string, any>;
  status!: MessageStatus;
  sentAt!: Date;
  readAt?: Date;
  editedAt?: Date;
}

export class ConversationDto {
  id!: string;
  participants!: Array<{
    id: string;
    displayName: string;
    avatarUrl?: string;
    zodiacSign: string;
    isOnline: boolean;
  }>;
  lastMessage?: {
    id: string;
    content?: string;
    type: MessageType;
    sentAt: Date;
    senderId: string;
  };
  unreadCount!: number;
  status!: ConversationStatus;
  isMuted!: boolean;
  createdAt!: Date;
  updatedAt!: Date;
}

export class TypingStatusDto {
  conversationId!: string;
  userId!: string;
  isTyping!: boolean;
}

export class MessageDeliveryDto {
  messageId!: string;
  conversationId!: string;
  status!: MessageStatus;
  timestamp!: Date;
}

export class ConversationListDto {
  conversations!: ConversationDto[];
  hasMore!: boolean;
  cursor?: string;
}

export class MessageListDto {
  messages!: MessageDto[];
  hasMore!: boolean;
  cursor?: string;
}