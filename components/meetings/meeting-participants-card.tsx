"use client";

import { Crown, Hand, Pin, UserPlus, Users, UserX } from "lucide-react";
import UserAvatar from "@/components/friends/user-avatar";
import type { MeetingInviteStatus, MeetingParticipant } from "@/types/meeting";

interface MeetingParticipantsCardProps {
  participants: MeetingParticipant[];
  pinnedUserId?: string | null;
  currentUserId?: string;
  isHost: boolean;
  canInvite: boolean;
  onOpenInvite: () => void;
}

const INVITE_BADGE: Record<
  MeetingInviteStatus,
  { label: string; className: string }
> = {
  ACCEPTED: {
    label: "Accepted",
    className:
      "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border-emerald-500/25",
  },
  INVITED: {
    label: "Invited",
    className:
      "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/25",
  },
  DECLINED: {
    label: "Declined",
    className:
      "bg-rose-500/12 text-rose-600 dark:text-rose-400 border-rose-500/25",
  },
};

export default function MeetingParticipantsCard({
  participants,
  pinnedUserId,
  currentUserId,
  isHost,
  canInvite,
  onOpenInvite,
}: MeetingParticipantsCardProps) {
  const sorted = [...participants].sort((a, b) => {
    if (a.role === "HOST" && b.role !== "HOST") return -1;
    if (b.role === "HOST" && a.role !== "HOST") return 1;
    if (a.inviteStatus === "ACCEPTED" && b.inviteStatus !== "ACCEPTED") {
      return -1;
    }
    if (b.inviteStatus === "ACCEPTED" && a.inviteStatus !== "ACCEPTED") {
      return 1;
    }
    return a.user.name.localeCompare(b.user.name);
  });

  return (
    <section className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/75 p-5 shadow-xs flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-indigo-500" />
          <h2 className="text-sm font-extrabold text-zinc-950 dark:text-white">
            Participants ({participants.length})
          </h2>
        </div>

        {isHost && canInvite && (
          <button
            type="button"
            onClick={onOpenInvite}
            className="h-8 px-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>Invite</span>
          </button>
        )}
      </div>

      {sorted.length === 0 ? (
        <p className="text-xs text-zinc-400 py-4 text-center">
          No participants added yet.
        </p>
      ) : (
        <ul className="space-y-2 max-h-80 overflow-y-auto custom-scrollbar pr-0.5">
          {sorted.map((p) => {
            const isSelf = Boolean(currentUserId && p.userId === currentUserId);
            const badge = INVITE_BADGE[p.inviteStatus];
            return (
              <li
                key={p.userId}
                className="rounded-xl border border-zinc-200/70 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-950/60 px-3 py-2.5 flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <UserAvatar
                    userId={p.userId}
                    name={p.user.name}
                    avatar={p.user.avatar}
                    isOnline={Boolean(p.user.isOnline)}
                    lastSeenAt={p.user.lastSeenAt}
                    showPresence={true}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate max-w-[130px]">
                        {p.user.name}
                      </span>
                      {isSelf && (
                        <span className="text-[10px] font-semibold text-zinc-400">
                          (You)
                        </span>
                      )}
                      {p.role === "HOST" && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-violet-500/15 text-violet-600 dark:text-violet-300 border border-violet-500/25 text-[9px] font-extrabold uppercase leading-none">
                          <Crown className="h-2.5 w-2.5" />
                          <span>Host</span>
                        </span>
                      )}
                      {pinnedUserId === p.userId && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border border-indigo-500/25 text-[9px] font-extrabold uppercase leading-none">
                          <Pin className="h-2.5 w-2.5" />
                          <span>Pinned</span>
                        </span>
                      )}
                      {p.isHandRaised && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/25 text-[9px] font-extrabold uppercase leading-none">
                          <Hand className="h-2.5 w-2.5" />
                          <span>Hand</span>
                        </span>
                      )}
                    </div>
                    {p.user.email && (
                      <p className="text-[10px] text-zinc-400 truncate max-w-[165px]">
                        {p.user.email}
                      </p>
                    )}
                  </div>
                </div>

                {p.isKicked ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border bg-rose-500/12 text-rose-600 dark:text-rose-400 border-rose-500/25 text-[10px] font-bold uppercase shrink-0">
                    <UserX className="h-2.5 w-2.5" />
                    <span>Kicked</span>
                  </span>
                ) : (
                  <span
                    className={`px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase shrink-0 ${badge.className}`}
                  >
                    {badge.label}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
