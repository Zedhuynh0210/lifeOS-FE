"use client";

import { useRemoteParticipants } from "@livekit/components-react";
import {
  Hand,
  Loader2,
  Lock,
  LogOut,
  MessageSquare,
  Minimize2,
  PhoneOff,
  ShieldCheck,
  Users,
} from "lucide-react";
import type { UseMeetingControlsReturn } from "@/hooks/meetings/use-meeting-controls";

interface MeetingRoomTopBarProps {
  title: string;
  conversationId: string | null;
  isHost: boolean;
  isLeaving: boolean;
  isEnding: boolean;
  controlsState: UseMeetingControlsReturn;
  onMinimize: () => void;
  onOpenGroupChat: () => void;
  onLeave: () => void;
  onRequestEnd: () => void;
}

export default function MeetingRoomTopBar({
  title,
  conversationId,
  isHost,
  isLeaving,
  isEnding,
  controlsState,
  onMinimize,
  onOpenGroupChat,
  onLeave,
  onRequestEnd,
}: MeetingRoomTopBarProps) {
  const remoteParticipants = useRemoteParticipants();
  const totalOnline = remoteParticipants.length + 1;
  const {
    controls,
    isMyHandRaised,
    raisedHandsCount,
    isDrawerOpen,
    isTogglingHand,
    toggleDrawer,
    handleToggleMyHand,
  } = controlsState;

  return (
    <div className="px-4 sm:px-5 py-3 bg-zinc-900/95 border-b border-zinc-800 flex items-center justify-between gap-3 shrink-0 flex-wrap">
      <div className="flex items-center gap-2.5 min-w-0 flex-wrap">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-extrabold uppercase tracking-wider shrink-0">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>Live</span>
        </span>

        <h2 className="text-sm font-bold text-white truncate max-w-[160px] sm:max-w-xs">
          {title}
        </h2>

        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-zinc-800 text-zinc-300 text-[11px] font-semibold shrink-0">
          <Users className="h-3 w-3 text-indigo-400" />
          <span>{totalOnline}</span>
        </span>

        {controls.isLocked && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px] font-bold shrink-0">
            <Lock className="h-3 w-3" />
            <span>Locked</span>
          </span>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0 flex-wrap">
        <button
          type="button"
          disabled={isTogglingHand}
          onClick={() => void handleToggleMyHand()}
          title={isMyHandRaised ? "Lower your hand" : "Raise hand to speak"}
          className={`h-8 px-2.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 ${
            isMyHandRaised
              ? "border-amber-400/50 bg-amber-500/20 text-amber-300 hover:bg-amber-500/30"
              : "border-zinc-700 bg-zinc-800 hover:bg-zinc-700 text-zinc-200"
          }`}
        >
          <Hand className="h-3.5 w-3.5" />
          <span className="hidden md:inline">
            {isMyHandRaised ? "Lower Hand" : "Raise Hand"}
          </span>
        </button>

        <button
          type="button"
          onClick={toggleDrawer}
          title={isHost ? "Host controls & participants" : "Participants"}
          className={`h-8 px-2.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
            isDrawerOpen
              ? "border-indigo-500 bg-indigo-600 text-white"
              : "border-zinc-700 bg-zinc-800 hover:bg-zinc-700 text-zinc-200"
          }`}
        >
          {isHost ? (
            <ShieldCheck className="h-3.5 w-3.5" />
          ) : (
            <Users className="h-3.5 w-3.5" />
          )}
          <span className="hidden sm:inline">
            {isHost ? "Controls" : "People"}
          </span>
          {raisedHandsCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-zinc-950 text-[10px] font-extrabold leading-none">
              {raisedHandsCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onMinimize}
          title="Minimize meeting to browse other menus"
          className="h-8 px-2.5 rounded-xl border border-zinc-700 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Minimize2 className="h-3.5 w-3.5 text-indigo-400" />
          <span className="hidden lg:inline">Minimize</span>
        </button>

        {conversationId && (
          <button
            type="button"
            onClick={onOpenGroupChat}
            className="h-8 px-2.5 rounded-xl border border-zinc-700 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <MessageSquare className="h-3.5 w-3.5 text-indigo-400" />
            <span className="hidden lg:inline">Chat</span>
          </button>
        )}

        <button
          type="button"
          disabled={isLeaving || isEnding}
          onClick={onLeave}
          className="h-8 px-3 rounded-xl border border-zinc-700 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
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
            className="h-8 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            {isEnding ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <PhoneOff className="h-3.5 w-3.5" />
            )}
            <span>End for All</span>
          </button>
        )}
      </div>
    </div>
  );
}
