"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  Check,
  Crown,
  FileText,
  Loader2,
  MessageSquare,
  Pencil,
  UserPlus,
  Users,
  Video,
  X,
  XCircle,
} from "lucide-react";
import UserAvatar from "@/components/friends/user-avatar";
import { formatVnDateTime } from "@/lib/date";
import type { MeetingItem, MeetingStatus } from "@/types/meeting";

interface MeetingCardProps {
  meeting: MeetingItem;
  currentUserId?: string;
  isRsvpBusy: boolean;
  onRsvp: (meetingId: string, inviteStatus: "ACCEPTED" | "DECLINED") => void;
  onEdit: (meeting: MeetingItem) => void;
  onInvite: (meeting: MeetingItem) => void;
  onCancel: (meeting: MeetingItem) => void;
}

const STATUS_META: Record<
  MeetingStatus,
  { label: string; badge: string; dot: string }
> = {
  SCHEDULED: { label: "Scheduled", badge: "bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 border-indigo-500/25", dot: "bg-indigo-500" },
  ONGOING: { label: "Ongoing", badge: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30", dot: "bg-emerald-500 animate-pulse" },
  ENDED: { label: "Ended", badge: "bg-zinc-500/12 text-zinc-600 dark:text-zinc-400 border-zinc-400/25", dot: "bg-zinc-400" },
  CANCELLED: { label: "Cancelled", badge: "bg-rose-500/12 text-rose-600 dark:text-rose-400 border-rose-500/25", dot: "bg-rose-500" },
};

export default function MeetingCard({
  meeting,
  currentUserId,
  isRsvpBusy,
  onRsvp,
  onEdit,
  onInvite,
  onCancel,
}: MeetingCardProps) {
  const statusInfo = STATUS_META[meeting.status];
  const isHost = Boolean(
    currentUserId &&
      (meeting.hostId === currentUserId || meeting.myRole === "HOST")
  );
  const isActiveLifecycle =
    meeting.status === "SCHEDULED" || meeting.status === "ONGOING";
  const needsRsvp =
    !isHost && isActiveLifecycle && meeting.myInviteStatus === "INVITED";

  const scheduledLabel = meeting.scheduledAt
    ? formatVnDateTime(meeting.scheduledAt)
    : "Unscheduled";

  const acceptedCount = meeting.participants.filter(
    (p) => p.inviteStatus === "ACCEPTED"
  ).length;
  const visibleParticipants = meeting.participants.slice(0, 5);
  const extraCount = Math.max(0, meeting.participants.length - 5);

  return (
    <article
      className={`rounded-2xl border bg-white dark:bg-zinc-900/75 shadow-xs overflow-hidden flex flex-col transition-all ${
        meeting.status === "ONGOING"
          ? "border-emerald-500/45 ring-1 ring-emerald-500/20"
          : meeting.status === "CANCELLED"
            ? "border-zinc-200/70 dark:border-zinc-800/70 opacity-75"
            : "border-zinc-200/90 dark:border-zinc-800 hover:border-indigo-500/35"
      }`}
    >
      <div className="p-5 flex-1 flex flex-col gap-3.5">
        {/* Top Row: Status + Role / Invite Status */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wider ${statusInfo.badge}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${statusInfo.dot}`} />
            <span>{statusInfo.label}</span>
          </span>

          <div className="flex items-center gap-1.5">
            {isHost ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-violet-500/12 text-violet-600 dark:text-violet-300 border border-violet-500/25 text-[10px] font-bold uppercase">
                <Crown className="h-3 w-3" />
                <span>Host</span>
              </span>
            ) : meeting.myInviteStatus === "ACCEPTED" ? (
              <span className="px-2 py-0.5 rounded-md bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold uppercase">
                Accepted
              </span>
            ) : meeting.myInviteStatus === "DECLINED" ? (
              <span className="px-2 py-0.5 rounded-md bg-rose-500/12 text-rose-600 dark:text-rose-400 text-[10px] font-bold uppercase">
                Declined
              </span>
            ) : meeting.myInviteStatus === "INVITED" ? (
              <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-bold uppercase">
                Invited
              </span>
            ) : null}
          </div>
        </div>

        {/* Title & Description */}
        <div>
          <Link
            href={`/meetings/${meeting.id}`}
            className="text-base font-extrabold text-zinc-950 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors leading-snug line-clamp-2 block"
          >
            {meeting.title}
          </Link>
          {meeting.description && (
            <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
              {meeting.description}
            </p>
          )}
        </div>

        {/* Meta Info */}
        <div className="space-y-1.5 text-xs text-zinc-500 dark:text-zinc-400">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
            <span className="font-semibold text-zinc-700 dark:text-zinc-200 tabular-nums">
              {scheduledLabel}
            </span>
          </div>

          {meeting.host && (
            <div className="flex items-center gap-2">
              <Users className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
              <span className="truncate">
                Hosted by{" "}
                <strong className="font-semibold text-zinc-700 dark:text-zinc-200">
                  {isHost ? "You" : meeting.host.name}
                </strong>
              </span>
            </div>
          )}

          {meeting.conversationName && (
            <div className="flex items-center gap-2">
              <MessageSquare className="h-3.5 w-3.5 text-violet-500 shrink-0" />
              <span className="truncate">
                Linked group:{" "}
                <strong className="font-semibold text-zinc-700 dark:text-zinc-200">
                  {meeting.conversationName}
                </strong>
              </span>
            </div>
          )}

          {meeting.agenda && (
            <div className="mt-2 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/70 dark:border-zinc-800/80 px-3 py-2 flex items-start gap-2">
              <FileText className="h-3.5 w-3.5 text-zinc-400 shrink-0 mt-0.5" />
              <p className="text-[11px] text-zinc-600 dark:text-zinc-300 line-clamp-2 whitespace-pre-line">
                {meeting.agenda}
              </p>
            </div>
          )}
        </div>

        {/* Participants Stack */}
        <div className="mt-auto pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-2">
          <div className="flex items-center -space-x-2">
            {visibleParticipants.map((p) => (
              <div
                key={p.userId}
                title={`${p.user.name} (${p.role === "HOST" ? "Host" : p.inviteStatus})`}
                className="ring-2 ring-white dark:ring-zinc-900 rounded-full"
              >
                <UserAvatar
                  userId={p.userId}
                  name={p.user.name}
                  avatar={p.user.avatar}
                  showPresence={false}
                  size="sm"
                />
              </div>
            ))}
            {extraCount > 0 && (
              <span className="h-8 w-8 rounded-full bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 ring-2 ring-white dark:ring-zinc-900 text-[10px] font-bold flex items-center justify-center">
                +{extraCount}
              </span>
            )}
          </div>

          <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
            {acceptedCount}/{meeting.participants.length} joined
          </span>
        </div>

        {/* Open / Join Room Link */}
        <Link
          href={`/meetings/${meeting.id}`}
          className={`w-full h-9 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all ${
            meeting.status === "ONGOING"
              ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs shadow-emerald-600/20"
              : "bg-indigo-500/10 hover:bg-indigo-500/18 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20"
          }`}
        >
          {meeting.status === "ONGOING" ? (
            <>
              <Video className="h-3.5 w-3.5" />
              <span>Join Ongoing Meeting</span>
            </>
          ) : (
            <>
              <span>Open Meeting Room</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </>
          )}
        </Link>

        {/* RSVP Bar for Invited Members */}
        {needsRsvp && (
          <div className="pt-2 flex items-center gap-2">
            <button
              type="button"
              disabled={isRsvpBusy}
              onClick={() => onRsvp(meeting.id, "ACCEPTED")}
              className="flex-1 h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-2xs transition-colors cursor-pointer disabled:opacity-60"
            >
              {isRsvpBusy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Check className="h-3.5 w-3.5" />
              )}
              <span>Accept</span>
            </button>
            <button
              type="button"
              disabled={isRsvpBusy}
              onClick={() => onRsvp(meeting.id, "DECLINED")}
              className="flex-1 h-9 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
            >
              <X className="h-3.5 w-3.5" />
              <span>Decline</span>
            </button>
          </div>
        )}

        {/* Host Action Controls */}
        {isHost && isActiveLifecycle && (
          <div className="pt-2 flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => onEdit(meeting)}
              className="flex-1 h-8 px-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-[11px] font-bold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer"
            >
              <Pencil className="h-3 w-3" />
              <span>Edit</span>
            </button>

            <button
              type="button"
              onClick={() => onInvite(meeting)}
              className="flex-1 h-8 px-2.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-[11px] font-bold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer"
            >
              <UserPlus className="h-3 w-3" />
              <span>Invite</span>
            </button>

            <button
              type="button"
              onClick={() => onCancel(meeting)}
              title="Cancel meeting"
              className="h-8 px-2.5 rounded-xl border border-rose-500/25 bg-rose-500/10 hover:bg-rose-600 hover:text-white text-rose-600 dark:text-rose-400 text-[11px] font-bold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer"
            >
              <XCircle className="h-3 w-3" />
              <span>Cancel</span>
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
