"use client";

import { Loader2, MessageCircle } from "lucide-react";
import AddGroupMembersModal from "@/components/chat/add-group-members-modal";
import ChatComposer from "@/components/chat/chat-composer";
import ChatLightboxModal from "@/components/chat/chat-lightbox-modal";
import ChatMediaPanel from "@/components/chat/chat-media-panel";
import ChatMessageBubble from "@/components/chat/chat-message-bubble";
import ChatWindowHeader from "@/components/chat/chat-window-header";
import GroupActionConfirmModal from "@/components/chat/group-action-confirm-modal";
import { useChatWindow } from "@/hooks/chat/use-chat-window";
import { useGroupMembers } from "@/hooks/chat/use-group-members";
import { useActiveConversationCallQuery } from "@/hooks/queries/use-call-query";
import { useCallActions } from "@/hooks/use-call-actions";
import { useCallStore } from "@/hooks/use-call-store";
import { useUserPresenceInfo } from "@/hooks/use-presence-label";
import { resolveConversationPeer } from "@/services/social-mappers";
import type { CallSessionItem, CallType } from "@/types/call";
import type { ChatConversationItem } from "@/types/social";

interface ChatWindowProps {
  conversation: ChatConversationItem | null;
  currentUserId?: string;
  onBackMobile?: () => void;
  onLeaveGroupComplete?: () => void;
}

export default function ChatWindow({
  conversation,
  currentUserId,
  onBackMobile,
  onLeaveGroupComplete,
}: ChatWindowProps) {
  const peer = resolveConversationPeer(conversation, currentUserId);
  const { isOnline: peerOnline, statusLabel: peerStatusLabel } =
    useUserPresenceInfo(peer?.id, Boolean(peer?.isOnline), peer?.lastSeenAt);

  const { activeCall } = useCallStore();
  const { isBusy: isCallBusy, startCall, joinActiveCall } = useCallActions();
  const { data: activeConversationCall = null } =
    useActiveConversationCallQuery(conversation?.id, Boolean(conversation?.id));
  const groupMembers = useGroupMembers(
    conversation,
    currentUserId,
    onLeaveGroupComplete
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
    maxChatFiles,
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
  const callMeta = {
    conversationId: conversation.id,
    conversationName: displayName,
    peerAvatar: conversation.avatar || peer?.avatar,
    isGroup,
  };

  const handleStartCall = (callType: CallType) => {
    void startCall(callMeta, callType);
  };

  const handleJoinActiveCall = (call: CallSessionItem) => {
    void joinActiveCall(call.id, { ...callMeta, callType: call.callType });
  };

  const isAlreadyInThisCall = Boolean(
    activeCall &&
      activeConversationCall &&
      activeCall.callId === activeConversationCall.id
  );

  return (
    <section className="relative flex-1 flex min-w-0 min-h-0 bg-zinc-50/40 dark:bg-zinc-950/30">
      <div className="flex-1 flex flex-col min-w-0 min-h-0">
        <ChatWindowHeader
          conversation={conversation}
          peer={peer}
          displayName={displayName}
          isGroup={isGroup}
          peerOnline={peerOnline}
          peerStatusLabel={peerStatusLabel}
          isMediaPanelOpen={isMediaPanelOpen}
          onToggleMediaPanel={toggleMediaPanel}
          onOpenAddMembers={isGroup ? groupMembers.openAddModal : undefined}
          onBackMobile={onBackMobile}
          activeConversationCall={activeConversationCall}
          isAlreadyInThisCall={isAlreadyInThisCall}
          isCallBusy={isCallBusy}
          onStartAudioCall={() => handleStartCall("AUDIO")}
          onStartVideoCall={() => handleStartCall("VIDEO")}
          onJoinActiveCall={handleJoinActiveCall}
        />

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
                prevMsg.messageType === "SYSTEM" ||
                prevMsg.messageType === "CALL";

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
                  onCallBack={handleStartCall}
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
          maxFiles={maxChatFiles}
          onAddFiles={handleAddFiles}
          onRemoveFile={handleRemoveFile}
          replyingTo={replyingTo}
          onCancelReply={() => setReplyingTo(null)}
          typingUsers={typingUsers}
          isSending={isSending}
          onSend={handleSend}
        />
      </div>

      {/* Right Panel: Group Info / Media, Files & Links */}
      <ChatMediaPanel
        conversation={conversation}
        currentUserId={currentUserId}
        isOpen={isMediaPanelOpen}
        onClose={closeMediaPanel}
        onOpenLightbox={setLightboxItem}
        isCurrentUserAdmin={groupMembers.isCurrentUserAdmin}
        removingMemberId={groupMembers.removingMemberId}
        isLeaving={groupMembers.isLeaving}
        isDisbanding={groupMembers.isDisbanding}
        onOpenAddMembers={groupMembers.openAddModal}
        onOpenDisbandModal={groupMembers.requestDisbandGroup}
        onRemoveMember={groupMembers.requestRemoveMember}
        onLeaveGroup={groupMembers.requestLeaveGroup}
      />

      {isGroup && (
        <>
          <AddGroupMembersModal
            open={groupMembers.isAddModalOpen}
            groupName={displayName}
            friends={groupMembers.eligibleFriends}
            isLoadingFriends={groupMembers.isLoadingFriends}
            isSubmitting={groupMembers.isAddingMembers}
            onClose={groupMembers.closeAddModal}
            onSubmit={groupMembers.handleAddMembers}
          />
          <GroupActionConfirmModal
            action={groupMembers.pendingAction}
            groupName={displayName}
            isSubmitting={groupMembers.isActionSubmitting}
            onClose={groupMembers.closeActionModal}
            onConfirm={() => void groupMembers.confirmPendingAction()}
          />
        </>
      )}

      <ChatLightboxModal
        item={lightboxItem}
        onClose={() => setLightboxItem(null)}
      />
    </section>
  );
}
