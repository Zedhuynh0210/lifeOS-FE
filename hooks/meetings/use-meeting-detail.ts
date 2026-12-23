"use client";

import axios from "axios";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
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
  MeetingItem,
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

  const { activeSession, isMinimized } = useSyncExternalStore(
    meetingRealtimeStore.subscribe,
    meetingRealtimeStore.getSnapshot,
    meetingRealtimeStore.getServerSnapshot
  );

  const [activeTab, setActiveTab] = useState<MeetingDetailTab>("overview");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isEndModalOpen, setIsEndModalOpen] = useState(false);

  useEffect(() => {
    if (isMounted && !hasToken) {
      router.replace(
        `/login?redirect=${encodeURIComponent(`/meetings/${meetingId}`)}`
      );
    }
  }, [isMounted, hasToken, meetingId, router]);

  useEffect(() => {
    return meetingRealtimeStore.subscribeMeetingEnded((endedId) => {
      if (endedId !== meetingId) return;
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

  const isInThisMeeting = activeSession?.meetingId === meetingId;
  const isCurrentUserKicked = Boolean(
    !isHost &&
      currentUserId &&
      meeting?.participants.some((p) => p.userId === currentUserId && p.isKicked)
  );

  useEffect(() => {
    if (!meeting || !isInThisMeeting) return;
    meetingRealtimeStore.updateSessionMeta(meeting.id, {
      title: meeting.title,
      conversationId: meeting.conversationId,
      isHost,
      controls: meeting.controls,
    });
  }, [meeting, isInThisMeeting, isHost]);

  const startMutation = useStartMeetingMutation(currentUserId);
  const joinMutation = useJoinMeetingMutation(currentUserId);
  const endMutation = useEndMeetingMutation();
  const rsvpMutation = useRsvpMeetingMutation(currentUserId);
  const updateMutation = useUpdateMeetingMutation(currentUserId);
  const inviteMutation = useInviteMeetingParticipantsMutation(currentUserId);

  const buildSessionPayload = (
    resMeeting: MeetingItem | null,
    livekit: MeetingLiveKitCredentials
  ) => ({
    meetingId: meeting!.id,
    title: resMeeting?.title || meeting!.title,
    conversationId: resMeeting?.conversationId ?? meeting!.conversationId ?? null,
    isHost,
    controls: resMeeting?.controls ?? meeting!.controls,
    livekit,
  });

  const handleStartMeeting = async () => {
    if (!meeting || startMutation.isPending) return;
    if (activeSession && activeSession.meetingId !== meeting.id) {
      toast.warning("You are currently in another meeting. Please leave it first.");
      return;
    }
    try {
      const res = await startMutation.mutateAsync(meeting.id);
      meetingRealtimeStore.startSession(buildSessionPayload(res.meeting, res.livekit));
      toast.success("Meeting started! You are now live.");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Could not start meeting"));
    }
  };

  const handleJoinMeeting = async () => {
    if (!meeting || joinMutation.isPending) return;
    if (activeSession?.meetingId === meeting.id) {
      meetingRealtimeStore.setMinimized(false);
      return;
    }
    if (activeSession && activeSession.meetingId !== meeting.id) {
      toast.warning("You are currently in another meeting. Please leave it first.");
      return;
    }
    try {
      const res = await joinMutation.mutateAsync(meeting.id);
      meetingRealtimeStore.startSession(buildSessionPayload(res.meeting, res.livekit));
    } catch (err: unknown) {
      const code = axios.isAxiosError(err)
        ? (err.response?.data as { code?: string } | undefined)?.code
        : undefined;
      if (code === "MEETING_LOCKED") {
        toast.error("This meeting room has been locked by the Host.");
        void detailQuery.refetch();
        return;
      }
      if (code === "PARTICIPANT_KICKED") {
        toast.error("You have been removed from this meeting by the Host.");
        void detailQuery.refetch();
        return;
      }
      toast.error(getApiErrorMessage(err, "Could not join meeting"));
    }
  };

  const handleExpandMeetingRoom = () => {
    if (isInThisMeeting) {
      meetingRealtimeStore.setMinimized(false);
    }
  };

  const handleConfirmEndMeeting = async () => {
    if (!meeting || endMutation.isPending) return;
    meetingRealtimeStore.markEndedLocally(meeting.id);
    try {
      await endMutation.mutateAsync(meeting.id);
      if (activeSession?.meetingId === meeting.id) {
        meetingRealtimeStore.clearSession();
      }
      setIsEndModalOpen(false);
      toast.success("Meeting ended for all participants.");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Could not end meeting"));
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
    isCurrentUserKicked,
    isInThisMeeting,
    isRoomMinimized: isInThisMeeting && isMinimized,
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
    isStarting: startMutation.isPending,
    isJoining: joinMutation.isPending,
    isEnding: endMutation.isPending,
    isRsvpBusy: rsvpMutation.isPending,
    handleStartMeeting,
    handleJoinMeeting,
    handleExpandMeetingRoom,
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
