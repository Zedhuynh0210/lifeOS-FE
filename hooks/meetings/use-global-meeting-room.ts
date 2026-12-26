"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import { getCookie } from "@/lib/cookies";
import {
  useEndMeetingMutation,
  useLeaveMeetingMutation,
} from "@/hooks/queries/use-meeting-room-query";
import { meetingAttendanceUiStore } from "@/store/meeting-attendance-ui-store";
import { meetingRealtimeStore } from "@/store/meeting-realtime-store";

export function useGlobalMeetingRoom() {
  const pathname = usePathname();
  const router = useRouter();
  const { activeSession, isMinimized, kickedNotice } = useSyncExternalStore(
    meetingRealtimeStore.subscribe,
    meetingRealtimeStore.getSnapshot,
    meetingRealtimeStore.getServerSnapshot
  );

  const [isEndModalOpen, setIsEndModalOpen] = useState(false);
  const closingRoomRef = useRef(false);
  const prevPathnameRef = useRef(pathname);

  const leaveMutation = useLeaveMeetingMutation();
  const endMutation = useEndMeetingMutation();

  const activeMeetingId = activeSession?.meetingId ?? null;
  const isOnMeetingPage = Boolean(
    activeMeetingId && pathname === `/meetings/${activeMeetingId}`
  );

  // Auto-minimize when user navigates away from the meeting detail page so they can use any menu freely
  useEffect(() => {
    const prevPath = prevPathnameRef.current;
    prevPathnameRef.current = pathname;

    if (!activeMeetingId) return;
    const token = getCookie("token");
    if (!token) {
      closingRoomRef.current = true;
      meetingRealtimeStore.clearSession();
      closingRoomRef.current = false;
      return;
    }

    if (prevPath !== pathname && pathname !== `/meetings/${activeMeetingId}`) {
      meetingRealtimeStore.setMinimized(true);
    }
  }, [pathname, activeMeetingId]);

  useEffect(() => {
    const unsubEnded = meetingRealtimeStore.subscribeMeetingEnded((endedId) => {
      if (endedId !== activeMeetingId) return;
      closingRoomRef.current = true;
      setIsEndModalOpen(false);
      meetingRealtimeStore.clearSession();
      setTimeout(() => {
        closingRoomRef.current = false;
      }, 0);
    });
    const unsubKicked = meetingRealtimeStore.subscribeKicked((notice) => {
      if (notice.meetingId !== activeMeetingId) return;
      closingRoomRef.current = true;
      setIsEndModalOpen(false);
      setTimeout(() => {
        closingRoomRef.current = false;
      }, 0);
    });
    return () => {
      unsubEnded();
      unsubKicked();
    };
  }, [activeMeetingId]);

  const handleLeaveRoom = useCallback(async () => {
    if (!activeSession || closingRoomRef.current) return;
    closingRoomRef.current = true;
    const targetId = activeSession.meetingId;
    try {
      await leaveMutation.mutateAsync(targetId);
      toast.info("You left the meeting room.");
    } catch {
      // Room may already have ended remotely
    } finally {
      setIsEndModalOpen(false);
      meetingAttendanceUiStore.clearRoomAlerts(targetId);
      meetingRealtimeStore.clearSession();
      closingRoomRef.current = false;
    }
  }, [activeSession, leaveMutation]);

  const handleRoomDisconnected = useCallback(() => {
    if (closingRoomRef.current || !activeSession) return;
    void handleLeaveRoom();
  }, [activeSession, handleLeaveRoom]);

  const handleConfirmEndMeeting = useCallback(async () => {
    if (!activeSession || endMutation.isPending) return;
    closingRoomRef.current = true;
    const targetId = activeSession.meetingId;
    meetingRealtimeStore.markEndedLocally(targetId);
    try {
      const summary = await endMutation.mutateAsync(targetId);
      setIsEndModalOpen(false);
      meetingAttendanceUiStore.clearRoomAlerts(targetId);
      meetingRealtimeStore.clearSession();
      if (summary) {
        meetingAttendanceUiStore.setEndSummary({
          ...summary,
          meetingTitle: summary.meetingTitle || activeSession.title,
        });
      }
      toast.success("Meeting ended for all participants.");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Could not end meeting"));
    } finally {
      closingRoomRef.current = false;
    }
  }, [activeSession, endMutation]);

  const handleMinimize = useCallback(() => {
    meetingRealtimeStore.setMinimized(true);
  }, []);

  const handleExpand = useCallback(() => {
    meetingRealtimeStore.setMinimized(false);
  }, []);

  const handleOpenMeetingPage = useCallback(() => {
    if (!activeMeetingId) return;
    if (pathname !== `/meetings/${activeMeetingId}`) {
      router.push(`/meetings/${activeMeetingId}`);
    }
  }, [activeMeetingId, pathname, router]);

  const handleOpenGroupChat = useCallback(() => {
    if (!activeSession?.conversationId) return;
    meetingRealtimeStore.setMinimized(true);
    router.push(
      `/chat?conversationId=${encodeURIComponent(activeSession.conversationId)}`
    );
  }, [activeSession, router]);

  return {
    activeSession,
    isMinimized,
    kickedNotice,
    dismissKickedNotice: () => meetingRealtimeStore.clearKickedNotice(),
    isOnMeetingPage,
    isLeaving: leaveMutation.isPending,
    isEnding: endMutation.isPending,
    isEndModalOpen,
    openEndModal: () => setIsEndModalOpen(true),
    closeEndModal: () => {
      if (!endMutation.isPending) setIsEndModalOpen(false);
    },
    handleLeaveRoom,
    handleRoomDisconnected,
    handleConfirmEndMeeting,
    handleMinimize,
    handleExpand,
    handleOpenMeetingPage,
    handleOpenGroupChat,
  };
}
