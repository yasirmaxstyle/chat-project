import * as Joi from 'joi';
import { config } from 'dotenv';

// Load environment variables
config();

// Environment schema validation
const envSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
  APP_NAME: Joi.string().default('YouApp'),
  APP_VERSION: Joi.string().default('1.0.0'),
  
  // Database
  MONGODB_URI: Joi.string().required(),
  MONGODB_TEST_URI: Joi.string().when('NODE_ENV', {
    is: 'test',
    then: Joi.required(),
    otherwise: Joi.optional(),
  }),
  
  // Authentication
  JWT_SECRET: Joi.string().min(32).required(),
  JWT_EXPIRES_IN: Joi.string().default('7d'),
  BCRYPT_ROUNDS: Joi.number().integer().min(8).max(15).default(12),
  
  // Redis
  REDIS_HOST: Joi.string().default('localhost'),
  REDIS_PORT: Joi.number().integer().default(6379),
  REDIS_PASSWORD: Joi.string().allow('').optional(),
  REDIS_DB: Joi.number().integer().default(0),
  
  // RabbitMQ
  RABBITMQ_URL: Joi.string().required(),
  RABBITMQ_USER: Joi.string().default('guest'),
  RABBITMQ_PASSWORD: Joi.string().default('guest'),
  
  // MinIO
  MINIO_ENDPOINT: Joi.string().default('localhost'),
  MINIO_PORT: Joi.number().integer().default(9000),
  MINIO_ACCESS_KEY: Joi.string().required(),
  MINIO_SECRET_KEY: Joi.string().required(),
  MINIO_BUCKET_NAME: Joi.string().default('youapp-files'),
  MINIO_USE_SSL: Joi.boolean().default(false),
  
  // API Ports
  API_AUTH_PORT: Joi.number().integer().default(3001),
  API_PROFILE_PORT: Joi.number().integer().default(3002),
  API_CHAT_PORT: Joi.number().integer().default(3003),
  WS_GATEWAY_PORT: Joi.number().integer().default(3004),
  WEB_PORT: Joi.number().integer().default(3000),
  
  // External APIs
  HOROSCOPE_API_KEY: Joi.string().optional(),
  HOROSCOPE_API_URL: Joi.string().uri().optional(),
  
  // Security
  CORS_ORIGIN: Joi.string().default('http://localhost:3000'),
  RATE_LIMIT_WINDOW_MS: Joi.number().integer().default(900000),
  RATE_LIMIT_MAX_REQUESTS: Joi.number().integer().default(100),
  
  // Logging
  LOG_LEVEL: Joi.string().valid('error', 'warn', 'info', 'debug').default('info'),
  LOG_FORMAT: Joi.string().valid('json', 'simple').default('json'),
  
  // File Upload
  MAX_FILE_SIZE: Joi.string().default('5MB'),
  ALLOWED_FILE_TYPES: Joi.string().default('image/jpeg,image/png,image/webp,image/gif'),
  
  // Email
  EMAIL_HOST: Joi.string().optional(),
  EMAIL_PORT: Joi.number().integer().optional(),
  EMAIL_USER: Joi.string().optional(),
  EMAIL_PASSWORD: Joi.string().optional(),
  EMAIL_FROM: Joi.string().optional(),
});

// Validate environment variables
const { error, value: env } = envSchema.validate(process.env, {
  allowUnknown: true,
  stripUnknown: true,
});

if (error) {
  throw new Error(`Config validation error: ${error.message}`);
}

// Parsed and validated configuration
export const appConfig = {
  app: {
    name: env.APP_NAME,
    version: env.APP_VERSION,
    environment: env.NODE_ENV,
  },
  
  database: {
    uri: env.MONGODB_URI,
    testUri: env.MONGODB_TEST_URI,
  },
  
  auth: {
    jwtSecret: env.JWT_SECRET,
    jwtExpiresIn: env.JWT_EXPIRES_IN,
    bcryptRounds: env.BCRYPT_ROUNDS,
  },
  
  redis: {
    host: env.REDIS_HOST,
    port: env.REDIS_PORT,
    password: env.REDIS_PASSWORD || undefined,
    db: env.REDIS_DB,
  },
  
  rabbitmq: {
    url: env.RABBITMQ_URL,
    user: env.RABBITMQ_USER,
    password: env.RABBITMQ_PASSWORD,
  },
  
  minio: {
    endpoint: env.MINIO_ENDPOINT,
    port: env.MINIO_PORT,
    accessKey: env.MINIO_ACCESS_KEY,
    secretKey: env.MINIO_SECRET_KEY,
    bucketName: env.MINIO_BUCKET_NAME,
    useSSL: env.MINIO_USE_SSL,
  },
  
  ports: {
    auth: env.API_AUTH_PORT,
    profile: env.API_PROFILE_PORT,
    chat: env.API_CHAT_PORT,
    wsGateway: env.WS_GATEWAY_PORT,
    web: env.WEB_PORT,
  },
  
  externalApis: {
    horoscope: {
      apiKey: env.HOROSCOPE_API_KEY,
      apiUrl: env.HOROSCOPE_API_URL,
    },
  },
  
  security: {
    corsOrigin: env.CORS_ORIGIN,
    rateLimit: {
      windowMs: env.RATE_LIMIT_WINDOW_MS,
      maxRequests: env.RATE_LIMIT_MAX_REQUESTS,
    },
  },
  
  logging: {
    level: env.LOG_LEVEL,
    format: env.LOG_FORMAT,
  },
  
  fileUpload: {
    maxSize: env.MAX_FILE_SIZE,
    allowedTypes: env.ALLOWED_FILE_TYPES.split(','),
  },
  
  email: {
    host: env.EMAIL_HOST,
    port: env.EMAIL_PORT,
    user: env.EMAIL_USER,
    password: env.EMAIL_PASSWORD,
    from: env.EMAIL_FROM,
  },
} as const;

export type AppConfig = typeof appConfig;