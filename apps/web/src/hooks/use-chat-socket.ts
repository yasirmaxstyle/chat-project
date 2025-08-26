import { useEffect, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { socketClient } from '@/lib/socket';
import { useAuth } from './use-auth';
import type { ChatMessage, TypingIndicator, OnlineStatus } from '@/types';

interface UseChatSocketProps {
  peerId?: string;
  onNewMessage?: (message: ChatMessage) => void;
  onTypingStart?: (data: TypingIndicator) => void;
  onTypingStop?: (data: TypingIndicator) => void;
  onUserOnline?: (data: OnlineStatus) => void;
  onUserOffline?: (data: OnlineStatus) => void;
}

export function useChatSocket({
  peerId,
  onNewMessage,
  onTypingStart,
  onTypingStop,
  onUserOnline,
  onUserOffline,
}: UseChatSocketProps = {}) {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const handleNewMessage = useCallback((message: ChatMessage) => {
    // Update messages cache
    queryClient.setQueryData(
      ['messages', message.senderId === peerId ? message.receiverId : message.senderId],
      (oldData: any) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          pages: oldData.pages.map((page: any, index: number) => {
            if (index === 0) {
              return {
                ...page,
                data: [message, ...page.data],
              };
            }
            return page;
          }),
        };
      }
    );

    // Update conversations cache
    queryClient.invalidateQueries({ queryKey: ['conversations'] });

    onNewMessage?.(message);
  }, [peerId, queryClient, onNewMessage]);

  const updateMessageStatus = (messages: ChatMessage[], messageId: string, status: string) =>
    messages.map((message) =>
      message.id === messageId
        ? { ...message, status }
        : message
    );

  const updatePages = (pages: any[], messageId: string, status: string) =>
    pages.map((page) => ({
      ...page,
      data: updateMessageStatus(page.data, messageId, status),
    }));

  const handleMessageStatusUpdate = useCallback(
    (data: { messageId: string; status: string }) => {
      queryClient.setQueryData(['messages', peerId], (oldData: any) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          pages: updatePages(oldData.pages, data.messageId, data.status),
        };
      });
    },
    [peerId, queryClient]
  );

  useEffect(() => {
    if (!isAuthenticated || !socketClient.isConnected) return;

    // Set up event listeners
    socketClient.onNewMessage(handleNewMessage);
    socketClient.onMessageStatusUpdate(handleMessageStatusUpdate);

    if (onTypingStart) socketClient.onTypingStart(onTypingStart);
    if (onTypingStop) socketClient.onTypingStop(onTypingStop);
    if (onUserOnline) socketClient.onUserOnline(onUserOnline);
    if (onUserOffline) socketClient.onUserOffline(onUserOffline);

    // Join chat room if peerId is provided
    if (peerId) {
      socketClient.joinChat(peerId);
    }

    return () => {
      // Clean up event listeners
      socketClient.off('new_message', handleNewMessage);
      socketClient.off('message_status_update', handleMessageStatusUpdate);

      if (onTypingStart) socketClient.off('typing_start', onTypingStart);
      if (onTypingStop) socketClient.off('typing_stop', onTypingStop);
      if (onUserOnline) socketClient.off('user_online', onUserOnline);
      if (onUserOffline) socketClient.off('user_offline', onUserOffline);

      // Leave chat room
      if (peerId) {
        socketClient.leaveChat(peerId);
      }
    };
  }, [
    isAuthenticated,
    peerId,
    handleNewMessage,
    handleMessageStatusUpdate,
    onTypingStart,
    onTypingStop,
    onUserOnline,
    onUserOffline,
  ]);

  const sendTypingStart = useCallback((targetPeerId: string) => {
    socketClient.emitTypingStart(targetPeerId);
  }, []);

  const sendTypingStop = useCallback((targetPeerId: string) => {
    socketClient.emitTypingStop(targetPeerId);
  }, []);

  return {
    isConnected: socketClient.isConnected,
    sendTypingStart,
    sendTypingStop,
  };
}
