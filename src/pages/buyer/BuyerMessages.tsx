import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useConversations } from '@/hooks/useConversations';
import MessagesLayout from '@/components/chat/MessagesLayout';

const BuyerMessages = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const chat = useConversations('dm');

  // Fivesom Support and News now live in the Help Center; old links to them land there.
  useEffect(() => {
    const targetId = location.state?.openConversationId || new URLSearchParams(location.search).get('c');
    const system = targetId ? chat.systemConversations.find(c => c.conversationId === targetId) : undefined;
    if (system) navigate(`/buyer/dashboard?section=help&tab=${system.kind}`, { replace: true });
  }, [location.state, location.search, chat.systemConversations.length]);

  useEffect(() => {
    chat.fetchConversations();
  }, [location.state]);

  // Auto-open conversation when navigated with state
  useEffect(() => {
    if (chat.conversations.length === 0) return;
    const search = new URLSearchParams(location.search);
    const targetId = location.state?.openConversationId || search.get('c') || undefined;
    const partnerId = location.state?.partnerId || search.get('u') || undefined;
    if (targetId === chat.selectedConversationId) return;
    if (targetId) {
      const match = chat.conversations.find(c => c.conversationId === targetId);
      if (match) { chat.selectConversation(match.conversationId, match.partnerId); return; }
    }
    if (partnerId) {
      const match = chat.conversations.find(c => c.partnerId === partnerId);
      if (match) { chat.selectConversation(match.conversationId, match.partnerId); return; }
    }
    if (!chat.selectedConversationId && location.state?.openConversation && window.innerWidth >= 768) {
      const first = chat.conversations[0];
      chat.selectConversation(first.conversationId, first.partnerId);
    }
  }, [location.state, location.search, chat.conversations, chat.selectedConversationId]);

  return (
    <div className="bg-background -m-4 sm:-m-6 lg:-m-8">
      <div className="w-full">
        {chat.loading ? (
          <div className="text-center py-12 text-muted-foreground">Loading messages...</div>
        ) : (
          <MessagesLayout chat={chat} />
        )}
      </div>
    </div>
  );
};

export default BuyerMessages;
