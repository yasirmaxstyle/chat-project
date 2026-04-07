import { faker } from '@faker-js/faker';
import { ObjectId } from 'mongodb';
import {
  UserDocument,
  ProfileDocument,
  ConversationDocument,
  MessageDocument,
  InterestDocument,
  UserInterestDocument
} from '@app/types';
import {
  ZodiacSign,
  ChineseZodiac,
  InterestCategory,
  Gender,
  MessageType,
  ConversationStatus,
  MessageStatus
} from '@app/dto';
import { calculateZodiacSigns, hashPassword } from '@app/utils';

/**
 * Generate mock user document
 */
export async function createMockUser(overrides: Partial<UserDocument> = {}): Promise<UserDocument> {
  const email = faker.internet.email().toLowerCase();
  const username = faker.internet.username().toLowerCase();
  const password = await hashPassword('password123');

  return {
    _id: new ObjectId(),
    email,
    username,
    passwordHash: password,
    isEmailVerified: faker.datatype.boolean(),
    isActive: true,
    role: 'user',
    lastLoginAt: faker.date.recent(),
    refreshTokens: [],
    createdAt: faker.date.past(),
    updatedAt: new Date(),
    ...overrides,
  };
}

/**
 * Generate mock profile document
 */
export function createMockProfile(
  userId: ObjectId,
  overrides: Partial<ProfileDocument> = {}
): ProfileDocument {
  const birthDate = faker.date.birthdate({ min: 18, max: 65, mode: 'age' });
  const { zodiacSign, chineseZodiac } = calculateZodiacSigns(birthDate);

  return {
    _id: new ObjectId(),
    userId,
    displayName: faker.person.fullName(),
    bio: faker.lorem.sentences(2),
    birthDate,
    gender: faker.helpers.enumValue(Gender),
    location: `${faker.location.city()}, ${faker.location.country()}`,
    heightCm: faker.number.int({ min: 150, max: 200 }),
    avatarUrl: faker.image.avatar(),
    zodiacSign,
    chineseZodiac,
    isProfileComplete: true,
    preferences: {
      horoscope: {
        dailyNotifications: true,
        notificationTimes: ['09:00', '18:00'],
        preferredTypes: ['daily', 'weekly'],
      },
      privacy: {
        showAge: true,
        showLocation: true,
        showZodiacSign: true,
      },
    },
    stats: {
      profileViews: faker.number.int({ min: 0, max: 100 }),
      messagesReceived: faker.number.int({ min: 0, max: 500 }),
      messagesSent: faker.number.int({ min: 0, max: 500 }),
    },
    createdAt: faker.date.past(),
    updatedAt: new Date(),
    ...overrides,
  };
}

/**
 * Generate mock interest document
 */
export function createMockInterest(overrides: Partial<InterestDocument> = {}): InterestDocument {
  const category = faker.helpers.enumValue(InterestCategory);

  return {
    _id: new ObjectId(),
    name: faker.helpers.enumValue(InterestCategory),
    category,
    description: faker.lorem.sentence(),
    isActive: true,
    createdAt: faker.date.past(),
    updatedAt: new Date(),
    ...overrides,
  };
}

/**
 * Generate mock user interest document
 */
export function createMockUserInterest(
  userId: ObjectId,
  interestId: ObjectId,
  overrides: Partial<UserInterestDocument> = {}
): UserInterestDocument {
  return {
    _id: new ObjectId(),
    userId,
    interestId,
    priority: faker.number.int({ min: 1, max: 10 }),
    createdAt: faker.date.past(),
    updatedAt: new Date(),
    ...overrides,
  };
}

/**
 * Generate mock conversation document
 */
export function createMockConversation(
  participantIds: ObjectId[],
  overrides: Partial<ConversationDocument> = {}
): ConversationDocument {
  return {
    _id: new ObjectId(),
    participants: participantIds.map(userId => ({
      userId,
      joinedAt: faker.date.past(),
      role: 'member' as const,
      isMuted: false,
      lastReadAt: faker.date.recent(),
    })),
    type: 'direct',
    status: ConversationStatus.ACTIVE,
    lastMessageAt: faker.date.recent(),
    messageCount: faker.number.int({ min: 1, max: 100 }),
    metadata: {
      isAstrologyMatch: faker.datatype.boolean(),
      compatibilityScore: faker.number.int({ min: 30, max: 95 }),
      matchedInterests: faker.helpers.arrayElements(Object.values(InterestCategory), 3),
    },
    createdAt: faker.date.past(),
    updatedAt: new Date(),
    ...overrides,
  };
}

/**
 * Generate mock message document
 */
export function createMockMessage(
  conversationId: ObjectId,
  senderId: ObjectId,
  overrides: Partial<MessageDocument> = {}
): MessageDocument {
  const type = faker.helpers.enumValue(MessageType);
  let content: string | undefined;
  let imageUrl: string | undefined;
  let emoji: string | undefined;

  switch (type) {
    case MessageType.TEXT:
      content = faker.lorem.sentences(faker.number.int({ min: 1, max: 3 }));
      break;
    case MessageType.IMAGE:
      imageUrl = faker.image.url();
      content = faker.lorem.sentence(); // Optional caption
      break;
    case MessageType.EMOJI:
      emoji = faker.helpers.arrayElement(['😀', '😍', '🥰', '😂', '🤔', '👍', '❤️', '🔥']);
      break;
    case MessageType.SYSTEM:
      content = faker.helpers.arrayElement([
        'Conversation started',
        'User joined the conversation',
        'User left the conversation',
      ]);
      break;
  }

  return {
    _id: new ObjectId(),
    conversationId,
    senderId,
    type,
    content,
    imageUrl,
    emoji,
    metadata: type === MessageType.IMAGE ? {
      fileSize: faker.number.int({ min: 100000, max: 5000000 }),
      mimeType: 'image/jpeg',
      originalFileName: 'image.jpg',
    } : undefined,
    status: MessageStatus.DELIVERED,
    readBy: [],
    isDeleted: false,
    createdAt: faker.date.recent(),
    updatedAt: new Date(),
    ...overrides,
  };
}

/**
 * Create test user with profile
 */
export async function createTestUserWithProfile(
  userOverrides: Partial<UserDocument> = {},
  profileOverrides: Partial<ProfileDocument> = {}
): Promise<{ user: UserDocument; profile: ProfileDocument }> {
  const user = await createMockUser(userOverrides);
  const profile = createMockProfile(user._id!, profileOverrides);

  return { user, profile };
}

/**
 * Create test conversation with messages
 */
export function createTestConversationWithMessages(
  participantIds: ObjectId[],
  messageCount = 5
): { conversation: ConversationDocument; messages: MessageDocument[] } {
  const conversation = createMockConversation(participantIds);
  const messages: MessageDocument[] = [];

  for (let i = 0; i < messageCount; i++) {
    const senderId = faker.helpers.arrayElement(participantIds);
    const message = createMockMessage(conversation._id!, senderId);
    messages.push(message);
  }

  // Update conversation with last message info
  if (messages.length > 0) {
    const lastMessage = messages[messages.length - 1];
    conversation.lastMessageAt = lastMessage.createdAt;
    conversation.messageCount = messages.length;
  }

  return { conversation, messages };
}

/**
 * Mock JWT payload
 */
export function createMockJwtPayload(userId: string, overrides: any = {}) {
  return {
    sub: userId,
    email: 'test@example.com',
    username: 'testuser',
    role: 'user' as const,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60, // 7 days
    jti: faker.string.uuid(),
    ...overrides,
  };
}

/**
 * Mock API response
 */
export function createMockApiResponse<T>(
  data: T,
  success = true,
  message?: string
) {
  return {
    success,
    data: success ? data : undefined,
    error: success ? undefined : {
      code: 'TEST_ERROR',
      message: message || 'Test error',
    },
    message,
    timestamp: new Date().toISOString(),
    path: '/test/endpoint',
  };
}

/**
 * Mock WebSocket message
 */
export function createMockWebSocketMessage<T>(
  event: string,
  data: T,
  overrides: any = {}
) {
  return {
    event,
    data,
    timestamp: new Date(),
    messageId: faker.string.uuid(),
    ...overrides,
  };
}