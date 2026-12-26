"use client";

import { ControlBar } from "@livekit/components-react";
import {
  ClipboardCheck,
  Hand,
  ShieldCheck,
  Users,
} from "lucide-react";

interface MeetingStageBottomBarProps {
  isHost: boolean;
  canMic: boolean;
  canCam: boolean;
  canShare: boolean;
  isMyHandRaised: boolean;
  isTogglingHand: boolean;
  raisedHandsCount: number;
  isControlsDrawerOpen: boolean;
  isAttendanceDrawerOpen: boolean;
  isAttendanceEnabled: boolean;
  onToggleHand: () => void;
  onToggleControlsDrawer: () => void;
  onToggleAttendanceDrawer: () => void;
}

export default function MeetingStageBottomBar({
  isHost,
  canMic,
  canCam,
  canShare,
  isMyHandRaised,
  isTogglingHand,
  raisedHandsCount,
  isControlsDrawerOpen,
  isAttendanceDrawerOpen,
  isAttendanceEnabled,
  onToggleHand,
  onToggleControlsDrawer,
  onToggleAttendanceDrawer,
}: MeetingStageBottomBarProps) {
  return (
    <div className="shrink-0 border-t border-zinc-800/80 bg-zinc-900/95 px-3 py-2 flex items-center justify-center gap-2 flex-wrap">
      <ControlBar
        variation="minimal"
        controls={{
          microphone: canMic,
          camera: canCam,
          screenShare: canShare,
          chat: false,
          leave: false,
        }}
        className="!p-0 !border-0 !bg-transparent"
      />

      <button
        type="button"
        disabled={isTogglingHand}
        onClick={onToggleHand}
        title={isMyHandRaised ? "Lower your hand" : "Raise hand to speak"}
        className={`h-10 px-3.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 ${
          isMyHandRaised
            ? "border-amber-400/50 bg-amber-500/20 text-amber-300 hover:bg-amber-500/30"
            : "border-zinc-700 bg-zinc-800 hover:bg-zinc-700 text-zinc-100"
        }`}
      >
        <Hand className="h-4 w-4" />
        <span className="hidden sm:inline">
          {isMyHandRaised ? "Lower Hand" : "Raise Hand"}
        </span>
      </button>

      <button
        type="button"
        onClick={onToggleAttendanceDrawer}
        title="AI Face Attendance & Roster"
        className={`h-10 px-3.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
          isAttendanceDrawerOpen
            ? "border-emerald-500 bg-emerald-600 text-white"
            : "border-zinc-700 bg-zinc-800 hover:bg-zinc-700 text-zinc-100"
        }`}
      >
        <ClipboardCheck className="h-4 w-4" />
        <span className="hidden sm:inline">Attendance</span>
        {isAttendanceEnabled && (
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
        )}
      </button>

      <button
        type="button"
        onClick={onToggleControlsDrawer}
        title={isHost ? "Open Host Controls" : "View Participants"}
        className={`h-10 px-3.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
          isControlsDrawerOpen
            ? "border-indigo-500 bg-indigo-600 text-white"
            : "border-zinc-700 bg-zinc-800 hover:bg-zinc-700 text-zinc-100"
        }`}
      >
        {isHost ? (
          <ShieldCheck className="h-4 w-4" />
        ) : (
          <Users className="h-4 w-4" />
        )}
        <span className="hidden sm:inline">
          {isHost ? "Host Controls" : "Participants"}
        </span>
        {raisedHandsCount > 0 && (
          <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-zinc-950 text-[10px] font-extrabold leading-none">
            {raisedHandsCount}
          </span>
        )}
      </button>
    </div>
  );
}
