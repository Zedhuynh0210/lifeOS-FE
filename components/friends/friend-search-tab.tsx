"use client";

import {
  Check,
  Clock,
  Loader2,
  MessageCircle,
  Search,
  ShieldOff,
  UserPlus,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import UserAvatar from "@/components/friends/user-avatar";
import type { FriendSearchUser, RespondFriendAction } from "@/types/social";

interface FriendSearchTabProps {
  searchInput: string;
  onSearchInputChange: (val: string) => void;
  debouncedSearch: string;
  results: FriendSearchUser[];
  isSearching: boolean;
  busyUserId: string | null;
  busyRequestId: string | null;
  messagingUserId: string | null;
  onSendRequest: (recipientId: string, name: string) => void;
  onRespondRequest: (
    friendshipId: string,
    action: RespondFriendAction,
    name: string
  ) => void;
  onMessage: (participantId: string, name: string) => void;
  onUnblock: (userId: string, name: string) => void;
}

export default function FriendSearchTab({
  searchInput,
  onSearchInputChange,
  debouncedSearch,
  results,
  isSearching,
  busyUserId,
  busyRequestId,
  messagingUserId,
  onSendRequest,
  onRespondRequest,
  onMessage,
  onUnblock,
}: FriendSearchTabProps) {
  const needsMoreChars = searchInput.trim().length < 2;

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/70 p-4">
        <div className="relative">
          <Search className="h-4 w-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => onSearchInputChange(e.target.value)}
            placeholder="Search people by name or email (min. 2 characters)..."
            className="w-full h-11 pl-10 pr-10 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 text-sm font-medium text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
          />
          {isSearching ? (
            <Loader2 className="h-4 w-4 text-indigo-500 animate-spin absolute right-3.5 top-1/2 -translate-y-1/2" />
          ) : searchInput ? (
            <button
              type="button"
              onClick={() => onSearchInputChange("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>
        <p className="text-[11px] text-zinc-400 mt-2">
          Type at least 2 characters to find LifeOS users and manage your
          connection status.
        </p>
      </div>

      {needsMoreChars ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/40 py-14 px-6 flex flex-col items-center justify-center text-center gap-2">
          <div className="h-11 w-11 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
            <Search className="h-5 w-5" />
          </div>
          <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
            Find people to connect with
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Enter a name or email address above to search.
          </p>
        </div>
      ) : isSearching && results.length === 0 ? (
        <div className="space-y-2.5 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-18 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60"
            />
          ))}
        </div>
      ) : debouncedSearch.length >= 2 && results.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/40 py-12 px-6 text-center">
          <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
            No users found for &ldquo;{debouncedSearch}&rdquo;
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Check the spelling or try searching by email.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {results.map((u) => {
            const isUserBusy = busyUserId === u.id;
            const isMsgBusy = messagingUserId === u.id;
            const isReqBusy = Boolean(
              u.friendshipId && busyRequestId === u.friendshipId
            );

            return (
              <li
                key={u.id}
                className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <UserAvatar
                    userId={u.id}
                    name={u.name}
                    avatar={u.avatar}
                    isOnline={u.isOnline}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-zinc-900 dark:text-white truncate">
                      {u.name}
                    </p>
                    {u.email && (
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                        {u.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  {u.relationshipStatus === "NONE" && (
                    <Button
                      type="button"
                      disabled={isUserBusy}
                      onClick={() => onSendRequest(u.id, u.name)}
                      className="h-9 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {isUserBusy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <UserPlus className="h-3.5 w-3.5" />
                      )}
                      <span>Add Friend</span>
                    </Button>
                  )}

                  {u.relationshipStatus === "PENDING_SENT" && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/12 border border-amber-500/25 text-amber-700 dark:text-amber-400 text-xs font-semibold">
                      <Clock className="h-3.5 w-3.5" />
                      Request Sent
                    </span>
                  )}

                  {u.relationshipStatus === "PENDING_RECEIVED" &&
                    u.friendshipId && (
                      <>
                        <Button
                          type="button"
                          disabled={isReqBusy}
                          onClick={() =>
                            onRespondRequest(u.friendshipId!, "ACCEPT", u.name)
                          }
                          className="h-9 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          {isReqBusy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Check className="h-3.5 w-3.5" />
                          )}
                          <span>Accept</span>
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          disabled={isReqBusy}
                          onClick={() =>
                            onRespondRequest(u.friendshipId!, "REJECT", u.name)
                          }
                          className="h-9 px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1 hover:text-red-600 hover:border-red-500/30 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                          <span>Reject</span>
                        </Button>
                      </>
                    )}

                  {u.relationshipStatus === "ACCEPTED" && (
                    <Button
                      type="button"
                      disabled={isMsgBusy}
                      onClick={() => onMessage(u.id, u.name)}
                      className="h-9 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {isMsgBusy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <MessageCircle className="h-3.5 w-3.5" />
                      )}
                      <span>Message</span>
                    </Button>
                  )}

                  {u.relationshipStatus === "BLOCKED_BY_ME" && (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isUserBusy}
                      onClick={() => onUnblock(u.id, u.name)}
                      className="h-9 px-3.5 rounded-xl border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-500/10 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {isUserBusy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ShieldOff className="h-3.5 w-3.5" />
                      )}
                      <span>Unblock</span>
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
