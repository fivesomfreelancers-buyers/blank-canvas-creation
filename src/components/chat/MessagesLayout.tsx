import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import ConversationList from './ConversationList';
import ChatArea from './ChatArea';
import { useIsMobile } from '@/hooks/use-mobile';
import type { useConversations } from '@/hooks/useConversations';

interface MessagesLayoutProps {
  chat: ReturnType<typeof useConversations>;
  /** Height of the desktop chat grid */
  heightClass?: string;
}

/**
 * Responsive messages layout.
 * - Desktop: conversation list + chat side by side.
 * - Mobile: WhatsApp-style — the list fills the screen, and selecting a
 *   conversation swaps to a full-width chat view with a back button.
 */
const MessagesLayout: React.FC<MessagesLayoutProps> = ({ chat, heightClass = '' }) => {
  const isMobile = useIsMobile();
  const showChat = !!chat.selectedConversationId;

  useEffect(() => {
    if (!isMobile || !showChat) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = overflow; };
  }, [isMobile, showChat]);

  if (isMobile) {
    if (showChat) {
      return createPortal(
        <div className="fixed inset-0 z-40 flex h-[100dvh] w-full flex-col overflow-hidden bg-card pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]" aria-label="Conversation">
          <ChatArea
            selectedConvo={chat.selectedConvo}
            messages={chat.messages}
            currentUserId={chat.currentUserId}
            selectedKind={chat.selectedKind}
            newMessage={chat.newMessage}
            setNewMessage={chat.setNewMessage}
            showEmojis={chat.showEmojis}
            setShowEmojis={chat.setShowEmojis}
            uploadingImage={chat.uploadingImage}
            partnerTyping={chat.partnerTyping}
            messagesEndRef={chat.messagesEndRef}
            fileInputRef={chat.fileInputRef}
            handleSend={chat.handleSend}
            handleImageUpload={chat.handleImageUpload}
            deleteMessage={chat.deleteMessage}
            replaceAttachment={chat.replaceAttachment}
            onBack={chat.clearSelection}
          />
        </div>,
        document.body,
      );
    }

    return (
      <div className="mobile-screen min-h-[26rem] flex flex-col w-full overflow-hidden h-[calc(100dvh-4rem)]">
          <ConversationList
            conversations={chat.conversations}
            selectedConversationId={chat.selectedConversationId}
            searchQuery={chat.searchQuery}
            setSearchQuery={chat.setSearchQuery}
            onSelect={chat.selectConversation}
          />
      </div>
    );
  }

  return (
    <div className={`grid grid-cols-1 lg:grid-cols-[360px_1fr] xl:grid-cols-[400px_1fr] overflow-hidden border-y bg-card h-[calc(100dvh-4rem)] min-h-[560px] [&>*]:min-h-0 ${heightClass}`}>
      <ConversationList
        conversations={chat.conversations}
        selectedConversationId={chat.selectedConversationId}
        searchQuery={chat.searchQuery}
        setSearchQuery={chat.setSearchQuery}
        onSelect={chat.selectConversation}
      />
      <ChatArea
        selectedConvo={chat.selectedConvo}
        messages={chat.messages}
        currentUserId={chat.currentUserId}
        selectedKind={chat.selectedKind}
        newMessage={chat.newMessage}
        setNewMessage={chat.setNewMessage}
        showEmojis={chat.showEmojis}
        setShowEmojis={chat.setShowEmojis}
        uploadingImage={chat.uploadingImage}
        partnerTyping={chat.partnerTyping}
        messagesEndRef={chat.messagesEndRef}
        fileInputRef={chat.fileInputRef}
        handleSend={chat.handleSend}
        handleImageUpload={chat.handleImageUpload}
        deleteMessage={chat.deleteMessage}
        replaceAttachment={chat.replaceAttachment}
      />
    </div>
  );
};

export default MessagesLayout;
