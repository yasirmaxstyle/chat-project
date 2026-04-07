// WebSocket connection state
export interface WebSocketConnection {
  id: string;
  userId: string;
  socketId: string;
  connectedAt: Date;
  lastPingAt: Date;
  rooms: string[];
  metadata?: {
    userAgent?: string;
    ipAddress?: string;
    deviceType?: 'mobile' | 'desktop' | 'tablet';
  };
}

// WebSocket message payload
export interface WebSocketMessage<T = any> {
  event: string;
  data: T;
  timestamp: Date;
  messageId?: string;
  conversationId?: string;
  userId?: string;
}

// Room management
export interface Room {
  id: string;
  type: 'conversation' | 'user' | 'global';
  participants: string[]; // User IDs
  metadata?: Record<string, any>;
}

// Typing indicator
export interface TypingIndicator {
  conversationId: string;
  userId: string;
  displayName: string;
  isTyping: boolean;
  timestamp: Date;
}

// Online presence
export interface UserPresence {
  userId: string;
  status: 'online' | 'away' | 'offline';
  lastSeen: Date;
  socketIds: string[];
}

// Message delivery tracking
export interface MessageDelivery {
  messageId: string;
  conversationId: string;
  recipientId: string;
  status: 'sent' | 'delivered' | 'read';
  timestamp: Date;
}

// WebSocket event payloads
export interface MessageSentPayload {
  message: {
    id: string;
    conversationId: string;
    senderId: string;
    senderProfile: {
      displayName: string;
      avatarUrl?: string;
    };
    type: string;
    content?: string;
    imageUrl?: string;
    emoji?: string;
    sentAt: Date;
  };
}

export interface MessageReceivedPayload extends MessageSentPayload {}

export interface MessageReadPayload {
  messageId: string;
  conversationId: string;
  readBy: string;
  readAt: Date;
}

export interface TypingStatusPayload {
  conversationId: string;
  userId: string;
  displayName: string;
  isTyping: boolean;
}

export interface UserPresencePayload {
  userId: string;
  status: 'online' | 'offline';
  lastSeen: Date;
}

export interface ConversationUpdatedPayload {
  conversationId: string;
  type: 'participant_joined' | 'participant_left' | 'status_changed' | 'muted' | 'unmuted';
  data: any;
  timestamp: Date;
}

// WebSocket authentication
export interface WebSocketAuth {
  token: string;
  userId?: string;
}

// Connection limits and timeouts
export const WEBSOCKET_CONFIG = {
  PING_INTERVAL: 30000, // 30 seconds
  PING_TIMEOUT: 5000, // 5 seconds
  MAX_CONNECTIONS_PER_USER: 5,
  MESSAGE_RATE_LIMIT: {
    WINDOW_MS: 60000, // 1 minute
    MAX_MESSAGES: 30,
  },
  TYPING_TIMEOUT: 3000, // 3 seconds
  PRESENCE_UPDATE_INTERVAL: 60000, // 1 minute
} as const;