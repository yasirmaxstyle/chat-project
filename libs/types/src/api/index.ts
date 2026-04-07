// HTTP Response interfaces
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  message?: string;
  timestamp: string;
  path?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// Error codes
export enum ErrorCode {
  // Authentication errors
  INVALID_CREDENTIALS = 'INVALID_CREDENTIALS',
  TOKEN_EXPIRED = 'TOKEN_EXPIRED',
  TOKEN_INVALID = 'TOKEN_INVALID',
  UNAUTHORIZED = 'UNAUTHORIZED',
  FORBIDDEN = 'FORBIDDEN',

  // Validation errors
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  INVALID_INPUT = 'INVALID_INPUT',
  MISSING_REQUIRED_FIELD = 'MISSING_REQUIRED_FIELD',

  // User errors
  USER_NOT_FOUND = 'USER_NOT_FOUND',
  USER_ALREADY_EXISTS = 'USER_ALREADY_EXISTS',
  EMAIL_ALREADY_EXISTS = 'EMAIL_ALREADY_EXISTS',
  USERNAME_ALREADY_EXISTS = 'USERNAME_ALREADY_EXISTS',
  PROFILE_NOT_FOUND = 'PROFILE_NOT_FOUND',
  PROFILE_INCOMPLETE = 'PROFILE_INCOMPLETE',

  // Chat errors
  CONVERSATION_NOT_FOUND = 'CONVERSATION_NOT_FOUND',
  MESSAGE_NOT_FOUND = 'MESSAGE_NOT_FOUND',
  NOT_CONVERSATION_PARTICIPANT = 'NOT_CONVERSATION_PARTICIPANT',
  CANNOT_MESSAGE_SELF = 'CANNOT_MESSAGE_SELF',
  USER_BLOCKED = 'USER_BLOCKED',

  // File upload errors
  FILE_TOO_LARGE = 'FILE_TOO_LARGE',
  INVALID_FILE_TYPE = 'INVALID_FILE_TYPE',
  UPLOAD_FAILED = 'UPLOAD_FAILED',

  // Rate limiting
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',

  // Server errors
  INTERNAL_SERVER_ERROR = 'INTERNAL_SERVER_ERROR',
  SERVICE_UNAVAILABLE = 'SERVICE_UNAVAILABLE',
  DATABASE_ERROR = 'DATABASE_ERROR',
  EXTERNAL_API_ERROR = 'EXTERNAL_API_ERROR',
}

// API endpoints constants
export const API_ENDPOINTS = {
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    VERIFY_EMAIL: '/auth/verify-email',
    CHANGE_PASSWORD: '/auth/change-password',
    PROFILE_STATUS: '/auth/profile-status',
  },
  PROFILE: {
    GET: '/profile',
    UPDATE: '/profile',
    UPLOAD_AVATAR: '/profile/avatar',
    GET_PUBLIC: '/profile/:userId',
    GET_MATCHES: '/profile/matches',
    GET_HOROSCOPE: '/profile/horoscope',
    UPDATE_PREFERENCES: '/profile/preferences',
    GET_INTERESTS: '/profile/interests',
    UPDATE_INTERESTS: '/profile/interests',
  },
  CHAT: {
    CONVERSATIONS: '/chat/conversations',
    CONVERSATION: '/chat/conversations/:id',
    MESSAGES: '/chat/conversations/:id/messages',
    SEND_MESSAGE: '/chat/conversations/:id/messages',
    START_CONVERSATION: '/chat/conversations',
    MARK_READ: '/chat/conversations/:id/read',
    UPLOAD_IMAGE: '/chat/upload/image',
  },
} as const;

// WebSocket events
export enum WebSocketEvent {
  // Connection events
  CONNECT = 'connect',
  DISCONNECT = 'disconnect',
  AUTHENTICATED = 'authenticated',

  // Message events
  MESSAGE_SENT = 'message:sent',
  MESSAGE_RECEIVED = 'message:received',
  MESSAGE_READ = 'message:read',
  MESSAGE_DELIVERED = 'message:delivered',

  // Typing events
  TYPING_START = 'typing:start',
  TYPING_STOP = 'typing:stop',

  // Presence events
  USER_ONLINE = 'user:online',
  USER_OFFLINE = 'user:offline',

  // Conversation events
  CONVERSATION_CREATED = 'conversation:created',
  CONVERSATION_UPDATED = 'conversation:updated',

  // Error events
  ERROR = 'error',
  VALIDATION_ERROR = 'validation:error',
}

// Rate limiting configuration
export interface RateLimitConfig {
  windowMs: number;
  max: number;
  message?: string;
  standardHeaders?: boolean;
  legacyHeaders?: boolean;
}

export const RATE_LIMITS = {
  AUTH: {
    LOGIN: { windowMs: 15 * 60 * 1000, max: 5 }, // 5 attempts per 15 minutes
    REGISTER: { windowMs: 60 * 60 * 1000, max: 3 }, // 3 attempts per hour
    FORGOT_PASSWORD: { windowMs: 60 * 60 * 1000, max: 3 }, // 3 attempts per hour
  },
  CHAT: {
    SEND_MESSAGE: { windowMs: 60 * 1000, max: 30 }, // 30 messages per minute
    CREATE_CONVERSATION: { windowMs: 60 * 60 * 1000, max: 10 }, // 10 new conversations per hour
  },
  PROFILE: {
    UPDATE: { windowMs: 60 * 60 * 1000, max: 10 }, // 10 updates per hour
    UPLOAD_AVATAR: { windowMs: 60 * 60 * 1000, max: 5 }, // 5 uploads per hour
  },
  GENERAL: {
    API: { windowMs: 15 * 60 * 1000, max: 100 }, // 100 requests per 15 minutes
  },
} as const;

// File upload configuration
export interface FileUploadConfig {
  maxSize: number;
  allowedMimeTypes: string[];
  destination: string;
}

export const FILE_UPLOAD_CONFIGS = {
  AVATAR: {
    maxSize: 5 * 1024 * 1024, // 5MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    destination: 'avatars/',
  },
  CHAT_IMAGE: {
    maxSize: 10 * 1024 * 1024, // 10MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
    destination: 'chat-images/',
  },
} as const;