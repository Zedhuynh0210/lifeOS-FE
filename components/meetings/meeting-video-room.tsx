"use client";

import { LiveKitRoom } from "@livekit/components-react";
import "@livekit/components-styles";
import { Pin, PinOff } from "lucide-react";
import MeetingControlsDrawer from "@/components/meetings/meeting-controls-drawer";
import MeetingLiveKitStage from "@/components/meetings/meeting-livekit-stage";
import MeetingMiniDock from "@/components/meetings/meeting-mini-dock";
import MeetingRoomTopBar from "@/components/meetings/meeting-room-top-bar";
import type { UseMeetingControlsReturn } from "@/hooks/meetings/use-meeting-controls";
import type { MeetingLiveKitCredentials } from "@/types/meeting";

interface MeetingVideoRoomProps {
  meetingId: string;
  title: string;
  conversationId: string | null;
  livekit: MeetingLiveKitCredentials;
  isHost: boolean;
  isMinimized: boolean;
  isOnMeetingPage: boolean;
  isLeaving: boolean;
  isEnding: boolean;
  controlsState: UseMeetingControlsReturn;
  onMinimize: () => void;
  onExpand: () => void;
  onOpenMeetingPage: () => void;
  onOpenGroupChat: () => void;
  onLeave: () => void;
  onRequestEnd: () => void;
  onDisconnected: () => void;
}

export default function MeetingVideoRoom({
  meetingId,
  title,
  conversationId,
  livekit,
  isHost,
  isMinimized,
  isOnMeetingPage,
  isLeaving,
  isEnding,
  controlsState,
  onMinimize,
  onExpand,
  onOpenMeetingPage,
  onOpenGroupChat,
  onLeave,
  onRequestEnd,
  onDisconnected,
}: MeetingVideoRoomProps) {
  const canUseMic = isHost || controlsState.controls.allowMemberMic;
  const canUseCamera = isHost || controlsState.controls.allowMemberCamera;

  return (
    <LiveKitRoom
      serverUrl={livekit.url}
      token={livekit.token}
      connect={true}
      audio={canUseMic}
      video={canUseCamera}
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
          controlsState={controlsState}
          onMinimize={onMinimize}
          onOpenGroupChat={onOpenGroupChat}
          onLeave={onLeave}
          onRequestEnd={onRequestEnd}
        />

        {controlsState.pinnedUserName && (
          <div className="px-4 py-1.5 bg-indigo-600/20 border-b border-indigo-500/30 flex items-center justify-between gap-2 text-xs text-indigo-200 shrink-0">
            <span className="inline-flex items-center gap-1.5 font-semibold truncate">
              <Pin className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
              <span>Spotlight: {controlsState.pinnedUserName}</span>
            </span>
            {isHost && (
              <button
                type="button"
                disabled={controlsState.isPinning}
                onClick={() => void controlsState.handlePinParticipant(null)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-500/25 hover:bg-indigo-500/40 text-[11px] font-bold text-white cursor-pointer"
              >
                <PinOff className="h-3 w-3" />
                <span>Unpin</span>
              </button>
            )}
          </div>
        )}

        <div className="flex-1 min-h-0 flex overflow-hidden">
          <div className="flex-1 min-w-0 relative">
            <MeetingLiveKitStage
              meetingId={meetingId}
              isHost={isHost}
              controlsState={controlsState}
            />
          </div>

          {controlsState.isDrawerOpen && (
            <MeetingControlsDrawer
              isHost={isHost}
              controlsState={controlsState}
            />
          )}
        </div>
      </section>

      {isMinimized && (
        <MeetingMiniDock
          title={title}
          isHost={isHost}
          isOnMeetingPage={isOnMeetingPage}
          isLeaving={isLeaving}
          isEnding={isEnding}
          canUseMic={canUseMic}
          canUseCamera={canUseCamera}
          isMyHandRaised={controlsState.isMyHandRaised}
          isTogglingHand={controlsState.isTogglingHand}
          onToggleHand={() => void controlsState.handleToggleMyHand()}
          onExpand={onExpand}
          onOpenMeetingPage={onOpenMeetingPage}
          onLeave={onLeave}
          onRequestEnd={onRequestEnd}
        />
      )}
    </LiveKitRoom>
  );
}
