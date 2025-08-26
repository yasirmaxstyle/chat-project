'use client';

import { useState } from 'react';
import { ConversationList } from '@/components/chat/conversation-list';
import { ChatWindow } from '@/components/chat/chat-window';
import { ChatHeader } from '@/components/chat/chat-header';

export default function ChatPage() {
  const [selectedPeerId, setSelectedPeerId] = useState<string | null>(null);

  return (
    <div className="h-screen flex flex-col">
      <ChatHeader />
      <div className="flex-1 flex overflow-hidden">
        <div className="w-80 border-r bg-card">
          <ConversationList
            selectedPeerId={selectedPeerId}
            onSelectConversation={setSelectedPeerId}
          />
        </div>
        <div className="flex-1">
          {selectedPeerId ? (
            <ChatWindow peerId={selectedPeerId} />
          ) : (
            <div className="h-full flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <h3 className="text-lg font-semibold mb-2">Welcome to Youapp</h3>
                <p>Select a conversation to start chatting</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
