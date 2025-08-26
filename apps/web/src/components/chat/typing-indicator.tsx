'use client';

interface TypingIndicatorProps {
  userIds: string[];
}

export function TypingIndicator({ userIds }: TypingIndicatorProps) {
  if (userIds.length === 0) return null;

  return (
    <div className="flex items-center space-x-2">
      <div className="flex items-center space-x-1 px-3 py-2 bg-muted rounded-lg">
        <div className="typing-dots">
          <div className="typing-dot"></div>
          <div className="typing-dot"></div>
          <div className="typing-dot"></div>
        </div>
        <span className="text-xs text-muted-foreground ml-2">
          {userIds.length === 1 ? 'Someone is typing...' : `${userIds.length} people are typing...`}
        </span>
      </div>
    </div>
  );
}
