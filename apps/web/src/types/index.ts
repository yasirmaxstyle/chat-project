export interface User {
  id: string;
  email: string;
  name: string;
  birthday?: string;
  gender?: 'male' | 'female' | 'other';
  height?: number;
  weight?: number;
  avatar?: string;
  zodiacSign?: string;
  horoscope?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  type: 'text' | 'image' | 'file';
  status: 'sending' | 'sent' | 'delivered' | 'read';
  createdAt: string;
  updatedAt: string;
}

export interface Conversation {
  id: string;
  participants: User[];
  lastMessage?: ChatMessage;
  unreadCount: number;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginRequest {
  email: string;
  username: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  username: string;
}

export interface UpdateProfileRequest {
  username?: string;
  birthday?: string;
  gender?: 'male' | 'female' | 'other';
  height?: number;
  weight?: number;
}

export interface SendMessageRequest {
  receiverId: string;
  content: string;
  type: 'text' | 'image' | 'file';
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface ApiError {
  message: string;
  code?: string;
  details?: Record<string, any>;
}

export interface TypingIndicator {
  userId: string;
  isTyping: boolean;
}

export interface OnlineStatus {
  userId: string;
  isOnline: boolean;
  lastSeen?: string;
}
