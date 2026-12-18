"use client";

import Link from "next/link";
import {
  MessageSquarePlus,
  RefreshCw,
  Search,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import UserAvatar from "@/components/friends/user-avatar";
import {
  getLastMessagePreviewText,
  resolveConversationPeer,
} from "@/services/social-mappers";
import { formatVnDate, getVnDateKey } from "@/lib/date";
import type { ChatConversationItem } from "@/types/social";

interface ChatSidebarProps {
  conversations: ChatConversationItem[];
  currentUserId?: string;
  selectedConversationId: string | null;
  totalUnreadCount: number;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  isLoading: boolean;
  isFetching: boolean;
  onSelectConversation: (conversationId: string) => void;
  onRefresh: () => void;
  onOpenCreateGroup: () => void;
}

function formatConversationTime(isoStr?: string): string {
  if (!isoStr) return "";
  const parsed = new Date(isoStr);
  if (Number.isNaN(parsed.getTime())) return "";
  const todayKey = getVnDateKey(new Date());
  const itemKey = getVnDateKey(parsed);
  if (itemKey === todayKey) {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Ho_Chi_Minh",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(parsed);
  }
  const full = formatVnDate(isoStr);
  return full.slice(0, 5);
}

export default function ChatSidebar({
  conversations,
  currentUserId,
  selectedConversationId,
  totalUnreadCount,
  searchQuery,
  onSearchChange,
  isLoading,
  isFetching,
  onSelectConversation,
  onRefresh,
  onOpenCreateGroup,
}: ChatSidebarProps) {
  return (
    <aside className="w-full md:w-80 lg:w-96 shrink-0 border-b md:border-b-0 md:border-r border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/70 flex flex-col min-h-0">
      {/* Header */}
      <div className="p-4 border-b border-zinc-100 dark:border-zinc-800/80 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <h1 className="text-lg font-extrabold tracking-tight text-zinc-900 dark:text-white">
              Messages
            </h1>
            {totalUnreadCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold leading-none">
                {totalUnreadCount > 99 ? "99+" : totalUnreadCount}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onRefresh}
              disabled={isFetching}
              aria-label="Refresh conversations"
              title="Refresh"
              className="h-8 w-8 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`}
              />
            </button>
            <button
              type="button"
              onClick={onOpenCreateGroup}
              className="h-8 px-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs shadow-indigo-600/20 transition-colors cursor-pointer"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" />
              <span>New Group</span>
            </button>
          </div>
        </div>

        {/* Search Conversations */}
        <div className="relative">
          <Search className="h-3.5 w-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search conversations..."
            className="w-full h-9 pl-8.5 pr-8 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
        {isLoading ? (
          <div className="space-y-2 p-1 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-16 rounded-xl bg-zinc-100 dark:bg-zinc-800/60"
              />
            ))}
          </div>
        ) : conversations.length === 0 ? (
          <div className="py-12 px-4 text-center flex flex-col items-center gap-2.5">
            <div className="h-11 w-11 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
              <Users className="h-5 w-5" />
            </div>
            <p className="text-xs font-bold text-zinc-700 dark:text-zinc-200">
              {searchQuery.trim()
                ? "No matching conversations"
                : "No conversations yet"}
            </p>
            <p className="text-[11px] text-zinc-400 max-w-[220px]">
              {searchQuery.trim()
                ? "Try a different keyword."
                : "Start a 1-on-1 chat from Friends or create a group chat."}
            </p>
            {!searchQuery.trim() && (
              <Link
                href="/friends"
                className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Go to Friends</span>
              </Link>
            )}
          </div>
        ) : (
          conversations.map((conv) => {
            const isSelected = conv.id === selectedConversationId;
            const isGroup = conv.type === "GROUP";
            const peer = resolveConversationPeer(conv, currentUserId);
            const displayName =
              conv.name || peer?.name || (isGroup ? "Group Chat" : "Chat");
            const timeLabel = formatConversationTime(
              conv.lastMessage?.createdAt || conv.updatedAt
            );
            const hasUnread = conv.unreadCount > 0;

            return (
              <button
                key={conv.id}
                type="button"
                onClick={() => onSelectConversation(conv.id)}
                className={`w-full text-left rounded-xl p-2.5 flex items-center gap-3 transition-all cursor-pointer ${
                  isSelected
                    ? "bg-indigo-500/12 dark:bg-indigo-500/20 border border-indigo-500/30"
                    : "border border-transparent hover:bg-zinc-100/80 dark:hover:bg-zinc-800/60"
                }`}
              >
                {isGroup ? (
                  <div className="h-11 w-11 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 text-white flex items-center justify-center shrink-0 overflow-hidden shadow-xs">
                    {conv.avatar ? (
                      <img
                        src={conv.avatar}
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
                    avatar={conv.avatar || peer?.avatar}
                    isOnline={Boolean(peer?.isOnline)}
                    lastSeenAt={peer?.lastSeenAt}
                    showPresence={Boolean(peer?.id)}
                  />
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className={`text-xs truncate ${
                          hasUnread
                            ? "font-extrabold text-zinc-950 dark:text-white"
                            : "font-bold text-zinc-800 dark:text-zinc-100"
                        }`}
                      >
                        {displayName}
                      </span>
                      {isGroup && (
                        <span className="px-1.5 py-0.5 rounded-md bg-violet-500/12 text-violet-600 dark:text-violet-400 text-[9px] font-bold uppercase shrink-0">
                          Group
                        </span>
                      )}
                    </div>
                    {timeLabel && (
                      <span className="text-[10px] font-medium text-zinc-400 shrink-0">
                        {timeLabel}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 mt-1">
                    <p
                      className={`text-[11px] truncate ${
                        conv.lastMessage?.isDeleted
                          ? "italic text-zinc-400"
                          : hasUnread
                            ? "font-semibold text-zinc-700 dark:text-zinc-200"
                            : "text-zinc-500 dark:text-zinc-400"
                      }`}
                    >
                      {conv.lastMessage
                        ? getLastMessagePreviewText(
                            conv.lastMessage.content,
                            conv.lastMessage.messageType,
                            conv.lastMessage.isDeleted,
                            conv.lastMessage.callInfo
                          ) || "No messages yet"
                        : "No messages yet"}
                    </p>

                    {hasUnread && (
                      <span className="px-1.5 min-w-[20px] h-5 rounded-full bg-rose-500 text-white text-[10px] font-extrabold inline-flex items-center justify-center shrink-0">
                        {conv.unreadCount > 99 ? "99+" : conv.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}
