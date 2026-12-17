"use client";

import { Check, Clock, Inbox, Loader2, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import UserAvatar from "@/components/friends/user-avatar";
import { formatVnDateTime } from "@/lib/date";
import type {
  FriendRequestItem,
  FriendRequestsSubTab,
  RespondFriendAction,
} from "@/types/social";

interface FriendRequestsTabProps {
  subTab: FriendRequestsSubTab;
  onSubTabChange: (tab: FriendRequestsSubTab) => void;
  receivedRequests: FriendRequestItem[];
  sentRequests: FriendRequestItem[];
  incomingCount: number;
  isLoadingReceived: boolean;
  isLoadingSent: boolean;
  busyRequestId: string | null;
  onRespond: (
    friendshipId: string,
    action: RespondFriendAction,
    userName: string
  ) => void;
}

export default function FriendRequestsTab({
  subTab,
  onSubTabChange,
  receivedRequests,
  sentRequests,
  incomingCount,
  isLoadingReceived,
  isLoadingSent,
  busyRequestId,
  onRespond,
}: FriendRequestsTabProps) {
  const isReceived = subTab === "received";
  const isLoading = isReceived ? isLoadingReceived : isLoadingSent;
  const list = isReceived ? receivedRequests : sentRequests;

  return (
    <div className="flex flex-col gap-4">
      {/* Sub-tabs: Received vs Sent */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100/90 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 self-start">
        <button
          type="button"
          onClick={() => onSubTabChange("received")}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            isReceived
              ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs"
              : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
          }`}
        >
          <Inbox className="h-3.5 w-3.5" />
          <span>Received</span>
          {incomingCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold leading-none">
              {incomingCount}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => onSubTabChange("sent")}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            !isReceived
              ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs"
              : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
          }`}
        >
          <Send className="h-3.5 w-3.5" />
          <span>Sent</span>
          {sentRequests.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-zinc-200 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-200 text-[10px] font-bold leading-none">
              {sentRequests.length}
            </span>
          )}
        </button>
      </div>

      {isLoading ? (
        <div className="space-y-2.5 animate-pulse">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-18 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60"
            />
          ))}
        </div>
      ) : list.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/40 py-14 px-6 flex flex-col items-center justify-center text-center gap-2">
          <div className="h-11 w-11 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-400 flex items-center justify-center">
            {isReceived ? (
              <Inbox className="h-5 w-5" />
            ) : (
              <Send className="h-5 w-5" />
            )}
          </div>
          <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
            {isReceived
              ? "No incoming friend requests"
              : "No pending sent requests"}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {isReceived
              ? "When someone invites you, their request will appear here in real time."
              : "Friend requests you send will stay here until accepted."}
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {list.map((req) => {
            const peer = isReceived
              ? req.requester
              : req.recipient ?? req.requester;
            const timeLabel = formatVnDateTime(req.createdAt);
            const isBusy = busyRequestId === req.id;

            return (
              <li
                key={req.id}
                className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <UserAvatar
                    userId={peer.id}
                    name={peer.name}
                    avatar={peer.avatar}
                    isOnline={peer.isOnline}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-zinc-900 dark:text-white truncate">
                      {peer.name}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {peer.email && (
                        <span className="truncate">{peer.email}</span>
                      )}
                      {timeLabel && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400">
                          <Clock className="h-3 w-3" />
                          {timeLabel}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {isReceived ? (
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <Button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onRespond(req.id, "ACCEPT", peer.name)}
                      className="h-9 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {isBusy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Check className="h-3.5 w-3.5" />
                      )}
                      <span>Accept</span>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isBusy}
                      onClick={() => onRespond(req.id, "REJECT", peer.name)}
                      className="h-9 px-3.5 rounded-xl border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:bg-red-50 dark:hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400 hover:border-red-500/30 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>Reject</span>
                    </Button>
                  </div>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/12 border border-amber-500/25 text-amber-700 dark:text-amber-400 text-xs font-semibold self-end sm:self-center shrink-0">
                    <Clock className="h-3.5 w-3.5" />
                    Request Sent
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
