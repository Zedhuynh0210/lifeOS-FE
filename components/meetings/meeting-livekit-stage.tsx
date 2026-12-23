"use client";

import { useEffect, useMemo } from "react";
import {
  CarouselLayout,
  ControlBar,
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
import {
  Hand,
  Pin,
  PinOff,
  ShieldAlert,
  ShieldCheck,
  Users,
} from "lucide-react";
import type { UseMeetingControlsReturn } from "@/hooks/meetings/use-meeting-controls";
import { meetingRealtimeStore } from "@/store/meeting-realtime-store";

interface MeetingLiveKitStageProps {
  meetingId: string;
  isHost: boolean;
  controlsState: UseMeetingControlsReturn;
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
}: MeetingLiveKitStageProps) {
  const {
    controls,
    participants,
    isMyHandRaised,
    raisedHandsCount,
    pinnedUserName,
    isDrawerOpen,
    isPinning,
    isTogglingHand,
    toggleDrawer,
    handleToggleMyHand,
    handlePinParticipant,
  } = controlsState;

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
                  onClick={() => void handlePinParticipant(null)}
                  title="Unpin spotlight"
                  className="ml-0.5 p-0.5 rounded-full hover:bg-white/20 cursor-pointer disabled:opacity-50"
                >
                  <PinOff className="h-3 w-3" />
                </button>
              )}
            </div>
          )}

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
            onClick={() => void handleToggleMyHand()}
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
            onClick={toggleDrawer}
            title={isHost ? "Open Host Controls" : "View Participants"}
            className={`h-10 px-3.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              isDrawerOpen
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
      </div>
    </LayoutContextProvider>
  );
}
