"use client";

import {
  Crown,
  Loader2,
  LogOut,
  Trash2,
  UserMinus,
  UserPlus,
} from "lucide-react";
import UserAvatar from "@/components/friends/user-avatar";
import type { ChatConversationItem } from "@/types/social";

interface GroupMembersSectionProps {
  conversation: ChatConversationItem;
  currentUserId?: string;
  isCurrentUserAdmin: boolean;
  removingMemberId: string | null;
  isLeaving: boolean;
  isDisbanding: boolean;
  onOpenAddModal: () => void;
  onOpenDisbandModal: () => void;
  onRemoveMember: (memberUserId: string, memberName: string) => void;
  onLeaveGroup: () => void;
}

export default function GroupMembersSection({
  conversation,
  currentUserId,
  isCurrentUserAdmin,
  removingMemberId,
  isLeaving,
  isDisbanding,
  onOpenAddModal,
  onOpenDisbandModal,
  onRemoveMember,
  onLeaveGroup,
}: GroupMembersSectionProps) {
  const sortedParticipants = [...conversation.participants].sort((a, b) => {
    const aAdmin = a.role === "ADMIN" || a.id === conversation.adminId ? 1 : 0;
    const bAdmin = b.role === "ADMIN" || b.id === conversation.adminId ? 1 : 0;
    if (aAdmin !== bAdmin) return bAdmin - aAdmin;
    if (a.id === currentUserId) return -1;
    if (b.id === currentUserId) return 1;
    return a.name.localeCompare(b.name);
  });

  return (
    <div className="flex flex-col h-full gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Members ({conversation.participants.length})
        </span>
        <button
          type="button"
          onClick={onOpenAddModal}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold transition-colors cursor-pointer"
        >
          <UserPlus className="h-3.5 w-3.5" />
          <span>Add Members</span>
        </button>
      </div>

      <ul className="space-y-1.5 flex-1">
        {sortedParticipants.map((member) => {
          const isSelf = Boolean(currentUserId && member.id === currentUserId);
          const isAdmin =
            member.role === "ADMIN" ||
            (Boolean(conversation.adminId) &&
              member.id === conversation.adminId);
          const isRemovingThis = removingMemberId === member.id;
          const canRemove = isCurrentUserAdmin && !isSelf;

          return (
            <li
              key={member.id}
              className="rounded-xl border border-zinc-200/70 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-950/60 px-2.5 py-2 flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <UserAvatar
                  userId={member.id}
                  name={member.name}
                  avatar={member.avatar}
                  isOnline={Boolean(member.isOnline)}
                  lastSeenAt={member.lastSeenAt}
                  showPresence={true}
                  size="sm"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate max-w-[115px]">
                      {member.name}
                    </span>
                    {isSelf && (
                      <span className="text-[10px] font-semibold text-zinc-400">
                        (You)
                      </span>
                    )}
                    {isAdmin && (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/25 text-[9px] font-extrabold uppercase tracking-wider leading-none">
                        <Crown className="h-2.5 w-2.5" />
                        <span>Admin</span>
                      </span>
                    )}
                  </div>
                  {member.email && (
                    <p className="text-[10px] text-zinc-400 truncate max-w-[155px]">
                      {member.email}
                    </p>
                  )}
                </div>
              </div>

              {canRemove && (
                <button
                  type="button"
                  disabled={Boolean(removingMemberId) || isLeaving}
                  onClick={() => onRemoveMember(member.id, member.name)}
                  title={`Remove ${member.name}`}
                  aria-label={`Remove ${member.name}`}
                  className="px-2 py-1 rounded-lg border border-rose-500/25 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-[10px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                >
                  {isRemovingThis ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <UserMinus className="h-3 w-3" />
                  )}
                  <span>Remove</span>
                </button>
              )}
            </li>
          );
        })}
      </ul>

      <div className="pt-3 border-t border-zinc-200/80 dark:border-zinc-800/80 flex flex-col gap-2">
        <button
          type="button"
          disabled={isLeaving || isDisbanding || Boolean(removingMemberId)}
          onClick={onLeaveGroup}
          className="w-full h-9 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
        >
          {isLeaving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <LogOut className="h-3.5 w-3.5" />
          )}
          <span>{isLeaving ? "Leaving..." : "Leave Group"}</span>
        </button>

        {isCurrentUserAdmin && (
          <button
            type="button"
            disabled={isDisbanding || isLeaving || Boolean(removingMemberId)}
            onClick={onOpenDisbandModal}
            className="w-full h-9 rounded-xl border border-rose-500/35 bg-rose-500/12 hover:bg-rose-600 hover:text-white text-rose-600 dark:text-rose-400 dark:hover:text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            {isDisbanding ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" />
            )}
            <span>{isDisbanding ? "Disbanding..." : "Disband Group"}</span>
          </button>
        )}
      </div>
    </div>
  );
}
