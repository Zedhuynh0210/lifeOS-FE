"use client";

import {
  useLocalParticipant,
  useRemoteParticipants,
} from "@livekit/components-react";
import {
  AlertTriangle,
  ExternalLink,
  Hand,
  Loader2,
  LogOut,
  Maximize2,
  Mic,
  MicOff,
  PhoneOff,
  Users,
  Video,
  VideoOff,
} from "lucide-react";
import type { MeetingAttendanceWarning } from "@/types/meeting-attendance";

interface MeetingMiniDockProps {
  title: string;
  isHost: boolean;
  isOnMeetingPage: boolean;
  isLeaving: boolean;
  isEnding: boolean;
  canUseMic: boolean;
  canUseCamera: boolean;
  isMyHandRaised: boolean;
  isTogglingHand: boolean;
  memberWarning?: MeetingAttendanceWarning | null;
  onToggleHand: () => void;
  onExpand: () => void;
  onOpenMeetingPage: () => void;
  onLeave: () => void;
  onRequestEnd: () => void;
}

export default function MeetingMiniDock({
  title,
  isHost,
  isOnMeetingPage,
  isLeaving,
  isEnding,
  canUseMic,
  canUseCamera,
  isMyHandRaised,
  isTogglingHand,
  memberWarning,
  onToggleHand,
  onExpand,
  onOpenMeetingPage,
  onLeave,
  onRequestEnd,
}: MeetingMiniDockProps) {
  const { localParticipant, isMicrophoneEnabled, isCameraEnabled } =
    useLocalParticipant();
  const remoteParticipants = useRemoteParticipants();
  const totalOnline = remoteParticipants.length + 1;

  const toggleMic = () => {
    if (!canUseMic) return;
    void localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled);
  };

  const toggleCam = () => {
    if (!canUseCamera) return;
    void localParticipant.setCameraEnabled(!isCameraEnabled);
  };

  return (
    <div
      role="region"
      aria-label="Active meeting mini bar"
      className="fixed bottom-4 right-4 z-[90] w-[calc(100vw-2rem)] max-w-md rounded-2xl border border-zinc-700/80 bg-zinc-950/95 backdrop-blur-xl text-white shadow-2xl shadow-black/50 p-3 flex flex-col gap-2.5"
    >
      {memberWarning && (
        <button
          type="button"
          onClick={onExpand}
          className="rounded-xl bg-amber-500/20 border border-amber-400/40 px-2.5 py-1.5 flex items-center gap-2 text-left text-[11px] font-bold text-amber-200 hover:bg-amber-500/30 cursor-pointer"
        >
          <AlertTriangle className="h-3.5 w-3.5 text-amber-400 shrink-0 animate-pulse" />
          <span className="truncate flex-1">{memberWarning.message}</span>
        </button>
      )}
      <div className="flex items-center justify-between gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onExpand}
          className="flex items-center gap-2 min-w-0 flex-1 text-left group cursor-pointer"
        >
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-extrabold uppercase tracking-wider shrink-0">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live
          </span>
          <span className="text-xs font-bold text-white truncate group-hover:text-indigo-300 transition-colors">
            {title}
          </span>
        </button>

        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-zinc-800 text-zinc-300 text-[11px] font-semibold shrink-0">
          <Users className="h-3 w-3 text-indigo-400" />
          <span>{totalOnline}</span>
        </span>
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!canUseMic}
            onClick={toggleMic}
            title={
              !canUseMic
                ? "Microphone disabled by Host"
                : isMicrophoneEnabled
                  ? "Mute microphone"
                  : "Unmute microphone"
            }
            className={`h-8 w-8 rounded-xl flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${
              isMicrophoneEnabled && canUseMic
                ? "bg-zinc-800 hover:bg-zinc-700 text-white"
                : "bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 border border-rose-500/30"
            }`}
          >
            {isMicrophoneEnabled && canUseMic ? (
              <Mic className="h-3.5 w-3.5" />
            ) : (
              <MicOff className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            disabled={!canUseCamera}
            onClick={toggleCam}
            title={
              !canUseCamera
                ? "Camera disabled by Host"
                : isCameraEnabled
                  ? "Turn camera off"
                  : "Turn camera on"
            }
            className={`h-8 w-8 rounded-xl flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${
              isCameraEnabled && canUseCamera
                ? "bg-zinc-800 hover:bg-zinc-700 text-white"
                : "bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 border border-rose-500/30"
            }`}
          >
            {isCameraEnabled && canUseCamera ? (
              <Video className="h-3.5 w-3.5" />
            ) : (
              <VideoOff className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            disabled={isTogglingHand}
            onClick={onToggleHand}
            title={isMyHandRaised ? "Lower hand" : "Raise hand"}
            className={`h-8 w-8 rounded-xl flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50 ${
              isMyHandRaised
                ? "bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-400/40"
                : "bg-zinc-800 hover:bg-zinc-700 text-zinc-200"
            }`}
          >
            <Hand className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onExpand}
            title="Expand meeting video"
            className="h-8 px-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span>Expand</span>
          </button>

          {!isOnMeetingPage && (
            <button
              type="button"
              onClick={onOpenMeetingPage}
              title="Open meeting details & tasks"
              className="h-8 w-8 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 flex items-center justify-center cursor-pointer transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={isLeaving || isEnding}
            onClick={onLeave}
            title="Leave meeting"
            className="h-8 px-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
          >
            {isLeaving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <LogOut className="h-3.5 w-3.5" />
            )}
            <span>Leave</span>
          </button>

          {isHost && (
            <button
              type="button"
              disabled={isEnding || isLeaving}
              onClick={onRequestEnd}
              title="End meeting for all"
              className="h-8 px-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              {isEnding ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <PhoneOff className="h-3.5 w-3.5" />
              )}
              <span>End</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
