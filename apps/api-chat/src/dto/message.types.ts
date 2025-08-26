export enum MessageStatus {
  'PENDING' = 'pending',
  'SENT' = 'sent',
  'READ' = 'read',
}

export interface MessageInterface {
  _id?: string;
  senderId: string;
  receiverId: string;
  message: string;
  status: MessageStatus;
  createdAt: Date;
}

export interface ChatroomInterface {
  participants: string[];
  lastMessage: MessageInterface;
  unreadCount: number;
}

export interface WebSocketUser {
  id: string;
  email: string;
}

export interface TypingEvent {
  userId: string;
  isTyping: boolean;
}

export interface UserStatusEvent {
  userId: string;
  status: 'online' | 'offline';
}

export interface MessageNotificationEvent {
  receiverId: string;
  message: MessageInterface;
}