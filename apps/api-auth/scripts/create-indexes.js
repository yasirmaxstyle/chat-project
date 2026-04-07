// MongoDB index creation script
// Run: node scripts/create-indexes.js

const { MongoClient } = require('mongodb');

async function createIndexes() {
  const client = new MongoClient(process.env.DATABASE_URL || 'mongodb://localhost:27017/youapp');
  
  try {
    await client.connect();
    const db = client.db();
    const users = db.collection('users');

    // Create indexes
    await users.createIndex({ email: 1 }, { unique: true });
    await users.createIndex({ isActive: 1 });
    await users.createIndex({ isEmailVerified: 1 });
    await users.createIndex({ activationToken: 1 });
    await users.createIndex({ refreshToken: 1 });

    console.log('✅ Database indexes created successfully');
  } catch (error) {
    console.error('❌ Error creating indexes:', error);
  } finally {
    await client.close();
  }
}

createIndexes();