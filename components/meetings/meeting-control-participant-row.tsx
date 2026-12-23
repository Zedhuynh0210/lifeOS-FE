"use client";

import {
  Crown,
  Hand,
  MicOff,
  Pin,
  PinOff,
  UserX,
  VideoOff,
} from "lucide-react";
import type { MeetingParticipant } from "@/types/meeting";

interface MeetingControlParticipantRowProps {
  participant: MeetingParticipant;
  isSelf: boolean;
  isHost: boolean;
  isPinned: boolean;
  isMuting: boolean;
  isPinning: boolean;
  isTogglingHand: boolean;
  onPin: (targetUserId: string | null) => void;
  onMuteOne: (
    participant: MeetingParticipant,
    muteAudio: boolean,
    muteVideo: boolean
  ) => void;
  onLowerHand: (participant: MeetingParticipant) => void;
  onKick: (participant: MeetingParticipant) => void;
}

export default function MeetingControlParticipantRow({
  participant: p,
  isSelf,
  isHost,
  isPinned,
  isMuting,
  isPinning,
  isTogglingHand,
  onPin,
  onMuteOne,
  onLowerHand,
  onKick,
}: MeetingControlParticipantRowProps) {
  const isTargetMember = p.role !== "HOST" && !isSelf;

  return (
    <li
      className={`rounded-xl border px-3 py-2.5 space-y-2 ${
        p.isHandRaised
          ? "border-amber-500/40 bg-amber-500/10"
          : "border-zinc-800 bg-zinc-950/60"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {p.user.avatar ? (
            <img
              src={p.user.avatar}
              alt={p.user.name}
              className="h-6 w-6 rounded-full object-cover shrink-0"
            />
          ) : (
            <span className="h-6 w-6 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-extrabold flex items-center justify-center shrink-0">
              {p.user.name.slice(0, 1).toUpperCase()}
            </span>
          )}
          <span className="text-xs font-bold text-white truncate">
            {p.user.name}
            {isSelf ? " (You)" : ""}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {p.role === "HOST" && <Crown className="h-3.5 w-3.5 text-violet-400" />}
          {isPinned && <Pin className="h-3.5 w-3.5 text-indigo-400" />}
          {p.isHandRaised && <Hand className="h-3.5 w-3.5 text-amber-400" />}
        </div>
      </div>

      {isHost && (
        <div className="flex items-center gap-1 flex-wrap">
          <button
            type="button"
            disabled={isPinning}
            onClick={() => onPin(isPinned ? null : p.userId)}
            title={isPinned ? "Unpin spotlight" : "Pin spotlight"}
            className={`h-7 px-2 rounded-lg text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 ${
              isPinned
                ? "bg-indigo-600 text-white"
                : "bg-zinc-800 hover:bg-zinc-700 text-zinc-200"
            }`}
          >
            {isPinned ? <PinOff className="h-3 w-3" /> : <Pin className="h-3 w-3" />}
            <span>{isPinned ? "Unpin" : "Pin"}</span>
          </button>

          {isTargetMember && (
            <>
              <button
                type="button"
                disabled={isMuting}
                onClick={() => onMuteOne(p, true, false)}
                title="Mute microphone"
                className="h-7 w-7 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 flex items-center justify-center cursor-pointer disabled:opacity-50"
              >
                <MicOff className="h-3 w-3" />
              </button>
              <button
                type="button"
                disabled={isMuting}
                onClick={() => onMuteOne(p, false, true)}
                title="Stop camera"
                className="h-7 w-7 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 flex items-center justify-center cursor-pointer disabled:opacity-50"
              >
                <VideoOff className="h-3 w-3" />
              </button>
              {p.isHandRaised && (
                <button
                  type="button"
                  disabled={isTogglingHand}
                  onClick={() => onLowerHand(p)}
                  title="Lower hand"
                  className="h-7 px-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                >
                  <Hand className="h-3 w-3" />
                  <span>Lower</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onKick(p)}
                title="Remove participant"
                className="h-7 w-7 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 flex items-center justify-center cursor-pointer ml-auto"
              >
                <UserX className="h-3 w-3" />
              </button>
            </>
          )}
        </div>
      )}
    </li>
  );
}
