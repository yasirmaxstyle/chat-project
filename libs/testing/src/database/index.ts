import { MongoMemoryServer } from 'mongodb-memory-server';
import { MongoClient, Db, Collection, ObjectId } from 'mongodb';
import { COLLECTIONS, DATABASE_INDEXES, ProfileDocument, UserDocument } from '@app/types';
import { createMockProfile, createMockUser } from '../mock';
import { ConversationStatus, Gender, InterestCategory, MessageStatus, MessageType } from '@app/dto';
import { calculateZodiacSigns, hashPassword } from '@app/utils';

let mongod: MongoMemoryServer | null = null;
let mongoClient: MongoClient | null = null;
let testDb: Db | null = null;

/**
 * Setup in-memory MongoDB for testing
 */
export async function setupTestDatabase(): Promise<{
  db: Db;
  client: MongoClient;
  uri: string;
}> {
  if (testDb && mongoClient) {
    return { db: testDb, client: mongoClient, uri: mongod!.getUri() };
  }

  // Start in-memory MongoDB instance
  mongod = await MongoMemoryServer.create({
    instance: {
      dbName: 'youapp_test',
    },
  });

  const uri = mongod.getUri();
  mongoClient = new MongoClient(uri);
  await mongoClient.connect();

  testDb = mongoClient.db();

  // Create indexes
  await createTestIndexes(testDb);

  return { db: testDb, client: mongoClient, uri };
}

/**
 * Cleanup test database
 */
export async function cleanupTestDatabase(): Promise<void> {
  if (mongoClient) {
    await mongoClient.close();
    mongoClient = null;
    testDb = null;
  }

  if (mongod) {
    await mongod.stop();
    mongod = null;
  }
}

/**
 * Clear all collections
 */
export async function clearTestCollections(): Promise<void> {
  if (!testDb) {
    throw new Error('Test database not initialized');
  }

  const collections = await testDb.collections();
  await Promise.all(
    collections.map(collection => collection.deleteMany({}))
  );
}

/**
 * Create database indexes for testing
 */
async function createTestIndexes(db: Db): Promise<void> {
  for (const indexDef of DATABASE_INDEXES) {
    const collection = db.collection(indexDef.collection);
    await collection.createIndex(indexDef.fields, indexDef.options);
  }
}

/**
 * Get test collection
 */
export function getTestCollection<T extends Document = Document>(collectionName: string): Collection<T> {
  if (!testDb) {
    throw new Error('Test database not initialized');
  }
  return testDb.collection<T>(collectionName);
}

/**
 * Seed test data
 */
export async function seedTestData(): Promise<{
  users: any[];
  profiles: any[];
  interests: any[];
  conversations: any[];
  messages: any[];
}> {
  if (!testDb) {
    throw new Error('Test database not initialized');
  }

  // Create test interests
  const interests = Object.values(InterestCategory).map(category => ({
    _id: new ObjectId(),
    name: category,
    category,
    description: `Interest in ${category}`,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  }));

  await testDb.collection(COLLECTIONS.INTERESTS).insertMany(interests);

  // Create test users and profiles
  const users = [];
  const profiles = [];

  for (let i = 0; i < 5; i++) {
    const userId = new ObjectId();
    const birthDate = new Date('1990-01-01');
    birthDate.setFullYear(birthDate.getFullYear() + i * 2);

    const { zodiacSign, chineseZodiac } = calculateZodiacSigns(birthDate);

    const user = {
      _id: userId,
      email: `test${i}@example.com`,
      username: `testuser${i}`,
      passwordHash: await hashPassword('password123'),
      isEmailVerified: true,
      isActive: true,
      role: 'user' as const,
      refreshTokens: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const profile = {
      _id: new ObjectId(),
      userId,
      displayName: `Test User ${i}`,
      bio: `Bio for test user ${i}`,
      birthDate,
      gender: i % 2 === 0 ? Gender.MALE : Gender.FEMALE,
      location: `Test City ${i}, Test Country`,
      heightCm: 170 + i * 5,
      avatarUrl: `https://example.com/avatar${i}.jpg`,
      zodiacSign,
      chineseZodiac,
      isProfileComplete: true,
      preferences: {
        horoscope: {
          dailyNotifications: true,
          notificationTimes: ['09:00'],
          preferredTypes: ['daily'],
        },
        privacy: {
          showAge: true,
          showLocation: true,
          showZodiacSign: true,
        },
      },
      stats: {
        profileViews: i * 10,
        messagesReceived: i * 5,
        messagesSent: i * 5,
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    users.push(user);
    profiles.push(profile);
  }

  await testDb.collection(COLLECTIONS.USERS).insertMany(users);
  await testDb.collection(COLLECTIONS.PROFILES).insertMany(profiles);

  // Create test conversation
  const conversationId = new ObjectId();
  const conversation = {
    _id: conversationId,
    participants: [
      {
        userId: users[0]._id,
        joinedAt: new Date(),
        role: 'member' as const,
        isMuted: false,
        lastReadAt: new Date(),
      },
      {
        userId: users[1]._id,
        joinedAt: new Date(),
        role: 'member' as const,
        isMuted: false,
        lastReadAt: new Date(),
      },
    ],
    type: 'direct' as const,
    status: ConversationStatus.ACTIVE,
    lastMessageAt: new Date(),
    messageCount: 2,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  await testDb.collection(COLLECTIONS.CONVERSATIONS).insertOne(conversation);

  // Create test messages
  const messages = [
    {
      _id: new ObjectId(),
      conversationId,
      senderId: users[0]._id,
      type: MessageType.TEXT,
      content: 'Hello! Nice to meet you!',
      status: MessageStatus.READ,
      readBy: [{ userId: users[1]._id, readAt: new Date() }],
      isDeleted: false,
      createdAt: new Date(Date.now() - 60000),
      updatedAt: new Date(Date.now() - 60000),
    },
    {
      _id: new ObjectId(),
      conversationId,
      senderId: users[1]._id,
      type: MessageType.TEXT,
      content: 'Hi there! Great to meet you too!',
      status: MessageStatus.DELIVERED,
      readBy: [],
      isDeleted: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  await testDb.collection(COLLECTIONS.MESSAGES).insertMany(messages);

  return {
    users,
    profiles,
    interests,
    conversations: [conversation],
    messages,
  };
}

/**
 * Test database helper class
 */
export class TestDatabaseHelper {
  private db: Db;

  constructor(db: Db) {
    this.db = db;
  }

  async insertUser(userData: Partial<UserDocument>): Promise<ObjectId> {
    const user = await createMockUser(userData);
    const result = await this.db.collection(COLLECTIONS.USERS).insertOne(user);
    return result.insertedId;
  }

  async insertProfile(userId: ObjectId, profileData: Partial<ProfileDocument>): Promise<ObjectId> {
    const profile = createMockProfile(userId, profileData);
    const result = await this.db.collection(COLLECTIONS.PROFILES).insertOne(profile);
    return result.insertedId;
  }

  async findUserByEmail(email: string): Promise<UserDocument | null> {
    return await this.db.collection<UserDocument>(COLLECTIONS.USERS).findOne({ email });
  }

  async findProfileByUserId(userId: ObjectId): Promise<ProfileDocument | null> {
    return await this.db.collection<ProfileDocument>(COLLECTIONS.PROFILES).findOne({ userId });
  }

  async countDocuments(collection: string): Promise<number> {
    return await this.db.collection(collection).countDocuments();
  }

  async clearCollection(collection: string): Promise<void> {
    await this.db.collection(collection).deleteMany({});
  }
}