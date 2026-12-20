"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import { getCookie } from "@/lib/cookies";
import { useIsMounted } from "@/hooks/use-is-mounted";
import { useAuthStore } from "@/hooks/auth/use-auth-store";
import { useConversationsQuery } from "@/hooks/queries/use-chat-query";
import { useFriendsQuery } from "@/hooks/queries/use-friends-query";
import { useMySubscriptionQuery } from "@/hooks/queries/use-payment-query";
import {
  useCancelMeetingMutation,
  useCreateMeetingMutation,
  useInviteMeetingParticipantsMutation,
  useMeetingsQuery,
  useRsvpMeetingMutation,
  useUpdateMeetingMutation,
} from "@/hooks/queries/use-meetings-query";
import { upgradeModalStore } from "@/store/upgrade-modal-store";
import type {
  CreateMeetingPayload,
  MeetingItem,
  MeetingRoleFilter,
  MeetingStatus,
  UpdateMeetingPayload,
} from "@/types/meeting";

export function useMeetingsPage() {
  const router = useRouter();
  const isMounted = useIsMounted();
  const hasToken = isMounted && !!getCookie("token");
  const isCheckingAuth = !isMounted || !hasToken;
  const { user } = useAuthStore();
  const currentUserId = user?._id;

  const [roleFilter, setRoleFilter] = useState<MeetingRoleFilter>("all");
  const [statusFilter, setStatusFilter] = useState<MeetingStatus | "">("");
  const [page, setPage] = useState(1);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState<MeetingItem | null>(null);
  const [invitingMeeting, setInvitingMeeting] = useState<MeetingItem | null>(
    null
  );
  const [cancellingMeeting, setCancellingMeeting] =
    useState<MeetingItem | null>(null);
  const [rsvpBusyId, setRsvpBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (isMounted && !hasToken) {
      router.replace("/login?redirect=/meetings");
    }
  }, [isMounted, hasToken, router]);

  const subscriptionQuery = useMySubscriptionQuery(hasToken);
  const canHostMeeting = Boolean(
    subscriptionQuery.data?.features.canHostMeeting
  );

  const meetingsQuery = useMeetingsQuery(
    { role: roleFilter, status: statusFilter, page, limit: 20 },
    currentUserId,
    hasToken
  );

  const needFriends = hasToken && (isCreateModalOpen || Boolean(invitingMeeting));
  const friendsQuery = useFriendsQuery(currentUserId, needFriends);
  const conversationsQuery = useConversationsQuery(
    hasToken && isCreateModalOpen
  );

  const groupConversations = useMemo(
    () =>
      (conversationsQuery.data ?? []).filter((conv) => conv.type === "GROUP"),
    [conversationsQuery.data]
  );

  const eligibleInviteFriends = useMemo(() => {
    if (!invitingMeeting) return [];
    const existingIds = new Set(
      invitingMeeting.participants.map((p) => p.userId)
    );
    return (friendsQuery.data ?? []).filter((f) => !existingIds.has(f.user.id));
  }, [friendsQuery.data, invitingMeeting]);

  const createMutation = useCreateMeetingMutation(currentUserId);
  const updateMutation = useUpdateMeetingMutation(currentUserId);
  const rsvpMutation = useRsvpMeetingMutation(currentUserId);
  const inviteMutation = useInviteMeetingParticipantsMutation(currentUserId);
  const cancelMutation = useCancelMeetingMutation();

  const handleRoleChange = (next: MeetingRoleFilter) => {
    setRoleFilter(next);
    setPage(1);
  };

  const handleStatusChange = (next: MeetingStatus | "") => {
    setStatusFilter(next);
    setPage(1);
  };

  const openCreateModal = () => {
    const sub = subscriptionQuery.data;
    if (sub && !sub.features.canHostMeeting) {
      upgradeModalStore.open({
        code: "UPGRADE_REQUIRED",
        message:
          "Hosting group meetings requires the Pro plan. Upgrade to Pro to schedule meetings, invite members, and assign action items.",
        requiredTier: "PRO",
        currentTier: sub.tier,
      });
      return;
    }
    setEditingMeeting(null);
    setIsCreateModalOpen(true);
  };

  const openEditModal = (meeting: MeetingItem) => {
    setIsCreateModalOpen(false);
    setEditingMeeting(meeting);
  };

  const closeFormModal = () => {
    if (createMutation.isPending || updateMutation.isPending) return;
    setIsCreateModalOpen(false);
    setEditingMeeting(null);
  };

  const handleCreateMeeting = async (payload: CreateMeetingPayload) => {
    try {
      await createMutation.mutateAsync(payload);
      setIsCreateModalOpen(false);
      toast.success(`Meeting "${payload.title}" scheduled`);
    } catch (err: unknown) {
      if (upgradeModalStore.getSnapshot().prompt) {
        setIsCreateModalOpen(false);
        return;
      }
      toast.error(getApiErrorMessage(err, "Failed to create meeting"));
      throw err;
    }
  };

  const handleUpdateMeeting = async (
    id: string,
    payload: UpdateMeetingPayload
  ) => {
    try {
      await updateMutation.mutateAsync({ id, payload });
      setEditingMeeting(null);
      toast.success("Meeting updated");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to update meeting"));
      throw err;
    }
  };

  const handleRsvp = async (
    meetingId: string,
    inviteStatus: "ACCEPTED" | "DECLINED"
  ) => {
    if (rsvpBusyId) return;
    setRsvpBusyId(meetingId);
    try {
      await rsvpMutation.mutateAsync({
        id: meetingId,
        payload: { inviteStatus },
      });
      toast.success(
        inviteStatus === "ACCEPTED"
          ? "Invitation accepted"
          : "Invitation declined"
      );
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to submit RSVP"));
    } finally {
      setRsvpBusyId(null);
    }
  };

  const handleInviteParticipants = async (memberIds: string[]) => {
    if (!invitingMeeting || memberIds.length === 0) return;
    try {
      await inviteMutation.mutateAsync({
        id: invitingMeeting.id,
        payload: { memberIds },
      });
      setInvitingMeeting(null);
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

  const handleConfirmCancelMeeting = async () => {
    if (!cancellingMeeting || cancelMutation.isPending) return;
    try {
      await cancelMutation.mutateAsync(cancellingMeeting.id);
      toast.success(`Cancelled "${cancellingMeeting.title}"`);
      setCancellingMeeting(null);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to cancel meeting"));
    }
  };

  return {
    isCheckingAuth,
    currentUserId,
    canHostMeeting,
    meetings: meetingsQuery.data?.items ?? [],
    pagination: meetingsQuery.data?.pagination ?? {
      total: 0,
      page,
      limit: 20,
      pages: 1,
    },
    roleFilter,
    statusFilter,
    page,
    setPage,
    handleRoleChange,
    handleStatusChange,
    isLoading:
      meetingsQuery.isLoading && meetingsQuery.fetchStatus !== "idle",
    isFetching: meetingsQuery.isFetching,
    isError: meetingsQuery.isError,
    errorMessage:
      meetingsQuery.error instanceof Error
        ? meetingsQuery.error.message
        : "Failed to load meetings.",
    refetch: () => void meetingsQuery.refetch(),
    isFormModalOpen: isCreateModalOpen || Boolean(editingMeeting),
    editingMeeting,
    openCreateModal,
    openEditModal,
    closeFormModal,
    isSubmittingForm: createMutation.isPending || updateMutation.isPending,
    handleCreateMeeting,
    handleUpdateMeeting,
    friends: friendsQuery.data ?? [],
    eligibleInviteFriends,
    isLoadingFriends:
      friendsQuery.isLoading && friendsQuery.fetchStatus !== "idle",
    groupConversations,
    rsvpBusyId,
    handleRsvp,
    invitingMeeting,
    openInviteModal: setInvitingMeeting,
    closeInviteModal: () => {
      if (!inviteMutation.isPending) setInvitingMeeting(null);
    },
    isInviting: inviteMutation.isPending,
    handleInviteParticipants,
    cancellingMeeting,
    openCancelModal: setCancellingMeeting,
    closeCancelModal: () => {
      if (!cancelMutation.isPending) setCancellingMeeting(null);
    },
    isCancelling: cancelMutation.isPending,
    handleConfirmCancelMeeting,
  };
}

export type UseMeetingsPageReturn = ReturnType<typeof useMeetingsPage>;
