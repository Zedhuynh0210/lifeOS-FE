"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import { getCookie } from "@/lib/cookies";
import { useIsMounted } from "@/hooks/use-is-mounted";
import { useAuthStore } from "@/hooks/auth/use-auth-store";
import { useFriendsQuery } from "@/hooks/queries/use-friends-query";
import {
  useConversationsQuery,
  useCreateGroupConversationMutation,
} from "@/hooks/queries/use-chat-query";
import {
  MY_SUBSCRIPTION_QUERY_KEY,
  useMySubscriptionQuery,
} from "@/hooks/queries/use-payment-query";
import { socialRealtimeStore } from "@/store/social-realtime-store";
import { upgradeModalStore } from "@/store/upgrade-modal-store";
import type {
  ChatConversationItem,
  CreateGroupConversationPayload,
} from "@/types/social";

export function useChatPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const urlConversationId = searchParams.get("conversationId");
  const isMounted = useIsMounted();
  const hasToken = isMounted && !!getCookie("token");
  const isCheckingAuth = !isMounted || !hasToken;
  const { user } = useAuthStore();

  const [prevUrlConvId, setPrevUrlConvId] = useState(urlConversationId);
  const [selectedConversationId, setSelectedConversationId] = useState<
    string | null
  >(() => urlConversationId || socialRealtimeStore.getActiveConversationId());
  const [sidebarSearch, setSidebarSearch] = useState("");
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);

  if (urlConversationId && urlConversationId !== prevUrlConvId) {
    setPrevUrlConvId(urlConversationId);
    setSelectedConversationId(urlConversationId);
  }

  useEffect(() => {
    if (isMounted && !hasToken) {
      router.replace("/login?redirect=/chat");
    }
  }, [isMounted, hasToken, router]);

  const conversationsQuery = useConversationsQuery(hasToken);
  const subscriptionQuery = useMySubscriptionQuery(hasToken);
  const friendsQuery = useFriendsQuery(
    user?._id,
    hasToken && isCreateGroupOpen
  );
  const createGroupMutation = useCreateGroupConversationMutation();

  const conversations = useMemo(
    () => conversationsQuery.data ?? [],
    [conversationsQuery.data]
  );

  const effectiveSelectedId = useMemo(() => {
    if (selectedConversationId === "") return null;
    if (
      selectedConversationId &&
      conversations.some((c) => c.id === selectedConversationId)
    ) {
      return selectedConversationId;
    }
    return conversations[0]?.id ?? null;
  }, [selectedConversationId, conversations]);

  useEffect(() => {
    socialRealtimeStore.setActiveConversationId(effectiveSelectedId);
    return () => {
      socialRealtimeStore.setActiveConversationId(null);
    };
  }, [effectiveSelectedId]);

  useEffect(() => {
    return socialRealtimeStore.onConversationClosed((closedId) => {
      setSelectedConversationId((prev) =>
        prev === closedId || effectiveSelectedId === closedId ? "" : prev
      );
    });
  }, [effectiveSelectedId]);

  const activeConversation = useMemo<ChatConversationItem | null>(
    () => conversations.find((c) => c.id === effectiveSelectedId) ?? null,
    [conversations, effectiveSelectedId]
  );

  const filteredConversations = useMemo(() => {
    const q = sidebarSearch.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((conv) => {
      const displayName = (conv.name || conv.peer?.name || "").toLowerCase();
      const lastContent = (conv.lastMessage?.content || "").toLowerCase();
      return displayName.includes(q) || lastContent.includes(q);
    });
  }, [conversations, sidebarSearch]);

  const totalUnreadCount = useMemo(
    () => conversations.reduce((sum, c) => sum + c.unreadCount, 0),
    [conversations]
  );

  const handleSelectConversation = (conversationId: string) => {
    setSelectedConversationId(conversationId);
    socialRealtimeStore.setActiveConversationId(conversationId);
  };

  const handleCloseActiveConversation = () => {
    setSelectedConversationId("");
    socialRealtimeStore.setActiveConversationId(null);
  };

  const openCreateGroupModal = () => {
    const sub = subscriptionQuery.data;
    if (sub) {
      const maxGroups = sub.limits.maxGroupChats;
      if (!sub.features.canCreateGroupChat || maxGroups === 0) {
        upgradeModalStore.open({
          code: "UPGRADE_REQUIRED",
          message:
            "Creating group chats is only available on Plus and Pro plans. Upgrade your subscription to start group conversations.",
          requiredTier: "PLUS",
          currentTier: sub.tier,
        });
        return;
      }
      if (maxGroups !== null && sub.usage.groupChatsCreated >= maxGroups) {
        upgradeModalStore.open({
          code: "PLAN_LIMIT_REACHED",
          message: `You have reached the limit of ${maxGroups} group chat${maxGroups === 1 ? "" : "s"} for your ${sub.tier} plan. Upgrade to create more.`,
          requiredTier: sub.tier === "FREE" ? "PLUS" : "PRO",
          currentTier: sub.tier,
          currentUsage: sub.usage.groupChatsCreated,
          limit: maxGroups,
        });
        return;
      }
    }
    setIsCreateGroupOpen(true);
  };

  const handleCreateGroup = async (payload: CreateGroupConversationPayload) => {
    try {
      const created = await createGroupMutation.mutateAsync(payload);
      setIsCreateGroupOpen(false);
      if (created?.id) {
        setSelectedConversationId(created.id);
      }
      void queryClient.invalidateQueries({
        queryKey: MY_SUBSCRIPTION_QUERY_KEY,
      });
      toast.success(`Group "${payload.name.trim()}" created`);
    } catch (err: unknown) {
      if (upgradeModalStore.getSnapshot().prompt) {
        setIsCreateGroupOpen(false);
        return;
      }
      toast.error(getApiErrorMessage(err, "Failed to create group chat"));
      throw err;
    }
  };

  return {
    isCheckingAuth,
    currentUserId: user?._id,
    conversations,
    filteredConversations,
    activeConversation,
    selectedConversationId: effectiveSelectedId,
    totalUnreadCount,
    sidebarSearch,
    setSidebarSearch,
    handleSelectConversation,
    handleCloseActiveConversation,
    isLoadingConversations:
      conversationsQuery.isLoading && conversationsQuery.fetchStatus !== "idle",
    isFetchingConversations: conversationsQuery.isFetching,
    handleRefreshConversations: () => {
      conversationsQuery.refetch();
    },
    isCreateGroupOpen,
    openCreateGroupModal,
    closeCreateGroupModal: () => {
      if (!createGroupMutation.isPending) setIsCreateGroupOpen(false);
    },
    friends: friendsQuery.data ?? [],
    isLoadingFriends:
      friendsQuery.isLoading && friendsQuery.fetchStatus !== "idle",
    isCreatingGroup: createGroupMutation.isPending,
    handleCreateGroup,
  };
}

export type UseChatPageReturn = ReturnType<typeof useChatPage>;
