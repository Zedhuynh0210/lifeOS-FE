"use client";

import { AlertTriangle, Hand, Pin, PinOff } from "lucide-react";
import type { MeetingParticipant } from "@/types/meeting";
import type {
  AttendanceRecordItem,
  AttendanceRecordStatus,
} from "@/types/meeting-attendance";

const STAGE_STATUS_BADGE: Record<
  AttendanceRecordStatus,
  { label: string; dot: string; tone: string }
> = {
  PRESENT: {
    label: "AI: Present",
    dot: "bg-emerald-400",
    tone: "bg-emerald-950/85 border-emerald-500/40 text-emerald-200",
  },
  ABSENT: {
    label: "AI: Face Not Detected",
    dot: "bg-amber-400 animate-pulse",
    tone: "bg-amber-950/90 border-amber-500/50 text-amber-200",
  },
  CAMERA_OFF: {
    label: "AI: Camera Off",
    dot: "bg-zinc-400",
    tone: "bg-zinc-900/90 border-zinc-600/50 text-zinc-200",
  },
  WRONG_PERSON: {
    label: "AI: Wrong Face!",
    dot: "bg-rose-500 animate-ping",
    tone: "bg-rose-950/95 border-rose-500/60 text-rose-200",
  },
  LEFT: {
    label: "AI: Left",
    dot: "bg-zinc-500",
    tone: "bg-zinc-900/85 border-zinc-700 text-zinc-300",
  },
};

interface MeetingStageOverlaysProps {
  isHost: boolean;
  raisedHandParticipants: MeetingParticipant[];
  pinnedUserName: string | null;
  isPinning: boolean;
  isAttendanceEnabled: boolean;
  myAttendanceRecord: AttendanceRecordItem | null;
  flaggedAttendanceCount: number;
  onUnpin: () => void;
  onOpenAttendanceDrawer: () => void;
}

export default function MeetingStageOverlays({
  isHost,
  raisedHandParticipants,
  pinnedUserName,
  isPinning,
  isAttendanceEnabled,
  myAttendanceRecord,
  flaggedAttendanceCount,
  onUnpin,
  onOpenAttendanceDrawer,
}: MeetingStageOverlaysProps) {
  return (
    <>
      {raisedHandParticipants.length > 0 && (
        <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5 flex-wrap max-w-[65%] pointer-events-none">
          {raisedHandParticipants.map((p, idx) => (
            <span
              key={p.userId}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/90 text-zinc-950 text-[11px] font-extrabold shadow-lg backdrop-blur-xs"
            >
              <Hand className="h-3.5 w-3.5 shrink-0" />
              <span className="text-[10px] opacity-80">#{idx + 1}</span>
              <span className="truncate max-w-[140px]">{p.user.name}</span>
            </span>
          ))}
        </div>
      )}

      {pinnedUserName && (
        <div className="absolute top-3 right-3 z-20 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-600/90 border border-indigo-400/40 text-white text-[11px] font-bold shadow-lg backdrop-blur-xs">
          <Pin className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate max-w-[160px]">
            Pinned: {pinnedUserName}
          </span>
          {isHost && (
            <button
              type="button"
              disabled={isPinning}
              onClick={onUnpin}
              title="Unpin spotlight"
              className="ml-0.5 p-0.5 rounded-full hover:bg-white/20 cursor-pointer disabled:opacity-50"
            >
              <PinOff className="h-3 w-3" />
            </button>
          )}
        </div>
      )}

      {isAttendanceEnabled && myAttendanceRecord && (
        <div
          className={`absolute bottom-3 left-3 z-20 inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-[11px] font-extrabold shadow-lg backdrop-blur-xs pointer-events-none ${STAGE_STATUS_BADGE[myAttendanceRecord.status].tone}`}
        >
          <span
            className={`h-2 w-2 rounded-full ${STAGE_STATUS_BADGE[myAttendanceRecord.status].dot}`}
          />
          <span>{STAGE_STATUS_BADGE[myAttendanceRecord.status].label}</span>
        </div>
      )}

      {isAttendanceEnabled && isHost && flaggedAttendanceCount > 0 && (
        <button
          type="button"
          onClick={onOpenAttendanceDrawer}
          className="absolute bottom-3 left-3 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-rose-500/60 bg-rose-950/90 hover:bg-rose-900 text-rose-200 text-[11px] font-extrabold shadow-lg backdrop-blur-xs cursor-pointer"
        >
          <AlertTriangle className="h-3.5 w-3.5 text-rose-400 animate-pulse" />
          <span>
            {flaggedAttendanceCount} attendance{" "}
            {flaggedAttendanceCount === 1 ? "alert" : "alerts"}
          </span>
        </button>
      )}
    </>
  );
}