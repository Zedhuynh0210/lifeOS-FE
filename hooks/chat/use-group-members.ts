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

export function useGroupMembers(
  conversation: ChatConversationItem | null,
  currentUserId?: string,
  onAfterCloseGroup?: () => void
) {
  const isGroup = conversation?.type === "GROUP";
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDisbandModalOpen, setIsDisbandModalOpen] = useState(false);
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

  const openAddModal = () => {
    if (!isGroup) return;
    setIsAddModalOpen(true);
  };

  const closeAddModal = () => {
    if (!addMembersMutation.isPending) setIsAddModalOpen(false);
  };

  const openDisbandModal = () => {
    if (!isGroup || !isCurrentUserAdmin) return;
    setIsDisbandModalOpen(true);
  };

  const closeDisbandModal = () => {
    if (!disbandGroupMutation.isPending) setIsDisbandModalOpen(false);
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

  const handleRemoveMember = async (memberUserId: string, memberName: string) => {
    if (!conversation || !isCurrentUserAdmin || removingMemberId) return;
    setRemovingMemberId(memberUserId);
    try {
      await removeMemberMutation.mutateAsync({
        conversationId: conversation.id,
        userId: memberUserId,
        isSelf: false,
      });
      toast.success(`Removed ${memberName} from the group`);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to remove member"));
    } finally {
      setRemovingMemberId(null);
    }
  };

  const handleLeaveGroup = async () => {
    if (!conversation || !currentUserId || isLeaving) return;
    setIsLeaving(true);
    try {
      await removeMemberMutation.mutateAsync({
        conversationId: conversation.id,
        userId: currentUserId,
        isSelf: true,
      });
      toast.info(`You left "${conversation.name || "the group"}"`);
      onAfterCloseGroup?.();
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to leave group"));
    } finally {
      setIsLeaving(false);
    }
  };

  const handleDisbandGroup = async () => {
    if (!conversation || !isCurrentUserAdmin || disbandGroupMutation.isPending) {
      return;
    }
    try {
      const groupName = conversation.name || "Group Chat";
      await disbandGroupMutation.mutateAsync(conversation.id);
      setIsDisbandModalOpen(false);
      toast.success(`Group "${groupName}" has been disbanded.`);
      onAfterCloseGroup?.();
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to disband group"));
    }
  };

  return {
    isGroup: Boolean(isGroup),
    isCurrentUserAdmin,
    isAddModalOpen,
    openAddModal,
    closeAddModal,
    isDisbandModalOpen,
    openDisbandModal,
    closeDisbandModal,
    eligibleFriends,
    isLoadingFriends:
      friendsQuery.isLoading && friendsQuery.fetchStatus !== "idle",
    isAddingMembers: addMembersMutation.isPending,
    isDisbanding: disbandGroupMutation.isPending,
    removingMemberId,
    isLeaving,
    handleAddMembers,
    handleRemoveMember,
    handleLeaveGroup,
    handleDisbandGroup,
  };
}

export type UseGroupMembersReturn = ReturnType<typeof useGroupMembers>;
