import { io, Socket } from 'socket.io-client';
import type { ChatMessage, TypingIndicator, OnlineStatus } from '@/types';

class SocketClient {
  private socket: Socket | null = null;
  private accessToken: string | null = null;

  connect(accessToken: string) {
    if (this.socket?.connected) {
      return;
    }

    this.accessToken = accessToken;
    this.socket = io(process.env.NEXT_PUBLIC_WS_URL!, {
      auth: {
        token: accessToken,
      },
      transports: ['websocket'],
    });

    this.setupEventListeners();
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  private setupEventListeners() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('Connected to WebSocket server');
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from WebSocket server');
    });

    this.socket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error);
    });
  }

  // Message events
  onNewMessage(callback: (message: ChatMessage) => void) {
    this.socket?.on('new_message', callback);
  }

  onMessageStatusUpdate(callback: (data: { messageId: string; status: string }) => void) {
    this.socket?.on('message_status_update', callback);
  }

  // Typing events
  onTypingStart(callback: (data: TypingIndicator) => void) {
    this.socket?.on('typing_start', callback);
  }

  onTypingStop(callback: (data: TypingIndicator) => void) {
    this.socket?.on('typing_stop', callback);
  }

  emitTypingStart(peerId: string) {
    this.socket?.emit('typing_start', { peerId });
  }

  emitTypingStop(peerId: string) {
    this.socket?.emit('typing_stop', { peerId });
  }

  // Online status events
  onUserOnline(callback: (data: OnlineStatus) => void) {
    this.socket?.on('user_online', callback);
  }

  onUserOffline(callback: (data: OnlineStatus) => void) {
    this.socket?.on('user_offline', callback);
  }

  // Join/leave chat rooms
  joinChat(peerId: string) {
    this.socket?.emit('join_chat', { peerId });
  }

  leaveChat(peerId: string) {
    this.socket?.emit('leave_chat', { peerId });
  }

  // Remove event listeners
  off(event: string, callback?: (...args: any[]) => void) {
    this.socket?.off(event, callback);
  }

  get isConnected(): boolean {
    return this.socket?.connected ?? false;
  }
}

export const socketClient = new SocketClient();
