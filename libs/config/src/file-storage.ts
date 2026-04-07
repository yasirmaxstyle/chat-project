import { appConfig } from './index.js';

export interface MinIOConfig {
  endpoint: string;
  port: number;
  useSSL: boolean;
  accessKey: string;
  secretKey: string;
  bucketName: string;
  region?: string;
}

export const minioConfig: MinIOConfig = {
  endpoint: appConfig.minio.endpoint,
  port: appConfig.minio.port,
  useSSL: appConfig.minio.useSSL,
  accessKey: appConfig.minio.accessKey,
  secretKey: appConfig.minio.secretKey,
  bucketName: appConfig.minio.bucketName,
  region: 'us-east-1', // Default region
};

// File storage paths
export const STORAGE_PATHS = {
  AVATARS: 'avatars/',
  CHAT_IMAGES: 'chat-images/',
  CHAT_FILES: 'chat-files/',
  TEMP: 'temp/',
  SYSTEM: 'system/',
} as const;

// File upload policies
export interface FileUploadPolicy {
  maxSize: number;
  allowedMimeTypes: string[];
  allowedExtensions: string[];
  requireAuthentication: boolean;
  compressionEnabled: boolean;
  thumbnailGeneration: boolean;
}

export const FILE_UPLOAD_POLICIES: Record<string, FileUploadPolicy> = {
  AVATAR: {
    maxSize: 5 * 1024 * 1024, // 5MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp'],
    requireAuthentication: true,
    compressionEnabled: true,
    thumbnailGeneration: true,
  },
  CHAT_IMAGE: {
    maxSize: 10 * 1024 * 1024, // 10MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
    allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp', '.gif'],
    requireAuthentication: true,
    compressionEnabled: true,
    thumbnailGeneration: true,
  },
  CHAT_FILE: {
    maxSize: 25 * 1024 * 1024, // 25MB
    allowedMimeTypes: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
    ],
    allowedExtensions: ['.pdf', '.doc', '.docx', '.txt'],
    requireAuthentication: true,
    compressionEnabled: false,
    thumbnailGeneration: false,
  },
};

// Image processing options
export interface ImageProcessingOptions {
  resize?: {
    width: number;
    height: number;
    fit: 'cover' | 'contain' | 'fill';
  };
  format?: 'jpeg' | 'png' | 'webp';
  quality?: number;
  progressive?: boolean;
}

export const IMAGE_PROCESSING_PRESETS: Record<string, ImageProcessingOptions> = {
  AVATAR_THUMBNAIL: {
    resize: { width: 150, height: 150, fit: 'cover' },
    format: 'webp',
    quality: 85,
    progressive: true,
  },
  AVATAR_FULL: {
    resize: { width: 400, height: 400, fit: 'cover' },
    format: 'webp',
    quality: 90,
    progressive: true,
  },
  CHAT_IMAGE_THUMBNAIL: {
    resize: { width: 200, height: 200, fit: 'cover' },
    format: 'webp',
    quality: 80,
  },
  CHAT_IMAGE_MEDIUM: {
    resize: { width: 800, height: 600, fit: 'contain' },
    format: 'webp',
    quality: 85,
  },
};

// File metadata interface
export interface FileMetadata {
  originalName: string;
  mimeType: string;
  size: number;
  uploadedBy: string;
  uploadedAt: Date;
  path: string;
  url: string;
  thumbnailUrl?: string;
  processed: boolean;
  processingError?: string;
}