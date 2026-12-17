"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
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
import { socialRealtimeStore } from "@/store/social-realtime-store";
import type {
  ChatConversationItem,
  CreateGroupConversationPayload,
} from "@/types/social";

export function useChatPage() {
  const router = useRouter();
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

  const handleCreateGroup = async (payload: CreateGroupConversationPayload) => {
    try {
      const created = await createGroupMutation.mutateAsync(payload);
      setIsCreateGroupOpen(false);
      if (created?.id) {
        setSelectedConversationId(created.id);
      }
      toast.success(`Group "${payload.name.trim()}" created`);
    } catch (err: unknown) {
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
    isLoadingConversations:
      conversationsQuery.isLoading && conversationsQuery.fetchStatus !== "idle",
    isFetchingConversations: conversationsQuery.isFetching,
    handleRefreshConversations: () => {
      conversationsQuery.refetch();
    },
    isCreateGroupOpen,
    openCreateGroupModal: () => setIsCreateGroupOpen(true),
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
