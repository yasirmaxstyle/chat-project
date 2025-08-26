'use client';

import { useState, useRef, useEffect } from 'react';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useInView } from 'react-intersection-observer';
import { Send, Paperclip } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageBubble } from './message-bubble';
import { TypingIndicator } from './typing-indicator';
import { apiClient } from '@/lib/api';
import { useChatSocket } from '@/hooks/use-chat-socket';
import { useAuth } from '@/hooks/use-auth';
import { debounce } from '@/lib/utils';
import type { ChatMessage, TypingIndicator as TypingIndicatorType } from '@/types';
import { toast } from 'sonner';

interface ChatWindowProps {
  peerId: string;
}

export function ChatWindow({ peerId }: Readonly<ChatWindowProps>) {
  const [message, setMessage] = useState('');
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());
  const [optimisticMessages, setOptimisticMessages] = useState<ChatMessage[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { ref: loadMoreRef, inView } = useInView();

  // Fetch messages with infinite scroll
  const {
    data: messagesData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useInfiniteQuery({
    queryKey: ['messages', peerId],
    queryFn: ({ pageParam = 1 }) => apiClient.getMessages(peerId, pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const { page, hasMore } = lastPage.data;
      return hasMore ? page + 1 : undefined;
    },
    select: (data) => ({
      pages: data.pages,
      pageParams: data.pageParams,
    }),
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: (content: string) => apiClient.sendMessage({
      receiverId: peerId,
      content,
      type: 'text',
    }),
    onMutate: async (content) => {
      // Create optimistic message
      const optimisticMessage: ChatMessage = {
        id: `temp-${Date.now()}`,
        senderId: user!.id,
        receiverId: peerId,
        content,
        type: 'text',
        status: 'sending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      setOptimisticMessages(prev => [optimisticMessage, ...prev]);
      return { optimisticMessage };
    },
    onSuccess: (response, content, context) => {
      // Remove optimistic message and add real message
      setOptimisticMessages(prev =>
        prev.filter(msg => msg.id !== context?.optimisticMessage.id)
      );

      // Update messages cache
      queryClient.setQueryData(['messages', peerId], (oldData: any) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          pages: oldData.pages.map((page: any, index: number) => {
            if (index === 0) {
              return {
                ...page,
                data: [response.data, ...page.data],
              };
            }
            return page;
          }),
        };
      });
    },
    onError: (error, content, context) => {
      // Remove optimistic message and show error
      setOptimisticMessages(prev =>
        prev.filter(msg => msg.id !== context?.optimisticMessage.id)
      );
      toast.error('Failed to send message');
    },
  });

  // Socket event handlers
  const handleTypingStart = (data: TypingIndicatorType) => {
    if (data.userId !== user?.id) {
      setTypingUsers(prev => new Set(prev).add(data.userId));
    }
  };

  const handleTypingStop = (data: TypingIndicatorType) => {
    setTypingUsers(prev => {
      const newSet = new Set(prev);
      newSet.delete(data.userId);
      return newSet;
    });
  };

  // Set up socket connection
  const { sendTypingStart, sendTypingStop } = useChatSocket({
    peerId,
    onTypingStart: handleTypingStart,
    onTypingStop: handleTypingStop,
  });

  // Debounced typing indicators
  const debouncedTypingStop = debounce(() => {
    sendTypingStop(peerId);
  }, 1000);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessage(e.target.value);

    if (e.target.value.trim()) {
      sendTypingStart(peerId);
      debouncedTypingStop();
    } else {
      sendTypingStop(peerId);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();

    if (!message.trim()) return;

    sendMessageMutation.mutate(message.trim());
    setMessage('');
    sendTypingStop(peerId);
  };

  // Load more messages when scrolling to top
  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Auto-scroll to bottom for new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [optimisticMessages]);

  // Mark messages as read when window is focused
  useEffect(() => {
    const markAsRead = () => {
      apiClient.markMessagesAsRead(peerId).catch(console.error);
    };

    window.addEventListener('focus', markAsRead);
    markAsRead(); // Mark as read immediately

    return () => window.removeEventListener('focus', markAsRead);
  }, [peerId]);

  // Combine real messages with optimistic messages
  const allMessages = [
    ...optimisticMessages,
    ...(messagesData?.pages.flatMap(page => page.data.data) || []),
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {/* Load more indicator */}
          {hasNextPage && (
            <div ref={loadMoreRef} className="text-center py-2">
              {isFetchingNextPage ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary mx-auto"></div>
              ) : (
                <Button variant="ghost" size="sm" onClick={() => fetchNextPage()}>
                  Load more messages
                </Button>
              )}
            </div>
          )}

          {/* Messages */}
          {allMessages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              isOwn={msg.senderId === user?.id}
            />
          ))}

          {/* Typing indicator */}
          {typingUsers.size > 0 && (
            <TypingIndicator userIds={Array.from(typingUsers)} />
          )}

          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Message input */}
      <div className="border-t p-4">
        <form onSubmit={handleSendMessage} className="flex items-center space-x-2">
          <Button type="button" variant="ghost" size="sm">
            <Paperclip className="h-4 w-4" />
          </Button>

          <Input
            ref={inputRef}
            value={message}
            onChange={handleInputChange}
            placeholder="Type a message..."
            className="flex-1"
            disabled={sendMessageMutation.isPending}
          />

          <Button
            type="submit"
            size="sm"
            disabled={!message.trim() || sendMessageMutation.isPending}
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
