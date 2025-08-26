'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { formatMessageTime } from '@/lib/utils';
import { Check, CheckCheck, Clock } from 'lucide-react';
import type { ChatMessage } from '@/types';

interface MessageBubbleProps {
  message: ChatMessage;
  isOwn: boolean;
}

export function MessageBubble({ message, isOwn }: MessageBubbleProps) {
  const getStatusIcon = () => {
    switch (message.status) {
      case 'sending':
        return <Clock className="h-3 w-3 text-muted-foreground" />;
      case 'sent':
        return <Check className="h-3 w-3 text-muted-foreground" />;
      case 'delivered':
        return <CheckCheck className="h-3 w-3 text-muted-foreground" />;
      case 'read':
        return <CheckCheck className="h-3 w-3 text-primary" />;
      default:
        return null;
    }
  };

  return (
    <div className={`flex items-end space-x-2 message-bubble ${isOwn ? 'flex-row-reverse space-x-reverse' : ''}`}>
      {!isOwn && (
        <Avatar className="h-6 w-6">
          <AvatarImage src="/placeholder.svg" alt="User" />
          <AvatarFallback className="text-xs">U</AvatarFallback>
        </Avatar>
      )}
      
      <div className={`max-w-xs lg:max-w-md px-3 py-2 rounded-lg ${
        isOwn 
          ? 'bg-primary text-primary-foreground' 
          : 'bg-muted'
      }`}>
        <p className="text-sm">{message.content}</p>
        
        <div className={`flex items-center justify-end space-x-1 mt-1 ${
          isOwn ? 'text-primary-foreground/70' : 'text-muted-foreground'
        }`}>
          <span className="text-xs">
            {formatMessageTime(message.createdAt)}
          </span>
          {isOwn && getStatusIcon()}
        </div>
      </div>
    </div>
  );
}
