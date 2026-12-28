"use client";

import {
  Loader2,
  RefreshCw,
  Search,
  UserCheck,
  Users,
} from "lucide-react";
import Navbar from "@/components/navbar";
import FooterSection from "@/components/landing/footer-section";
import UserOnlyGuard from "@/components/auth/user-only-guard";
import FriendConfirmModal from "@/components/friends/friend-confirm-modal";
import FriendRequestsTab from "@/components/friends/friend-requests-tab";
import FriendSearchTab from "@/components/friends/friend-search-tab";
import FriendsListTab from "@/components/friends/friends-list-tab";
import type { UseFriendsPageReturn } from "@/hooks/friends/use-friends-page";

export type FriendsViewProps = UseFriendsPageReturn;

export default function FriendsView({
  isCheckingAuth,
  activeTab,
  setActiveTab,
  requestsSubTab,
  setRequestsSubTab,
  friends,
  filteredFriends,
  onlineFriendsCount,
  friendsFilter,
  setFriendsFilter,
  receivedRequests,
  sentRequests,
  incomingCount,
  searchInput,
  setSearchInput,
  debouncedSearch,
  searchResults,
  busyUserId,
  busyRequestId,
  messagingUserId,
  confirmAction,
  isConfirmBusy,
  requestUnfriend,
  requestBlock,
  cancelConfirmAction,
  handleConfirmAction,
  handleSendFriendRequest,
  handleRespondRequest,
  handleOpenDirectChat,
  handleUnblockUser,
  isLoadingFriends,
  isLoadingReceived,
  isLoadingSent,
  isSearching,
  isFetchingAny,
  handleRefresh,
}: FriendsViewProps) {
  return (
    <UserOnlyGuard>
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 flex flex-col justify-between transition-colors duration-300">
        <Navbar />

        <main className="flex-1 pt-24 pb-20 px-4 sm:px-6 max-w-5xl w-full mx-auto">
          {isCheckingAuth ? (
            <div className="min-h-[55vh] flex flex-col items-center justify-center gap-3 text-zinc-500 dark:text-zinc-400">
              <Loader2 className="h-7 w-7 text-indigo-600 animate-spin" />
              <p className="text-sm font-semibold">Loading friends...</p>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              {/* Header + 3 Clean Tabs */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-xl border bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20 shrink-0">
                    <Users className="h-5 w-5" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                      Friends
                    </h1>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
                      Connect with friends, manage requests, and start real-time
                      conversations.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                  <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 max-w-full overflow-x-auto">
                    <button
                      type="button"
                      onClick={() => setActiveTab("friends")}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                        activeTab === "friends"
                          ? "bg-indigo-600 text-white shadow-xs"
                          : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                      }`}
                    >
                      <Users className="h-3.5 w-3.5" />
                      <span>Friends</span>
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none ${
                          activeTab === "friends"
                            ? "bg-white/20 text-white"
                            : "bg-zinc-200/80 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
                        }`}
                      >
                        {friends.length}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab("requests")}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                        activeTab === "requests"
                          ? "bg-indigo-600 text-white shadow-xs"
                          : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                      }`}
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                      <span>Requests</span>
                      {incomingCount > 0 && (
                        <span
                          className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none ${
                            activeTab === "requests"
                              ? "bg-white/25 text-white"
                              : "bg-rose-500 text-white"
                          }`}
                        >
                          {incomingCount}
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab("search")}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                        activeTab === "search"
                          ? "bg-indigo-600 text-white shadow-xs"
                          : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                      }`}
                    >
                      <Search className="h-3.5 w-3.5" />
                      <span>Find Friends</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleRefresh}
                    disabled={isFetchingAny}
                    aria-label="Refresh friends"
                    title="Refresh"
                    className="h-10 w-10 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`h-4 w-4 ${isFetchingAny ? "animate-spin" : ""}`}
                    />
                  </button>
                </div>
              </div>

              {activeTab === "friends" ? (
                <FriendsListTab
                  friends={filteredFriends}
                  totalCount={friends.length}
                  onlineCount={onlineFriendsCount}
                  filterQuery={friendsFilter}
                  onFilterChange={setFriendsFilter}
                  isLoading={isLoadingFriends}
                  messagingUserId={messagingUserId}
                  onMessage={handleOpenDirectChat}
                  onUnfriend={requestUnfriend}
                  onBlock={requestBlock}
                  onGoSearch={() => setActiveTab("search")}
                />
              ) : activeTab === "requests" ? (
                <FriendRequestsTab
                  subTab={requestsSubTab}
                  onSubTabChange={setRequestsSubTab}
                  receivedRequests={receivedRequests}
                  sentRequests={sentRequests}
                  incomingCount={incomingCount}
                  isLoadingReceived={isLoadingReceived}
                  isLoadingSent={isLoadingSent}
                  busyRequestId={busyRequestId}
                  onRespond={handleRespondRequest}
                />
              ) : (
                <FriendSearchTab
                  searchInput={searchInput}
                  onSearchInputChange={setSearchInput}
                  debouncedSearch={debouncedSearch}
                  results={searchResults}
                  isSearching={isSearching}
                  busyUserId={busyUserId}
                  busyRequestId={busyRequestId}
                  messagingUserId={messagingUserId}
                  onSendRequest={handleSendFriendRequest}
                  onRespondRequest={handleRespondRequest}
                  onMessage={handleOpenDirectChat}
                  onUnblock={handleUnblockUser}
                />
              )}
            </div>
          )}
        </main>

        <FooterSection />

        <FriendConfirmModal
          action={confirmAction}
          isBusy={isConfirmBusy}
          onCancel={cancelConfirmAction}
          onConfirm={handleConfirmAction}
        />
      </div>
    </UserOnlyGuard>
  );
}
