"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CONVERSATIONS_QUERY_KEY,
  FRIEND_REQUESTS_QUERY_KEY,
  FRIEND_SEARCH_QUERY_KEY,
  FRIENDS_QUERY_KEY,
} from "@/hooks/queries/social-query-keys";
import { prependConversationInCache } from "@/hooks/queries/social-cache-helpers";
import { friendsService } from "@/services/friends";
import { socialRealtimeStore } from "@/store/social-realtime-store";
import type {
  FriendItem,
  FriendRequestItem,
  FriendRequestsSubTab,
  FriendSearchUser,
  RespondFriendAction,
} from "@/types/social";

export function useFriendsQuery(currentUserId?: string, enabled = true) {
  return useQuery<FriendItem[]>({
    queryKey: FRIENDS_QUERY_KEY,
    queryFn: async () => {
      const items = await friendsService.getFriends(currentUserId);
      socialRealtimeStore.seedPresence(
        items
          .filter((f) => typeof f.user.isOnline === "boolean")
          .map((f) => ({
            userId: f.user.id,
            isOnline: Boolean(f.user.isOnline),
            lastSeenAt: f.user.lastSeenAt,
          }))
      );
      return items;
    },
    enabled,
    staleTime: 30 * 1000,
  });
}

export function useFriendRequestsQuery(
  type: FriendRequestsSubTab,
  enabled = true
) {
  return useQuery<FriendRequestItem[]>({
    queryKey: [...FRIEND_REQUESTS_QUERY_KEY, type],
    queryFn: async () => {
      const items = await friendsService.getFriendRequests(type);
      if (type === "received") {
        socialRealtimeStore.setPendingFriendRequestCount(items.length);
      }
      return items;
    },
    enabled,
    staleTime: 20 * 1000,
  });
}

export function useFriendSearchQuery(query: string, enabled = true) {
  const trimmed = query.trim();
  return useQuery<FriendSearchUser[]>({
    queryKey: [...FRIEND_SEARCH_QUERY_KEY, trimmed],
    queryFn: async () => {
      const users = await friendsService.searchUsers(trimmed);
      socialRealtimeStore.seedPresence(
        users
          .filter((u) => typeof u.isOnline === "boolean")
          .map((u) => ({
            userId: u.id,
            isOnline: Boolean(u.isOnline),
            lastSeenAt: u.lastSeenAt,
          }))
      );
      return users;
    },
    enabled: enabled && trimmed.length >= 2,
    staleTime: 15 * 1000,
  });
}

function invalidateAllFriendQueries(
  queryClient: ReturnType<typeof useQueryClient>
) {
  queryClient.invalidateQueries({ queryKey: FRIENDS_QUERY_KEY });
  queryClient.invalidateQueries({ queryKey: FRIEND_REQUESTS_QUERY_KEY });
  queryClient.invalidateQueries({ queryKey: FRIEND_SEARCH_QUERY_KEY });
}

export function useSendFriendRequestMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (recipientId: string) =>
      friendsService.sendFriendRequest(recipientId),
    onSuccess: () => {
      invalidateAllFriendQueries(queryClient);
    },
  });
}

export interface RespondFriendRequestVariables {
  friendshipId: string;
  action: RespondFriendAction;
}

export function useRespondFriendRequestMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ friendshipId, action }: RespondFriendRequestVariables) =>
      friendsService.respondFriendRequest(friendshipId, action),
    onSuccess: (_data, variables) => {
      socialRealtimeStore.decrementPendingFriendRequestCount(1);
      invalidateAllFriendQueries(queryClient);
      if (variables.action === "ACCEPT") {
        queryClient.invalidateQueries({ queryKey: CONVERSATIONS_QUERY_KEY });
      }
    },
  });
}

export function useUnfriendMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (friendUserId: string) =>
      friendsService.unfriendUser(friendUserId),
    onSuccess: () => {
      invalidateAllFriendQueries(queryClient);
      queryClient.invalidateQueries({ queryKey: CONVERSATIONS_QUERY_KEY });
    },
  });
}

export function useBlockUserMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (targetUserId: string) =>
      friendsService.blockUser(targetUserId),
    onSuccess: () => {
      invalidateAllFriendQueries(queryClient);
      queryClient.invalidateQueries({ queryKey: CONVERSATIONS_QUERY_KEY });
    },
  });
}

export function useUnblockUserMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => friendsService.unblockUser(userId),
    onSuccess: () => {
      invalidateAllFriendQueries(queryClient);
    },
  });
}

export function useOpenDirectConversationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (participantId: string) =>
      friendsService.openDirectConversation(participantId),
    onSuccess: (conversation) => {
      if (conversation) {
        prependConversationInCache(queryClient, conversation);
        socialRealtimeStore.setActiveConversationId(conversation.id);
      }
      queryClient.invalidateQueries({ queryKey: CONVERSATIONS_QUERY_KEY });
    },
  });
}
