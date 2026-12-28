"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Loader2, Search, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/axios";
import UserAvatar from "@/components/friends/user-avatar";
import type {
  CreateGroupConversationPayload,
  FriendItem,
} from "@/types/social";

interface CreateGroupModalProps {
  open: boolean;
  friends: FriendItem[];
  isLoadingFriends: boolean;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateGroupConversationPayload) => Promise<void>;
}

export default function CreateGroupModal({
  open,
  friends,
  isLoadingFriends,
  isSubmitting,
  onClose,
  onSubmit,
}: CreateGroupModalProps) {
  const [prevOpen, setPrevOpen] = useState(open);
  const [groupName, setGroupName] = useState("");
  const [friendSearch, setFriendSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setGroupName("");
      setFriendSearch("");
      setSelectedIds([]);
      setError(null);
    }
  }

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, isSubmitting, onClose]);

  const filteredFriends = useMemo(() => {
    const q = friendSearch.trim().toLowerCase();
    if (!q) return friends;
    return friends.filter(
      (f) =>
        f.user.name.toLowerCase().includes(q) ||
        (f.user.email || "").toLowerCase().includes(q)
    );
  }, [friends, friendSearch]);

  const toggleFriend = (userId: string) => {
    setSelectedIds((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
    if (error) setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) {
      setError("Please enter a group name.");
      return;
    }
    if (selectedIds.length === 0) {
      setError("Please select at least 1 friend to add to the group.");
      return;
    }
    setError(null);
    try {
      await onSubmit({
        name: groupName.trim(),
        participantIds: selectedIds,
      });
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Failed to create group chat."));
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Create group chat"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => !isSubmitting && onClose()}
            className="fixed inset-0 bg-zinc-950/50 dark:bg-black/75 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="relative z-10 w-full max-w-md rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <Users className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-zinc-900 dark:text-white">
                    Create Group Chat
                  </h2>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Name your group and pick friends to invite.
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={onClose}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4">
              {error && (
                <div className="rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-600 dark:text-red-400">
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="chat-group-name"
                  className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
                >
                  Group Name *
                </label>
                <input
                  id="chat-group-name"
                  type="text"
                  autoFocus
                  maxLength={80}
                  value={groupName}
                  onChange={(e) => {
                    setGroupName(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="e.g. Weekend Study Squad"
                  className="w-full h-10 px-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Select Members ({selectedIds.length} selected)
                  </span>
                </div>

                <div className="relative">
                  <Search className="h-3.5 w-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={friendSearch}
                    onChange={(e) => setFriendSearch(e.target.value)}
                    placeholder="Filter friends..."
                    className="w-full h-9 pl-8.5 pr-3 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>

                <div className="max-h-56 overflow-y-auto custom-scrollbar rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 divide-y divide-zinc-100 dark:divide-zinc-800/70">
                  {isLoadingFriends ? (
                    <div className="p-4 flex items-center justify-center gap-2 text-xs text-zinc-400">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Loading friends...
                    </div>
                  ) : filteredFriends.length === 0 ? (
                    <p className="p-5 text-center text-xs text-zinc-400">
                      {friends.length === 0
                        ? "You need at least one friend to create a group."
                        : "No friends match your filter."}
                    </p>
                  ) : (
                    filteredFriends.map((friend) => {
                      const checked = selectedIds.includes(friend.user.id);
                      return (
                        <button
                          key={friend.user.id}
                          type="button"
                          onClick={() => toggleFriend(friend.user.id)}
                          className={`w-full px-3 py-2.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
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
                            className={`h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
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

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSubmitting}
                  onClick={onClose}
                  className="h-9 px-4 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {isSubmitting && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  <span>
                    {isSubmitting ? "Creating..." : "Create Group"}
                  </span>
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
