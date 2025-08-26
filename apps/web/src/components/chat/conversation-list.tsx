'use client';

import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ConversationItem } from './conversation-item';
import { apiClient } from '@/lib/api';
import { useState } from 'react';
import { debounce } from '@/lib/utils';

interface ConversationListProps {
  selectedPeerId: string | null;
  onSelectConversation: (peerId: string) => void;
}

export function ConversationList({ selectedPeerId, onSelectConversation }: Readonly<ConversationListProps>) {
  const [searchQuery, setSearchQuery] = useState('');

  const { data: conversations, isLoading } = useQuery({
    queryKey: ['conversations'],
    queryFn: () => apiClient.getConversations(),
    select: (response) => response.data,
  });

  const debouncedSearch = debounce((query: string) => {
    setSearchQuery(query);
  }, 300);

  const filteredConversations = conversations?.filter((conversation) =>
    conversation.participants.some((participant) =>
      participant.name.toLowerCase().includes(searchQuery.toLowerCase())
    )
  );

  if (isLoading) {
    return (
      <div className="p-4">
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={`conversation-list`} className="flex items-center space-x-3 animate-pulse">
              <div className="h-10 w-10 bg-muted rounded-full" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-muted rounded w-3/4" />
                <div className="h-3 bg-muted rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search conversations..."
            className="pl-10"
            onChange={(e) => debouncedSearch(e.target.value)}
          />
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2">
          {filteredConversations?.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>No conversations yet</p>
              <p className="text-sm">Start chatting to see your conversations here</p>
            </div>
          ) : (
            <div className="space-y-1">
              {filteredConversations?.map((conversation) => {
                const otherParticipant = conversation.participants.find(
                  (p) => p.id !== selectedPeerId
                );
                if (!otherParticipant) return null;

                return (
                  <ConversationItem
                    key={conversation.id}
                    conversation={conversation}
                    participant={otherParticipant}
                    isSelected={selectedPeerId === otherParticipant.id}
                    onClick={() => onSelectConversation(otherParticipant.id)}
                  />
                );
              })}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
