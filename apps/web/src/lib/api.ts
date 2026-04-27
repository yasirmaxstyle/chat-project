import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { toast } from 'sonner';
import type {
  User,
  ChatMessage,
  Conversation,
  LoginRequest,
  RegisterRequest,
  UpdateProfileRequest,
  SendMessageRequest,
  PaginatedResponse,
  ApiError,
} from '@/types';

class ApiClient {
  private client: AxiosInstance;
  private accessToken: string | null = null;
  // Added: A property to hold the Auth API Base URL
  private authBaseURL: string;

  constructor() {
    // Standard API base URL
    this.client = axios.create({
      baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || '/api',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Added: Initialize the Auth base URL
    this.authBaseURL = process.env.NEXT_PUBLIC_API_AUTH || 'https://techtest.youapp.ai';

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor to add auth token
    this.client.interceptors.request.use(
      (config) => {
        if (this.accessToken) {
          config.headers.Authorization = `Bearer ${this.accessToken}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor for token refresh
    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        if (
          error.response?.status === 401 && 
          !originalRequest._retry && 
          !originalRequest.url?.includes('/auth/refresh')
        ) {
          originalRequest._retry = true;

          try {
            const refreshResponse = await this.refreshToken();
            this.setAccessToken(refreshResponse.data.accessToken);
            originalRequest.headers.Authorization = `Bearer ${this.accessToken}`;
            return this.client(originalRequest);
          } catch (refreshError) {
            this.clearTokens();
            window.location.href = '/login';
            return Promise.reject(refreshError);
          }
        }

        // Handle API errors
        const apiError: ApiError = {
          message: error.response?.data?.message || 'An error occurred',
          code: error.response?.data?.code,
          details: error.response?.data?.details,
        };

        toast.error(apiError.message);
        return Promise.reject(apiError);
      }
    );
  }

  setAccessToken(token: string) {
    this.accessToken = token;
  }

  clearTokens() {
    this.accessToken = null;
  }

  // --- Auth endpoints (Updated with custom baseURL) ---

  async login(data: LoginRequest): Promise<AxiosResponse<{ user: User; accessToken: string }>> {
    const response = await this.client.post('/auth/login', data, {
      baseURL: this.authBaseURL, // Overrides the default base URL
    });
    this.setAccessToken(response.data.accessToken);
    return response;
  }

  async register(data: RegisterRequest): Promise<AxiosResponse<{ user: User; accessToken: string }>> {
    const response = await this.client.post('/auth/register', data, {
      baseURL: this.authBaseURL,
    });
    this.setAccessToken(response.data.accessToken);
    return response;
  }

  async refreshToken(): Promise<AxiosResponse<{ accessToken: string }>> {
    // Note: passing undefined for the data argument since we only want to pass config
    return this.client.post('/auth/refresh', undefined, {
      baseURL: this.authBaseURL,
    });
  }

  async logout(): Promise<AxiosResponse<void>> {
    const response = await this.client.post('/auth/logout', undefined, {
      baseURL: this.authBaseURL,
    });
    this.clearTokens();
    return response;
  }

  // --- Regular endpoints (Use default baseURL) ---

  async getMe(): Promise<AxiosResponse<User>> {
    return this.client.get('/profile');
  }

  // Profile endpoints
  async updateProfile(data: UpdateProfileRequest): Promise<AxiosResponse<User>> {
    return this.client.put('/profile', data);
  }

  async uploadAvatar(file: File): Promise<AxiosResponse<{ url: string }>> {
    const formData = new FormData();
    formData.append('avatar', file);

    return this.client.post('/profile/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  }

  // Chat endpoints
  async getMessages(
    peerId: string,
    page = 1,
    limit = 20
  ): Promise<AxiosResponse<PaginatedResponse<ChatMessage>>> {
    return this.client.get(`/conversations/${peerId}/messages?page=${page}&limit=${limit}`);
  }

  async sendMessage(data: SendMessageRequest): Promise<AxiosResponse<ChatMessage>> {
    return this.client.post(`/conversations/${data.receiverId}/messages`, data);
  }

  async getConversations(): Promise<AxiosResponse<Conversation[]>> {
    return this.client.get('/conversations');
  }

  async markMessagesAsRead(peerId: string): Promise<AxiosResponse<void>> {
    return this.client.put(`/conversations/${peerId}/read`);
  }
}

export const apiClient = new ApiClient();
