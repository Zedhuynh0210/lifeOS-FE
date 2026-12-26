"use client";

import { useEffect, useMemo } from "react";
import {
  CarouselLayout,
  FocusLayout,
  FocusLayoutContainer,
  GridLayout,
  LayoutContextProvider,
  ParticipantTile,
  RoomAudioRenderer,
  useLocalParticipant,
  useRoomContext,
  useTracks,
} from "@livekit/components-react";
import { Track } from "livekit-client";
import { ShieldAlert } from "lucide-react";
import MeetingStageBottomBar from "@/components/meetings/meeting-stage-bottom-bar";
import MeetingStageOverlays from "@/components/meetings/meeting-stage-overlays";
import { useAttendanceHeartbeat } from "@/hooks/meetings/use-attendance-heartbeat";
import type { UseMeetingAttendanceReturn } from "@/hooks/meetings/use-meeting-attendance";
import type { UseMeetingControlsReturn } from "@/hooks/meetings/use-meeting-controls";
import { meetingRealtimeStore } from "@/store/meeting-realtime-store";

interface MeetingLiveKitStageProps {
  meetingId: string;
  isHost: boolean;
  controlsState: UseMeetingControlsReturn;
  attendanceState: UseMeetingAttendanceReturn;
}

function handRaisedTimestamp(iso: string | null): number {
  if (!iso) return Number.MAX_SAFE_INTEGER;
  const ts = Date.parse(iso);
  return Number.isFinite(ts) ? ts : Number.MAX_SAFE_INTEGER;
}

export default function MeetingLiveKitStage({
  meetingId,
  isHost,
  controlsState,
  attendanceState,
}: MeetingLiveKitStageProps) {
  const {
    controls,
    participants,
    isMyHandRaised,
    raisedHandsCount,
    pinnedUserName,
    isDrawerOpen,
    isAttendanceDrawerOpen,
    isPinning,
    isTogglingHand,
    toggleDrawer,
    toggleAttendanceDrawer,
    handleToggleMyHand,
    handlePinParticipant,
  } = controlsState;

  useAttendanceHeartbeat({
    meetingId,
    isHost,
    isEnabled: attendanceState.settings.enabled,
  });

  const room = useRoomContext();
  const {
    localParticipant,
    isMicrophoneEnabled,
    isCameraEnabled,
    isScreenShareEnabled,
  } = useLocalParticipant();

  const tracks = useTracks(
    [
      { source: Track.Source.Camera, withPlaceholder: true },
      { source: Track.Source.ScreenShare, withPlaceholder: false },
    ],
    { onlySubscribed: false }
  );

  useEffect(() => {
    return meetingRealtimeStore.subscribeControlAction((cmd) => {
      if (cmd.meetingId !== meetingId) return;
      if (cmd.muteAudio) void localParticipant.setMicrophoneEnabled(false);
      if (cmd.muteVideo) void localParticipant.setCameraEnabled(false);
    });
  }, [meetingId, localParticipant]);

  useEffect(() => {
    return meetingRealtimeStore.subscribeKicked((notice) => {
      if (notice.meetingId !== meetingId) return;
      void room.disconnect();
    });
  }, [meetingId, room]);

  useEffect(() => {
    if (isHost) return;
    if (!controls.allowMemberMic && isMicrophoneEnabled) {
      void localParticipant.setMicrophoneEnabled(false);
    }
    if (!controls.allowMemberCamera && isCameraEnabled) {
      void localParticipant.setCameraEnabled(false);
    }
    if (!controls.allowMemberScreenShare && isScreenShareEnabled) {
      void localParticipant.setScreenShareEnabled(false);
    }
  }, [
    isHost,
    controls.allowMemberMic,
    controls.allowMemberCamera,
    controls.allowMemberScreenShare,
    isMicrophoneEnabled,
    isCameraEnabled,
    isScreenShareEnabled,
    localParticipant,
  ]);

  const raisedHandParticipants = useMemo(
    () =>
      participants
        .filter((p) => p.isHandRaised && !p.isKicked)
        .sort(
          (a, b) =>
            handRaisedTimestamp(a.handRaisedAt) -
            handRaisedTimestamp(b.handRaisedAt)
        ),
    [participants]
  );

  const spotlightTrack = useMemo(() => {
    if (controls.pinnedUserId) {
      const pinnedId = controls.pinnedUserId;
      const pinnedScreen = tracks.find(
        (t) =>
          t.source === Track.Source.ScreenShare &&
          t.participant.identity === pinnedId
      );
      if (pinnedScreen) return pinnedScreen;
      const pinnedCam = tracks.find(
        (t) => t.participant.identity === pinnedId
      );
      if (pinnedCam) return pinnedCam;
    }
    return tracks.find((t) => t.source === Track.Source.ScreenShare) ?? null;
  }, [tracks, controls.pinnedUserId]);

  const carouselTracks = useMemo(() => {
    if (!spotlightTrack) return [];
    return tracks.filter(
      (t) =>
        !(
          t.participant.identity === spotlightTrack.participant.identity &&
          t.source === spotlightTrack.source
        )
    );
  }, [tracks, spotlightTrack]);

  const myAttendanceRecord = useMemo(
    () =>
      !isHost && controlsState.currentUserId
        ? attendanceState.records.find(
            (r) => r.userId === controlsState.currentUserId
          ) ?? null
        : null,
    [isHost, controlsState.currentUserId, attendanceState.records]
  );

  const flaggedAttendanceCount = useMemo(
    () =>
      isHost
        ? attendanceState.records.filter(
            (r) => r.status === "WRONG_PERSON" || r.status === "ABSENT"
          ).length
        : 0,
    [isHost, attendanceState.records]
  );

  const canMic = isHost || controls.allowMemberMic;
  const canCam = isHost || controls.allowMemberCamera;
  const canShare = isHost || controls.allowMemberScreenShare;

  const restrictions: string[] = [];
  if (!isHost) {
    if (!controls.allowMemberMic) restrictions.push("Mic");
    if (!controls.allowMemberCamera) restrictions.push("Camera");
    if (!controls.allowMemberScreenShare) restrictions.push("Screen Share");
  }

  return (
    <LayoutContextProvider>
      <div className="lk-video-conference w-full h-full flex flex-col bg-zinc-950 relative">
        <RoomAudioRenderer />

        <div className="flex-1 min-h-0 relative overflow-hidden p-2 sm:p-3">
          <MeetingStageOverlays
            isHost={isHost}
            raisedHandParticipants={raisedHandParticipants}
            pinnedUserName={pinnedUserName}
            isPinning={isPinning}
            isAttendanceEnabled={attendanceState.settings.enabled}
            myAttendanceRecord={myAttendanceRecord}
            flaggedAttendanceCount={flaggedAttendanceCount}
            onUnpin={() => void handlePinParticipant(null)}
            onOpenAttendanceDrawer={toggleAttendanceDrawer}
          />

          {spotlightTrack ? (
            <FocusLayoutContainer className="w-full h-full">
              {carouselTracks.length > 0 && (
                <CarouselLayout tracks={carouselTracks}>
                  <ParticipantTile />
                </CarouselLayout>
              )}
              <FocusLayout trackRef={spotlightTrack} />
            </FocusLayoutContainer>
          ) : (
            <GridLayout tracks={tracks} className="w-full h-full">
              <ParticipantTile />
            </GridLayout>
          )}
        </div>

        {restrictions.length > 0 && (
          <div className="px-4 py-1.5 bg-amber-500/12 border-t border-amber-500/25 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-amber-300 shrink-0">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
            <span>Disabled by Host: {restrictions.join(", ")}</span>
          </div>
        )}

        <MeetingStageBottomBar
          isHost={isHost}
          canMic={canMic}
          canCam={canCam}
          canShare={canShare}
          isMyHandRaised={isMyHandRaised}
          isTogglingHand={isTogglingHand}
          raisedHandsCount={raisedHandsCount}
          isControlsDrawerOpen={isDrawerOpen}
          isAttendanceDrawerOpen={isAttendanceDrawerOpen}
          isAttendanceEnabled={attendanceState.settings.enabled}
          onToggleHand={() => void handleToggleMyHand()}
          onToggleControlsDrawer={toggleDrawer}
          onToggleAttendanceDrawer={toggleAttendanceDrawer}
        />
      </div>
    </LayoutContextProvider>
  );
}
