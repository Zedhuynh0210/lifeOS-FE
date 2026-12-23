"use client";

import Link from "next/link";
import {
  CalendarClock,
  Check,
  Clock,
  Loader2,
  Lock,
  MessageSquare,
  Pencil,
  PhoneOff,
  Play,
  UserX,
  Video,
  X,
} from "lucide-react";
import { formatVnDateTime } from "@/lib/date";
import type { MeetingItem } from "@/types/meeting";

interface MeetingDetailHeaderProps {
  meeting: MeetingItem;
  isHost: boolean;
  isCurrentUserKicked: boolean;
  isInRoom: boolean;
  isActiveLifecycle: boolean;
  needsRsvp: boolean;
  isStarting: boolean;
  isJoining: boolean;
  isEnding: boolean;
  isRsvpBusy: boolean;
  onStartMeeting: () => void;
  onJoinMeeting: () => void;
  onOpenEdit: () => void;
  onOpenEnd: () => void;
  onRsvp: (inviteStatus: "ACCEPTED" | "DECLINED") => void;
}

export default function MeetingDetailHeader({
  meeting,
  isHost,
  isCurrentUserKicked,
  isInRoom,
  isActiveLifecycle,
  needsRsvp,
  isStarting,
  isJoining,
  isEnding,
  isRsvpBusy,
  onStartMeeting,
  onJoinMeeting,
  onOpenEdit,
  onOpenEnd,
  onRsvp,
}: MeetingDetailHeaderProps) {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/75 p-6 shadow-xs">
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500" />
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
        <div className="space-y-2 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${
                meeting.status === "ONGOING"
                  ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                  : meeting.status === "SCHEDULED"
                    ? "bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 border-indigo-500/25"
                    : meeting.status === "CANCELLED"
                      ? "bg-rose-500/12 text-rose-600 dark:text-rose-400 border-rose-500/25"
                      : "bg-zinc-500/12 text-zinc-600 dark:text-zinc-400 border-zinc-400/25"
              }`}
            >
              {meeting.status}
            </span>

            {meeting.controls.isLocked && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                <Lock className="h-3 w-3" />
                <span>Room Locked</span>
              </span>
            )}

            {meeting.scheduledAt && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 dark:text-zinc-400 tabular-nums">
                <CalendarClock className="h-3.5 w-3.5 text-indigo-500" />
                <span>{formatVnDateTime(meeting.scheduledAt)}</span>
              </span>
            )}
          </div>

          <h1 className="text-2xl font-black tracking-tight text-zinc-950 dark:text-white">
            {meeting.title}
          </h1>

          {meeting.description && (
            <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-2xl leading-relaxed">
              {meeting.description}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {meeting.conversationId && (
            <Link
              href={`/chat?conversationId=${encodeURIComponent(meeting.conversationId)}`}
              className="h-10 px-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
            >
              <MessageSquare className="h-4 w-4 text-indigo-500" />
              <span>Open Group Chat</span>
            </Link>
          )}

          {isHost && isActiveLifecycle && (
            <button
              type="button"
              onClick={onOpenEdit}
              className="h-10 px-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit</span>
            </button>
          )}

          {!isInRoom && isHost && meeting.status === "SCHEDULED" && (
            <button
              type="button"
              disabled={isStarting}
              onClick={onStartMeeting}
              className="h-10 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-indigo-600/25 inline-flex items-center gap-2 transition-all active:scale-[0.98] cursor-pointer disabled:opacity-60"
            >
              {isStarting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Play className="h-4 w-4 fill-current" />
              )}
              <span>{isStarting ? "Starting..." : "Start Meeting"}</span>
            </button>
          )}

          {!isInRoom && meeting.status === "ONGOING" && (
            isCurrentUserKicked ? (
              <span className="h-10 px-4 rounded-xl bg-rose-500/12 border border-rose-500/25 text-rose-600 dark:text-rose-400 text-xs font-bold inline-flex items-center gap-1.5">
                <UserX className="h-3.5 w-3.5" />
                <span>Removed by Host</span>
              </span>
            ) : !isHost && meeting.controls.isLocked ? (
              <span className="h-10 px-4 rounded-xl bg-amber-500/12 border border-amber-500/25 text-amber-700 dark:text-amber-300 text-xs font-bold inline-flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5" />
                <span>Room Locked</span>
              </span>
            ) : (
              <button
                type="button"
                disabled={isJoining}
                onClick={onJoinMeeting}
                className="h-10 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-emerald-600/25 inline-flex items-center gap-2 transition-all active:scale-[0.98] cursor-pointer disabled:opacity-60"
              >
                {isJoining ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Video className="h-4 w-4" />
                )}
                <span>
                  {isJoining
                    ? "Joining..."
                    : isHost
                      ? "Rejoin Meeting"
                      : "Join Meeting"}
                </span>
              </button>
            )
          )}

          {!isInRoom && !isHost && meeting.status === "SCHEDULED" && (
            <span className="h-10 px-4 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 text-xs font-semibold inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              <span>Waiting for Host to start</span>
            </span>
          )}

          {isHost && meeting.status === "ONGOING" && !isInRoom && (
            <button
              type="button"
              disabled={isEnding}
              onClick={onOpenEnd}
              className="h-10 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
            >
              <PhoneOff className="h-3.5 w-3.5" />
              <span>End Meeting</span>
            </button>
          )}
        </div>
      </div>

      {needsRsvp && (
        <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-semibold text-amber-700 dark:text-amber-300">
            You are invited to this meeting. Confirm your attendance:
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isRsvpBusy}
              onClick={() => onRsvp("ACCEPTED")}
              className="h-8 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Accept</span>
            </button>
            <button
              type="button"
              disabled={isRsvpBusy}
              onClick={() => onRsvp("DECLINED")}
              className="h-8 px-3.5 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
            >
              <X className="h-3.5 w-3.5" />
              <span>Decline</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
