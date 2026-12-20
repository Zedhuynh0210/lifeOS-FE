"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import {
  useAddGroupMembersMutation,
  useDisbandGroupMutation,
  useRemoveGroupMemberMutation,
} from "@/hooks/queries/use-group-chat-mutations";
import { useFriendsQuery } from "@/hooks/queries/use-friends-query";
import type { ChatConversationItem } from "@/types/social";

export type PendingGroupAction =
  | { kind: "REMOVE_MEMBER"; memberId: string; memberName: string }
  | { kind: "LEAVE_GROUP" }
  | { kind: "DISBAND_GROUP" };

export function useGroupMembers(
  conversation: ChatConversationItem | null,
  currentUserId?: string,
  onAfterCloseGroup?: () => void
) {
  const isGroup = conversation?.type === "GROUP";
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [pendingAction, setPendingAction] =
    useState<PendingGroupAction | null>(null);
  const [removingMemberId, setRemovingMemberId] = useState<string | null>(null);
  const [isLeaving, setIsLeaving] = useState(false);

  const friendsQuery = useFriendsQuery(
    currentUserId,
    Boolean(isGroup && isAddModalOpen)
  );
  const addMembersMutation = useAddGroupMembersMutation();
  const removeMemberMutation = useRemoveGroupMemberMutation();
  const disbandGroupMutation = useDisbandGroupMutation();

  const existingIds = useMemo(
    () => new Set((conversation?.participants ?? []).map((p) => p.id)),
    [conversation?.participants]
  );

  const eligibleFriends = useMemo(() => {
    const list = friendsQuery.data ?? [];
    return list.filter((f) => !existingIds.has(f.user.id));
  }, [friendsQuery.data, existingIds]);

  const isCurrentUserAdmin = Boolean(
    isGroup &&
      currentUserId &&
      (conversation?.adminId === currentUserId ||
        conversation?.participants.some(
          (p) => p.id === currentUserId && p.role === "ADMIN"
        ))
  );

  const isActionSubmitting =
    Boolean(removingMemberId) || isLeaving || disbandGroupMutation.isPending;

  const openAddModal = () => {
    if (!isGroup) return;
    setIsAddModalOpen(true);
  };

  const closeAddModal = () => {
    if (!addMembersMutation.isPending) setIsAddModalOpen(false);
  };

  const requestRemoveMember = (memberId: string, memberName: string) => {
    if (!isGroup || !isCurrentUserAdmin || isActionSubmitting) return;
    setPendingAction({ kind: "REMOVE_MEMBER", memberId, memberName });
  };

  const requestLeaveGroup = () => {
    if (!isGroup || !currentUserId || isActionSubmitting) return;
    setPendingAction({ kind: "LEAVE_GROUP" });
  };

  const requestDisbandGroup = () => {
    if (!isGroup || !isCurrentUserAdmin || isActionSubmitting) return;
    setPendingAction({ kind: "DISBAND_GROUP" });
  };

  const closeActionModal = () => {
    if (!isActionSubmitting) setPendingAction(null);
  };

  const handleAddMembers = async (participantIds: string[]) => {
    if (!conversation || participantIds.length === 0) return;
    try {
      await addMembersMutation.mutateAsync({
        conversationId: conversation.id,
        participantIds,
      });
      setIsAddModalOpen(false);
      toast.success(
        participantIds.length === 1
          ? "Added 1 member to the group"
          : `Added ${participantIds.length} members to the group`
      );
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to add members"));
      throw err;
    }
  };

  const confirmPendingAction = async () => {
    if (!conversation || !pendingAction || isActionSubmitting) return;

    if (pendingAction.kind === "REMOVE_MEMBER") {
      setRemovingMemberId(pendingAction.memberId);
      try {
        await removeMemberMutation.mutateAsync({
          conversationId: conversation.id,
          userId: pendingAction.memberId,
          isSelf: false,
        });
        setPendingAction(null);
        toast.success(`Removed ${pendingAction.memberName} from the group`);
      } catch (err: unknown) {
        toast.error(getApiErrorMessage(err, "Failed to remove member"));
      } finally {
        setRemovingMemberId(null);
      }
      return;
    }

    if (pendingAction.kind === "LEAVE_GROUP") {
      if (!currentUserId) return;
      setIsLeaving(true);
      try {
        await removeMemberMutation.mutateAsync({
          conversationId: conversation.id,
          userId: currentUserId,
          isSelf: true,
        });
        setPendingAction(null);
        toast.info(`You left "${conversation.name || "the group"}"`);
        onAfterCloseGroup?.();
      } catch (err: unknown) {
        toast.error(getApiErrorMessage(err, "Failed to leave group"));
      } finally {
        setIsLeaving(false);
      }
      return;
    }

    if (pendingAction.kind === "DISBAND_GROUP") {
      try {
        const groupName = conversation.name || "Group Chat";
        await disbandGroupMutation.mutateAsync(conversation.id);
        setPendingAction(null);
        toast.success(`Group "${groupName}" has been disbanded.`);
        onAfterCloseGroup?.();
      } catch (err: unknown) {
        toast.error(getApiErrorMessage(err, "Failed to disband group"));
      }
    }
  };

  return {
    isGroup: Boolean(isGroup),
    isCurrentUserAdmin,
    isAddModalOpen,
    openAddModal,
    closeAddModal,
    pendingAction,
    isActionSubmitting,
    requestRemoveMember,
    requestLeaveGroup,
    requestDisbandGroup,
    closeActionModal,
    confirmPendingAction,
    eligibleFriends,
    isLoadingFriends:
      friendsQuery.isLoading && friendsQuery.fetchStatus !== "idle",
    isAddingMembers: addMembersMutation.isPending,
    isDisbanding: disbandGroupMutation.isPending,
    removingMemberId,
    isLeaving,
    handleAddMembers,
  };
}

export type UseGroupMembersReturn = ReturnType<typeof useGroupMembers>;
