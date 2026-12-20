"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import { getCookie } from "@/lib/cookies";
import { useIsMounted } from "@/hooks/use-is-mounted";
import { useAuthStore } from "@/hooks/auth/use-auth-store";
import { useFriendsQuery } from "@/hooks/queries/use-friends-query";
import {
  useEndMeetingMutation,
  useJoinMeetingMutation,
  useLeaveMeetingMutation,
  useMeetingDetailQuery,
  useStartMeetingMutation,
} from "@/hooks/queries/use-meeting-room-query";
import {
  useInviteMeetingParticipantsMutation,
  useRsvpMeetingMutation,
  useUpdateMeetingMutation,
} from "@/hooks/queries/use-meetings-query";
import { useMeetingTasks } from "@/hooks/meetings/use-meeting-tasks";
import { meetingRealtimeStore } from "@/store/meeting-realtime-store";
import type {
  MeetingLiveKitCredentials,
  UpdateMeetingPayload,
} from "@/types/meeting";

export type MeetingDetailTab = "overview" | "tasks";

export function useMeetingDetail(meetingId: string) {
  const router = useRouter();
  const isMounted = useIsMounted();
  const hasToken = isMounted && !!getCookie("token");
  const isCheckingAuth = !isMounted || !hasToken;
  const { user } = useAuthStore();
  const currentUserId = user?._id;

  const [activeTab, setActiveTab] = useState<MeetingDetailTab>("overview");
  const [livekitSession, setLivekitSession] =
    useState<MeetingLiveKitCredentials | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isEndModalOpen, setIsEndModalOpen] = useState(false);
  const closingRoomRef = useRef(false);

  useEffect(() => {
    if (isMounted && !hasToken) {
      router.replace(
        `/login?redirect=${encodeURIComponent(`/meetings/${meetingId}`)}`
      );
    }
  }, [isMounted, hasToken, meetingId, router]);

  useEffect(() => {
    meetingRealtimeStore.setActiveRoomMeetingId(
      livekitSession ? meetingId : null
    );
    return () => {
      if (meetingRealtimeStore.getActiveRoomMeetingId() === meetingId) {
        meetingRealtimeStore.setActiveRoomMeetingId(null);
      }
    };
  }, [livekitSession, meetingId]);

  useEffect(() => {
    return meetingRealtimeStore.subscribeMeetingEnded((endedId) => {
      if (endedId !== meetingId) return;
      closingRoomRef.current = true;
      setLivekitSession(null);
      setIsEndModalOpen(false);
    });
  }, [meetingId]);

  const detailQuery = useMeetingDetailQuery(meetingId, currentUserId, hasToken);
  const meeting = detailQuery.data ?? null;
  const meetingTasks = useMeetingTasks(
    meetingId,
    hasToken && Boolean(meeting)
  );

  const friendsQuery = useFriendsQuery(
    currentUserId,
    hasToken && isInviteModalOpen
  );

  const eligibleInviteFriends = useMemo(() => {
    if (!meeting) return [];
    const existingIds = new Set(meeting.participants.map((p) => p.userId));
    return (friendsQuery.data ?? []).filter((f) => !existingIds.has(f.user.id));
  }, [friendsQuery.data, meeting]);

  const isHost = Boolean(
    currentUserId &&
      meeting &&
      (meeting.hostId === currentUserId || meeting.myRole === "HOST")
  );

  const startMutation = useStartMeetingMutation(currentUserId);
  const joinMutation = useJoinMeetingMutation(currentUserId);
  const leaveMutation = useLeaveMeetingMutation();
  const endMutation = useEndMeetingMutation();
  const rsvpMutation = useRsvpMeetingMutation(currentUserId);
  const updateMutation = useUpdateMeetingMutation(currentUserId);
  const inviteMutation = useInviteMeetingParticipantsMutation(currentUserId);

  const handleStartMeeting = async () => {
    if (!meeting || startMutation.isPending) return;
    try {
      closingRoomRef.current = false;
      const res = await startMutation.mutateAsync(meeting.id);
      setLivekitSession(res.livekit);
      toast.success("Meeting started! You are now live.");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Could not start meeting"));
    }
  };

  const handleJoinMeeting = async () => {
    if (!meeting || joinMutation.isPending) return;
    try {
      closingRoomRef.current = false;
      const res = await joinMutation.mutateAsync(meeting.id);
      setLivekitSession(res.livekit);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Could not join meeting"));
    }
  };

  const handleLeaveRoom = useCallback(async () => {
    if (!meeting || closingRoomRef.current) return;
    closingRoomRef.current = true;
    try {
      await leaveMutation.mutateAsync(meeting.id);
      toast.info("You left the meeting room.");
    } catch {
      // Room may already have ended remotely
    } finally {
      setLivekitSession(null);
      closingRoomRef.current = false;
    }
  }, [leaveMutation, meeting]);

  const handleRoomDisconnected = useCallback(() => {
    if (closingRoomRef.current || !livekitSession) return;
    void handleLeaveRoom();
  }, [handleLeaveRoom, livekitSession]);

  const handleConfirmEndMeeting = async () => {
    if (!meeting || endMutation.isPending) return;
    closingRoomRef.current = true;
    meetingRealtimeStore.markEndedLocally(meeting.id);
    try {
      await endMutation.mutateAsync(meeting.id);
      setLivekitSession(null);
      setIsEndModalOpen(false);
      toast.success("Meeting ended for all participants.");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Could not end meeting"));
    } finally {
      closingRoomRef.current = false;
    }
  };

  const handleRsvp = async (inviteStatus: "ACCEPTED" | "DECLINED") => {
    if (!meeting || rsvpMutation.isPending) return;
    try {
      await rsvpMutation.mutateAsync({
        id: meeting.id,
        payload: { inviteStatus },
      });
      toast.success(
        inviteStatus === "ACCEPTED"
          ? "Invitation accepted"
          : "Invitation declined"
      );
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to update RSVP"));
    }
  };

  const handleUpdateMeeting = async (
    id: string,
    payload: UpdateMeetingPayload
  ) => {
    try {
      await updateMutation.mutateAsync({ id, payload });
      setIsEditModalOpen(false);
      toast.success("Meeting details updated");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to update meeting"));
      throw err;
    }
  };

  const handleInviteParticipants = async (memberIds: string[]) => {
    if (!meeting || memberIds.length === 0) return;
    try {
      await inviteMutation.mutateAsync({
        id: meeting.id,
        payload: { memberIds },
      });
      setIsInviteModalOpen(false);
      toast.success(
        memberIds.length === 1
          ? "Invited 1 participant"
          : `Invited ${memberIds.length} participants`
      );
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to invite participants"));
      throw err;
    }
  };

  return {
    isCheckingAuth,
    currentUserId,
    meeting,
    isHost,
    activeTab,
    setActiveTab,
    meetingTasks,
    isLoading: detailQuery.isLoading && detailQuery.fetchStatus !== "idle",
    isFetching: detailQuery.isFetching,
    isError: detailQuery.isError,
    errorMessage:
      detailQuery.error instanceof Error
        ? detailQuery.error.message
        : "Failed to load meeting.",
    refetch: () => void detailQuery.refetch(),
    livekitSession,
    isStarting: startMutation.isPending,
    isJoining: joinMutation.isPending,
    isLeaving: leaveMutation.isPending,
    isEnding: endMutation.isPending,
    isRsvpBusy: rsvpMutation.isPending,
    handleStartMeeting,
    handleJoinMeeting,
    handleLeaveRoom,
    handleRoomDisconnected,
    handleRsvp,
    isEditModalOpen,
    openEditModal: () => setIsEditModalOpen(true),
    closeEditModal: () => {
      if (!updateMutation.isPending) setIsEditModalOpen(false);
    },
    isUpdating: updateMutation.isPending,
    handleUpdateMeeting,
    isInviteModalOpen,
    openInviteModal: () => setIsInviteModalOpen(true),
    closeInviteModal: () => {
      if (!inviteMutation.isPending) setIsInviteModalOpen(false);
    },
    eligibleInviteFriends,
    isLoadingFriends:
      friendsQuery.isLoading && friendsQuery.fetchStatus !== "idle",
    isInviting: inviteMutation.isPending,
    handleInviteParticipants,
    isEndModalOpen,
    openEndModal: () => setIsEndModalOpen(true),
    closeEndModal: () => {
      if (!endMutation.isPending) setIsEndModalOpen(false);
    },
    handleConfirmEndMeeting,
  };
}

export type UseMeetingDetailReturn = ReturnType<typeof useMeetingDetail>;
