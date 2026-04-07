// Auth DTOs
export * from './auth/index.js';

// Profile DTOs  
export * from './profile/index.js';

// Chat DTOs
export * from './chat/index.js';

// Common error response DTO
export class ErrorResponseDto {
  success!: false;
  error!: {
    code: string;
    message: string;
    details?: any;
  };
  timestamp!: string;
  path!: string;
}

// Common success response DTO
export class SuccessResponseDto<T = any> {
  success!: true;
  data!: T;
  message?: string;
  timestamp!: string;
}

// Pagination DTO
export class PaginationDto {
  page!: number;
  limit!: number;
  total!: number;
  totalPages!: number;
  hasNext!: boolean;
  hasPrev!: boolean;
}