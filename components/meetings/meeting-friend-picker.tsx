"use client";

import { Check, Loader2, Search } from "lucide-react";
import UserAvatar from "@/components/friends/user-avatar";
import type { FriendItem } from "@/types/social";

interface MeetingFriendPickerProps {
  friends: FriendItem[];
  filteredFriends: FriendItem[];
  selectedIds: string[];
  search: string;
  onSearchChange: (val: string) => void;
  onToggle: (userId: string) => void;
  isLoading: boolean;
  label?: string;
  emptyAllText?: string;
  maxHeightClass?: string;
  autoFocusSearch?: boolean;
}

export default function MeetingFriendPicker({
  friends,
  filteredFriends,
  selectedIds,
  search,
  onSearchChange,
  onToggle,
  isLoading,
  label = "Invite Friends",
  emptyAllText = "No friends added yet.",
  maxHeightClass = "max-h-44",
  autoFocusSearch = false,
}: MeetingFriendPickerProps) {
  return (
    <div className="space-y-2">
      <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
        {label} ({selectedIds.length} selected)
      </span>

      <div className="relative">
        <Search className="h-3.5 w-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          autoFocus={autoFocusSearch}
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search friends..."
          className="w-full h-9 pl-8.5 pr-3 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
        />
      </div>

      <div
        className={`${maxHeightClass} overflow-y-auto custom-scrollbar rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 divide-y divide-zinc-100 dark:divide-zinc-800/70`}
      >
        {isLoading ? (
          <div className="p-4 flex items-center justify-center gap-2 text-xs text-zinc-400">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading friends...
          </div>
        ) : filteredFriends.length === 0 ? (
          <p className="p-4 text-center text-xs text-zinc-400">
            {friends.length === 0
              ? emptyAllText
              : "No friends match your search."}
          </p>
        ) : (
          filteredFriends.map((friend) => {
            const checked = selectedIds.includes(friend.user.id);
            return (
              <button
                key={friend.user.id}
                type="button"
                onClick={() => onToggle(friend.user.id)}
                className={`w-full px-3 py-2 flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer ${
                  checked
                    ? "bg-indigo-500/10"
                    : "hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <UserAvatar
                    userId={friend.user.id}
                    name={friend.user.name}
                    avatar={friend.user.avatar}
                    isOnline={friend.user.isOnline}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                      {friend.user.name}
                    </p>
                    {friend.user.email && (
                      <p className="text-[11px] text-zinc-400 truncate">
                        {friend.user.email}
                      </p>
                    )}
                  </div>
                </div>

                <span
                  className={`h-5 w-5 rounded-md border flex items-center justify-center shrink-0 ${
                    checked
                      ? "bg-indigo-600 border-indigo-600 text-white"
                      : "border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950"
                  }`}
                >
                  {checked && <Check className="h-3.5 w-3.5" />}
                </span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
