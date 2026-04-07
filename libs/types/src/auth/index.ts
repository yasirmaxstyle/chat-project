// JWT payload interface
export interface JwtPayload {
  sub: string; // User ID
  email: string;
  username: string;
  role: 'user' | 'admin';
  iat: number;
  exp: number;
  jti: string; // JWT ID for token tracking
}

// Refresh token payload
export interface RefreshTokenPayload {
  sub: string;
  tokenId: string;
  iat: number;
  exp: number;
}

// Authentication context
export interface AuthContext {
  user: {
    id: string;
    email: string;
    username: string;
    role: 'user' | 'admin';
    isProfileComplete: boolean;
  };
  tokenId: string;
}

// Session information
export interface SessionInfo {
  userId: string;
  sessionId: string;
  createdAt: Date;
  lastActiveAt: Date;
  ipAddress?: string;
  userAgent?: string;
  deviceInfo?: {
    platform: string;
    browser: string;
    version: string;
  };
}

// Password policy
export interface PasswordPolicy {
  minLength: number;
  maxLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumbers: boolean;
  requireSpecialChars: boolean;
  forbiddenPasswords: string[];
}

export const DEFAULT_PASSWORD_POLICY: PasswordPolicy = {
  minLength: 8,
  maxLength: 128,
  requireUppercase: false,
  requireLowercase: false,
  requireNumbers: false,
  requireSpecialChars: false,
  forbiddenPasswords: [
    'password',
    '12345678',
    'qwerty123',
    'admin123',
    'password123',
  ],
};

// Authentication events for auditing
export enum AuthEvent {
  LOGIN_SUCCESS = 'login:success',
  LOGIN_FAILED = 'login:failed',
  LOGOUT = 'logout',
  TOKEN_REFRESH = 'token:refresh',
  PASSWORD_CHANGE = 'password:change',
  PASSWORD_RESET_REQUEST = 'password:reset:request',
  PASSWORD_RESET_SUCCESS = 'password:reset:success',
  EMAIL_VERIFICATION_SENT = 'email:verification:sent',
  EMAIL_VERIFIED = 'email:verified',
  ACCOUNT_LOCKED = 'account:locked',
  ACCOUNT_UNLOCKED = 'account:unlocked',
}

// OAuth provider types (for future implementation)
export enum OAuthProvider {
  GOOGLE = 'google',
  FACEBOOK = 'facebook',
  APPLE = 'apple',
}

export interface OAuthProfile {
  provider: OAuthProvider;
  providerId: string;
  email: string;
  name: string;
  picture?: string;
  verified: boolean;
}