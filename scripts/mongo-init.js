// MongoDB initialization script for Docker
db = db.getSiblingDB('youapp');

// Create application user
db.createUser({
  user: 'youapp_user',
  pwd: 'youapp_password',
  roles: [
    {
      role: 'readWrite',
      db: 'youapp'
    }
  ]
});

// Create collections with validation
db.createCollection('users', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['email', 'username', 'passwordHash', 'isEmailVerified', 'isActive', 'role'],
      properties: {
        email: {
          bsonType: 'string',
          pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$'
        },
        username: {
          bsonType: 'string',
          minLength: 3,
          maxLength: 20
        },
        passwordHash: {
          bsonType: 'string'
        },
        isEmailVerified: {
          bsonType: 'bool'
        },
        isActive: {
          bsonType: 'bool'
        },
        role: {
          enum: ['user', 'admin']
        }
      }
    }
  }
});

db.createCollection('profiles', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['userId', 'displayName', 'birthDate', 'gender', 'zodiacSign', 'chineseZodiac'],
      properties: {
        userId: {
          bsonType: 'objectId'
        },
        displayName: {
          bsonType: 'string',
          minLength: 1,
          maxLength: 50
        },
        bio: {
          bsonType: 'string',
          maxLength: 500
        },
        birthDate: {
          bsonType: 'date'
        },
        gender: {
          enum: ['male', 'female', 'other']
        },
        heightCm: {
          bsonType: 'number',
          minimum: 50,
          maximum: 300
        },
        zodiacSign: {
          enum: [
            'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo',
            'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'
          ]
        },
        chineseZodiac: {
          enum: [
            'rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake',
            'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig'
          ]
        }
      }
    }
  }
});

db.createCollection('conversations', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['participants', 'type', 'status'],
      properties: {
        participants: {
          bsonType: 'array',
          minItems: 1,
          items: {
            bsonType: 'object',
            required: ['userId', 'joinedAt', 'role', 'isMuted'],
            properties: {
              userId: { bsonType: 'objectId' },
              joinedAt: { bsonType: 'date' },
              role: { enum: ['member', 'admin'] },
              isMuted: { bsonType: 'bool' }
            }
          }
        },
        type: {
          enum: ['direct', 'group']
        },
        status: {
          enum: ['active', 'archived', 'deleted']
        }
      }
    }
  }
});

db.createCollection('messages', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['conversationId', 'senderId', 'type', 'status', 'isDeleted'],
      properties: {
        conversationId: {
          bsonType: 'objectId'
        },
        senderId: {
          bsonType: 'objectId'
        },
        type: {
          enum: ['text', 'image', 'emoji', 'system']
        },
        content: {
          bsonType: 'string',
          maxLength: 1000
        },
        status: {
          enum: ['sent', 'delivered', 'read', 'failed']
        },
        isDeleted: {
          bsonType: 'bool'
        }
      }
    }
  }
});

db.createCollection('interests', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['name', 'category', 'isActive'],
      properties: {
        name: {
          bsonType: 'string',
          minLength: 1,
          maxLength: 50
        },
        category: {
          bsonType: 'string',
          minLength: 1,
          maxLength: 50
        },
        isActive: {
          bsonType: 'bool'
        }
      }
    }
  }
});

db.createCollection('user_interests', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['userId', 'interestId', 'priority'],
      properties: {
        userId: {
          bsonType: 'objectId'
        },
        interestId: {
          bsonType: 'objectId'
        },
        priority: {
          bsonType: 'number',
          minimum: 1,
          maximum: 10
        }
      }
    }
  }
});

// Create indexes
const indexes = [
  // Users
  { collection: 'users', index: { email: 1 }, options: { unique: true } },
  { collection: 'users', index: { username: 1 }, options: { unique: true } },
  { collection: 'users', index: { isActive: 1 } },
  { collection: 'users', index: { lastLoginAt: -1 } },
  
  // Profiles
  { collection: 'profiles', index: { userId: 1 }, options: { unique: true } },
  { collection: 'profiles', index: { zodiacSign: 1 } },
  { collection: 'profiles', index: { chineseZodiac: 1 } },
  { collection: 'profiles', index: { gender: 1 } },
  { collection: 'profiles', index: { location: 1 } },
  { collection: 'profiles', index: { isProfileComplete: 1 } },
  
  // User Interests
  { collection: 'user_interests', index: { userId: 1 } },
  { collection: 'user_interests', index: { interestId: 1 } },
  { collection: 'user_interests', index: { userId: 1, interestId: 1 }, options: { unique: true } },
  
  // Conversations
  { collection: 'conversations', index: { 'participants.userId': 1 } },
  { collection: 'conversations', index: { status: 1 } },
  { collection: 'conversations', index: { lastMessageAt: -1 } },
  { collection: 'conversations', index: { updatedAt: -1 } },
  
  // Messages
  { collection: 'messages', index: { conversationId: 1, createdAt: -1 } },
  { collection: 'messages', index: { senderId: 1 } },
  { collection: 'messages', index: { status: 1 } },
  { collection: 'messages', index: { isDeleted: 1 } },
  { collection: 'messages', index: { type: 1 } },
];

// Create all indexes
indexes.forEach(({ collection, index, options }) => {
  db[collection].createIndex(index, options || {});
});

// Insert default interests
const defaultInterests = [
  { name: 'astrology', category: 'astrology', description: 'Study of celestial bodies and their influence', isActive: true },
  { name: 'spirituality', category: 'spirituality', description: 'Spiritual practices and beliefs', isActive: true },
  { name: 'wellness', category: 'wellness', description: 'Health and wellness activities', isActive: true },
  { name: 'relationships', category: 'relationships', description: 'Building and maintaining relationships', isActive: true },
  { name: 'career', category: 'career', description: 'Professional development and career growth', isActive: true },
  { name: 'fitness', category: 'fitness', description: 'Physical fitness and exercise', isActive: true },
  { name: 'travel', category: 'travel', description: 'Exploring new places and cultures', isActive: true },
  { name: 'food', category: 'food', description: 'Culinary experiences and cooking', isActive: true },
  { name: 'music', category: 'music', description: 'Musical appreciation and creation', isActive: true },
  { name: 'movies', category: 'movies', description: 'Film and cinema', isActive: true },
  { name: 'books', category: 'books', description: 'Reading and literature', isActive: true },
  { name: 'games', category: 'games', description: 'Gaming and interactive entertainment', isActive: true },
  { name: 'sports', category: 'sports', description: 'Sports and athletic activities', isActive: true },
  { name: 'art', category: 'art', description: 'Visual arts and creative expression', isActive: true },
  { name: 'technology', category: 'technology', description: 'Technology and innovation', isActive: true },
  { name: 'nature', category: 'nature', description: 'Nature and outdoor activities', isActive: true },
].map(interest => ({
  ...interest,
  createdAt: new Date(),
  updatedAt: new Date()
}));

db.interests.insertMany(defaultInterests);

print('MongoDB initialization completed successfully!');