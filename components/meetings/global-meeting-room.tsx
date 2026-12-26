"use client";

import { useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import AttendanceHostAlertModal from "@/components/meetings/attendance-host-alert-modal";
import AttendanceSummaryModal from "@/components/meetings/attendance-summary-modal";
import EndMeetingModal from "@/components/meetings/end-meeting-modal";
import KickParticipantModal from "@/components/meetings/kick-participant-modal";
import KickedNoticeModal from "@/components/meetings/kicked-notice-modal";
import MeetingVideoRoom from "@/components/meetings/meeting-video-room";
import { useGlobalMeetingRoom } from "@/hooks/meetings/use-global-meeting-room";
import { useMeetingAttendance } from "@/hooks/meetings/use-meeting-attendance";
import { useMeetingControls } from "@/hooks/meetings/use-meeting-controls";
import { meetingAttendanceUiStore } from "@/store/meeting-attendance-ui-store";

export default function GlobalMeetingRoom() {
  const router = useRouter();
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

  const { memberWarning, hostAlert, endSummary } = useSyncExternalStore(
    meetingAttendanceUiStore.subscribe,
    meetingAttendanceUiStore.getSnapshot,
    meetingAttendanceUiStore.getServerSnapshot
  );

  const controlsState = useMeetingControls(
    activeSession?.meetingId ?? "",
    activeSession?.controls
  );

  const attendanceState = useMeetingAttendance(
    activeSession?.meetingId ?? "",
    activeSession?.attendanceSettings,
    activeSession?.faceRoster
  );

  const handleViewAttendanceReport = (meetingId: string) => {
    router.push(`/meetings/${meetingId}?tab=attendance`);
  };

  const handleOpenAttendanceFromAlert = () => {
    if (isMinimized) handleExpand();
    controlsState.openAttendanceDrawer();
  };

  if (!activeSession) {
    return (
      <>
        <KickedNoticeModal notice={kickedNotice} onClose={dismissKickedNotice} />
        <AttendanceSummaryModal
          summary={endSummary}
          onClose={() => meetingAttendanceUiStore.setEndSummary(null)}
          onViewReport={handleViewAttendanceReport}
        />
      </>
    );
  }

  const activeWarning =
    memberWarning?.meetingId === activeSession.meetingId ? memberWarning : null;
  const activeHostAlert =
    hostAlert?.meetingId === activeSession.meetingId ? hostAlert : null;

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
        attendanceState={attendanceState}
        memberWarning={activeWarning}
        onDismissMemberWarning={() =>
          meetingAttendanceUiStore.setMemberWarning(null)
        }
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

      <AttendanceHostAlertModal
        alert={activeHostAlert}
        onDismiss={() => meetingAttendanceUiStore.setHostAlert(null)}
        onOpenAttendance={handleOpenAttendanceFromAlert}
      />

      <AttendanceSummaryModal
        summary={endSummary}
        onClose={() => meetingAttendanceUiStore.setEndSummary(null)}
        onViewReport={handleViewAttendanceReport}
      />

      <KickedNoticeModal notice={kickedNotice} onClose={dismissKickedNotice} />
    </>
  );
}
