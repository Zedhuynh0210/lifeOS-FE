"use client";

import {
  ArrowLeft,
  Loader2,
  MessageCircle,
  PanelRight,
  Users,
} from "lucide-react";
import UserAvatar from "@/components/friends/user-avatar";
import ChatComposer from "@/components/chat/chat-composer";
import ChatLightboxModal from "@/components/chat/chat-lightbox-modal";
import ChatMediaPanel from "@/components/chat/chat-media-panel";
import ChatMessageBubble from "@/components/chat/chat-message-bubble";
import { useChatWindow } from "@/hooks/chat/use-chat-window";
import { useUserPresenceInfo } from "@/hooks/use-presence-label";
import { resolveConversationPeer } from "@/services/social-mappers";
import type { ChatConversationItem } from "@/types/social";

interface ChatWindowProps {
  conversation: ChatConversationItem | null;
  currentUserId?: string;
  onBackMobile?: () => void;
}

export default function ChatWindow({
  conversation,
  currentUserId,
  onBackMobile,
}: ChatWindowProps) {
  const peer = resolveConversationPeer(conversation, currentUserId);
  const { isOnline: peerOnline, statusLabel: peerStatusLabel } =
    useUserPresenceInfo(
      peer?.id,
      Boolean(peer?.isOnline),
      peer?.lastSeenAt
    );
  const {
    messages,
    pagination,
    isLoadingMessages,
    isLoadingOlder,
    scrollContainerRef,
    handleScroll,
    loadOlderMessages,
    draft,
    handleDraftChange,
    selectedFiles,
    handleAddFiles,
    handleRemoveFile,
    replyingTo,
    setReplyingTo,
    lightboxItem,
    setLightboxItem,
    isMediaPanelOpen,
    toggleMediaPanel,
    closeMediaPanel,
    typingUsers,
    isSending,
    openMenuMessageId,
    setOpenMenuMessageId,
    lastOwnSeenMessageId,
    handleSend,
    handleRetryMessage,
    handleRecallMessage,
    handleDeleteMessageForMe,
  } = useChatWindow(conversation, currentUserId);

  if (!conversation) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8 gap-3 bg-zinc-50/60 dark:bg-zinc-950/40">
        <div className="h-14 w-14 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
          <MessageCircle className="h-7 w-7" />
        </div>
        <h2 className="text-base font-extrabold text-zinc-900 dark:text-white">
          Select a conversation
        </h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-xs">
          Pick a friend or group from the sidebar on the left to start chatting
          in real time.
        </p>
      </div>
    );
  }

  const isGroup = conversation.type === "GROUP";
  const displayName =
    conversation.name ||
    peer?.name ||
    (isGroup ? "Group Chat" : "Direct Chat");

  return (
    <section className="relative flex-1 flex min-w-0 min-h-0 bg-zinc-50/40 dark:bg-zinc-950/30">
      <div className="flex-1 flex flex-col min-w-0 min-h-0">
        {/* Room Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/70 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {onBackMobile && (
              <button
                type="button"
                onClick={onBackMobile}
                aria-label="Back to conversations"
                className="md:hidden p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}

            {isGroup ? (
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 text-white flex items-center justify-center shrink-0 overflow-hidden">
                {conversation.avatar ? (
                  <img
                    src={conversation.avatar}
                    alt={displayName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Users className="h-5 w-5" />
                )}
              </div>
            ) : (
              <UserAvatar
                userId={peer?.id}
                name={displayName}
                avatar={conversation.avatar || peer?.avatar}
                isOnline={Boolean(peer?.isOnline)}
                lastSeenAt={peer?.lastSeenAt}
                showPresence={Boolean(peer?.id)}
                size="sm"
              />
            )}

            <div className="min-w-0">
              <h2 className="text-sm font-extrabold text-zinc-900 dark:text-white truncate">
                {displayName}
              </h2>
              <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                {isGroup ? (
                  `${conversation.participants.length || 2} members`
                ) : (
                  <span
                    className={
                      peerOnline
                        ? "text-emerald-600 dark:text-emerald-400 font-semibold"
                        : ""
                    }
                  >
                    {peerStatusLabel}
                  </span>
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleMediaPanel}
            title="Media, Files & Links"
            aria-label="Toggle Media, Files & Links panel"
            aria-pressed={isMediaPanelOpen}
            className={`h-9 w-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
              isMediaPanelOpen
                ? "border-indigo-500/40 bg-indigo-500/12 text-indigo-600 dark:text-indigo-400"
                : "border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800"
            }`}
          >
            <PanelRight className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Message Thread */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto custom-scrollbar px-4 sm:px-5 py-4 flex flex-col gap-3 min-h-0"
        >
          {pagination.hasMore && (
            <div className="flex justify-center pb-2">
              <button
                type="button"
                disabled={isLoadingOlder}
                onClick={() => void loadOlderMessages()}
                className="px-3 py-1 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-[11px] font-semibold text-zinc-500 hover:text-indigo-600 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {isLoadingOlder && <Loader2 className="h-3 w-3 animate-spin" />}
                <span>
                  {isLoadingOlder
                    ? "Loading older messages..."
                    : "Load older messages"}
                </span>
              </button>
            </div>
          )}

          {isLoadingMessages ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-2 text-zinc-400">
              <Loader2 className="h-6 w-6 text-indigo-500 animate-spin" />
              <span className="text-xs font-medium">Loading messages...</span>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-2 py-12">
              <p className="text-sm font-bold text-zinc-700 dark:text-zinc-200">
                Say hello to {displayName}!
              </p>
              <p className="text-xs text-zinc-400">
                Send a message, photo, video, or file below to start chatting.
              </p>
            </div>
          ) : (
            messages.map((msg, idx) => {
              const isOwn = Boolean(
                currentUserId && msg.senderId === currentUserId
              );
              const prevMsg = idx > 0 ? messages[idx - 1] : null;
              const showSenderName =
                !prevMsg ||
                prevMsg.senderId !== msg.senderId ||
                prevMsg.messageType === "SYSTEM";

              return (
                <ChatMessageBubble
                  key={msg.id}
                  message={msg}
                  isOwn={isOwn}
                  isGroup={isGroup}
                  showSenderName={showSenderName}
                  isSeenIndicator={msg.id === lastOwnSeenMessageId}
                  isMenuOpen={openMenuMessageId === msg.id}
                  onToggleMenu={() =>
                    setOpenMenuMessageId((prev) =>
                      prev === msg.id ? null : msg.id
                    )
                  }
                  onCloseMenu={() => setOpenMenuMessageId(null)}
                  onReply={setReplyingTo}
                  onRecall={handleRecallMessage}
                  onDeleteForMe={handleDeleteMessageForMe}
                  onRetry={handleRetryMessage}
                  onOpenLightbox={setLightboxItem}
                />
              );
            })
          )}
        </div>

        {/* Multi-file Composer */}
        <ChatComposer
          draft={draft}
          onDraftChange={handleDraftChange}
          selectedFiles={selectedFiles}
          onAddFiles={handleAddFiles}
          onRemoveFile={handleRemoveFile}
          replyingTo={replyingTo}
          onCancelReply={() => setReplyingTo(null)}
          typingUsers={typingUsers}
          isSending={isSending}
          onSend={handleSend}
        />
      </div>

      {/* Right Panel: Media, Files & Links */}
      <ChatMediaPanel
        conversationId={conversation.id}
        isOpen={isMediaPanelOpen}
        onClose={closeMediaPanel}
        onOpenLightbox={setLightboxItem}
      />

      <ChatLightboxModal
        item={lightboxItem}
        onClose={() => setLightboxItem(null)}
      />
    </section>
  );
}
