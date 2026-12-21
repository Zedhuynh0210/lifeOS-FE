"use client";

import EndMeetingModal from "@/components/meetings/end-meeting-modal";
import MeetingVideoRoom from "@/components/meetings/meeting-video-room";
import { useGlobalMeetingRoom } from "@/hooks/meetings/use-global-meeting-room";

export default function GlobalMeetingRoom() {
  const {
    activeSession,
    isMinimized,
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

  if (!activeSession) return null;

  return (
    <>
      <MeetingVideoRoom
        key={activeSession.meetingId}
        title={activeSession.title}
        conversationId={activeSession.conversationId}
        livekit={activeSession.livekit}
        isHost={activeSession.isHost}
        isMinimized={isMinimized}
        isOnMeetingPage={isOnMeetingPage}
        isLeaving={isLeaving}
        isEnding={isEnding}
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
    </>
  );
}
