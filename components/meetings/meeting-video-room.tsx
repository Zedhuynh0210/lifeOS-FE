"use client";

import {
  LiveKitRoom,
  VideoConference,
  useRemoteParticipants,
} from "@livekit/components-react";
import "@livekit/components-styles";
import {
  Loader2,
  LogOut,
  MessageSquare,
  Minimize2,
  PhoneOff,
  Users,
} from "lucide-react";
import MeetingMiniDock from "@/components/meetings/meeting-mini-dock";
import type { MeetingLiveKitCredentials } from "@/types/meeting";

interface MeetingVideoRoomProps {
  title: string;
  conversationId: string | null;
  livekit: MeetingLiveKitCredentials;
  isHost: boolean;
  isMinimized: boolean;
  isOnMeetingPage: boolean;
  isLeaving: boolean;
  isEnding: boolean;
  onMinimize: () => void;
  onExpand: () => void;
  onOpenMeetingPage: () => void;
  onOpenGroupChat: () => void;
  onLeave: () => void;
  onRequestEnd: () => void;
  onDisconnected: () => void;
}

function MeetingRoomTopBar({
  title,
  conversationId,
  isHost,
  isLeaving,
  isEnding,
  onMinimize,
  onOpenGroupChat,
  onLeave,
  onRequestEnd,
}: Pick<
  MeetingVideoRoomProps,
  | "title"
  | "conversationId"
  | "isHost"
  | "isLeaving"
  | "isEnding"
  | "onMinimize"
  | "onOpenGroupChat"
  | "onLeave"
  | "onRequestEnd"
>) {
  const remoteParticipants = useRemoteParticipants();
  const totalOnline = remoteParticipants.length + 1;

  return (
    <div className="px-4 sm:px-5 py-3 bg-zinc-900/95 border-b border-zinc-800 flex items-center justify-between gap-3 shrink-0 flex-wrap">
      <div className="flex items-center gap-3 min-w-0">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-extrabold uppercase tracking-wider shrink-0">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>Live</span>
        </span>

        <h2 className="text-sm font-bold text-white truncate max-w-[180px] sm:max-w-sm">
          {title}
        </h2>

        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-zinc-800 text-zinc-300 text-[11px] font-semibold shrink-0">
          <Users className="h-3 w-3 text-indigo-400" />
          <span>{totalOnline}</span>
        </span>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onMinimize}
          title="Minimize meeting to browse other menus"
          className="h-8 px-3 rounded-xl border border-zinc-700 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Minimize2 className="h-3.5 w-3.5 text-indigo-400" />
          <span className="hidden sm:inline">Minimize</span>
        </button>

        {conversationId && (
          <button
            type="button"
            onClick={onOpenGroupChat}
            className="h-8 px-3 rounded-xl border border-zinc-700 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <MessageSquare className="h-3.5 w-3.5 text-indigo-400" />
            <span className="hidden sm:inline">Group Chat</span>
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

export default function MeetingVideoRoom({
  title,
  conversationId,
  livekit,
  isHost,
  isMinimized,
  isOnMeetingPage,
  isLeaving,
  isEnding,
  onMinimize,
  onExpand,
  onOpenMeetingPage,
  onOpenGroupChat,
  onLeave,
  onRequestEnd,
  onDisconnected,
}: MeetingVideoRoomProps) {
  return (
    <LiveKitRoom
      serverUrl={livekit.url}
      token={livekit.token}
      connect={true}
      audio={true}
      video={true}
      data-lk-theme="default"
      onDisconnected={onDisconnected}
      className="contents"
    >
      <section
        aria-label="Live meeting room"
        aria-hidden={isMinimized}
        className={
          isMinimized
            ? "fixed bottom-0 right-0 h-0 w-0 overflow-hidden opacity-0 pointer-events-none"
            : "fixed inset-x-3 sm:inset-x-6 top-[84px] bottom-4 z-40 rounded-3xl overflow-hidden border border-zinc-800 bg-zinc-950 text-white shadow-2xl shadow-black/50 flex flex-col"
        }
      >
        <MeetingRoomTopBar
          title={title}
          conversationId={conversationId}
          isHost={isHost}
          isLeaving={isLeaving}
          isEnding={isEnding}
          onMinimize={onMinimize}
          onOpenGroupChat={onOpenGroupChat}
          onLeave={onLeave}
          onRequestEnd={onRequestEnd}
        />

        <div className="flex-1 min-h-0 relative">
          <VideoConference />
        </div>
      </section>

      {isMinimized && (
        <MeetingMiniDock
          title={title}
          isHost={isHost}
          isOnMeetingPage={isOnMeetingPage}
          isLeaving={isLeaving}
          isEnding={isEnding}
          onExpand={onExpand}
          onOpenMeetingPage={onOpenMeetingPage}
          onLeave={onLeave}
          onRequestEnd={onRequestEnd}
        />
      )}
    </LiveKitRoom>
  );
}
