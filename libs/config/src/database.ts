import { MongoClient, MongoClientOptions } from 'mongodb';
import { appConfig } from './index.js';

export interface DatabaseConfig {
  uri: string;
  options: MongoClientOptions;
}

export const getDatabaseConfig = (isTest = false): DatabaseConfig => {
  const uri = isTest && appConfig.database.testUri 
    ? appConfig.database.testUri 
    : appConfig.database.uri;

  const options: MongoClientOptions = {
    maxPoolSize: 10,
    minPoolSize: 2,
    maxIdleTimeMS: 30000,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
    retryWrites: true,
    retryReads: true,
    readPreference: 'primary',
    writeConcern: {
      w: 'majority',
      j: true,
      wtimeout: 10000,
    },
  };

  return { uri, options };
};

// Database connection singleton
let mongoClient: MongoClient | null = null;

export const connectToDatabase = async (isTest = false): Promise<MongoClient> => {
  if (mongoClient && (mongoClient as any).topology?.isConnected()) {
    return mongoClient;
  }

  const config = getDatabaseConfig(isTest);
  
  try {
    mongoClient = new MongoClient(config.uri, config.options);
    await mongoClient.connect();
    
    // Test the connection
    await mongoClient.db().admin().ping();
    
    console.log(`Connected to MongoDB: ${isTest ? 'Test' : 'Main'} database`);
    return mongoClient;
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error);
    throw error;
  }
};

export const disconnectFromDatabase = async (): Promise<void> => {
  if (mongoClient) {
    await mongoClient.close();
    mongoClient = null;
    console.log('Disconnected from MongoDB');
  }
};

export const getDatabase = (dbName?: string) => {
  if (!mongoClient) {
    throw new Error('Database connection not established');
  }
  
  return mongoClient.db(dbName);
};

// Health check for database
export const checkDatabaseHealth = async (): Promise<{
  status: 'healthy' | 'unhealthy';
  latency?: number;
  error?: string;
}> => {
  try {
    const start = Date.now();
    await mongoClient?.db().admin().ping();
    const latency = Date.now() - start;
    
    return { status: 'healthy', latency };
  } catch (error) {
    return { 
      status: 'unhealthy', 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
};