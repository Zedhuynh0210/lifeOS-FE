"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import Navbar from "@/components/navbar";
import UserOnlyGuard from "@/components/auth/user-only-guard";
import ChatSidebar from "@/components/chat/chat-sidebar";
import ChatWindow from "@/components/chat/chat-window";
import CreateGroupModal from "@/components/chat/create-group-modal";
import type { UseChatPageReturn } from "@/hooks/chat/use-chat-page";

export type ChatViewProps = UseChatPageReturn;

export default function ChatView({
  isCheckingAuth,
  currentUserId,
  filteredConversations,
  activeConversation,
  selectedConversationId,
  totalUnreadCount,
  sidebarSearch,
  setSidebarSearch,
  handleSelectConversation,
  handleCloseActiveConversation,
  isLoadingConversations,
  isFetchingConversations,
  handleRefreshConversations,
  isCreateGroupOpen,
  openCreateGroupModal,
  closeCreateGroupModal,
  friends,
  isLoadingFriends,
  isCreatingGroup,
  handleCreateGroup,
}: ChatViewProps) {
  const [mobileShowThread, setMobileShowThread] = useState(false);

  const onSelectConv = (id: string) => {
    handleSelectConversation(id);
    setMobileShowThread(true);
  };

  return (
    <UserOnlyGuard>
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 flex flex-col transition-colors duration-300">
        <Navbar />

        <main className="flex-1 pt-20 pb-6 px-3 sm:px-6 max-w-7xl w-full mx-auto flex flex-col min-h-0">
          {isCheckingAuth ? (
            <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-zinc-500 dark:text-zinc-400">
              <Loader2 className="h-7 w-7 text-indigo-600 animate-spin" />
              <p className="text-sm font-semibold">Loading messages...</p>
            </div>
          ) : (
            <div className="flex-1 h-[calc(100dvh-6.5rem)] sm:h-[calc(100dvh-7.5rem)] max-h-[calc(100dvh-6.5rem)] sm:max-h-[calc(100dvh-7.5rem)] rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60 shadow-sm overflow-hidden flex flex-col md:flex-row">
              <div
                className={`${
                  mobileShowThread ? "hidden md:flex" : "flex"
                } min-h-0 w-full md:w-auto`}
              >
                <ChatSidebar
                  conversations={filteredConversations}
                  currentUserId={currentUserId}
                  selectedConversationId={selectedConversationId}
                  totalUnreadCount={totalUnreadCount}
                  searchQuery={sidebarSearch}
                  onSearchChange={setSidebarSearch}
                  isLoading={isLoadingConversations}
                  isFetching={isFetchingConversations}
                  onSelectConversation={onSelectConv}
                  onRefresh={handleRefreshConversations}
                  onOpenCreateGroup={openCreateGroupModal}
                />
              </div>

              <div
                className={`${
                  mobileShowThread ? "flex" : "hidden md:flex"
                } flex-1 min-w-0 min-h-0`}
              >
                <ChatWindow
                  conversation={activeConversation}
                  currentUserId={currentUserId}
                  onBackMobile={() => setMobileShowThread(false)}
                  onLeaveGroupComplete={() => {
                    handleCloseActiveConversation();
                    setMobileShowThread(false);
                  }}
                />
              </div>
            </div>
          )}
        </main>

        <CreateGroupModal
          open={isCreateGroupOpen}
          friends={friends}
          isLoadingFriends={isLoadingFriends}
          isSubmitting={isCreatingGroup}
          onClose={closeCreateGroupModal}
          onSubmit={handleCreateGroup}
        />
      </div>
    </UserOnlyGuard>
  );
}
