import { ObjectId } from 'bson';

// Base document interface
export interface BaseDocument {
  _id?: ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

// User document
export interface UserDocument extends BaseDocument {
  email: string;
  username: string;
  passwordHash: string;
  isEmailVerified: boolean;
  isActive: boolean;
  role: 'user' | 'admin';
  lastLoginAt?: Date;
  refreshTokens: Array<{
    token: string;
    expiresAt: Date;
    createdAt: Date;
  }>;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  emailVerificationToken?: string;
  emailVerificationExpires?: Date;
}

// Profile document
export interface ProfileDocument extends BaseDocument {
  userId: ObjectId;
  displayName: string;
  bio?: string;
  birthDate: Date;
  gender: 'male' | 'female' | 'other';
  location?: string;
  heightCm?: number;
  avatarUrl?: string;
  zodiacSign: string;
  chineseZodiac: string;
  isProfileComplete: boolean;
  preferences: {
    horoscope: {
      dailyNotifications: boolean;
      notificationTimes: string[];
      preferredTypes: string[];
    };
    privacy: {
      showAge: boolean;
      showLocation: boolean;
      showZodiacSign: boolean;
    };
  };
  stats: {
    profileViews: number;
    messagesReceived: number;
    messagesSent: number;
  };
}

// Interest document
export interface InterestDocument extends BaseDocument {
  name: string;
  category: string;
  description?: string;
  isActive: boolean;
}

// User Interest junction document
export interface UserInterestDocument extends BaseDocument {
  userId: ObjectId;
  interestId: ObjectId;
  priority: number; // 1-10, for ordering preferences
}

// Conversation document
export interface ConversationDocument extends BaseDocument {
  participants: Array<{
    userId: ObjectId;
    joinedAt: Date;
    leftAt?: Date;
    role: 'member' | 'admin';
    isMuted: boolean;
    lastReadAt?: Date;
  }>;
  type: 'direct' | 'group';
  name?: string; // For group chats
  description?: string;
  avatarUrl?: string;
  status: 'active' | 'archived' | 'deleted';
  lastMessageAt?: Date;
  messageCount: number;
  metadata?: {
    isAstrologyMatch?: boolean;
    compatibilityScore?: number;
    matchedInterests?: string[];
  };
}

// Message document
export interface MessageDocument extends BaseDocument {
  conversationId: ObjectId;
  senderId: ObjectId;
  type: 'text' | 'image' | 'emoji' | 'system';
  content?: string;
  imageUrl?: string;
  emoji?: string;
  metadata?: {
    replyTo?: ObjectId;
    isEdited?: boolean;
    editHistory?: Array<{
      content: string;
      editedAt: Date;
    }>;
    fileSize?: number;
    mimeType?: string;
    originalFileName?: string;
  };
  status: 'sent' | 'delivered' | 'read' | 'failed';
  readBy: Array<{
    userId: ObjectId;
    readAt: Date;
  }>;
  reactions?: Array<{
    userId: ObjectId;
    emoji: string;
    createdAt: Date;
  }>;
  isDeleted: boolean;
  deletedAt?: Date;
}

// Database collection names
export const COLLECTIONS = {
  USERS: 'users',
  PROFILES: 'profiles',
  INTERESTS: 'interests',
  USER_INTERESTS: 'user_interests',
  CONVERSATIONS: 'conversations',
  MESSAGES: 'messages',
} as const;

// Database indexes
export interface DatabaseIndex {
  collection: string;
  fields: Record<string, 1 | -1>;
  options?: {
    unique?: boolean;
    sparse?: boolean;
    background?: boolean;
    name?: string;
  };
}

export const DATABASE_INDEXES: DatabaseIndex[] = [
  // Users
  { collection: 'users', fields: { email: 1 }, options: { unique: true } },
  { collection: 'users', fields: { username: 1 }, options: { unique: true } },
  { collection: 'users', fields: { isActive: 1 } },
  { collection: 'users', fields: { lastLoginAt: -1 } },

  // Profiles
  { collection: 'profiles', fields: { userId: 1 }, options: { unique: true } },
  { collection: 'profiles', fields: { zodiacSign: 1 } },
  { collection: 'profiles', fields: { chineseZodiac: 1 } },
  { collection: 'profiles', fields: { gender: 1 } },
  { collection: 'profiles', fields: { location: 1 } },
  { collection: 'profiles', fields: { isProfileComplete: 1 } },

  // User Interests
  { collection: 'user_interests', fields: { userId: 1 } },
  { collection: 'user_interests', fields: { interestId: 1 } },
  { collection: 'user_interests', fields: { userId: 1, interestId: 1 }, options: { unique: true } },

  // Conversations
  { collection: 'conversations', fields: { 'participants.userId': 1 } },
  { collection: 'conversations', fields: { status: 1 } },
  { collection: 'conversations', fields: { lastMessageAt: -1 } },
  { collection: 'conversations', fields: { updatedAt: -1 } },

  // Messages
  { collection: 'messages', fields: { conversationId: 1, createdAt: -1 } },
  { collection: 'messages', fields: { senderId: 1 } },
  { collection: 'messages', fields: { status: 1 } },
  { collection: 'messages', fields: { isDeleted: 1 } },
  { collection: 'messages', fields: { type: 1 } },
];