"use client";

import { LiveKitRoom } from "@livekit/components-react";
import "@livekit/components-styles";
import { AlertTriangle, Pin, PinOff, X } from "lucide-react";
import MeetingAttendancePanel from "@/components/meetings/meeting-attendance-panel";
import MeetingControlsDrawer from "@/components/meetings/meeting-controls-drawer";
import MeetingLiveKitStage from "@/components/meetings/meeting-livekit-stage";
import MeetingMiniDock from "@/components/meetings/meeting-mini-dock";
import MeetingRoomTopBar from "@/components/meetings/meeting-room-top-bar";
import type { UseMeetingAttendanceReturn } from "@/hooks/meetings/use-meeting-attendance";
import type { UseMeetingControlsReturn } from "@/hooks/meetings/use-meeting-controls";
import type { MeetingLiveKitCredentials } from "@/types/meeting";
import type { MeetingAttendanceWarning } from "@/types/meeting-attendance";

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
  attendanceState: UseMeetingAttendanceReturn;
  memberWarning: MeetingAttendanceWarning | null;
  onDismissMemberWarning: () => void;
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
  attendanceState,
  memberWarning,
  onDismissMemberWarning,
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
            : "fixed inset-x-2 sm:inset-x-6 top-[78px] sm:top-[84px] bottom-2 sm:bottom-4 z-40 rounded-2xl sm:rounded-3xl overflow-hidden border border-zinc-800 bg-zinc-950 text-white shadow-2xl shadow-black/50 flex flex-col"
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

        {memberWarning && (
          <div
            role="alert"
            className="px-4 py-2 bg-amber-500/20 border-b border-amber-400/40 flex items-center justify-between gap-3 text-xs text-amber-100 shrink-0"
          >
            <div className="flex items-center gap-2 min-w-0">
              <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 animate-pulse" />
              <span className="font-bold truncate">{memberWarning.message}</span>
              <span className="px-1.5 py-0.5 rounded-md bg-amber-500/25 border border-amber-400/30 text-[10px] font-extrabold text-amber-200 tabular-nums shrink-0">
                {memberWarning.absentMinutes}/{memberWarning.thresholdMinutes} min
              </span>
            </div>
            <button
              type="button"
              onClick={onDismissMemberWarning}
              aria-label="Dismiss attendance warning"
              className="p-1 rounded-lg hover:bg-amber-400/20 text-amber-200 cursor-pointer shrink-0"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <div className="relative flex-1 min-h-0 flex overflow-hidden">
          <div className="flex-1 min-w-0 relative">
            <MeetingLiveKitStage
              meetingId={meetingId}
              isHost={isHost}
              controlsState={controlsState}
              attendanceState={attendanceState}
            />
          </div>

          {controlsState.activeDrawer === "controls" && (
            <MeetingControlsDrawer
              isHost={isHost}
              controlsState={controlsState}
            />
          )}

          {controlsState.activeDrawer === "attendance" && (
            <MeetingAttendancePanel
              isHost={isHost}
              attendanceState={attendanceState}
              onClose={controlsState.closeDrawer}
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
          memberWarning={memberWarning}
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
