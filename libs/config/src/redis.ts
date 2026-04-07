import { appConfig } from './index.js';

export interface RedisConfig {
  host: string;
  port: number;
  password?: string;
  db: number;
  connectionOptions: {
    retryDelayOnFailover: number;
    maxRetriesPerRequest: number;
    lazyConnect: boolean;
    keepAlive: boolean;
    family: number;
  };
}

export const redisConfig: RedisConfig = {
  host: appConfig.redis.host,
  port: appConfig.redis.port,
  password: appConfig.redis.password,
  db: appConfig.redis.db,
  connectionOptions: {
    retryDelayOnFailover: 100,
    maxRetriesPerRequest: 3,
    lazyConnect: true,
    keepAlive: true,
    family: 4, // IPv4
  },
};

// Redis key patterns
export const REDIS_KEYS = {
  // Session management
  SESSION: (sessionId: string) => `session:${sessionId}`,
  USER_SESSIONS: (userId: string) => `user:${userId}:sessions`,
  
  // Authentication
  REFRESH_TOKEN: (tokenId: string) => `refresh_token:${tokenId}`,
  PASSWORD_RESET: (token: string) => `password_reset:${token}`,
  EMAIL_VERIFICATION: (token: string) => `email_verification:${token}`,
  
  // Rate limiting
  RATE_LIMIT: (identifier: string, endpoint: string) => `rate_limit:${identifier}:${endpoint}`,
  
  // User presence
  USER_ONLINE: (userId: string) => `presence:${userId}`,
  USER_LAST_SEEN: (userId: string) => `last_seen:${userId}`,
  ACTIVE_USERS: () => 'active_users',
  
  // Chat
  CONVERSATION_TYPING: (conversationId: string) => `typing:${conversationId}`,
  CONVERSATION_MEMBERS: (conversationId: string) => `conversation:${conversationId}:members`,
  USER_CONVERSATIONS: (userId: string) => `user:${userId}:conversations`,
  
  // Caching
  USER_PROFILE: (userId: string) => `cache:profile:${userId}`,
  HOROSCOPE: (sign: string, type: string, date: string) => `cache:horoscope:${sign}:${type}:${date}`,
  COMPATIBILITY: (userId1: string, userId2: string) => `cache:compatibility:${userId1}:${userId2}`,
  
  // WebSocket connections
  USER_SOCKETS: (userId: string) => `sockets:${userId}`,
  SOCKET_USER: (socketId: string) => `socket:${socketId}:user`,
  
  // Notifications
  USER_NOTIFICATIONS: (userId: string) => `notifications:${userId}`,
  NOTIFICATION_SETTINGS: (userId: string) => `notification_settings:${userId}`,
} as const;

// Cache TTL settings (in seconds)
export const CACHE_TTL = {
  SESSION: 7 * 24 * 60 * 60, // 7 days
  REFRESH_TOKEN: 30 * 24 * 60 * 60, // 30 days
  PASSWORD_RESET: 60 * 60, // 1 hour
  EMAIL_VERIFICATION: 24 * 60 * 60, // 24 hours
  USER_PROFILE: 60 * 60, // 1 hour
  HOROSCOPE_DAILY: 24 * 60 * 60, // 24 hours
  HOROSCOPE_WEEKLY: 7 * 24 * 60 * 60, // 7 days
  HOROSCOPE_MONTHLY: 30 * 24 * 60 * 60, // 30 days
  COMPATIBILITY: 24 * 60 * 60, // 24 hours
  USER_PRESENCE: 5 * 60, // 5 minutes
  TYPING_STATUS: 10, // 10 seconds
  RATE_LIMIT_WINDOW: 15 * 60, // 15 minutes
  CONVERSATION_MEMBERS: 60 * 60, // 1 hour
} as const;

// Redis data structures for specific use cases
export interface UserSession {
  userId: string;
  sessionId: string;
  createdAt: string;
  lastActiveAt: string;
  ipAddress?: string;
  userAgent?: string;
}

export interface UserPresence {
  userId: string;
  status: 'online' | 'away' | 'offline';
  lastSeen: string;
  socketIds: string[];
}

export interface TypingStatus {
  userId: string;
  displayName: string;
  isTyping: boolean;
  timestamp: string;
}

export interface CachedProfile {
  id: string;
  displayName: string;
  avatarUrl?: string;
  zodiacSign: string;
  chineseZodiac: string;
  bio?: string;
  age: number;
  cachedAt: string;
}

export interface NotificationSettings {
  pushEnabled: boolean;
  emailEnabled: boolean;
  messageNotifications: boolean;
  matchNotifications: boolean;
  horoscopeNotifications: boolean;
  marketingEmails: boolean;
  quietHours: {
    enabled: boolean;
    startTime: string;
    endTime: string;
  };
}