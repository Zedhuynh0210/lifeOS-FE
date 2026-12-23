"use client";

import EndMeetingModal from "@/components/meetings/end-meeting-modal";
import KickParticipantModal from "@/components/meetings/kick-participant-modal";
import KickedNoticeModal from "@/components/meetings/kicked-notice-modal";
import MeetingVideoRoom from "@/components/meetings/meeting-video-room";
import { useGlobalMeetingRoom } from "@/hooks/meetings/use-global-meeting-room";
import { useMeetingControls } from "@/hooks/meetings/use-meeting-controls";

export default function GlobalMeetingRoom() {
  const {
    activeSession,
    isMinimized,
    kickedNotice,
    dismissKickedNotice,
    isOnMeetingPage,
    isLeaving,
    isEnding,
    isEndModalOpen,
    openEndModal,
    closeEndModal,
    handleLeaveRoom,
    handleRoomDisconnected,
    handleConfirmEndMeeting,
    handleMinimize,
    handleExpand,
    handleOpenMeetingPage,
    handleOpenGroupChat,
  } = useGlobalMeetingRoom();

  const controlsState = useMeetingControls(
    activeSession?.meetingId ?? "",
    activeSession?.controls
  );

  if (!activeSession) {
    return (
      <KickedNoticeModal notice={kickedNotice} onClose={dismissKickedNotice} />
    );
  }

  return (
    <>
      <MeetingVideoRoom
        key={activeSession.meetingId}
        meetingId={activeSession.meetingId}
        title={activeSession.title}
        conversationId={activeSession.conversationId}
        livekit={activeSession.livekit}
        isHost={activeSession.isHost}
        isMinimized={isMinimized}
        isOnMeetingPage={isOnMeetingPage}
        isLeaving={isLeaving}
        isEnding={isEnding}
        controlsState={controlsState}
        onMinimize={handleMinimize}
        onExpand={handleExpand}
        onOpenMeetingPage={handleOpenMeetingPage}
        onOpenGroupChat={handleOpenGroupChat}
        onLeave={() => void handleLeaveRoom()}
        onRequestEnd={openEndModal}
        onDisconnected={handleRoomDisconnected}
      />

      <EndMeetingModal
        open={isEndModalOpen}
        title={activeSession.title}
        isSubmitting={isEnding}
        onClose={closeEndModal}
        onConfirm={() => void handleConfirmEndMeeting()}
      />

      <KickParticipantModal
        participant={controlsState.kickTarget}
        isSubmitting={controlsState.isKicking}
        onClose={controlsState.closeKickModal}
        onConfirm={(ban, reason) =>
          void controlsState.handleConfirmKick(ban, reason)
        }
      />

      <KickedNoticeModal notice={kickedNotice} onClose={dismissKickedNotice} />
    </>
  );
}
