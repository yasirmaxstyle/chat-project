'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { formatMessageTime } from '@/lib/utils';
import type { Conversation, User } from '@/types';

interface ConversationItemProps {
  conversation: Conversation;
  participant: User;
  isSelected: boolean;
  onClick: () => void;
}

export function ConversationItem({
  conversation,
  participant,
  isSelected,
  onClick,
}: Readonly<ConversationItemProps>) {
  return (
    <button
      className={`flex items-center space-x-3 p-3 rounded-lg cursor-pointer transition-colors hover:bg-muted/50 ${isSelected ? 'bg-muted' : ''
        }`}
      onClick={onClick}
    >
      <div className="relative">
        <Avatar className="h-10 w-10">
          <AvatarImage src={participant.avatar || "/placeholder.svg"} alt={participant.name} />
          <AvatarFallback>
            {participant.name.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        {/* Online indicator could go here */}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <h3 className="font-medium truncate">{participant.name}</h3>
          {conversation.lastMessage && (
            <span className="text-xs text-muted-foreground">
              {formatMessageTime(conversation.lastMessage.createdAt)}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground truncate">
            {conversation.lastMessage?.content || 'No messages yet'}
          </p>
          {conversation.unreadCount > 0 && (
            <Badge variant="default" className="ml-2 h-5 min-w-[20px] text-xs">
              {conversation.unreadCount > 99 ? '99+' : conversation.unreadCount}
            </Badge>
          )}
        </div>
      </div>
    </button>
  );
}
