"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import { getCookie } from "@/lib/cookies";
import { useIsMounted } from "@/hooks/use-is-mounted";
import { useAuthStore } from "@/hooks/auth/use-auth-store";
import { useSocialRealtimeStore } from "@/hooks/use-social-realtime-store";
import {
  useBlockUserMutation,
  useFriendRequestsQuery,
  useFriendSearchQuery,
  useFriendsQuery,
  useOpenDirectConversationMutation,
  useRespondFriendRequestMutation,
  useSendFriendRequestMutation,
  useUnblockUserMutation,
  useUnfriendMutation,
} from "@/hooks/queries/use-friends-query";
import type {
  FriendItem,
  FriendRequestsSubTab,
  FriendsWorkspaceTab,
  RespondFriendAction,
} from "@/types/social";

export interface FriendConfirmAction {
  mode: "unfriend" | "block";
  userId: string;
  userName: string;
}

export function useFriendsPage() {
  const router = useRouter();
  const isMounted = useIsMounted();
  const hasToken = isMounted && !!getCookie("token");
  const isCheckingAuth = !isMounted || !hasToken;
  const { user } = useAuthStore();
  const { pendingFriendRequestCount, presenceByUserId } =
    useSocialRealtimeStore();

  const [activeTab, setActiveTab] = useState<FriendsWorkspaceTab>("friends");
  const [requestsSubTab, setRequestsSubTab] =
    useState<FriendRequestsSubTab>("received");
  const [friendsFilter, setFriendsFilter] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const [busyRequestId, setBusyRequestId] = useState<string | null>(null);
  const [messagingUserId, setMessagingUserId] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] =
    useState<FriendConfirmAction | null>(null);

  useEffect(() => {
    if (isMounted && !hasToken) {
      router.replace("/login?redirect=/friends");
    }
  }, [isMounted, hasToken, router]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const friendsQuery = useFriendsQuery(user?._id, hasToken);
  const receivedRequestsQuery = useFriendRequestsQuery("received", hasToken);
  const sentRequestsQuery = useFriendRequestsQuery(
    "sent",
    hasToken && activeTab === "requests" && requestsSubTab === "sent"
  );
  const searchQuery = useFriendSearchQuery(
    debouncedSearch,
    hasToken && activeTab === "search"
  );

  const sendRequestMutation = useSendFriendRequestMutation();
  const respondRequestMutation = useRespondFriendRequestMutation();
  const unfriendMutation = useUnfriendMutation();
  const blockMutation = useBlockUserMutation();
  const unblockMutation = useUnblockUserMutation();
  const openDirectMutation = useOpenDirectConversationMutation();

  const friends = useMemo(() => friendsQuery.data ?? [], [friendsQuery.data]);
  const receivedRequests = useMemo(
    () => receivedRequestsQuery.data ?? [],
    [receivedRequestsQuery.data]
  );
  const sentRequests = useMemo(
    () => sentRequestsQuery.data ?? [],
    [sentRequestsQuery.data]
  );
  const searchResults = useMemo(
    () => searchQuery.data ?? [],
    [searchQuery.data]
  );

  const filteredFriends = useMemo<FriendItem[]>(() => {
    const q = friendsFilter.trim().toLowerCase();
    const list = !q
      ? friends
      : friends.filter(
          (f) =>
            f.user.name.toLowerCase().includes(q) ||
            (f.user.email || "").toLowerCase().includes(q)
        );
    return [...list].sort((a, b) => {
      const aOnline =
        presenceByUserId[a.user.id]?.isOnline ?? Boolean(a.user.isOnline);
      const bOnline =
        presenceByUserId[b.user.id]?.isOnline ?? Boolean(b.user.isOnline);
      if (aOnline !== bOnline) return aOnline ? -1 : 1;
      return a.user.name.localeCompare(b.user.name);
    });
  }, [friends, friendsFilter, presenceByUserId]);

  const onlineFriendsCount = useMemo(
    () =>
      friends.filter(
        (f) =>
          presenceByUserId[f.user.id]?.isOnline ?? Boolean(f.user.isOnline)
      ).length,
    [friends, presenceByUserId]
  );

  const incomingCount = Math.max(
    receivedRequests.length,
    pendingFriendRequestCount
  );

  const handleSendFriendRequest = async (recipientId: string, name: string) => {
    setBusyUserId(recipientId);
    try {
      await sendRequestMutation.mutateAsync(recipientId);
      toast.success(`Friend request sent to ${name}`);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to send friend request"));
    } finally {
      setBusyUserId(null);
    }
  };

  const handleRespondRequest = async (
    friendshipId: string,
    action: RespondFriendAction,
    userName: string
  ) => {
    setBusyRequestId(friendshipId);
    try {
      await respondRequestMutation.mutateAsync({ friendshipId, action });
      toast.success(
        action === "ACCEPT"
          ? `You are now friends with ${userName}`
          : `Declined friend request from ${userName}`
      );
    } catch (err: unknown) {
      toast.error(
        getApiErrorMessage(err, "Failed to respond to friend request")
      );
    } finally {
      setBusyRequestId(null);
    }
  };

  const handleOpenDirectChat = async (participantId: string, name: string) => {
    setMessagingUserId(participantId);
    try {
      const conversation = await openDirectMutation.mutateAsync(participantId);
      if (conversation?.id) {
        router.push(`/chat?conversationId=${encodeURIComponent(conversation.id)}`);
      } else {
        router.push("/chat");
      }
      toast.success(`Opened chat with ${name}`);
    } catch (err: unknown) {
      toast.error(
        getApiErrorMessage(err, "Failed to open direct conversation")
      );
    } finally {
      setMessagingUserId(null);
    }
  };

  const handleUnblockUser = async (userId: string, name: string) => {
    setBusyUserId(userId);
    try {
      await unblockMutation.mutateAsync(userId);
      toast.success(`Unblocked ${name}`);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to unblock user"));
    } finally {
      setBusyUserId(null);
    }
  };

  const handleConfirmAction = async () => {
    if (!confirmAction) return;
    setBusyUserId(confirmAction.userId);
    try {
      if (confirmAction.mode === "unfriend") {
        await unfriendMutation.mutateAsync(confirmAction.userId);
        toast.success(`Removed ${confirmAction.userName} from friends`);
      } else {
        await blockMutation.mutateAsync(confirmAction.userId);
        toast.success(`Blocked ${confirmAction.userName}`);
      }
      setConfirmAction(null);
    } catch (err: unknown) {
      toast.error(
        getApiErrorMessage(
          err,
          confirmAction.mode === "unfriend"
            ? "Failed to remove friend"
            : "Failed to block user"
        )
      );
    } finally {
      setBusyUserId(null);
    }
  };

  const handleRefresh = () => {
    friendsQuery.refetch();
    receivedRequestsQuery.refetch();
    if (activeTab === "requests" && requestsSubTab === "sent") {
      sentRequestsQuery.refetch();
    }
    if (activeTab === "search" && debouncedSearch.length >= 2) {
      searchQuery.refetch();
    }
  };

  return {
    isCheckingAuth,
    activeTab,
    setActiveTab,
    requestsSubTab,
    setRequestsSubTab,
    friends,
    filteredFriends,
    onlineFriendsCount,
    friendsFilter,
    setFriendsFilter,
    receivedRequests,
    sentRequests,
    incomingCount,
    searchInput,
    setSearchInput,
    debouncedSearch,
    searchResults,
    busyUserId,
    busyRequestId,
    messagingUserId,
    confirmAction,
    isConfirmBusy: unfriendMutation.isPending || blockMutation.isPending,
    requestUnfriend: (userId: string, userName: string) =>
      setConfirmAction({ mode: "unfriend", userId, userName }),
    requestBlock: (userId: string, userName: string) =>
      setConfirmAction({ mode: "block", userId, userName }),
    cancelConfirmAction: () => {
      if (!unfriendMutation.isPending && !blockMutation.isPending) {
        setConfirmAction(null);
      }
    },
    handleConfirmAction,
    handleSendFriendRequest,
    handleRespondRequest,
    handleOpenDirectChat,
    handleUnblockUser,
    isLoadingFriends:
      friendsQuery.isLoading && friendsQuery.fetchStatus !== "idle",
    isLoadingReceived:
      receivedRequestsQuery.isLoading &&
      receivedRequestsQuery.fetchStatus !== "idle",
    isLoadingSent:
      sentRequestsQuery.isLoading && sentRequestsQuery.fetchStatus !== "idle",
    isSearching: searchQuery.isFetching,
    isFetchingAny:
      friendsQuery.isFetching ||
      receivedRequestsQuery.isFetching ||
      sentRequestsQuery.isFetching ||
      searchQuery.isFetching,
    handleRefresh,
  };
}

export type UseFriendsPageReturn = ReturnType<typeof useFriendsPage>;
