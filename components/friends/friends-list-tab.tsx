"use client";

import { useEffect, useRef, useState } from "react";
import {
  Ban,
  Loader2,
  MessageCircle,
  MoreHorizontal,
  Search,
  UserMinus,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import UserAvatar from "@/components/friends/user-avatar";
import { useUserPresenceInfo } from "@/hooks/use-presence-label";
import type { FriendItem } from "@/types/social";

interface FriendsListTabProps {
  friends: FriendItem[];
  totalCount: number;
  onlineCount: number;
  filterQuery: string;
  onFilterChange: (val: string) => void;
  isLoading: boolean;
  messagingUserId: string | null;
  onMessage: (userId: string, name: string) => void;
  onUnfriend: (userId: string, name: string) => void;
  onBlock: (userId: string, name: string) => void;
  onGoSearch: () => void;
}

function FriendRow({
  item,
  isMenuOpen,
  isMessaging,
  onToggleMenu,
  onCloseMenu,
  onMessage,
  onUnfriend,
  onBlock,
}: {
  item: FriendItem;
  isMenuOpen: boolean;
  isMessaging: boolean;
  onToggleMenu: () => void;
  onCloseMenu: () => void;
  onMessage: () => void;
  onUnfriend: () => void;
  onBlock: () => void;
}) {
  const { isOnline, statusLabel } = useUserPresenceInfo(
    item.user.id,
    Boolean(item.user.isOnline),
    item.user.lastSeenAt
  );
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onCloseMenu();
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [isMenuOpen, onCloseMenu]);

  return (
    <li className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/70 p-4 flex items-center justify-between gap-4 hover:border-indigo-500/35 transition-colors">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <UserAvatar
          userId={item.user.id}
          name={item.user.name}
          avatar={item.user.avatar}
          isOnline={item.user.isOnline}
        />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-bold text-zinc-900 dark:text-white truncate">
              {item.user.name}
            </p>
            <span
              className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md shrink-0 ${
                isOnline
                  ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400"
              }`}
            >
              {statusLabel}
            </span>
          </div>
          {item.user.email && (
            <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
              {item.user.email}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <Button
          type="button"
          disabled={isMessaging}
          onClick={onMessage}
          className="h-9 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          {isMessaging ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <MessageCircle className="h-3.5 w-3.5" />
          )}
          <span>Message</span>
        </Button>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={onToggleMenu}
            aria-label={`More actions for ${item.user.name}`}
            className="h-9 w-9 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>

          {isMenuOpen && (
            <div className="absolute right-0 mt-1.5 w-44 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl py-1.5 z-30">
              <button
                type="button"
                onClick={() => {
                  onCloseMenu();
                  onUnfriend();
                }}
                className="w-full px-3 py-2 text-left text-xs font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-2 cursor-pointer"
              >
                <UserMinus className="h-3.5 w-3.5 text-amber-500" />
                <span>Unfriend</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onCloseMenu();
                  onBlock();
                }}
                className="w-full px-3 py-2 text-left text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-500/10 flex items-center gap-2 cursor-pointer"
              >
                <Ban className="h-3.5 w-3.5" />
                <span>Block User</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </li>
  );
}

export default function FriendsListTab({
  friends,
  totalCount,
  onlineCount,
  filterQuery,
  onFilterChange,
  isLoading,
  messagingUserId,
  onMessage,
  onUnfriend,
  onBlock,
  onGoSearch,
}: FriendsListTabProps) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
          <span>{totalCount} friends</span>
          <span>·</span>
          <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            {onlineCount} online
          </span>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="h-4 w-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filterQuery}
            onChange={(e) => onFilterChange(e.target.value)}
            placeholder="Filter friends by name or email..."
            className="w-full h-9 pl-9 pr-8 rounded-xl bg-white dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
          />
          {filterQuery && (
            <button
              type="button"
              onClick={() => onFilterChange("")}
              aria-label="Clear filter"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-2.5 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-18 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60"
            />
          ))}
        </div>
      ) : friends.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/40 py-14 px-6 flex flex-col items-center justify-center text-center gap-3">
          <div className="h-12 w-12 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
              {filterQuery.trim() ? "No matching friends" : "No friends yet"}
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              {filterQuery.trim()
                ? "Try a different name or email."
                : "Search for people by name or email to start connecting."}
            </p>
          </div>
          {!filterQuery.trim() && (
            <Button
              type="button"
              onClick={onGoSearch}
              className="h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Find Friends
            </Button>
          )}
        </div>
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {friends.map((item) => (
            <FriendRow
              key={item.friendshipId || item.user.id}
              item={item}
              isMenuOpen={openMenuId === item.user.id}
              isMessaging={messagingUserId === item.user.id}
              onToggleMenu={() =>
                setOpenMenuId((prev) =>
                  prev === item.user.id ? null : item.user.id
                )
              }
              onCloseMenu={() => setOpenMenuId(null)}
              onMessage={() => onMessage(item.user.id, item.user.name)}
              onUnfriend={() => onUnfriend(item.user.id, item.user.name)}
              onBlock={() => onBlock(item.user.id, item.user.name)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
